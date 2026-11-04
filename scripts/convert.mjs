import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SLOTS, buildPrompt, buildSpritePrompt } from "../lib/spec.mjs";
import { generateImage, DEFAULT_MODEL } from "../lib/openrouter.mjs";
import { cleanUp, fit, measure, check, splitSleeves, preview } from "../lib/pipeline.mjs";
import { toPng } from "../lib/grid.mjs";

// Photo of one piece in, game-ready pixel layer out.
//
//   npm run convert -- photo.jpg --slot dress [--canvas] [--doll] [--tries 1] [--model id] [--out dir]
//
// Gemini gets the photo and the exact sprite size in pixels, and draws it once
// (about $0.07). The code then forces it into exact position on the doll, so
// the saved piece always obeys the rules. Paid retries only happen with
// --tries above 1, and only if Gemini sent back nothing usable.
//
// --canvas uses the first prompt instead (exact positions on the doll's
// canvas, with --doll adding her picture). Gemini ignored those positions in
// testing, so a retry there re-asks with what it got wrong.
//
// Saves item.png (and sleeves.png for tops), preview.png, every raw attempt,
// and log.json with what each attempt got wrong and what it cost.

// With reuse, saved attempt-N.png files are processed again instead of asking
// Gemini, so clean-up changes can be tried for free.
export async function convert({ photo, slot, canvas = false, withDoll = false, tries = 1, model = DEFAULT_MODEL, outDir, reuse = false }) {
  if (!SLOTS[slot]) throw new Error(`Unknown slot "${slot}". Use one of: ${Object.keys(SLOTS).join(", ")}.`);
  fs.mkdirSync(outDir, { recursive: true });

  const images = [{ buf: await sharp(photo).rotate().resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 88 }).toBuffer(), mime: "image/jpeg" }];
  if (withDoll) images.push({ buf: fs.readFileSync(new URL("../assets/mannequin.png", import.meta.url)), mime: "image/png" });

  const attempts = [];
  let feedback = [];
  for (let n = 1; n <= tries; n++) {
    const saved = path.join(outDir, `attempt-${n}.png`);
    if (reuse && !fs.existsSync(saved)) break;
    const prompt = canvas ? buildPrompt(slot, { withDoll, feedback }) : buildSpritePrompt(slot);
    const { buf, cost } = reuse ? { buf: fs.readFileSync(saved), cost: 0 } : await generateImage({ prompt, images, model });
    if (!reuse) fs.writeFileSync(saved, buf);
    const result = await cleanUp(buf, slot);
    const usable = canvas ? !result.problems.length : !result.measures.empty;
    attempts.push({ n, cost, problems: result.problems, usable, result });
    console.log(`  attempt ${n}: ${canvas ? (usable ? "obeyed every rule" : result.problems.length + " rule(s) broken") : (usable ? "usable" : "nothing usable came back")}`);
    if (usable) break;
    feedback = result.problems;
  }

  const best = attempts.find(a => a.usable) ?? attempts.reduce((a, b) => b.problems.length < a.problems.length ? b : a);
  const fitted = fit(best.result.grid, best.result.measures, slot);
  const finalProblems = check(fitted, measure(fitted), slot);

  let layers = { under: fitted };
  if (slot === "top") {
    const { body, sleeves } = await splitSleeves(fitted);
    layers = { under: body, over: sleeves };
    fs.writeFileSync(path.join(outDir, "sleeves.png"), await toPng(sleeves));
  }
  fs.writeFileSync(path.join(outDir, "item.png"), await toPng(layers.under));
  fs.writeFileSync(path.join(outDir, "preview.png"), await preview(layers));

  const costs = attempts.map(a => a.cost).filter(c => c != null);
  const log = {
    photo, slot, prompt: canvas ? "canvas" : "sprite", withDoll, model,
    bestAttempt: best.n,
    cost: costs.length ? Number(costs.reduce((a, b) => a + b, 0).toFixed(4)) : null,
    attempts: attempts.map(a => ({ n: a.n, cost: a.cost, problems: a.problems })),
    afterFitting: finalProblems,
  };
  fs.writeFileSync(path.join(outDir, "log.json"), JSON.stringify(log, null, 2) + "\n");
  return log;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
  const photo = args.find(a => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--"));
  if (!photo || !opt("slot")) {
    console.log(`Usage: npm run convert -- photo.jpg --slot ${Object.keys(SLOTS).join("|")} [--canvas] [--doll] [--tries 1] [--model id] [--out dir]`);
    process.exit(1);
  }
  const name = path.parse(photo).name;
  const log = await convert({
    photo, slot: opt("slot"), canvas: args.includes("--canvas"), withDoll: args.includes("--doll"), reuse: args.includes("--reuse"),
    tries: Number(opt("tries") || 1), model: opt("model") || DEFAULT_MODEL,
    outDir: opt("out") || `out/${name}`,
  });
  console.log(`Done. Best was attempt ${log.bestAttempt}${log.cost != null ? `, cost $${log.cost}` : ""}. Saved to ${opt("out") || `out/${name}`}/`);
}
