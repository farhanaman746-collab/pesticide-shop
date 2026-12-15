import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/mongodb";

export const AUTH_COOKIE = "kisan-auth";
export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type Role = "customer" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  tokenVersion: number;
  createdAt?: string | Date;
}

export interface DbUserDoc {
  _id?: unknown;
  name?: unknown;
  email?: unknown;
  passwordHash?: unknown;
  role?: unknown;
  tokenVersion?: unknown;
  createdAt?: unknown;
}

function normalizeTokenVersion(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

function getSecret(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (raw && raw.length >= 32) {
    return new TextEncoder().encode(raw);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production (at least 32 characters).");
  }
  return new TextEncoder().encode("kisan-agro-dev-only-secret-change-me-in-production-please");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

let dummyHashPromise: Promise<string> | null = null;

export function timingEqualizerHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword("dummy-password-for-login-timing-equalization");
  }
  return dummyHashPromise;
}

export async function signToken(user: AuthUser): Promise<string> {
  return new SignJWT({ name: user.name, email: user.email, role: user.role, tv: user.tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    return {
      id: payload.sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      role: payload.role === "admin" ? "admin" : "customer",
      tokenVersion: normalizeTokenVersion(payload.tv),
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const tokenUser = await verifyToken(token);
  if (!tokenUser) return null;

  try {
    if (!ObjectId.isValid(tokenUser.id)) return null;
    const users = await getCollection("users");
    const doc = await users.findOne({ _id: new ObjectId(tokenUser.id) });
    if (!doc) return null;
    const fresh = toPublicUser(doc as unknown as DbUserDoc);
    if (fresh.tokenVersion !== tokenUser.tokenVersion) return null;
    return fresh;
  } catch {
    return null;
  }
}

export async function bumpTokenVersion(userId: string): Promise<void> {
  if (!ObjectId.isValid(userId)) return;
  const users = await getCollection("users");
  await users.updateOne({ _id: new ObjectId(userId) }, { $inc: { tokenVersion: 1 } });
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: TOKEN_MAX_AGE_SECONDS,
  };
}

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE, token, cookieOptions());
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export type GuardResult = { user: AuthUser } | { response: NextResponse };

export async function requireAuth(): Promise<GuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireRole(role: Role): Promise<GuardResult> {
  const result = await requireAuth();
  if ("response" in result) return result;
  if (result.user.role !== role) {
    return {
      response: NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      ),
    };
  }
  return result;
}

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(value: unknown): string | null {
  if (typeof value !== "string" || value.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (value.length > 72) {
    return "Password must be at most 72 characters long.";
  }
  return null;
}

export function toPublicUser(doc: DbUserDoc): AuthUser {
  return {
    id: String(doc._id ?? ""),
    name: typeof doc.name === "string" ? doc.name : "",
    email: typeof doc.email === "string" ? doc.email : "",
    role: doc.role === "admin" ? "admin" : "customer",
    tokenVersion: normalizeTokenVersion(doc.tokenVersion),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt : undefined,
  };
}
