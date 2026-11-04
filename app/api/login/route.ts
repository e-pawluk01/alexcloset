import { NextResponse } from "next/server";
import { COOKIE, passToken } from "@/lib/auth";

export async function POST(request: Request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.json({ error: "No password has been set for the site yet (SITE_PASSWORD)." }, { status: 500 });

  const { password: given } = await request.json().catch(() => ({ password: "" }));
  if (typeof given !== "string" || given !== password) {
    return NextResponse.json({ error: "That's not the password." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await passToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
