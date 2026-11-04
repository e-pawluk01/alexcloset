import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { convert } from "./convert.mjs";
import { DEFAULT_MODEL } from "../lib/openrouter.mjs";

// Converts every photo in test/photos two ways and puts the results side by
// side in out/compare.png:
//   A  photo + exact pixel rules
//   B  photo + exact pixel rules + a picture of the doll
// Photo names start with their slot, e.g. dress-pink-jsk.jpg.
//
//   npm run test:ab [-- --model id]

const args = process.argv.slice(2);
const model = args.includes("--model") ? args[args.indexOf("--model") + 1] : DEFAULT_MODEL;
// --reuse re-processes the saved Gemini pictures instead of paying for new ones.
const reuse = args.includes("--reuse");
const dir = "test/photos";
const photos = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|heic|webp)$/i.test(f));
if (!photos.length) { console.log("No photos in test/photos yet. Run npm run standins, or add Alex's photos."); process.exit(1); }

const rows = [];
let total = 0;
for (const file of photos) {
  const slot = file.split("-")[0], name = path.parse(file).name;
  const row = { name, photo: path.join(dir, file), results: [] };
  for (const [variant, withDoll] of [["A", false], ["B", true]]) {
    console.log(`${name} — ${variant}${withDoll ? " (with doll picture)" : ""}`);
    const outDir = `out/ab/${name}/${variant}`;
    try {
      const log = await convert({ photo: row.photo, slot, canvas: true, withDoll, tries: 3, model, outDir, reuse });
      total += log.cost || 0;
      const broken = log.attempts[log.bestAttempt - 1].problems.length;
      row.results.push({ variant, preview: path.join(outDir, "preview.png"), note: `${log.attempts.length} tr${log.attempts.length > 1 ? "ies" : "y"}, ${broken ? broken + " broken before fit" : "obeyed rules"}` });
    } catch (e) {
      console.log(`  failed: ${e.message}`);
      row.results.push({ variant, error: e.message });
    }
  }
  rows.push(row);
}

// One row per photo: the photo, then A, then B, each 384 × 576 with a label.
const CW = 384, CH = 576, LABEL = 44, GAP = 16;
const label = (text, sub) => Buffer.from(`<svg width="${CW}" height="${LABEL}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fde4ef"/><text x="8" y="20" font-family="Helvetica, Arial" font-size="17" font-weight="700" fill="#5a2a48">${text}</text><text x="8" y="38" font-family="Helvetica, Arial" font-size="13" fill="#86587a">${sub}</text></svg>`);
const cells = [];
for (const [r, row] of rows.entries()) {
  const top = r * (CH + LABEL + GAP);
  const cols = [{ title: "Photo", sub: row.name, img: row.photo }, ...row.results.map(x => ({ title: x.variant === "A" ? "A — rules only" : "B — rules + doll picture", sub: x.error ? "failed" : x.note, img: x.preview }))];
  for (const [c, col] of cols.entries()) {
    const left = c * (CW + GAP);
    cells.push({ input: label(col.title, col.sub), left, top });
    if (col.img) cells.push({ input: await sharp(col.img).resize(CW, CH, { fit: "contain", background: "#ffffff", kernel: "nearest" }).png().toBuffer(), left, top: top + LABEL });
  }
}
await sharp({ create: { width: 3 * CW + 2 * GAP, height: rows.length * (CH + LABEL + GAP) - GAP, channels: 4, background: "#ffffff" } })
  .composite(cells).png().toFile("out/compare.png");
console.log(`Saved out/compare.png. Total cost: $${total.toFixed(4)}`);
