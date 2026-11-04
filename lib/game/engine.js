// The game itself, moved over from prototype/index.html. startGame() runs
// once on the closet page, after her pieces have been loaded as image data.
import { iconCanvas } from "./icons.js";

// outfits: her saved outfits, newest first.
// notice: a message to show on arrival (for example, if her pieces couldn't load).
export function startGame({ pieces = [], outfits = [], notice = "" } = {}) {
/* ---------- Colour ramps (lightest → outline) ---------- */
const R = {
  pink:  ['#f8e0f0','#f8b8d8','#f088b8','#d06098','#903868'],
  sax:   ['#e0f0f8','#b0d8f0','#80b8e0','#5888c0','#304878'],
  lav:   ['#f0e8f8','#d8c8f0','#b8a0e0','#8870c0','#504080'],
  mint:  ['#e0f8f0','#b0e8d8','#80d0b8','#58a890','#306858'],
  black: ['#a898b8','#584868','#403450','#282038','#100818'],
  white: ['#ffffff','#f8f8f8','#e8e0e8','#c8b8c8','#806878'],
  ivory: ['#fff8f0','#f8f0e0','#e8d8c0','#c8b098','#806850'],
  skin:  ['#fff0e8','#f8e0d0','#f0c0a8','#d09888','#905860'],
  choco: ['#d8a880','#a87050','#805038','#583028','#381818'],
  blonde:['#f8f0c8','#f0d890','#d8b060','#a87840','#604020'],
  berry: ['#f8c8d8','#f090b0','#d86090','#b04070','#702848'],
  gold:  ['#f8f0a0','#f8d860','#e0b040','#b08028','#704818'],
  red:   ['#f8c0c0','#f07080','#e04860','#b02848','#701830'],
  wine:  ['#e098a8','#a03858','#802848','#581830','#300818'],
  dark:  ['#8a6050','#5a3a30','#44281f','#2e1a14','#160a08'],
};
const WAYNAME = {pink:'Pink',sax:'Sax',lav:'Lavender',mint:'Mint',black:'Black',white:'White',ivory:'Ivory',choco:'Choco',dark:'Dark brown',blonde:'Blonde',berry:'Berry',gold:'Gold',wine:'Wine',skin:'Skin'};

/* ---------- Tiny pixel rasteriser ---------- */
// Everything is drawn at double resolution (S = 2). Coordinates stay on the
// original 96 × 144 doll grid: shapes are rasterised with twice the detail,
// single pixels become 2 × 2 blocks, and shading and outlines work on the
// real pixels, so outlines are fine lines. b.w and b.h are real pixels.
const S = 2;
const DW = 96, DH = 144, SW = 128, SH = 160;
const buf = (w = DW, h = DH) => ({ w: w * S, h: h * S, d: new Array(w * h * S * S).fill(null) });
const raw = (b, x, y, c) => { if (x < 0 || y < 0 || x >= b.w || y >= b.h) return; b.d[y * b.w + x] = c; };
const rget = (b, x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h) ? null : b.d[y * b.w + x];
const px = (b, x, y, c) => { x = Math.floor(x) * S; y = Math.floor(y) * S; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) raw(b, x + i, y + j, c); };
const get = (b, x, y) => rget(b, Math.floor(x) * S, Math.floor(y) * S);
const rect = (b, x, y, w, h, c) => { for (let j = y * S; j < (y + h) * S; j++) for (let i = x * S; i < (x + w) * S; i++) raw(b, i, j, c); };
function ell(b, cx, cy, rx, ry, c) {
  cx *= S; cy *= S; rx *= S; ry *= S;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) raw(b, x, y, c);
    }
}
function poly(b, pts, c) {
  pts = pts.map(([x, y]) => [x * S, y * S]);
  let y0 = Infinity, y1 = -Infinity;
  for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const sy = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + (sy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k] - .5); x <= Math.floor(xs[k + 1] - .5); x++) raw(b, x, y, c);
  }
}
const M = x => 96 - x;
const sym = (b, pts, c) => { poly(b, pts, c); poly(b, pts.map(([x, y]) => [M(x), y]), c); };
const symE = (b, cx, cy, rx, ry, c) => { ell(b, cx, cy, rx, ry, c); ell(b, M(cx), cy, rx, ry, c); };
const symP = (b, x, y, c) => { px(b, x, y, c); px(b, 95 - x, y, c); };
function stamp(b, rows, map, x, y) {
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const ch = rows[j][i]; if (ch !== '.' && map[ch]) px(b, x + i, y + j, map[ch]);
  }
}
// Like stamp, but in real pixels, for details finer than the doll grid.
function stampFine(b, rows, map, x, y) {
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const ch = rows[j][i]; if (ch !== '.' && map[ch]) raw(b, x + i, y + j, map[ch]);
  }
}
function pattern(b, rows, map, { sx = 8, sy = 7, ox = 0, oy = 0, only }) {
  const mh = rows.length, mw = rows[0].length;
  for (let y = oy, row = 0; y < b.h / S; y += sy, row++) {
    const off = row % 2 ? Math.floor(sx / 2) : 0;
    for (let x = ox + off - sx; x < b.w / S; x += sx) {
      let ok = true;
      for (let j = 0; j < mh && ok; j++) for (let i = 0; i < mw; i++)
        if (rows[j][i] !== '.' && get(b, x + i, y + j) !== only) { ok = false; break; }
      if (ok) stamp(b, rows, map, x, y);
    }
  }
}
// Light from the top left: base colour gets a highlight rim and a shadow rim.
function shade(b, r) {
  const out = b.d.slice();
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (b.d[y * b.w + x] !== r[1]) continue;
    if (rget(b, x + 1, y) == null || rget(b, x, y + 1) == null) out[y * b.w + x] = r[2];
    else if (rget(b, x - 1, y) == null || rget(b, x, y - 1) == null) out[y * b.w + x] = r[0];
  }
  b.d = out;
}
function outline(b, c) {
  const out = b.d.slice();
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (b.d[y * b.w + x] != null) continue;
    if (rget(b, x - 1, y) != null || rget(b, x + 1, y) != null || rget(b, x, y - 1) != null || rget(b, x, y + 1) != null) out[y * b.w + x] = c;
  }
  b.d = out;
}
function merge(dst, src) { for (let i = 0; i < src.d.length; i++) if (src.d[i]) dst.d[i] = src.d[i]; }
function withOutline(b, fn, oc) { const t = buf(b.w / S, b.h / S); fn(t); if (oc) outline(t, oc); merge(b, t); }
const rowEach = (b, y, fn) => { for (let x = 0; x < b.w / S; x++) { const c = get(b, x, y); if (c) fn(x, c); } };

/* ---------- Motifs ---------- */
const MOTIF = {
  bunny: ['x.x', 'x.x', 'xxx', 'xxx'],
  heart: ['x.x', 'xxx', '.x.'],
  cross: ['.x.', 'xxx', '.x.', '.x.'],
  straw: ['.g.', 'xxx', 'xxx', '.x.'],
};
const accentFor = way => (way === 'pink' || way === 'berry') ? R.white : R.pink;

/* ---------- The doll ---------- */
// Eyes are drawn in real pixels (8 × 10) so the face gets the extra detail.
const EYE = ['.dddddd.', 'dddddddd', 'dwwiiiid', 'dwwiiiid', 'diiiiiid', 'diiiiiid', 'diiiiiid', 'dillllid', '.dlllld.', '..dddd..'];
const FACE = { d: '#4a2038', w: '#ffffff', i: '#a04878', l: '#e890b8' };
function drawBody(b, r, c) {
  const s = r[1];
  sym(b, [[41, 78], [47.5, 78], [47, 134], [43, 134]], s);
  symE(b, 44.5, 136.5, 3.5, 2.5, s);
  sym(b, [[48, 44], [45, 44], [45, 48.5], [38, 51], [40.5, 63], [41.5, 70], [39.5, 80], [48, 80]], s);
  const U = R.pink;
  withOutline(b, t => {
    symE(t, 44.5, 55, 3.6, 2.6, U[1]);
    rect(t, 41, 56, 14, 2, U[1]);
    sym(t, [[48, 72], [41.5, 72], [40.2, 78], [45.5, 81.5], [48, 82]], U[1]);
    for (let x = 42; x <= 53; x += 2) px(t, x, 72, R.white[1]);
    px(t, 47, 74, U[3]); px(t, 48, 74, U[3]); px(t, 47, 55, U[3]); px(t, 48, 55, U[3]);
  }, U[3]);
  for (let y = 49; y <= 52; y++) symP(b, 42, y, U[2]);
  ell(b, 48, 30, 15, 14.5, s);
  if (!c.blink) {
    stampFine(b, EYE, FACE, 78, 62); stampFine(b, EYE, FACE, 106, 62);
    for (const [x, y] of [[77, 63], [76, 62]]) { raw(b, x, y, FACE.d); raw(b, 191 - x, y, FACE.d); }
  } else {
    for (const x of [78, 106]) stampFine(b, ['.dddddd.', 'd......d'], FACE, x, 67);
  }
  symE(b, 40.5, 38.5, 2.4, 1.1, '#f8a8bc');
  stampFine(b, ['d......d', '.d....d.', '..dddd..'], { d: '#c05070' }, 92, 80);
}
function drawArms(b, r) {
  sym(b, [[38.5, 50], [35, 52], [28.5, 84], [32.5, 85], [38.5, 58]], r[1]);
  symE(b, 30.5, 87, 2.6, 3.2, r[1]);
}

/* ---------- Hair (wigs) ---------- */
function bangs(b, r, side) {
  ell(b, 48, 28, 16.5, 14.5, r[1]);
  for (let y = 27; y <= 47; y++) for (let x = 36; x <= 59; x++) px(b, x, y, null);
  for (const x of [37, 42, 47, 48, 53, 58]) px(b, x, 27, r[1]);
  rect(b, 32, 30, 4, side - 29, r[1]); rect(b, 60, 30, 4, side - 29, r[1]);
  for (const x of [40, 45, 50, 55]) { px(b, x, 25, r[2]); px(b, x, 26, r[2]); }
  for (let x = 38; x <= 44; x++) px(b, x, 18, r[0]);
  for (let x = 40; x <= 42; x++) px(b, x, 17, r[0]);
  for (let x = 51; x <= 55; x++) px(b, x, 18, r[0]);
}
function himeBack(b, r) {
  ell(b, 48, 30, 18, 17, r[1]); rect(b, 30, 30, 36, 66, r[1]);
  for (const x of [33, 62]) for (let y = 48; y < 94; y++) px(b, x, y, r[2]);
}
function twinBack(b, r) {
  ell(b, 48, 29, 17, 16, r[1]);
  sym(b, [[34, 20], [30, 26], [20, 40], [30, 40], [36, 28]], r[1]);
  symE(b, 24, 44, 7, 9, r[1]); symE(b, 22, 60, 7, 10, r[1]); symE(b, 24, 77, 6, 9, r[1]); symE(b, 27, 90, 4.5, 6, r[1]);
  for (let y = 46; y < 92; y += 1) if (y % 15 < 9) symP(b, 22 + Math.round(2 * Math.sin(y / 6)), y, r[2]);
}
function twinFront(b, r) {
  bangs(b, r, 40);
  const T = R.white;
  withOutline(b, t => { symE(t, 29.5, 21, 2.5, 2, T[1]); symE(t, 34.5, 21, 2.5, 2, T[1]); symP(t, 31, 21, T[3]); symP(t, 32, 21, T[3]); }, T[4]);
}
function curlsBack(b, r) {
  ell(b, 48, 30, 18, 17, r[1]); rect(b, 31, 30, 34, 30, r[1]);
  for (let i = 0; i < 5; i++) {
    const y = 48 + i * 10, dx = i % 2 ? 1 : 0;
    symE(b, 30.5 + dx, y, 5.5, 6.2, r[1]);
    for (let k = -2; k <= 2; k++) symP(b, 30 + dx + k, y + Math.abs(k) - 1, r[2]);
  }
}
function curlsFront(b, r) {
  bangs(b, r, 36);
  symE(b, 33, 40, 3, 4.5, r[1]); symE(b, 33.5, 47, 2.5, 3.5, r[1]);
  symP(b, 33, 41, r[2]); symP(b, 34, 48, r[2]);
}

// A chin-length bob that curls in at the ends.
function bobBack(b, r) {
  ell(b, 48, 30, 18.5, 17, r[1]);
  sym(b, [[48, 30], [29.5, 30], [29, 43], [31, 48], [37, 49.5], [48, 49.5]], r[1]);
  for (const y of [38, 39, 40, 41, 42, 43, 44]) symP(b, 32, y, r[2]);
}
// Long hair with two buns on top.
function bunsBack(b, r) {
  ell(b, 48, 30, 18, 17, r[1]); rect(b, 31, 30, 34, 54, r[1]);
  for (const x of [34, 61]) for (let y = 48; y < 82; y++) px(b, x, y, r[2]);
}
function bunsFront(b, r) {
  bangs(b, r, 42);
  withOutline(b, t => {
    symE(t, 34, 12, 6, 5.5, r[1]);
    for (const [x, y] of [[32, 10], [33, 10], [34, 11], [35, 12], [34, 13], [33, 14]]) symP(t, x, y, r[2]);
    symP(t, 31, 9, r[0]); symP(t, 32, 9, r[0]);
  }, r[4]);
}

/* ---------- Headwear ---------- */
function headbow(b, r) {
  symE(b, 39.5, 13, 8, 5.5, r[1]);
  for (const [x, y] of [[34, 13], [35, 14], [36, 15], [41, 11], [42, 12]]) symP(b, x, y, r[2]);
  ell(b, 48, 14, 3.2, 3.6, r[2]); px(b, 47, 13, r[1]);
}
function bunnyEars(b, r, c) {
  const inner = (c.way === 'pink' ? R.white : R.pink)[1];
  sym(b, [[38, 17], [43, 17], [44, 4], [42, 0], [39.5, 1], [37.5, 6]], r[1]);
  sym(b, [[40, 15], [42, 15], [42.5, 5], [41, 2.5], [40, 5]], inner);
  for (let x = 33; x <= 62; x++) {
    const dx = (x + .5 - 48) / 16.5; if (Math.abs(dx) >= 1) continue;
    const y = Math.round(28 - 14.5 * Math.sqrt(1 - dx * dx)) + 2;
    px(b, x, y, r[2]); px(b, x, y + 1, r[2]);
  }
}
function crown(b, r) {
  rect(b, 42, 10, 12, 3, r[1]);
  for (const [x, h] of [[42, 3], [45, 2], [47, 4], [48, 4], [50, 2], [53, 3]]) for (let k = 1; k <= h; k++) px(b, x, 10 - k, r[1]);
  px(b, 44, 11, R.pink[2]); px(b, 51, 11, R.pink[2]); px(b, 47, 11, R.sax[2]); px(b, 48, 11, R.sax[2]);
}

/* ---------- Tops ---------- */
function blouseTorso(b, r, c) {
  sym(b, [[48, 45], [44.5, 45], [44, 48], [38.5, 51], [40.5, 63], [40, 72], [48, 72]], r[1]);
  symE(b, 44.5, 48.5, 4.5, 2.8, r[3]); symE(b, 44.5, 48, 3.6, 2.1, r[0]);
  const a = c.way === 'black' ? R.wine : R.pink;
  rect(b, 46, 50, 4, 2, a[2]); px(b, 47, 50, a[3]); px(b, 48, 50, a[3]); symP(b, 46, 52, a[2]);
  for (let y = 55; y < 72; y += 4) { px(b, 47, y, r[3]); px(b, 48, y, r[3]); }
}
function puffSleeves(b, r) {
  symE(b, 36.5, 54, 5.5, 5, r[1]);
  rowEach(b, 57, x => px(b, x, 57, r[2]));
  for (let x = 32; x <= 41; x += 2) if (get(b, x, 58)) symP(b, x, 59, r[0]);
}
function longSleeves(b, r) {
  sym(b, [[39.5, 49], [34.5, 51], [27.5, 81], [34, 82], [40, 58]], r[1]);
  symE(b, 36, 54, 5, 5, r[1]);
  symE(b, 30.5, 82.5, 4.5, 2.2, r[0]);
  for (const x of [27, 29, 31, 33]) symP(b, x, 85, r[0]);
}

/* ---------- Dresses ---------- */
const FOLDS = [28, 36, 44, 51, 59, 67];
const skirtShape = (b, col, hem = 106) => sym(b, [[48, 66], [42, 66], [33, 74], [27, 84], [24, 96], [22.5, hem], [48, hem]], col);
function skirtDetail(b, r, tierY) {
  rowEach(b, tierY, (x, col) => { if (col === r[1]) px(b, x, tierY, r[3]); });
  for (const fx of FOLDS) for (let y = tierY + 3; y < 106; y++) if (get(b, fx, y) === r[1]) px(b, fx, y, r[2]);
}
function lace(b, x0, x1, y, L) {
  for (let x = x0; x <= x1; x++) { px(b, x, y, L[1]); px(b, x, y + 1, L[1]); }
  for (let x = x0; x + 2 <= x1; x += 4) {
    px(b, x, y + 2, L[1]); px(b, x + 1, y + 2, L[1]); px(b, x + 2, y + 2, L[1]); px(b, x + 1, y + 3, L[1]); px(b, x + 1, y + 1, L[3]);
  }
}
function bow(b, cx, cy, br) {
  ell(b, cx - 4, cy, 3.5, 2.5, br[1]); ell(b, cx + 4, cy, 3.5, 2.5, br[1]);
  px(b, cx - 5, cy, br[2]); px(b, cx + 4, cy, br[2]); rect(b, cx - 1, cy - 1, 2, 3, br[2]);
  poly(b, [[cx - 1, cy + 1], [cx, cy + 1], [cx - 3, cy + 8], [cx - 5, cy + 7]], br[1]);
  poly(b, [[cx, cy + 1], [cx + 1, cy + 1], [cx + 5, cy + 7], [cx + 3, cy + 8]], br[1]);
}
const jsk = motif => (b, r) => {
  skirtShape(b, r[1]);
  sym(b, [[48, 55], [41, 55], [41.5, 68], [48, 68]], r[1]);
  rect(b, 42, 46, 2, 10, r[1]); rect(b, 52, 46, 2, 10, r[1]);
  for (const y of [59, 62, 65]) for (let x = 42; x <= 53; x += 2) if (get(b, x, y) === r[1]) px(b, x, y, r[2]);
  pattern(b, MOTIF[motif], { x: r[0] }, { sx: 8, sy: 7, oy: 73, only: r[1] });
  skirtDetail(b, r, 91);
  for (let x = 41; x <= 54; x++) px(b, x, 55, R.white[1]);
  for (let x = 41; x <= 54; x += 2) px(b, x, 56, R.white[1]);
  lace(b, 22, 73, 106, R.white);
  withOutline(b, t => bow(t, 48, 67, R.white), R.white[3]);
};
function op(b, r) {
  skirtShape(b, r[1]);
  sym(b, [[48, 45], [44.5, 45], [44, 48], [38.5, 51], [40.5, 63], [41.5, 68], [48, 68]], r[1]);
  const W = R.white;
  symE(b, 44.5, 48.5, 4.5, 2.8, W[3]); symE(b, 44.5, 48, 3.6, 2.1, W[1]);
  for (let y = 54; y < 66; y += 4) { px(b, 47, y, W[1]); px(b, 48, y, W[1]); }
  pattern(b, MOTIF.straw, { x: R.red[2], g: R.mint[3] }, { sx: 9, sy: 8, oy: 52, only: r[1] });
  skirtDetail(b, r, 91);
  lace(b, 22, 73, 106, W);
  withOutline(b, t => bow(t, 48, 67, R.red), R.red[4]);
}
function opSleeves(b, r) {
  symE(b, 36.5, 54, 5.5, 5, r[1]);
  rowEach(b, 57, x => px(b, x, 57, R.white[1]));
  rowEach(b, 58, x => { if (x % 2 === 0) px(b, x, 58, R.white[1]); });
}
function tieredSkirt(b, r) {
  skirtShape(b, r[1]);
  rect(b, 41, 64, 14, 4, r[2]);
  for (const ty of [80, 93]) rowEach(b, ty, (x, col) => { if (col === r[1]) { px(b, x, ty, R.white[1]); if (x % 2 === 0) px(b, x, ty + 1, R.white[1]); } });
  for (const fx of FOLDS) for (let y = 96; y < 106; y++) if (get(b, fx, y) === r[1]) px(b, fx, y, r[2]);
  lace(b, 22, 73, 106, R.white);
  withOutline(b, t => bow(t, 48, 66, R.white), R.white[3]);
}

/* ---------- Socks ---------- */
const legEdge = y => { const t = (y - 78) / 56; return [41 + 2 * t, 47.5 - .5 * t]; };
function sockShape(b, col, y0, y1) {
  const [o0, i0] = legEdge(y0), [o1, i1] = legEdge(y1);
  sym(b, [[o0 - .7, y0], [i0 + .3, y0], [i1 + .3, y1], [o1 - .7, y1]], col);
  symE(b, 44.5, 136.5, 3.9, 2.9, col);
}
function otk(b, r, c) {
  sockShape(b, r[1], 99, 135);
  rowEach(b, 99, x => px(b, x, 99, r[0]));
  rowEach(b, 100, x => px(b, x, 100, x % 2 ? r[2] : r[0]));
  rowEach(b, 101, x => { if (x % 2 === 0) px(b, x, 101, r[0]); });
  const a = accentFor(c.way)[2];
  for (const [x, y] of [[41, 103], [41, 104], [42, 104], [43, 104], [43, 103], [42, 105]]) symP(b, x, y, a);
}
function ankle(b, r) {
  sockShape(b, r[1], 127, 135);
  symE(b, 44.5, 126.5, 4.5, 1.8, r[0]);
  for (let x = 40; x <= 49; x += 2) symP(b, x, 128, r[0]);
}
function tights(b, r, c) {
  sockShape(b, r[1], 78, 135);
  pattern(b, MOTIF.heart, { x: c.way === 'black' ? r[0] : r[3] }, { sx: 6, sy: 8, oy: 84, only: r[1] });
}

/* ---------- Shoes ---------- */
function teaShoes(b, r, c) {
  symE(b, 44.5, 137, 4.3, 3, r[1]);
  rowEach(b, 139, x => px(b, x, 139, r[3]));
  for (let x = 41; x <= 47; x++) if (get(b, x, 135)) symP(b, x, 135, r[3]);
  const a = accentFor(c.way)[1];
  for (const [x, y] of [[43, 137], [45, 137], [44, 138]]) symP(b, x, y, a);
}
function rhsShoes(b, r) {
  symE(b, 44.5, 135.5, 4.2, 2.6, r[1]);
  rect(b, 41, 138, 7, 3, r[2]); rect(b, 48, 138, 7, 3, r[2]);
  for (let x = 41; x <= 47; x++) if (get(b, x, 134)) symP(b, x, 134, r[3]);
  symP(b, 43, 139, r[0]); symP(b, 45, 139, r[0]);
}

/* ---------- Bags ---------- */
function bunnyBag(b, r, c) {
  const inner = (c.way === 'pink' ? R.white : R.pink)[1];
  ell(b, 63.5, 87, 1.8, 5, r[1]); ell(b, 69.5, 87, 1.8, 5, r[1]);
  for (let y = 85; y <= 89; y++) { px(b, 63, y, inner); px(b, 69, y, inner); }
  ell(b, 66.5, 96, 6.5, 5.5, r[1]);
  px(b, 64, 96, FACE.d); px(b, 69, 96, FACE.d);
  px(b, 66, 98, R.pink[3]); px(b, 67, 98, R.pink[3]);
  px(b, 62, 98, R.pink[1]); px(b, 71, 98, R.pink[1]);
}
function heartBag(b, r) {
  for (let y = 88; y <= 91; y++) px(b, 66, y, R.gold[3]);
  ell(b, 64.5, 95, 3.2, 3, r[1]); ell(b, 68.5, 95, 3.2, 3, r[1]);
  poly(b, [[61.3, 95.5], [71.7, 95.5], [66.5, 102.5]], r[1]);
  px(b, 66, 93, R.gold[1]); px(b, 67, 93, R.gold[1]);
}

/* ---------- Wardrobe (sample pieces) ---------- */
let CATS = [
  { id: 'dress', label: 'Dresses', icon: 'dress' }, { id: 'top', label: 'Tops', icon: 'top' }, { id: 'legs', label: 'Socks', icon: 'sock' },
  { id: 'shoes', label: 'Shoes', icon: 'shoe' }, { id: 'head', label: 'Bows and headwear', icon: 'bow' }, { id: 'hair', label: 'Wigs', icon: 'wig' }, { id: 'bag', label: 'Bags', icon: 'bag' },
];
const ITEMS = [
  { id: 'bunnyjsk', cat: 'dress', name: 'Bunny print JSK', ways: ['pink', 'sax', 'lav', 'mint'], parts: { dress: jsk('bunny') } },
  { id: 'heartjsk', cat: 'dress', name: 'Heart print JSK', ways: ['berry', 'lav', 'sax'], parts: { dress: jsk('heart') }, isNew: true },
  { id: 'strawop', cat: 'dress', name: 'Strawberry OP', ways: ['pink', 'ivory'], occupies: ['top'], parts: { dress: op, sleeves: opSleeves } },
  { id: 'tiered', cat: 'dress', name: 'Tiered lace skirt', ways: ['lav', 'pink', 'sax', 'black'], parts: { dress: tieredSkirt } },
  { id: 'gothjsk', cat: 'dress', name: 'Rose cross JSK', ways: ['black', 'wine'], parts: { dress: jsk('cross') }, wish: true },
  { id: 'puff', cat: 'top', name: 'Puff sleeve blouse', ways: ['white', 'ivory', 'black'], parts: { top: blouseTorso, sleeves: puffSleeves } },
  { id: 'ruffle', cat: 'top', name: 'Ruffle cuff blouse', ways: ['white', 'ivory', 'black'], parts: { top: blouseTorso, sleeves: longSleeves } },
  { id: 'otk', cat: 'legs', name: 'Lace OTK socks', ways: ['white', 'pink', 'black', 'sax'], parts: { legs: otk } },
  { id: 'ankle', cat: 'legs', name: 'Frilly ankle socks', ways: ['white', 'pink', 'lav'], parts: { legs: ankle } },
  { id: 'tights', cat: 'legs', name: 'Heart tights', ways: ['white', 'pink', 'black'], parts: { legs: tights } },
  { id: 'tea', cat: 'shoes', name: 'Tea party shoes', ways: ['pink', 'white', 'black', 'sax'], parts: { shoes: teaShoes } },
  { id: 'rhs', cat: 'shoes', name: 'Rocking horse shoes', ways: ['black', 'pink', 'white'], parts: { shoes: rhsShoes }, wish: true },
  { id: 'headbow', cat: 'head', name: 'Big head bow', ways: ['pink', 'sax', 'white', 'black'], parts: { head: headbow } },
  { id: 'ears', cat: 'head', name: 'Bunny ear band', ways: ['white', 'pink', 'black'], parts: { head: bunnyEars }, isNew: true },
  { id: 'crown', cat: 'head', name: 'Mini crown', ways: ['gold', 'white'], parts: { head: crown } },
  { id: 'hime', cat: 'hair', name: 'Hime cut', ways: ['dark', 'choco', 'blonde', 'berry', 'black'], parts: { hairBack: himeBack, hairFront: (b, r) => bangs(b, r, 46) } },
  { id: 'twin', cat: 'hair', name: 'Twin tail wig', ways: ['berry', 'blonde', 'lav', 'choco'], parts: { hairBack: twinBack, hairFront: twinFront } },
  { id: 'bob', cat: 'hair', name: 'Bob wig', ways: ['dark', 'blonde', 'berry', 'lav'], parts: { hairBack: bobBack, hairFront: (b, r) => bangs(b, r, 44) } },
  { id: 'buns', cat: 'hair', name: 'Twin bun wig', ways: ['berry', 'dark', 'blonde', 'sax'], parts: { hairBack: bunsBack, hairFront: bunsFront } },
  { id: 'curls', cat: 'hair', name: 'Princess curls', ways: ['blonde', 'choco', 'sax', 'white'], parts: { hairBack: curlsBack, hairFront: curlsFront } },
  { id: 'bunnybag', cat: 'bag', name: 'Bunny face bag', ways: ['white', 'pink', 'black'], parts: { bag: bunnyBag } },
  { id: 'heartbag', cat: 'bag', name: 'Heart purse', ways: ['pink', 'lav', 'black'], parts: { bag: heartBag } },
];
// Her real pieces come first. Of the drawn sample pieces only the wigs stay,
// until she has wigs of her own. Each real piece has a single "colourway",
// its photo, and a layer per slot it covers (a top has body and sleeves).
const SAMPLE_WIGS = ITEMS.splice(0).filter(i => i.cat === 'hair');
for (const p of pieces) ITEMS.push({ id: p.id, cat: p.slot, name: p.name, ways: ['photo'], real: true, parts: Object.fromEntries(Object.keys(p.layers).map(z => [z, true])) });
ITEMS.push(...SAMPLE_WIGS);
CATS = CATS.filter(c => ITEMS.some(i => i.cat === c.id));
// The wardrobe's tabs: one per kind of piece she has, then her saved outfits.
const TABS = [...CATS, { id: 'saved', label: 'Saved outfits', icon: 'heart' }];
const BASE = { id: 'base', parts: { body: drawBody, arms: drawArms } };
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
// Back to front. Arms sit over the skirt, sleeves over the arms.
const Z = ['hairBack', 'body', 'legs', 'shoes', 'top', 'dress', 'arms', 'sleeves', 'hairFront', 'head', 'bag'];

/* ---------- Part cache ---------- */
const RGB = {};
const rgb = h => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const partCache = new Map();
function getPart(item, way, part, blink = false) {
  const key = `${item.id}|${way}|${part}|${blink ? 1 : 0}`;
  let p = partCache.get(key);
  if (p) return p;
  const r = R[way], b = buf();
  item.parts[part](b, r, { way, blink });
  shade(b, r); outline(b, r[4]);
  const xs = [], ys = [], cs = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.d[y * b.w + x]; if (c) { xs.push(x); ys.push(y); cs.push(...rgb(c)); } }
  p = { b, xs, ys, cs, n: xs.length };
  partCache.set(key, p);
  return p;
}
// Real pieces arrive as 192 × 288 image data and go straight into the cache.
// Pieces made before the switch to double resolution (96 × 144) are scaled up.
for (const p of pieces) for (const [z, img] of Object.entries(p.layers)) {
  const b = buf(), f = Math.round(b.w / img.width), xs = [], ys = [], cs = [];
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i + 3] < 128) continue;
    const sx = (i / 4) % img.width, sy = Math.floor(i / 4 / img.width);
    const hex = '#' + [0, 1, 2].map(k => img.data[i + k].toString(16).padStart(2, '0')).join('');
    for (let j = 0; j < f; j++) for (let k = 0; k < f; k++) {
      const x = sx * f + k, y = sy * f + j;
      b.d[y * b.w + x] = hex;
      xs.push(x); ys.push(y); cs.push(img.data[i], img.data[i + 1], img.data[i + 2]);
    }
  }
  partCache.set(`${p.id}|photo|${z}|0`, { b, xs, ys, cs, n: xs.length });
}
const compCache = new Map();
function composite(item, way) {
  const key = item.id + '|' + way;
  if (compCache.has(key)) return compCache.get(key);
  const b = buf();
  for (const z of Z) if (item.parts[z]) merge(b, getPart(item, way, z).b);
  let x0 = b.w, y0 = b.h, x1 = 0, y1 = 0;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const out = { b, bb: { x0, y0, x1, y1 } };
  compCache.set(key, out);
  return out;
}
const DPR = () => window.devicePixelRatio || 1;
function bufCanvas(b, bb, max) {
  const w = bb.x1 - bb.x0 + 1, h = bb.y1 - bb.y0 + 1;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = b.d[(y + bb.y0) * b.w + x + bb.x0]; if (!c) continue;
    const [r, gg, bl] = rgb(c), k = (y * w + x) * 4;
    im.data[k] = r; im.data[k + 1] = gg; im.data[k + 2] = bl; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // Always fits inside max × max CSS pixels (and never more than 4× up).
  // Shrunk pictures are smoothed so whole rows of pixels don't vanish.
  const k = Math.min(4, max / Math.max(w, h));
  cv.style.width = (w * k) + 'px'; cv.style.height = (h * k) + 'px';
  cv.style.imageRendering = k * DPR() < 1 ? 'auto' : 'pixelated';
  return cv;
}
const thumb = (item, way, max) => { const { b, bb } = composite(item, way); return bufCanvas(b, bb, max); };

/* ---------- Scenes ---------- */
function drawObj(b, fn, oc) { const t = buf(b.w / S, b.h / S); fn(t); if (oc) outline(t, oc); merge(b, t); }
function bands(b, list, yEnd) {
  for (let y = 0; y < yEnd; y++) {
    let c = list[0][1]; for (const [y0, cc] of list) if (y >= y0) c = cc;
    for (let x = 0; x < SW; x++) {
      let cc = c;
      for (let k = 1; k < list.length; k++) {
        if (y === list[k][0] - 1 && (x + y) % 2 === 0) cc = list[k][1];
        if (y === list[k][0] && (x + y) % 2 === 0) cc = list[k - 1][1];
      }
      px(b, x, y, cc);
    }
  }
}
function bunnyShadows() {}

/* ---------- Her bunnies ---------- */
const BEIGE = ['#f8ecd0', '#e8d0a0', '#c8a878', '#a07850', '#604028'];
const finish = (b, r) => { shade(b, r); outline(b, r[4]); return b; };
function compileAt(b, ox, oy) {
  const xs = [], ys = [], cs = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.d[y * b.w + x]; if (c) { xs.push(x + ox); ys.push(y + oy); cs.push(...rgb(c)); } }
  return { xs, ys, cs, n: xs.length };
}
// White mini lop, sitting to her left and facing her.
function miniLop() {
  const W = R.white, b = buf(28, 22);
  ell(b, 2.5, 12, 2, 2, W[1]);
  ell(b, 10, 14, 8.5, 6, W[1]);
  ell(b, 19, 10, 5.5, 5, W[1]);
  ell(b, 19, 19.5, 3, 1.3, W[1]);
  finish(b, W);
  withOutline(b, t => ell(t, 16.5, 12, 2.6, 5.5, '#f2e6ec'), W[4]);
  px(b, 21, 9, FACE.d); px(b, 21, 10, FACE.d);
  px(b, 24, 11, R.pink[2]);
  px(b, 22, 13, '#f8c8d4');
  return b;
}
// Brown and beige lionhead, sitting to her right and facing her.
function lionhead() {
  const C = R.choco, mane = buf(28, 24), b = buf(28, 24);
  ell(mane, 9, 11, 7.5, 7, BEIGE[1]);
  for (const [x, y] of [[2, 8], [3, 5], [6, 4], [12, 4], [15, 6], [16, 10], [15, 16], [3, 15]]) ell(mane, x, y, 1.7, 1.7, BEIGE[1]);
  ell(mane, 26, 15, 2, 2, BEIGE[1]);
  finish(mane, BEIGE);
  ell(b, 17, 16, 8.5, 6, C[1]);
  poly(b, [[6, 9], [8.5, 9], [7.5, 3.5]], C[1]); poly(b, [[9, 9], [11.5, 9], [11, 4]], C[1]);
  ell(b, 8, 12, 5, 4.5, C[1]);
  ell(b, 9, 22, 3, 1.3, C[1]);
  finish(b, C);
  merge(mane, b);
  ell(mane, 11.5, 18, 2.2, 2.5, BEIGE[1]);
  ell(mane, 4.5, 14, 1.8, 1.3, BEIGE[0]);
  px(mane, 6, 11, FACE.d); px(mane, 6, 12, FACE.d);
  px(mane, 3, 13, R.pink[2]);
  return mane;
}
// Bunnies are hidden for now. To bring them back, blit these in draw() and restore their shadows in bunnyShadows().
const BUNNIES = [compileAt(miniLop(), 27 * S, 133 * S), compileAt(lionhead(), 77 * S, 131 * S)];

function checkerFloor(b, a, c) { for (let y = 118; y < SH; y++) for (let x = 0; x < SW; x++) px(b, x, y, (((x >> 3) + ((y - 118) >> 3)) & 1) ? a : c); }
function sceneParlour() {
  const b = buf(SW, SH);
  for (let y = 0; y < 118; y++) for (let x = 0; x < SW; x++) px(b, x, y, (x % 8) < 4 ? '#fbd8e8' : '#fff0f6');
  for (let y = 16, row = 0; y < 96; y += 12, row++) for (let x = 4 + (row % 2) * 8; x < SW; x += 16) stamp(b, MOTIF.heart, { x: '#f2b2cd' }, x, y);
  for (let x = 0; x < SW; x++) { px(b, x, 99, '#d890b0'); px(b, x, 100, '#fff6fa'); px(b, x, 101, '#fff6fa'); px(b, x, 102, '#d890b0'); }
  for (let y = 103; y < 116; y++) for (let x = 0; x < SW; x++) px(b, x, y, '#f6c4da');
  for (let x = 4; x < SW; x += 16) {
    for (let y = 105; y <= 112; y++) { px(b, x, y, '#e4a2c0'); px(b, x + 11, y, '#fff0f6'); }
    for (let i = x; i <= x + 11; i++) { px(b, i, 105, '#e4a2c0'); px(b, i, 112, '#fff0f6'); }
  }
  for (let x = 0; x < SW; x++) { px(b, x, 116, '#c87098'); px(b, x, 117, '#b05880'); }
  checkerFloor(b, '#f8c0d8', '#fff2f7');
  ell(b, 64, 150, 40, 9, '#a890d8'); ell(b, 64, 150, 38, 8, '#d8c8f4'); ell(b, 64, 150, 32, 6, '#e8dcf8');
  ell(b, 64, 152, 17, 2.5, '#b8a4e4'); bunnyShadows(b, '#b8a4e4');
  return b;
}
function sceneGarden() {
  const b = buf(SW, SH);
  bands(b, [[0, '#a8d4f4'], [24, '#bcdff8'], [46, '#d4ecfa']], 112);
  drawObj(b, t => { ell(t, 22, 18, 10, 4.5, '#ffffff'); ell(t, 30, 15, 7, 5, '#ffffff'); ell(t, 98, 30, 11, 4, '#ffffff'); ell(t, 105, 27, 6, 4.5, '#ffffff'); }, '#d8ecf8');
  drawObj(b, t => { for (let x = -4; x < 136; x += 11) ell(t, x, 68, 7.5, 6, '#7cc48c'); rect(t, 0, 68, SW, 44, '#7cc48c'); }, '#4f9466');
  for (let y = 60; y < 112; y++) for (let x = 0; x < SW; x++) {
    if (get(b, x, y) !== '#7cc48c') continue;
    if ((x * 7 + y * 13) % 17 === 0) px(b, x, y, '#5ea878'); else if ((x * 5 + y * 11) % 23 === 0) px(b, x, y, '#a0dca8');
  }
  for (let i = 0; i < 24; i++) {
    const x = (i * 41 + 7) % 122 + 2, y = 72 + ((i * 29) % 34);
    const white = i % 3 === 0;
    stamp(b, ['.x.', 'xox', '.x.'], { x: white ? '#ffffff' : '#f088b8', o: white ? '#f0c8d8' : '#d04888' }, x, y);
  }
  for (let y = 112; y < SH; y++) for (let x = 0; x < SW; x++) {
    const band = ((y - 112) >> 2) & 1, edge = (y - 112) % 4 === 0 && (x + y) % 2 === 0;
    px(b, x, y, (band ^ (edge ? 1 : 0)) ? '#9ad08a' : '#a8dc98');
  }
  for (let i = 0; i < 18; i++) px(b, (i * 37 + 3) % SW, 116 + (i * 23) % 42, ['#ffffff', '#f8b8d8', '#f8e080'][i % 3]);
  ell(b, 64, 152, 17, 2.5, '#80bc78'); bunnyShadows(b, '#80bc78');
  return b;
}
function sceneNight() {
  const b = buf(SW, SH);
  bands(b, [[0, '#2a1e4e'], [34, '#36286a'], [70, '#46367e']], 118);
  for (let i = 0; i < 42; i++) px(b, (i * 53 + 11) % SW, (i * 37 + 5) % 92, i % 4 ? '#ffffff' : '#f8e8a8');
  for (const [x, y] of [[20, 14], [70, 8], [44, 40]]) { px(b, x, y, '#ffffff'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(b, x + dx, y + dy, '#c8b8f0'); }
  drawObj(b, t => { ell(t, 102, 24, 10, 10, '#f8f0c8'); ell(t, 98, 21, 2, 2, '#e8dca8'); ell(t, 105, 28, 1.6, 1.6, '#e8dca8'); }, '#a898d8');
  const S = '#21173f';
  rect(b, 0, 96, SW, 14, S);
  rect(b, 4, 80, 12, 16, S); poly(b, [[2, 80], [18, 80], [10, 68]], S);
  rect(b, 110, 84, 14, 12, S); poly(b, [[108, 84], [126, 84], [117, 72]], S);
  for (const [x, y] of [[8, 85], [12, 85], [114, 88], [119, 88], [26, 100], [96, 101]]) rect(b, x, y, 2, 3, '#f8d860');
  for (let x = 0; x < SW; x++) { px(b, x, 109, '#b8a8e0'); px(b, x, 110, '#9888cc'); }
  for (let x = 2; x < SW; x += 8) rect(b, x, 111, 3, 7, '#9888cc');
  checkerFloor(b, '#584a92', '#6a5caa');
  ell(b, 64, 152, 17, 2.5, '#3e3274'); bunnyShadows(b, '#3e3274');
  return b;
}
const SCENES = [
  { name: 'Rose parlour', make: sceneParlour },
  { name: 'Tea garden', make: sceneGarden },
  { name: 'Moonlit terrace', make: sceneNight },
].map(s => {
  const b = s.make(), data = new Uint8ClampedArray(b.w * b.h * 4);
  for (let i = 0; i < b.d.length; i++) { const [r, g, bl] = rgb(b.d[i] || '#000000'); data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = bl; data[i * 4 + 3] = 255; }
  return { name: s.name, data };
});

const icon = (name, size) => iconCanvas(name, size);

/* ---------- State ---------- */
const state = {
  tab: CATS[0].id, scene: 0, sound: true, last: {}, outfits,
  // She starts in the first wig plus her first dress and top, if she has them.
  eq: Object.fromEntries(['hair', 'dress', 'top'].map(c => ITEMS.find(i => i.cat === c)).filter(Boolean).map(i => [i.cat, { id: i.id, way: i.ways[0] }])),
  ways: {},
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
function el(tag, attrs = {}, ...kids) { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k === 'class' ? n.className = v : n.setAttribute(k, v); n.append(...kids); return n; }
const wayOf = item => state.ways[item.id] || (state.eq[item.cat]?.id === item.id ? state.eq[item.cat].way : item.ways[0]);

/* ---------- Sound ---------- */
let ac = null;
function blip(notes, step = .06) {
  if (!state.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime + .01;
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * step;
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .14);
    });
  } catch (e) {}
}
const SFX = { on: [1319, 1568, 2093], off: [784, 523], tap: [1046], surprise: [1046, 1319, 1568, 2093, 1568, 2093, 2637], save: [1568, 2093, 2637] };

/* ---------- Game screen ---------- */
// The scene is drawn at 128×160 (×2 real pixels), then cropped tight around
// the doll so she fills the screen. Everything below is in real pixels.
const VX = 12, VY = 8, VW = 104, VH = 150, RW = SW * S, RH = SH * S;
const sceneCv = $('#scene');
sceneCv.width = VW * S; sceneCv.height = VH * S;
const sctx = sceneCv.getContext('2d'), frame = sctx.createImageData(VW * S, VH * S), full = new Uint8ClampedArray(RW * RH * 4);
let sparks = [], blinking = false, bobUp = false, dirty = true;
function blit(d, p, ox, oy) {
  for (let i = 0; i < p.n; i++) {
    const x = p.xs[i] + ox, y = p.ys[i] + oy;
    if (x < 0 || y < 0 || x >= RW || y >= RH) continue;
    const k = (y * RW + x) * 4;
    d[k] = p.cs[i * 3]; d[k + 1] = p.cs[i * 3 + 1]; d[k + 2] = p.cs[i * 3 + 2]; d[k + 3] = 255;
  }
}
function put(d, x, y, c) { if (x < 0 || y < 0 || x >= RW || y >= RH) return; const [r, g, b] = rgb(c), k = (y * RW + x) * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; }
const DOLL_X = 16 * S, DOLL_Y = 12 * S;
function draw() {
  const d = full;
  d.set(SCENES[state.scene].data);
  const ox = DOLL_X, oy = DOLL_Y - (bobUp ? S : 0);
  for (const z of Z) {
    if (BASE.parts[z]) blit(d, getPart(BASE, 'skin', z, z === 'body' && blinking), ox, oy);
    for (const cat of CATS) {
      const e = state.eq[cat.id]; if (!e) continue;
      const it = byId[e.id]; if (it.parts[z]) blit(d, getPart(it, e.way, z), ox, oy);
    }
  }
  for (const s of sparks) {
    if (s.age < 0) continue;
    const r = [0, 1, 2, 1, 0][s.age] * S;
    put(d, s.x, s.y, '#fff8c8');
    for (let k = 1; k <= r; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(d, s.x + dx * k, s.y + dy * k, '#ffffff');
  }
  const cx = VX * S, cy = VY * S, cw = VW * S;
  for (let y = 0; y < VH * S; y++) frame.data.set(d.subarray(((y + cy) * RW + cx) * 4, ((y + cy) * RW + cx + cw) * 4), y * cw * 4);
  sctx.putImageData(frame, 0, 0);
}
function sparkle(item, way, count = 6) {
  if (reduced) return;
  const { bb } = composite(item, way);
  for (let i = 0; i < count; i++) sparks.push({
    x: DOLL_X + Math.round(bb.x0 + Math.random() * (bb.x1 - bb.x0)),
    y: DOLL_Y + Math.round(bb.y0 + Math.random() * (bb.y1 - bb.y0)),
    age: -Math.floor(Math.random() * 4),
  });
  dirty = true;
}
let lastT = 0, nextBlink = 2400, blinkEnd = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - lastT < 90) return;
  lastT = t;
  if (t > nextBlink) { blinkEnd = t + 150; nextBlink = t + 2600 + Math.random() * 2600; }
  const b = t < blinkEnd, bob = !reduced && Math.floor(t / 700) % 2 === 1;
  if (b !== blinking || bob !== bobUp || sparks.length) dirty = true;
  blinking = b; bobUp = bob;
  if (dirty) { draw(); dirty = false; }
  sparks.forEach(s => s.age++); sparks = sparks.filter(s => s.age <= 4);
}
// Fill the space. Scaling only in whole device pixels per art pixel left up
// to a third of the screen empty at double resolution; at this size the tiny
// unevenness of in-between scales isn't visible.
function fit() {
  const st = $('#stage').getBoundingClientRect();
  const k = Math.min((st.width - 10) / sceneCv.width, (st.height - 10) / sceneCv.height);
  sceneCv.style.width = Math.floor(sceneCv.width * k) + 'px'; sceneCv.style.height = Math.floor(sceneCv.height * k) + 'px';
}

/* ---------- Toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.hidden = true; void t.offsetWidth;
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 1900);
}

/* ---------- Dressing ---------- */
function equip(item, way) {
  let note = '';
  for (const c of item.occupies || []) if (state.eq[c]) { note = `Took off the ${byId[state.eq[c].id].name}`; state.eq[c] = null; }
  for (const [c, e] of Object.entries(state.eq)) {
    if (!e || c === item.cat) continue;
    const it = byId[e.id];
    if ((it.occupies || []).includes(item.cat)) { note = `Took off the ${it.name}`; state.eq[c] = null; }
  }
  state.eq[item.cat] = { id: item.id, way };
  state.ways[item.id] = way;
  sparkle(item, way); blip(SFX.on);
  if (note) toast(note);
}
function tapItem(item) {
  state.last[item.cat] = item.id;
  const cur = state.eq[item.cat];
  if (cur && cur.id === item.id) {
    if (item.cat === 'hair') { toast('She needs a wig on!'); blip(SFX.tap); return; }
    state.eq[item.cat] = null; blip(SFX.off);
  } else equip(item, wayOf(item));
  dirty = true; renderDrawer();
}
function setWay(item, way) {
  state.ways[item.id] = way;
  const cur = state.eq[item.cat];
  if (cur && cur.id === item.id) { cur.way = way; sparkle(item, way, 4); blip(SFX.on); }
  else equip(item, way);
  dirty = true; renderDrawer();
}
function surprise() {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const dress = pick(ITEMS.filter(i => i.cat === 'dress')), theme = pick(dress.ways);
  const pickWay = it => it.ways.includes(theme) && Math.random() < .6 ? theme : it.ways.includes('white') && Math.random() < .5 ? 'white' : pick(it.ways);
  const chance = { head: .85, bag: .7, legs: .95 };
  for (const cat of CATS) {
    if (cat.id === 'dress') { state.eq.dress = { id: dress.id, way: theme }; continue; }
    if (Math.random() > (chance[cat.id] ?? 1)) { state.eq[cat.id] = null; continue; }
    const it = pick(ITEMS.filter(i => i.cat === cat.id));
    state.eq[cat.id] = { id: it.id, way: pickWay(it) };
  }
  for (const c of dress.occupies || []) state.eq[c] = null;
  for (const e of Object.values(state.eq)) if (e) { state.ways[e.id] = e.way; sparkle(byId[e.id], e.way, 3); }
  blip(SFX.surprise, .05); toast('New coord!');
  dirty = true; renderDrawer();
}

/* ---------- Drawer ---------- */
function renderDrawer() {
  const grid = $('#grid'), keep = grid.dataset.tab === state.tab ? grid.scrollLeft : 0;
  const tabs = $('#tabs'); tabs.innerHTML = '';
  for (const cat of TABS) {
    const btn = el('button', { class: 'tab', role: 'tab', id: 'tab-' + cat.id, 'aria-selected': String(cat.id === state.tab), 'aria-label': cat.label, title: cat.label },
      icon(cat.icon, 26));
    btn.onclick = () => { state.tab = cat.id; blip(SFX.tap); renderDrawer(); };
    tabs.append(btn);
  }

  const box = $('#colours'); box.innerHTML = '';
  if (state.tab === 'saved') return renderSaved(box, grid, keep);
  const e = state.eq[state.tab], cid = e ? e.id : state.last[state.tab], citem = cid && byId[cid];
  if (!citem) box.append(el('span', { class: 'hint' }, 'Tap a piece to try it on'));
  else if (citem.ways.length < 2) box.append(el('span', { class: 'hint' }, citem.name));
  else {
    const way = wayOf(citem);
    for (const w of citem.ways) {
      const chip = el('button', { class: 'chip', 'aria-label': WAYNAME[w], title: WAYNAME[w], 'aria-pressed': String(w === way) });
      chip.style.background = R[w][1];
      chip.onclick = () => setWay(citem, w);
      box.append(chip);
    }
    box.append(el('span', { class: 'way' }, WAYNAME[way]));
  }

  grid.innerHTML = ''; grid.dataset.tab = state.tab;
  grid.setAttribute('aria-labelledby', 'tab-' + state.tab);
  // First tile in every tab: add a new piece.
  grid.append(el('a', { class: 'tile add-tile', href: '/add' }, el('span', { class: 'thumb' }, icon('plus', 30)), el('span', { class: 'name' }, 'Add a piece')));
  for (const item of ITEMS.filter(i => i.cat === state.tab)) {
    const on = state.eq[item.cat]?.id === item.id;
    const t = el('button', { class: 'tile' + (on ? ' on' : '') + (item.wish ? ' wish' : ''), 'aria-pressed': String(on) },
      el('span', { class: 'thumb' }, thumb(item, wayOf(item), 54)), el('span', { class: 'name' }, item.name));
    if (item.isNew) t.append(el('span', { class: 'badge' }, 'NEW'));
    if (item.wish) t.append(el('span', { class: 'badge wish' }, 'WISH'));
    if (on) t.append(el('span', { class: 'worn', 'aria-hidden': 'true' }, icon('heart', 14)));
    t.onclick = () => tapItem(item);
    grid.append(t);
  }
  grid.scrollLeft = keep;
}

/* ---------- Saved outfits ---------- */
// Saved to Supabase, so both phones see the same list.
const outfitName = o => `Coord ${state.outfits.length - state.outfits.indexOf(o)}`;
function outfitThumb(o, max) {
  const b = buf();
  for (const z of Z) {
    if (BASE.parts[z]) merge(b, getPart(BASE, 'skin', z).b);
    for (const e of Object.values(o.eq)) { const it = byId[e.id]; if (it && it.parts[z]) merge(b, getPart(it, e.way, z).b); }
  }
  let x0 = b.w, y0 = b.h, x1 = 0, y1 = 0;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return bufCanvas(b, { x0, y0, x1, y1 }, max);
}
function renderSaved(box, grid, keep) {
  box.append(el('span', { class: 'hint' }, state.outfits.length ? 'Tap an outfit to wear it' : 'Tap the heart at the top to save an outfit'));
  grid.innerHTML = ''; grid.dataset.tab = state.tab;
  grid.setAttribute('aria-labelledby', 'tab-saved');
  for (const o of state.outfits) {
    const name = outfitName(o);
    const wear = el('button', { class: 'wear', 'aria-label': `Wear ${name}` }, el('span', { class: 'thumb' }, outfitThumb(o, 76)), el('span', { class: 'name' }, name));
    const del = el('button', { class: 'del', 'aria-label': `Delete ${name}`, title: `Delete ${name}` }, '×');
    wear.onclick = () => wearOutfit(o);
    del.onclick = () => deleteOutfit(o);
    grid.append(el('div', { class: 'tile outfit' }, wear, del));
  }
  grid.scrollLeft = keep;
}
function wearOutfit(o) {
  const hair = state.eq.hair;
  state.eq = {};
  for (const [cat, e] of Object.entries(o.eq)) if (byId[e.id]) { state.eq[cat] = { ...e }; state.ways[e.id] = e.way; }
  // A piece that has since been deleted is just left off; a wig is a must.
  if (!state.eq.hair) state.eq.hair = hair;
  state.scene = (o.scene ?? 0) % SCENES.length;
  for (const e of Object.values(state.eq)) sparkle(byId[e.id], e.way, 3);
  blip(SFX.surprise, .05); toast(`Wearing ${outfitName(o)}`);
  dirty = true; renderDrawer();
}
async function deleteOutfit(o) {
  const name = outfitName(o);
  if (!confirm(`Delete ${name}?`)) return;
  const res = await fetch(`/api/outfits?id=${encodeURIComponent(o.id)}`, { method: 'DELETE' }).catch(() => null);
  if (!res || !res.ok) return toast(`Couldn't delete ${name}. Try again.`);
  state.outfits = state.outfits.filter(x => x !== o);
  blip(SFX.off); toast(`Deleted ${name}`);
  renderDrawer();
}
async function saveCoord() {
  const res = await fetch('/api/outfits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eq: state.eq, scene: state.scene }) }).catch(() => null);
  const d = res ? await res.json().catch(() => ({})) : {};
  if (!res || !res.ok) return toast(d.error ?? "Couldn't save. Check your signal and try again.");
  state.outfits.unshift(d.outfit);
  blip(SFX.save); toast(`Saved as ${outfitName(d.outfit)} ♡`);
  if (state.tab === 'saved') renderDrawer();
}

/* ---------- The coord card ---------- */
async function showCard() {
  blip(SFX.tap);
  try { await Promise.all([document.fonts.load('700 26px "Pixelify Sans"'), document.fonts.load('600 18px "Pixelify Sans"')]); } catch (e) {}
  draw();
  const order = ['dress', 'top', 'legs', 'shoes', 'head', 'hair', 'bag'];
  const list = order.map(c => state.eq[c]).filter(Boolean).map(e => byId[e.id].real ? byId[e.id].name : `${byId[e.id].name} · ${WAYNAME[e.way]}`);
  const CARD = 4, pad = 24, W = VW * CARD + pad * 2, top = 74, H = top + VH * CARD + 28 + list.length * 28 + 34;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#5a2a48'; g.fillRect(6, 0, W - 12, H); g.fillRect(0, 6, W, H - 12);
  g.fillStyle = '#fff7fb'; g.fillRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#f6a6c9'; g.fillRect(6, 6, W - 12, 52);
  g.fillStyle = '#5a2a48'; g.fillRect(6, 58, W - 12, 3);
  g.font = '700 26px "Pixelify Sans", monospace'; g.textBaseline = 'alphabetic';
  const title = "Today's coord";
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2], [0, 4], [2, 4], [-2, 4]]) { g.fillStyle = '#5a2a48'; g.fillText(title, pad + dx, 42 + dy); }
  g.fillStyle = '#ffffff'; g.fillText(title, pad, 42);
  g.font = '600 16px "Pixelify Sans", monospace'; g.fillStyle = '#5a2a48'; g.textAlign = 'right';
  g.fillText(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), W - pad, 40);
  g.textAlign = 'left';
  g.fillStyle = '#5a2a48'; g.fillRect(pad - 4, top - 4, VW * CARD + 8, VH * CARD + 8);
  g.drawImage(sceneCv, pad, top, VW * CARD, VH * CARD);
  g.font = '600 18px "Pixelify Sans", monospace';
  list.forEach((line, i) => { g.fillStyle = '#d06098'; g.fillText('♡', pad, top + VH * CARD + 40 + i * 28); g.fillStyle = '#5a2a48'; g.fillText(line, pad + 24, top + VH * CARD + 40 + i * 28); });
  g.font = '600 14px "Pixelify Sans", monospace'; g.fillStyle = '#d06098'; g.textAlign = 'right';
  g.fillText("Alex's Closet", W - pad, H - 18);
  $('#cardImg').src = cv.toDataURL('image/png');
  $('#modal').hidden = false; $('#closeModal').focus();
}
const closeCard = () => { $('#modal').hidden = true; $('#photoBtn').focus(); };

/* ---------- Boot ---------- */
function setSoundIcon() { const b = $('#soundBtn'); b.innerHTML = ''; b.append(icon(state.sound ? 'sound' : 'mute', 22)); b.setAttribute('aria-pressed', String(state.sound)); b.setAttribute('aria-label', state.sound ? 'Sound on' : 'Sound off'); }
function start(data) {
  if (data && data.eq) Object.assign(state, { eq: data.eq, ways: data.ways || {}, scene: data.scene || 0, tab: data.tab || 'dress', sound: data.sound !== false });
  for (const e of Object.values(state.eq)) if (e && !state.ways[e.id]) state.ways[e.id] = e.way;

  $('#logo').replaceWith(iconCanvas('bunny', 30));
  $('#sceneBtn').append(icon('scene', 22));
  setSoundIcon();
  $('#surpriseBtn').append(icon('dice', 26));
  $('#saveBtn').append(icon('heart', 26));
  $('#photoBtn').append(icon('camera', 26));

  $('#sceneBtn').onclick = () => { state.scene = (state.scene + 1) % SCENES.length; dirty = true; blip(SFX.tap); toast(SCENES[state.scene].name); };
  $('#soundBtn').onclick = () => { state.sound = !state.sound; setSoundIcon(); blip(SFX.tap); };
  $('#surpriseBtn').onclick = surprise;
  $('#saveBtn').onclick = saveCoord;
  $('#photoBtn').onclick = showCard;
  $('#closeModal').onclick = closeCard;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeCard(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeCard(); });

  renderDrawer();
  fit();
  new ResizeObserver(fit).observe($('#stage'));
  draw();
  requestAnimationFrame(loop);
}

start({});
if (notice) toast(notice);
else if (!pieces.length) toast('Tap "Add a piece" to add her first one');
}
