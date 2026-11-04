import { NextRequest, NextResponse } from "next/server";
import { COOKIE, isUnlocked } from "./lib/auth";

// Everything past the title screen needs the password, including the API, so
// nobody can run a paid conversion by skipping the title screen.
export async function proxy(request: NextRequest) {
  if (await isUnlocked(request.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Enter the password on the title screen first." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/closet/:path*", "/add/:path*", "/api/items/:path*", "/api/convert/:path*", "/api/budget/:path*", "/api/outfits/:path*"],
};
