import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Turns photos of Alex's clothes into the small textures the 3D doll wears.
//
//   node scripts/build-textures.mjs [folder of photos]
//
// A photo shows a round skirt flattened by the camera. unwrap() undoes that:
// for each height it reads across the garment's width, following the curve of
// the hem, and lays it out as a flat strip. All coordinates are in the photo
// scaled to fit 1000 × 1000.

const SRC = process.argv[2] || "../alex_closet_cloths", OUT = "public/bizarre";
const find = (dir, part) => path.join(SRC, dir, fs.readdirSync(path.join(SRC, dir)).find(f => f.includes(part)));

async function photo(file) {
  const { data, info } = await sharp(file).rotate().flatten({ background: "#fff" }).resize(1000, 1000, { fit: "inside" }).raw().toBuffer({ resolveWithObject: true });
  return (x, y) => { const i = (Math.max(0, Math.min(info.height - 1, Math.round(y))) * info.width + Math.max(0, Math.min(info.width - 1, Math.round(x)))) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
}
const along = (pts, y) => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (y - a) / (b - a); } return pts.at(-1)[1]; };
// cx: centre line; half: [[y, half width]...]; dip: how far the hem curves up at the sides, top and bottom
function unwrap(get, w, h, { y0, y1, cx, half, dip = [0, 0], inset = .94, tone = c => c }) {
  const out = Buffer.alloc(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = j / (h - 1), t = (i / (w - 1) * 2 - 1) * inset, y = y0 + (y1 - y0) * v; let s = [0, 0, 0], n = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const c = get(cx + t * along(half, y) + a * 1.5, y - (dip[0] + (dip[1] - dip[0]) * v) * t * t + b * 1.5); s = s.map((q, k) => q + c[k]); n++; }
    const c = tone(s.map(q => q / n)); for (let k = 0; k < 3; k++) out[(j * w + i) * 3 + k] = Math.max(0, Math.min(255, c[k]));
  }
  return { w, h, out };
}
const img = t => sharp(t.out, { raw: { width: t.w, height: t.h, channels: 3 } }).png().toBuffer();
const save = async (name, buf) => { await sharp(buf).png({ palette: true, colours: 48 }).toFile(`${OUT}/${name}.png`); };
const crop = (file, x, y, w, h, tw, th) => sharp(file).rotate().flatten({ background: "#fff" }).resize(1000, 1000, { fit: "inside" }).toBuffer().then(b => sharp(b).extract({ left: x, top: y, width: w, height: h }).resize(tw, th, { fit: "fill" }).toBuffer());

// Black cloth photographs as a flat hole. Lift it so folds survive the shrink.
const black = c => { const l = (c[0] + c[1] + c[2]) / 765, k = Math.pow(l, .95); return [24 + k * 245, 16 + k * 242, 34 + k * 236]; };
const contrast = (k, mid, sat = 1, tint = [1, 1, 1]) => c => { const g = (c[0] + c[1] + c[2]) / 3; return c.map((q, i) => ((g + (q - g) * sat) - mid) * k + mid + 26).map((q, i) => q * tint[i]); };

fs.mkdirSync(OUT, { recursive: true });

// 1. Black tie-strap dress: front from the shop photo, back from the worn one
const a = await photo(find("Dress 1", "(1)")), b = await photo(path.join(SRC, "Dress 1", "s-l1600.webp"));
await save("d1-top", await sharp({ create: { width: 192, height: 64, channels: 3, background: "#000" } }).composite([
  { input: await img(unwrap(a, 96, 64, { y0: 342, y1: 566, cx: 457, half: [[328, 166], [480, 166], [566, 142]], tone: black })), left: 0, top: 0 },
  { input: await img(unwrap(b, 96, 64, { y0: 425, y1: 602, cx: 430, half: [[425, 225], [602, 168]], tone: black })), left: 96, top: 0 }]).png().toBuffer());
await save("d1-skirt", await sharp({ create: { width: 256, height: 96, channels: 3, background: "#000" } }).composite([
  { input: await img(unwrap(a, 128, 96, { y0: 572, y1: 996, cx: 457, half: [[572, 145], [700, 225], [996, 352]], tone: black })), left: 0, top: 0 },
  { input: await img(unwrap(b, 128, 96, { y0: 606, y1: 996, cx: 405, half: [[606, 172], [800, 290], [996, 345]], tone: black })), left: 128, top: 0 }]).png().toBuffer());

// 2. Moonrise Theater dress: the photo stops above the hem, so the last tier is continued to match
const c2 = find("Dress 2", "Dlm"), d2 = find("Dress 2", "NPM"), c = await photo(c2), d = await photo(d2);
await save("d2-top", await sharp({ create: { width: 192, height: 80, channels: 3, background: "#000" } }).composite([
  { input: await img(unwrap(c, 96, 80, { y0: 284, y1: 548, cx: 363, half: [[284, 150], [420, 152], [548, 126]], tone: black })), left: 0, top: 0 },
  { input: await img(unwrap(d, 96, 80, { y0: 350, y1: 404, cx: 326, half: [[350, 78], [404, 78]], tone: black })), left: 96, top: 0 }]).png().toBuffer());
await save("d2-front", await img(unwrap(c, 128, 80, { y0: 560, y1: 938, cx: 366, half: [[560, 132], [620, 205], [700, 268], [780, 292], [938, 292]], tone: black })));
await save("d2-cloth", await img(unwrap(d, 96, 48, { y0: 612, y1: 678, cx: 330, half: [[612, 175], [678, 175]], tone: black })));
await save("d2-lace", await sharp(await crop(d2, 175, 703, 320, 44, 128, 20)).linear(1.25, 0).toBuffer());

// 3. The frilly one: photographed from above, so every tier curves
const e = await photo(find("Dress 3", "16.41.10"));
// She wears it in white, so the warm shop light is taken out.
const white = contrast(1.2, 200, .12, [1.06, 1.06, 1.08]);
await save("d3-top", await img(unwrap(e, 96, 96, { y0: 132, y1: 402, cx: 477, half: [[132, 100], [230, 116], [300, 100], [402, 86]], tone: white })));
// The lower tiers are see-through net over a dark room, so even the rows out to white lace.
const level = (t, to) => { for (let j = 0; j < t.h; j++) { const row = t.out.subarray(j * t.w * 3, (j + 1) * t.w * 3), m = row.reduce((a, b) => a + b, 0) / row.length, k = 1 + (to / m - 1) * .85; for (let i = 0; i < row.length; i++) row[i] = Math.min(255, Math.max(178, (row[i] - m) * .75 + m * k)); } return t; };
await save("d3-skirt", await img(level(unwrap(e, 192, 192, { y0: 412, y1: 985, cx: 474, half: [[412, 120], [450, 270], [540, 345], [660, 405], [780, 440], [985, 455]], dip: [8, 205], inset: .9, tone: white }), 243)));

// Boots: leather, fur and the ribbon
const f = find("Shoes 1", "16.39.04");
await save("boot-leather", await sharp(await crop(f, 470, 610, 130, 90, 48, 32)).modulate({ saturation: 1.7 }).linear(1, 34).toBuffer());
await save("boot-fur", await sharp(await crop(f, 190, 130, 240, 180, 48, 36)).linear(1.6, -130).toBuffer());
await save("boot-ribbon", await sharp(await crop(f, 385, 285, 95, 110, 24, 28)).modulate({ saturation: 1.7 }).linear(1.1, 22).toBuffer());

// Headband: follow the band's curve and straighten it out
const g = find("Headpiece 1", "16.43.55"), h = await photo(g), P = [[380, 97], [430, 92], [480, 99], [545, 132], [600, 182], [645, 232]], W = 96, H = 28, strip = Buffer.alloc(W * H * 4);
for (let i = 0; i < W; i++) {
  const s = i / (W - 1) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(s)), q = s - k, x = P[k][0] + (P[k + 1][0] - P[k][0]) * q, y = P[k][1] + (P[k + 1][1] - P[k][1]) * q;
  const A = P[Math.max(0, k - (q < .5 ? 1 : 0))], B = P[Math.min(P.length - 1, k + 1 + (q >= .5 ? 1 : 0))], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L;
  for (let j = 0; j < H; j++) { const o = (j / (H - 1) * 2 - 1) * 42, p = h(x + nx * o, y + ny * o); const z = (j * W + i) * 4; for (let m = 0; m < 3; m++) strip[z + m] = p[m]; strip[z + 3] = Math.max(...p) - Math.min(...p) > 34 ? 0 : 255; }
}
await save("headband", await sharp(strip, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer());
await save("charm", await sharp(await crop(g, 708, 492, 72, 106, 32, 46)).modulate({ saturation: 1.6 }).linear(1.5, -20).toBuffer());

// 4. Alex's additions, photographed on burgundy sheets with a flash
const X = "Alex's additions", at = t => find(X, t);
// Flash glare and the photographer's shadow are slow changes in brightness: divide them out, keep the weave.
const even = (t, to, r = 14, k = 1.5) => {
  const { w, h, out } = t, L = new Float32Array(w * h), res = Buffer.alloc(out.length); for (let i = 0; i < w * h; i++) L[i] = (out[i * 3] + out[i * 3 + 1] + out[i * 3 + 2]) / 3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) { s += L[j * w + i]; n++; } const q = y * w + x, d = (L[q] / (s / n) - 1) * k + 1; for (let c = 0; c < 3; c++) res[q * 3 + c] = Math.max(0, Math.min(255, to[c] * d)); }
  return { w, h, out: res };
};
const band = t => ({ ...t, half: [[t.y0, t.half], [t.y1, t.half]] });
const IVORY = [244, 241, 246];
const eyelet = await photo(at("18.32.45")), eyeletBack = await photo(at("18.32.48")), collarBack = await photo(at("18.32.55")), baby = await photo(at("18.33.14")), cape = await photo(at("18.32.23"));
await save("e1-top", await sharp({ create: { width: 192, height: 72, channels: 3, background: "#fff" } }).composite([
  { input: await img(even(unwrap(eyelet, 96, 72, { y0: 186, y1: 346, cx: 386, half: [[186, 150], [346, 182]] }), IVORY, 14, 2.2)), left: 0, top: 0 },
  { input: await img(even(unwrap(eyeletBack, 96, 72, { y0: 95, y1: 312, cx: 372, half: [[95, 150], [312, 188]] }), IVORY, 14, 2.2)), left: 96, top: 0 }]).png().toBuffer());
await save("e1-skirt", await sharp({ create: { width: 256, height: 96, channels: 3, background: "#fff" } }).composite([
  { input: await img(even(unwrap(eyelet, 128, 96, { y0: 420, y1: 850, cx: 384, half: [[420, 190], [520, 250], [660, 325], [850, 365]] }), IVORY, 14, 2.1)), left: 0, top: 0 },
  { input: await img(even(unwrap(eyeletBack, 128, 96, { y0: 378, y1: 830, cx: 368, half: [[378, 195], [500, 260], [640, 330], [830, 365]] }), IVORY, 14, 2.1)), left: 128, top: 0 }]).png().toBuffer());
await save("e2-cloth", await img(even(unwrap(collarBack, 128, 64, { y0: 480, y1: 740, cx: 370, half: [[480, 170], [740, 300]] }), IVORY, 26, 1.1)));
await save("e3-lace", await img(even(unwrap(baby, 80, 80, band({ y0: 335, y1: 540, cx: 384, half: 96 })), [140, 118, 134], 18, 1.5)));
await save("e4-plush", await img(even(unwrap(cape, 48, 48, band({ y0: 480, y1: 640, cx: 270, half: 80 })), [250, 192, 208], 10, 1.9)));
console.log(fs.readdirSync(OUT).map(f => f + " " + fs.statSync(path.join(OUT, f)).size).join("\n"));
