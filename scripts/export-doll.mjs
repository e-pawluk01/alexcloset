import fs from "node:fs";
import { newGrid, toPng } from "../lib/grid.mjs";

// Pulls the doll and the colour palette out of the game's drawing code
// and saves them as plain files the converter can use:
//   assets/doll-body.png   body, face and underwear (96 × 144)
//   assets/doll-arms.png   arms, drawn over dresses
//   assets/doll.png        both together
//   assets/mannequin.png   the doll ×8 on green, sent to Gemini in test B
//   assets/wig-*.png       her own hair (dark brown hime cut) for previews
//   assets/sample-jsk.png  the drawn bunny JSK, used by test:fit
//   assets/palette.json    every colour a piece is allowed to use

const html = fs.readFileSync(new URL("../lib/game/engine.js", import.meta.url), "utf8");
const start = html.indexOf("/* ---------- Colour ramps");
const end = html.indexOf("/* ---------- Scenes ---------- */");
// Run with no real pieces, and keep the drawn sample clothes (the game drops
// all but the wigs) so the sample JSK can still be exported.
const code = html.slice(start, end).replace("ITEMS.splice(0)", "[...ITEMS]");
const api = new Function(`const pieces = []; ${code}; return { R, BASE, ITEMS, getPart, composite };`)();

const out = new URL("../assets/", import.meta.url);
const toGrid = b => {
  const g = newGrid(b.w, b.h);
  b.d.forEach((c, i) => { if (c) g.data.set([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255], i * 4); });
  return g;
};
const merged = (...grids) => {
  const g = newGrid(grids[0].w, grids[0].h);
  for (const s of grids) for (let i = 0; i < s.data.length; i += 4) if (s.data[i + 3]) g.data.set(s.data.subarray(i, i + 4), i);
  return g;
};

const body = toGrid(api.getPart(api.BASE, "skin", "body").b);
const arms = toGrid(api.getPart(api.BASE, "skin", "arms").b);
const doll = merged(body, arms);
fs.writeFileSync(new URL("doll-body.png", out), await toPng(body));
fs.writeFileSync(new URL("doll-arms.png", out), await toPng(arms));
fs.writeFileSync(new URL("doll.png", out), await toPng(doll));

const green = newGrid(doll.w, doll.h);
for (let i = 0; i < green.data.length; i += 4) green.data.set([0, 255, 0, 255], i);
fs.writeFileSync(new URL("mannequin.png", out), await toPng(merged(green, doll), 8));

const wig = api.ITEMS.find(i => i.id === "hime");
fs.writeFileSync(new URL("wig-back.png", out), await toPng(toGrid(api.getPart(wig, "dark", "hairBack").b)));
fs.writeFileSync(new URL("wig-front.png", out), await toPng(toGrid(api.getPart(wig, "dark", "hairFront").b)));

const jsk = api.ITEMS.find(i => i.id === "bunnyjsk");
fs.writeFileSync(new URL("sample-jsk.png", out), await toPng(toGrid(api.composite(jsk, "pink").b)));

const palette = [...new Set(Object.entries(api.R).filter(([k]) => k !== "skin").flatMap(([, ramp]) => ramp))];
fs.writeFileSync(new URL("palette.json", out), JSON.stringify(palette, null, 2) + "\n");

console.log(`Saved the doll, mannequin, sample JSK and a ${palette.length}-colour palette to assets/.`);
