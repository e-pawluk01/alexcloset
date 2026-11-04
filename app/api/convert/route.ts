import { NextResponse } from "next/server";
import sharp from "sharp";
import { SLOTS, buildSpritePrompt } from "@/lib/spec.mjs";
import { generateImage } from "@/lib/openrouter.mjs";
import { cleanUp, fit, splitSleeves, preview } from "@/lib/pipeline.mjs";
import { toPng } from "@/lib/grid.mjs";
import { budget, recordConversion, COST_PER_CONVERSION } from "@/lib/budget";

// A pixel piece, fitted to the doll. Either a photo comes in and the site asks
// Gemini to draw it (one call, about $0.07), or a drawing made in the free
// Gemini app comes in and is only fitted (free). Nothing is saved here: the
// page shows the result and saving is a separate step.

export const maxDuration = 60;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

export async function POST(request: Request) {
  const form = await request.formData();
  const photo = form.get("photo"), uploaded = form.get("drawing"), slot = String(form.get("slot") ?? "");
  if (!(photo instanceof File) && !(uploaded instanceof File)) return fail("Add a photo first.", 400);
  if (!(slot in SLOTS)) return fail("Pick what kind of piece it is.", 400);

  try {
    let buf: Buffer, cost: number | null = 0, spent: number | undefined;
    if (uploaded instanceof File) {
      buf = await sharp(Buffer.from(await uploaded.arrayBuffer())).rotate().png().toBuffer();
    } else {
      const money = await budget();
      if (!money.canConvert) return fail(`This month's $${money.cap.toFixed(2)} is used up. It resets on the 1st.`, 402);
      const jpeg = await sharp(Buffer.from(await (photo as File).arrayBuffer())).rotate().resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 88 }).toBuffer();
      ({ buf, cost } = await generateImage({ prompt: buildSpritePrompt(slot), images: [{ buf: jpeg, mime: "image/jpeg" }] }));
      await recordConversion(slot, cost);
      spent = money.spent + (cost ?? COST_PER_CONVERSION);
    }

    const { grid, measures } = await cleanUp(buf, slot);
    if (measures.empty) return fail(uploaded ? "Couldn't find the piece in that picture. It needs a plain bright green background." : "Gemini didn't draw anything usable this time. Try again, or use a clearer photo.", 422);

    const fitted = fit(grid, measures, slot);
    let layers: Record<string, string>, pic: Buffer;
    if (slot === "top") {
      const { body, sleeves } = await splitSleeves(fitted);
      layers = { top: dataUrl(await toPng(body)), sleeves: dataUrl(await toPng(sleeves)) };
      pic = await preview({ under: body, over: sleeves });
    } else {
      layers = { [slot]: dataUrl(await toPng(fitted)) };
      pic = await preview({ under: fitted });
    }
    // Gemini's drawing goes back too (at most 600 px wide), to be kept with the
    // piece so it can be re-fitted later for free.
    const drawing = await sharp(buf).resize(600, null, { kernel: "nearest", withoutEnlargement: true }).png().toBuffer();
    return NextResponse.json({ layers, preview: dataUrl(pic), drawing: dataUrl(drawing), cost, spent });
  } catch (e) {
    return fail((e as Error).message, 502);
  }
}
