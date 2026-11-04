import fs from "node:fs";
import sharp from "sharp";
import { cleanUp, fit, measure, check, preview } from "../lib/pipeline.mjs";
import { fromPng, solid } from "../lib/grid.mjs";

// Checks the clean-up and enforcement code without calling Gemini. It fakes
// a typical bad Gemini answer — the prototype's JSK drawn too big, off
// centre, blurred, on a green background — then runs it through the same
// steps as a real conversion and compares the result with the original.

const jskPng = fs.readFileSync(new URL("../assets/sample-jsk.png", import.meta.url));
const scaled = await sharp(jskPng).resize(192 * 5, 288 * 5, { kernel: "lanczos3" }).png().toBuffer();
const fake = await sharp({ create: { width: 832, height: 1248, channels: 4, background: "#00ff00" } })
  .composite([{ input: await sharp(scaled).extract({ left: 150, top: 380, width: 700, height: 1060 }).png().toBuffer(), left: 132, top: 60 }])
  .png().toBuffer();

const { grid, measures, problems } = await cleanUp(fake, "dress");
console.log("Before fitting it broke these rules:");
for (const p of problems) console.log("  -", p);

const fitted = fit(grid, measures, "dress");
const after = check(fitted, measure(fitted), "dress");
console.log(after.length ? "After fitting it still broke:\n  - " + after.join("\n  - ") : "After fitting it obeys every rule.");

const orig = await fromPng(jskPng);
let both = 0, either = 0;
for (let y = 0; y < orig.h; y++) for (let x = 0; x < orig.w; x++) {
  const a = solid(orig, x, y), b = solid(fitted, x, y);
  if (a && b) both++;
  if (a || b) either++;
}
console.log(`Shape match with the original JSK: ${(100 * both / either).toFixed(1)}%`);

fs.mkdirSync(new URL("../out/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../out/test-fit-fake.png", import.meta.url), fake);
fs.writeFileSync(new URL("../out/test-fit-result.png", import.meta.url), await preview({ under: fitted }));
console.log("Saved out/test-fit-fake.png and out/test-fit-result.png");
