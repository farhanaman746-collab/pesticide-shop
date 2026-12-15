import { getCollection } from "@/lib/mongodb";
import {
  normalizeEmail,
  setAuthCookie,
  signToken,
  timingEqualizerHash,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { NextResponse } from "next/server";

const INVALID = () =>
  NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return INVALID();
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return INVALID();

  try {
    const users = await getCollection("users");
    const doc = await users.findOne({ email });

    if (!doc) {
      await verifyPassword(password, await timingEqualizerHash());
      return INVALID();
    }
    const ok = await verifyPassword(password, String(doc.passwordHash || ""));
    if (!ok) return INVALID();

    const user = toPublicUser(doc);
    const token = await signToken(user);
    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    setAuthCookie(response, token);
    return response;
  } catch (e) {
    console.error("Login failed:", e);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
