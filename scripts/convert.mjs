import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SLOTS, buildSpritePrompt } from "../lib/spec.mjs";
import { generateImage, DEFAULT_MODEL } from "../lib/openrouter.mjs";
import { cleanUp, fit, splitSleeves, preview } from "../lib/pipeline.mjs";
import { toPng } from "../lib/grid.mjs";

// Photo of one piece in, game-ready pixel layer out — the same steps as the
// site's "Add a piece", from the command line.
//
//   npm run convert -- photo.jpg --slot dress [--reuse] [--model id] [--out dir]
//
// Gemini gets the photo and the exact sprite size in pixels and draws it once
// (about $0.07). The code then forces it into exact position on the doll.
// --reuse skips Gemini and re-processes the drawing already saved in the out
// folder, for free.
//
// Saves drawing.png (Gemini's picture), item.png (and sleeves.png for tops),
// preview.png and log.json.

export async function convert({ photo, slot, model = DEFAULT_MODEL, outDir, reuse = false }) {
  if (!SLOTS[slot]) throw new Error(`Unknown slot "${slot}". Use one of: ${Object.keys(SLOTS).join(", ")}.`);
  fs.mkdirSync(outDir, { recursive: true });

  const saved = path.join(outDir, "drawing.png");
  let drawing, cost = 0;
  if (reuse) {
    drawing = fs.readFileSync(saved);
  } else {
    const jpeg = await sharp(photo).rotate().resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 88 }).toBuffer();
    ({ buf: drawing, cost } = await generateImage({ prompt: buildSpritePrompt(slot), images: [{ buf: jpeg, mime: "image/jpeg" }], model }));
    fs.writeFileSync(saved, drawing);
  }

  const { grid, measures } = await cleanUp(drawing, slot);
  if (measures.empty) throw new Error("Gemini didn't draw anything usable.");
  const fitted = fit(grid, measures, slot);

  let layers = { under: fitted };
  if (slot === "top") {
    const { body, sleeves } = await splitSleeves(fitted);
    layers = { under: body, over: sleeves };
    fs.writeFileSync(path.join(outDir, "sleeves.png"), await toPng(sleeves));
  }
  fs.writeFileSync(path.join(outDir, "item.png"), await toPng(layers.under));
  fs.writeFileSync(path.join(outDir, "preview.png"), await preview(layers));

  const log = { photo, slot, model, reused: reuse, cost };
  fs.writeFileSync(path.join(outDir, "log.json"), JSON.stringify(log, null, 2) + "\n");
  return log;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
  const photo = args[0];
  if (!photo || photo.startsWith("--") || !opt("slot")) {
    console.log(`Usage: npm run convert -- photo.jpg --slot ${Object.keys(SLOTS).join("|")} [--reuse] [--model id] [--out dir]`);
    process.exit(1);
  }
  const outDir = opt("out") || `out/${path.parse(photo).name}`;
  const log = await convert({ photo, slot: opt("slot"), model: opt("model") || DEFAULT_MODEL, outDir, reuse: args.includes("--reuse") });
  console.log(`Done${log.cost ? `, cost $${log.cost.toFixed(4)}` : ""}. Saved to ${outDir}/`);
}
