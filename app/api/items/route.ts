import { NextResponse } from "next/server";
import sharp from "sharp";
import { SLOTS, W, H } from "@/lib/spec.mjs";
import { db } from "@/lib/supabase";

// Her pieces: GET lists them, POST saves a piece the add page just converted.
// Each layer is a 192 × 288 PNG of a few kilobytes, so it's kept right in the
// pieces table as a data URL instead of in file storage. Gemini's drawing is
// kept alongside (never sent back to the game) so pieces can be re-fitted.

const LAYERS: Record<string, string[]> = { dress: ["dress"], top: ["top", "sleeves"], legs: ["legs"], shoes: ["shoes"], head: ["head"], bag: ["bag"] };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  try {
    const { data, error } = await db().from("pieces").select("id, name, slot, layers").order("created_at");
    if (error) throw new Error(error.message);
    return NextResponse.json({ pieces: data });
  } catch (e) {
    return fail(`Couldn't load her closet: ${(e as Error).message}`, 500);
  }
}

export async function POST(request: Request) {
  const { name, slot, layers, drawing } = await request.json().catch(() => ({}));
  const cleanName = typeof name === "string" ? name.trim().slice(0, 60) : "";
  if (!cleanName) return fail("Give the piece a name.", 400);
  if (!(slot in SLOTS)) return fail("Pick what kind of piece it is.", 400);
  if (!layers || LAYERS[slot].some(z => typeof layers[z] !== "string")) return fail("The pixel images are missing. Make it pixel again.", 400);

  try {
    const saved: Record<string, string> = {};
    for (const z of LAYERS[slot]) {
      const png = Buffer.from(layers[z].split(",")[1] ?? "", "base64");
      const meta = await sharp(png).metadata();
      if (meta.format !== "png" || meta.width !== W || meta.height !== H) return fail("That image isn't a game piece. Make it pixel again.", 400);
      saved[z] = `data:image/png;base64,${png.toString("base64")}`;
    }
    const keep = typeof drawing === "string" && drawing.startsWith("data:image/png;base64,") ? drawing : null;
    const { data, error } = await db().from("pieces").insert({ name: cleanName, slot, layers: saved, drawing: keep }).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ id: data.id });
  } catch (e) {
    return fail(`Couldn't save the piece: ${(e as Error).message}`, 500);
  }
}
