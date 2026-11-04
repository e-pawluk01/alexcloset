// The title-screen password. Entering it sets a cookie holding a hash of the
// password, so changing SITE_PASSWORD signs everyone out.

export const COOKIE = "closet-pass";

export async function passToken(password: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`alexs-closet:${password}`));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

export async function isUnlocked(cookieValue: string | undefined): Promise<boolean> {
  const password = process.env.SITE_PASSWORD;
  return !!password && !!cookieValue && cookieValue === (await passToken(password));
}
