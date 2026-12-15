import { bumpTokenVersion, clearAuthCookie, getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (user) await bumpTokenVersion(user.id);
  } catch {
    // clearing the cookie below still logs this browser out
  }
  const response = NextResponse.json({ ok: true });
  clearAuthCookie(response);
  return response;
}
