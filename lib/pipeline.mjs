import fs from "node:fs";
import path from "node:path";
import { S, W, H, CENTER_X, SLOTS, boxFor } from "./spec.mjs";
import { newGrid, at, solid, copy, fromPng, toPng, over } from "./grid.mjs";

// Everything that happens to Gemini's picture after it comes back: cut out
// the green, shrink it to the doll's 96 × 144 grid, snap it to the game's
// colours, check it against the pixel rules, and force it into place.

// Read from the project root, so it works from the scripts and from the
// site's server code alike.
const asset = name => path.join(process.cwd(), "assets", name);
const PALETTE = JSON.parse(fs.readFileSync(asset("palette.json"), "utf8")).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

// Green screen, including blurry edges where green mixed into the item.
// Mint (a lolita staple) sits at a bluer hue, so it survives.
function isGreen(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max !== g || max - min < 40) return false;
  const hue = 60 * (2 + (b - r) / (max - min));
  return hue > 70 && hue < 145;
}

// Each art pixel takes the most common colour in the middle of its cell, so
// blurry edges between Gemini's "pixels" don't leak in.
export function downsample(img, w = W, h = H, r = { x0: 0, y0: 0, x1: img.w - 1, y1: img.h - 1 }) {
  const out = newGrid(w, h), cw = (r.x1 - r.x0 + 1) / w, ch = (r.y1 - r.y0 + 1) / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = r.x0 + Math.floor((x + .2) * cw), x1 = Math.max(x0 + 1, r.x0 + Math.floor((x + .8) * cw));
    const y0 = r.y0 + Math.floor((y + .2) * ch), y1 = Math.max(y0 + 1, r.y0 + Math.floor((y + .8) * ch));
    let total = 0, fg = 0;
    const buckets = new Map();
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const k = (yy * img.w + xx) * 4, r = img.data[k], g = img.data[k + 1], b = img.data[k + 2];
      total++;
      if (img.data[k + 3] < 128 || isGreen(r, g, b)) continue;
      fg++;
      const key = (r >> 4) << 8 | (g >> 4) << 4 | (b >> 4);
      const s = buckets.get(key) || [0, 0, 0, 0];
      s[0]++; s[1] += r; s[2] += g; s[3] += b;
      buckets.set(key, s);
    }
    if (fg / total < .5) continue;
    let best = null;
    for (const s of buckets.values()) if (!best || s[0] > best[0]) best = s;
    out.data.set([best[1] / best[0], best[2] / best[0], best[3] / best[0], 255], at(out, x, y));
  }
  return out;
}

const dist = (a, b) => {
  const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
};
const nearest = (c, list) => list.reduce((best, p) => dist(c, p) < dist(c, best) ? p : best, list[0]);

// Every colour becomes the closest game colour, then only the 16 most used
// survive (the SNES sprite limit) and the rest fold into those.
export function snapToPalette(g, max = 16) {
  const counts = new Map();
  for (let i = 0; i < g.data.length; i += 4) {
    if (!g.data[i + 3]) continue;
    const p = nearest([...g.data.subarray(i, i + 3)], PALETTE);
    g.data.set(p, i);
    counts.set(p, (counts.get(p) || 0) + 1);
  }
  const kept = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, max).map(([p]) => p);
  for (let i = 0; i < g.data.length; i += 4) if (g.data[i + 3]) g.data.set(nearest([...g.data.subarray(i, i + 3)], kept), i);
  return g;
}

// Drop stray single pixels and fill pinholes.
export function despeckle(g) {
  const src = copy(g);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => solid(src, x + dx, y + dy));
    if (solid(src, x, y) && n.length <= 1) g.data[at(g, x, y) + 3] = 0;
    if (!solid(src, x, y) && n.length >= 3) g.data.set(src.data.subarray(at(src, x + n[0][0], y + n[0][1]), at(src, x + n[0][0], y + n[0][1]) + 4), at(g, x, y));
  }
  return g;
}

export function measure(g) {
  const rows = [];
  let count = 0, sumX = 0, x0 = g.w, y0 = g.h, x1 = -1, y1 = -1;
  for (let y = 0; y < g.h; y++) {
    let rx0 = -1, rx1 = -1, n = 0;
    for (let x = 0; x < g.w; x++) if (solid(g, x, y)) { if (rx0 < 0) rx0 = x; rx1 = x; n++; sumX += x + .5; }
    rows.push({ y, x0: rx0, x1: rx1, n, width: n ? rx1 - rx0 + 1 : 0 });
    if (n) { count += n; x0 = Math.min(x0, rx0); x1 = Math.max(x1, rx1); y0 = Math.min(y0, y); y1 = y; }
  }
  if (!count) return { empty: true };
  const widest = rows.reduce((a, r) => r.width > a.width ? r : a);
  // The waist is the narrowest row between the bust and the skirt. Strap rows
  // (mostly gaps) don't count, and the search skips the top of the bodice,
  // which can be narrower than the waist. Lowest row wins a tie.
  const filled = rows.filter(r => r.y >= y0 && r.n >= r.width * .6 && r.width > 0);
  const firstFilled = filled[0]?.y ?? y0;
  const skirt = rows.find(r => r.y > firstFilled && r.width >= widest.width * .6)?.y ?? y1;
  const band = filled.filter(r => r.y >= firstFilled + (skirt - firstFilled) * .4 && r.y < skirt);
  const minW = Math.min(...band.map(r => r.width));
  const waist = band.length ? band.filter(r => r.width === minW).at(-1).y : firstFilled;
  return { count, top: y0, bottom: y1, left: x0, right: x1, cx: sumX / count, maxWidth: widest.width, waist, rows };
}

// The pixel rules, checked. Each problem is written so it can go straight
// back to Gemini as feedback.
export function check(g, m, slotId) {
  const slot = SLOTS[slotId], b = slot.box, p = [];
  if (m.empty) return ["The image had no item in it — only green. Draw the item."];
  const tol = 3 * S;
  if (m.left < b.x0 - tol || m.right > b.x1 + tol || m.top < b.y0 - tol || m.bottom > b.y1 + tol)
    p.push(`The item spanned x=${m.left}–${m.right}, y=${m.top}–${m.bottom}. It must stay inside x=${b.x0}–${b.x1}, y=${b.y0}–${b.y1}.`);
  if (Math.abs(m.cx - CENTER_X) > tol && slotId !== "bag")
    p.push(`The item was centred on x=${m.cx.toFixed(0)}. It must be centred on x=${CENTER_X}.`);
  if (slot.fit === "dress") {
    const a = slot.anchors, skirtOnly = m.waist - m.top <= 4;
    if (!skirtOnly && Math.abs(m.top - a.top) > tol) p.push(`The top of the dress was at y=${m.top}. It must be at y=${a.top}.`);
    if (skirtOnly && Math.abs(m.top - a.skirtTop) > tol) p.push(`The skirt's waistband was at y=${m.top}. It must be at y=${a.skirtTop}.`);
    if (!skirtOnly && Math.abs(m.waist - a.waist) > tol) p.push(`The waist was at y=${m.waist}. It must be at y=${a.waist}.`);
    if (Math.abs(m.bottom - a.bottom) > tol) p.push(`The hem (with lace) ended at y=${m.bottom}. It must end at y=${a.bottom}.`);
    if (Math.abs(m.maxWidth - a.hemWidth) > 5 * S) p.push(`The skirt was ${m.maxWidth} px wide at its widest. It must be ${a.hemWidth} px wide.`);
  }
  for (const z of slot.forbid) {
    let n = 0;
    for (let y = z.y0; y <= z.y1; y++) for (let x = z.x0; x <= z.x1; x++) if (solid(g, x, y)) n++;
    if (n > 2) p.push(`${n} pixels covered x=${z.x0}–${z.x1}, y=${z.y0}–${z.y1}, which must stay empty.`);
  }
  return p;
}

// Resample g so that source position f(dst) lands on each destination pixel.
function remap(g, f) {
  const out = newGrid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const s = f(x + .5, y + .5);
    if (!s) continue;
    const sx = Math.floor(s[0]), sy = Math.floor(s[1]);
    if (solid(g, sx, sy)) out.data.set(g.data.subarray(at(g, sx, sy), at(g, sx, sy) + 4), at(out, x, y));
  }
  return out;
}

// Force the item into exact position. Dresses are pinned at three heights
// (top, waist, hem) and stretched to the right hem width; shoes and socks are
// scaled to the width of her feet or legs; everything else is scaled to fit
// its box. Then each is aligned to its box's top or bottom.
export function fit(g, m, slotId) {
  const slot = SLOTS[slotId];
  if (m.empty) return g;
  let out;
  if (slot.fit === "dress") {
    const a = slot.anchors, skirtOnly = m.waist - m.top <= 4;
    // A waist that lands somewhere implausible is ignored; the dress is then
    // just pinned at top and hem, keeping Gemini's own proportions.
    const frac = (m.waist - m.top) / (m.bottom - m.top), useWaist = !skirtOnly && frac > .2 && frac < .45;
    const src = useWaist ? [m.top, m.waist + .5, m.bottom + 1] : [m.top, m.bottom + 1];
    const dst = useWaist ? [a.top, a.waist + .5, a.bottom + 1] : [skirtOnly ? a.skirtTop : a.top, a.bottom + 1];
    const sx = a.hemWidth / m.maxWidth;
    out = remap(g, (x, y) => {
      if (y < dst[0] || y > dst[dst.length - 1]) return null;
      let i = 0;
      while (i < dst.length - 2 && y > dst[i + 1]) i++;
      const t = (y - dst[i]) / (dst[i + 1] - dst[i]);
      return [m.cx + (x - CENTER_X) / sx, src[i] + t * (src[i + 1] - src[i])];
    });
  } else {
    const mw = m.right - m.left + 1, mh = m.bottom - m.top + 1, b = boxFor(slotId, mw, mh);
    const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
    const s = slot.fit === "width" ? slot.width / mw : Math.min(bw / mw, bh / mh);
    const cx = slotId === "bag" ? (b.x0 + b.x1 + 1) / 2 : CENTER_X;
    const top = slot.align === "bottom" ? b.y1 + 1 - mh * s : b.y0;
    out = remap(g, (x, y) => [m.cx + (x - cx) / s, m.top + (y - top) / s]);
  }
  return enforce(out, slotId);
}

// Anything still outside the box or inside a forbidden zone is deleted.
export function enforce(g, slotId) {
  const slot = SLOTS[slotId], b = slot.box;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const out = x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1 || slot.forbid.some(z => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
    if (out) g.data[at(g, x, y) + 3] = 0;
  }
  return g;
}

// Tops go on two layers: sleeves over the arms, the body under the dress.
export async function splitSleeves(g) {
  const arms = await fromPng(fs.readFileSync(asset("doll-arms.png")));
  const sleeves = newGrid(g.w, g.h), body = copy(g);
  for (let y = 48 * S; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const onArm = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => solid(arms, x + dx, y + dy));
    if (onArm && solid(g, x, y)) { sleeves.data.set(g.data.subarray(at(g, x, y), at(g, x, y) + 4), at(g, x, y)); body.data[at(g, x, y) + 3] = 0; }
  }
  return { body, sleeves };
}

// The doll in her underwear wearing the piece, ×4, on the game's pink.
export async function preview(layers, scale = 2) {
  const load = async name => fromPng(fs.readFileSync(asset(name)));
  const g = newGrid(W, H);
  for (let i = 0; i < g.data.length; i += 4) g.data.set([253, 228, 239, 255], i);
  over(g, await load("wig-back.png")); over(g, await load("doll-body.png")); over(g, layers.under); over(g, await load("doll-arms.png"));
  if (layers.over) over(g, layers.over);
  over(g, await load("wig-front.png"));
  return toPng(g, scale);
}

// Where the item is in Gemini's full-size picture: the box around its big
// connected shapes (two shoes are two shapes). Small separate marks — a stray
// speck, or the sparkle watermark the free Gemini app puts in a corner — are
// left out.
function itemBounds(img) {
  const n = img.w * img.h, label = new Int32Array(n).fill(-1), shapes = [];
  const fg = i => img.data[i * 4 + 3] >= 128 && !isGreen(img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]);
  for (let start = 0; start < n; start++) {
    if (label[start] !== -1 || !fg(start)) continue;
    const id = shapes.length, s = { area: 0, x0: img.w, y0: img.h, x1: 0, y1: 0 }, stack = [start];
    label[start] = id;
    while (stack.length) {
      const i = stack.pop(), x = i % img.w, y = (i / img.w) | 0;
      s.area++; s.x0 = Math.min(s.x0, x); s.x1 = Math.max(s.x1, x); s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y);
      for (const j of [x > 0 ? i - 1 : -1, x < img.w - 1 ? i + 1 : -1, y > 0 ? i - img.w : -1, y < img.h - 1 ? i + img.w : -1])
        if (j >= 0 && label[j] === -1 && fg(j)) { label[j] = id; stack.push(j); }
    }
    shapes.push(s);
  }
  if (!shapes.length) return null;
  const biggest = Math.max(...shapes.map(s => s.area));
  const kept = shapes.filter(s => s.area >= biggest * .05);
  return { x0: Math.min(...kept.map(s => s.x0)), y0: Math.min(...kept.map(s => s.y0)), x1: Math.max(...kept.map(s => s.x1)), y1: Math.max(...kept.map(s => s.y1)) };
}

// Shrink the item straight from Gemini's picture to its size on the doll, in
// one step. Shrinking to the canvas first and then fitting meant two rounds
// of resampling, which turned prints into speckle.
function prescale(img, slotId) {
  const slot = SLOTS[slotId], g = newGrid(W, H), bb = itemBounds(img);
  if (!bb) return g;
  const bw = bb.x1 - bb.x0 + 1, bh = bb.y1 - bb.y0 + 1, b = boxFor(slotId, bw, bh);
  const s = slot.fit === "dress" ? slot.anchors.hemWidth / bw : slot.fit === "width" ? slot.width / bw : Math.min((b.x1 - b.x0 + 1) / bw, (b.y1 - b.y0 + 1) / bh);
  const tw = Math.max(1, Math.min(W, Math.round(bw * s))), th = Math.max(1, Math.min(H, Math.round(bh * s)));
  const small = downsample(img, tw, th, bb);
  const left = Math.round(CENTER_X - tw / 2), top = Math.min(b.y0, H - th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (solid(small, x, y)) g.data.set(small.data.subarray(at(small, x, y), at(small, x, y) + 4), at(g, left + x, top + y));
  return g;
}

// problems: how Gemini's own placement broke the rules (fed back to it on a
// retry). grid and measures: the item shrunk to doll size, ready for fit().
export async function cleanUp(pngBuf, slotId) {
  const img = await fromPng(pngBuf);
  const asDrawn = downsample(img);
  const problems = check(asDrawn, measure(asDrawn), slotId);
  const g = snapToPalette(despeckle(prescale(img, slotId)));
  return { grid: g, measures: measure(g), problems };
}
