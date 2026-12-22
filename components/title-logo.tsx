"use client";

import { useEffect, useRef } from "react";

// The title, in lettering drawn for this game in the spirit of a loud shonen
// manga logo: fat flared letters, swollen at both ends, with a deep block shadow.
// Each letter is [width, outline, ...holes] in a box 100 high.

type P = [number, number][];
const HEART: P = [[42, 74], [26, 52], [25, 38], [33, 31], [42, 40], [51, 31], [59, 38], [58, 52]];
const GLYPHS: Record<string, [number, ...P[]]> = {
  A: [88, [[28, 0], [62, 0], [92, 100], [57, 100], [54, 81], [34, 81], [30, 100], [-4, 100]], [[45, 28], [51, 60], [38, 60]]],
  L: [72, [[0, 0], [38, 0], [33, 9], [33, 73], [58, 71], [75, 56], [70, 100], [0, 100], [6, 90], [6, 10]]],
  E: [73, [[0, 0], [68, 0], [71, 36], [57, 26], [33, 25], [33, 39], [57, 35], [57, 65], [33, 61], [33, 75], [59, 74], [76, 60], [71, 100], [0, 100], [6, 90], [6, 10]]],
  X: [88, [[-2, 0], [36, 0], [46, 26], [58, 0], [92, 0], [64, 48], [94, 100], [54, 100], [43, 72], [30, 100], [-6, 100], [25, 50]]],
  S: [74, [[70, -2], [69, 36], [53, 26], [37, 25], [34, 32], [60, 42], [73, 56], [71, 83], [56, 100], [2, 102], [0, 62], [18, 74], [36, 76], [40, 68], [14, 58], [2, 43], [4, 16], [18, 0]]],
  C: [76, [[18, 0], [72, -2], [75, 40], [58, 27], [38, 26], [33, 34], [33, 66], [38, 74], [58, 73], [79, 58], [72, 100], [18, 100], [2, 82], [2, 18]]],
  O: [84, [[20, 0], [64, 0], [82, 18], [82, 82], [64, 100], [20, 100], [2, 82], [2, 18]], HEART],
  T: [82, [[0, 0], [82, 0], [85, 40], [69, 27], [56, 26], [56, 88], [64, 100], [18, 100], [26, 88], [26, 26], [13, 27], [-3, 40]]],
  "’": [26, [[0, -4], [28, -4], [16, 38], [2, 38]]],
  B: [76, [[0, 0], [54, 0], [70, 12], [70, 36], [58, 48], [75, 60], [75, 86], [58, 100], [0, 100], [6, 90], [6, 10]], [[32, 22], [45, 22], [45, 38], [32, 38]], [[32, 60], [48, 60], [48, 78], [32, 78]]],
  I: [40, [[0, 0], [40, 0], [34, 10], [34, 90], [40, 100], [0, 100], [6, 90], [6, 10]]],
  Z: [74, [[2, 0], [73, 0], [73, 20], [38, 74], [56, 73], [77, 58], [71, 100], [0, 100], [0, 80], [34, 26], [18, 27], [-2, 40]]],
  R: [80, [[0, 0], [56, 0], [72, 14], [72, 44], [58, 56], [84, 100], [48, 100], [33, 64], [33, 88], [39, 100], [0, 100], [6, 90], [6, 10]], [[33, 22], [46, 22], [46, 42], [33, 42]]],
};

// Lay a word out at (x, y), h high at its middle; both ends swell by `flare`.
function word(text: string, x: number, y: number, w: number, h: number, flare: number, up = .5) {
  const gap = 5, total = [...text].reduce((n, c) => n + GLYPHS[c][0] + gap, -gap); let at = 0, d = "";
  for (const c of text) {
    const [gw, ...shapes] = GLYPHS[c];
    for (const s of shapes) d += "M" + s.map(([px, py]) => { const u = (at + px) / total, k = h * (1 + flare * (2 * u - 1) ** 2); return `${(x + u * w).toFixed(1)} ${(y + h * up + (py / 100 - up) * k).toFixed(1)}`; }).join("L") + "Z";
    at += gw + gap;
  }
  return d;
}

type Fill = [string, string, string, string] | string;
function letters(g: CanvasRenderingContext2D, d: string, top: number, h: number, depth: number, line: number, fill: Fill, rim: number) {
  const p = new Path2D(d); g.lineJoin = "miter"; g.miterLimit = 3; g.fillStyle = g.strokeStyle = "#1d0a22"; g.lineWidth = line;
  for (let s = depth; s >= 0; s -= 2) { g.save(); g.translate(s, s); g.fill(p, "evenodd"); g.stroke(p); g.restore(); }
  if (rim) { g.strokeStyle = "#fff6ec"; g.lineWidth = rim; g.stroke(p); }
  if (typeof fill === "string") g.fillStyle = fill;
  else { const q = g.createLinearGradient(0, top - h * .15, 0, top + h * 1.15); [.1, .5, .5, 1].forEach((o, k) => q.addColorStop(o, fill[k])); g.fillStyle = q; }
  g.fill(p, "evenodd");
}

// Same treatment as the 3D picture: few pixels, hard edges, and the console's
// 15-bit colour with its checkered dither.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function crunch(g: CanvasRenderingContext2D, w: number, h: number) {
  const im = g.getImageData(0, 0, w, h), a = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, t = (BAYER[(y % 4) * 4 + x % 4] / 16 - .47) * 26; a[i + 3] = a[i + 3] > 120 ? 255 : 0; for (let k = 0; k < 3; k++) a[i + k] = Math.round(Math.max(0, Math.min(255, a[i + k] + t)) / 17) * 17; }
  g.putImageData(im, 0, 0);
}

const WARM: Fill = ["#ffe95c", "#ffc21f", "#ff7a3c", "#f0307c"], COOL: Fill = ["#ff9ccb", "#ff5fa8", "#c02a9c", "#6a24b4"];

export default function TitleLogo({ small = false }: { small?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), W = small ? 620 : 650, H = small ? 112 : 505;
  useEffect(() => {
    const cv = ref.current!;
    const draw = () => {
      const css = cv.clientWidth; if (!css) return;
      // The small title needs finer pixels than the stage to stay readable.
      const dpr = devicePixelRatio || 1, px = Math.max(1, Math.round((small ? 1.7 : Math.max(2, innerHeight / 330)) * dpr)) / dpr, w = Math.round(css / px), k = w / W, h = Math.round(H * k);
      cv.width = w; cv.height = h; const g = cv.getContext("2d", { willReadFrequently: true })!; g.scale(k, k);
      if (small) {
        g.transform(1, 0, -.14, 1, 16, 0);
        letters(g, word("ALEX’S", 12, 20, 262, 62, .24), 20, 62, 10, 18, WARM, 0); letters(g, word("CLOSET", 306, 20, 278, 62, .24), 20, 62, 10, 18, COOL, 0);
      } else {
        g.translate(62, 44); g.transform(1, -.0875, 0, 1, 0, 0); g.transform(1, 0, -.123, 1, 0, 0);
        letters(g, word("CLOSET", 12, 252, 548, 142, .34, .1), 252, 142, 16, 26, COOL, 11); letters(g, word("ALEX’S", 22, 42, 500, 136, .34, .9), 42, 136, 16, 26, WARM, 11); letters(g, word("BIZARRE", 140, 190, 310, 52, 0), 190, 52, 8, 18, "#fff6ec", 0);
      }
      crunch(g, w, h);
    };
    draw(); const watch = new ResizeObserver(draw); watch.observe(cv); return () => watch.disconnect();
  }, [small, W, H]);
  return <canvas ref={ref} style={{ aspectRatio: `${W} / ${H}` }} role="img" aria-label={small ? "Alex’s Closet" : "Alex’s Bizarre Closet"} />;
}
