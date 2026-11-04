import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

// Saved outfits, shared by every phone that knows the password.

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  const { data, error } = await db().from("outfits").select("id, eq, scene, created_at").order("created_at", { ascending: false });
  if (error) return fail(`Couldn't load saved outfits: ${error.message}`, 500);
  return NextResponse.json({ outfits: data });
}

export async function POST(request: Request) {
  const { eq, scene } = await request.json().catch(() => ({}));
  if (!eq || typeof eq !== "object" || !Object.keys(eq).length) return fail("There's nothing to save — she isn't wearing anything.", 400);
  const { data, error } = await db().from("outfits").insert({ eq, scene: Number(scene) || 0 }).select("id, eq, scene, created_at").single();
  if (error) return fail(`Couldn't save the outfit: ${error.message}`, 500);
  return NextResponse.json({ outfit: data });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return fail("Which outfit?", 400);
  const { error } = await db().from("outfits").delete().eq("id", id);
  if (error) return fail(`Couldn't delete the outfit: ${error.message}`, 500);
  return NextResponse.json({ ok: true });
}
