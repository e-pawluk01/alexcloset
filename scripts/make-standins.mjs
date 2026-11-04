import fs from "node:fs";
import { generateImage } from "../lib/openrouter.mjs";

// Makes realistic stand-in photos of lolita pieces so the converter can be
// tested before Alex's photos arrive. Files are named <slot>-<name>.png so
// test:ab knows which slot each one is.

const STANDINS = {
  "dress-pink-bunny-jsk": "a pastel pink sleeveless pinafore dress with a full knee-length skirt, a small white bunny print, a white lace hem, a bow at the waist and thin shoulder straps",
  "top-white-blouse": "a white cotton blouse with short puff sleeves, a rounded Peter Pan collar and lace trim",
};

const dir = new URL("../test/photos/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
for (const [name, item] of Object.entries(STANDINS)) {
  const { buf, cost } = await generateImage({
    prompt: `A realistic phone photo, taken from above, of ${item}, laid flat on a light wooden floor in daylight. The whole garment is in frame. No person, no hanger, no text.`,
    aspectRatio: "3:4",
  });
  fs.writeFileSync(new URL(`${name}.png`, dir), buf);
  console.log(`Saved test/photos/${name}.png${cost != null ? ` ($${cost.toFixed(4)})` : ""}`);
}
