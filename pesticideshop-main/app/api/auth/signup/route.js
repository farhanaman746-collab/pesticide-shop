import { getCollection } from "@/lib/mongodb";
import {
  hashPassword,
  isValidEmail,
  normalizeEmail,
  setAuthCookie,
  signToken,
  toPublicUser,
  validatePassword,
} from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(body.email);
  const password = body.password;

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }
  if (body.confirmPassword !== undefined && body.confirmPassword !== password) {
    return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
  }

  try {
    const users = await getCollection("users");
    await users.createIndex({ email: 1 }, { unique: true });

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const doc = {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: "customer",
      tokenVersion: 0,
      createdAt: new Date(),
    };
    const result = await users.insertOne(doc);
    const user = toPublicUser({ ...doc, _id: result.insertedId });
    const token = await signToken(user);

    const response = NextResponse.json(
      { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
      { status: 201 }
    );
    setAuthCookie(response, token);
    return response;
  } catch (e) {
    if (e && e.code === 11000) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }
    console.error("Signup failed:", e);
    return NextResponse.json({ error: "Could not create account. Please try again." }, { status: 500 });
  }
}
