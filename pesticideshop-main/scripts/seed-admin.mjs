import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

function loadDotEnvLocal() {
  const path = join(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadDotEnvLocal();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "pesticideshop";
const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = String(process.env.ADMIN_PASSWORD || "");
const name = String(process.env.ADMIN_NAME || "Store Admin").trim() || "Store Admin";

if (!uri) {
  console.error("Missing MONGODB_URI. Set it in .env.local (see .env.example).");
  process.exit(1);
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("ADMIN_EMAIL is missing or invalid. Set a valid email in .env.local, e.g. ADMIN_EMAIL=admin@example.com");
  process.exit(1);
}
if (password.length < 8) {
  console.error("ADMIN_PASSWORD must be at least 8 characters. Set a strong password in .env.local.");
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db(dbName);
  const users = db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  await users.updateOne(
    { email },
    {
      $set: { name, email, passwordHash, role: "admin", updatedAt: now },
      $setOnInsert: { createdAt: now, tokenVersion: 0 },
    },
    { upsert: true }
  );

  console.log(`Admin account ready: ${email} (role: admin)`);
  console.log("You can now log in at /login. Remove ADMIN_PASSWORD from .env.local after seeding if you like.");
} finally {
  await client.close();
}
