import { poncho } from "./poncho.js";
import { THREE, INK, canvas, tex, flat, satin, laceTex, mat, mesh, loft, ball, box, bow, spike, heart, wrap, put, flatShape, pic, TAU } from "./kit.js";

// Alex's clothes. Each builder returns pieces to hang on the doll:
// { torso: [...], hips: [...], head: [...], ua/fa/th/kn/ca/ft: s => [...] }
// where s is -1 for the viewer's left side and 1 for the right.

let M;
export function clothMats() {
  if (M) return M;
  const P = (n, o) => mat(pic(n), { double: true, ...o });
  const zig = tex(canvas(64, 32, g => { g.drawImage(pic('d2-cloth').image, 0, 0, 64, 32); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let x = -16; x < 80; x += 16) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x + 16, 30); g.moveTo(x + 16, 2); g.lineTo(x, 30); g.stroke(); } g.fillStyle = INK; for (let i = 0; i < 40; i++) g.fillRect(i * 13 % 64, i * 7 % 32, 1, 1); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 2); }));
  M = {
    d1top: P('d1-top'), d1skirt: P('d1-skirt'), d2top: P('d2-top'), d2front: P('d2-front'), cloth: P('d2-cloth'), zig: mat(zig, { double: true }), lace2: P('d2-lace'),
    d3top: P('d3-top', { shade: '#b491b4' }), d3skirt: P('d3-skirt', { shade: '#b491b4' }), d3satin: mat(satin('#ffffff', '#e4e2f0', '#ffffff'), { double: true, shade: '#b491b4' }), d3lace: mat(laceTex, { double: true, shade: '#b491b4' }),
    lace: mat(laceTex, { double: true }), black: mat(satin('#2f2138', '#20142a', '#54406a'), { double: true }), gold: mat(flat('#ffd23a', '#d99a1a', '#fff3a8')), pearl: mat(flat('#fffaf4', '#e6d3e0', '#ffffff')), gem: mat(flat('#dff4ff', '#9fc6ea', '#ffffff')),
    band: P('headband', { hatch: 0 }), charm: P('charm', { lit: 0 }), leather: P('boot-leather', { shade: '#c08ac0' }), fur: P('boot-fur', { shade: '#b8a0d0' }), ribbon: P('boot-ribbon', { shade: '#c08ac0' }), tan: mat(flat('#c98a5a', '#a86a3c', '#e0a878')),
  };
  // Drawn by hand: pointed lace, ribbon-threaded trim and the pairs of little hearts woven into the eyelet dress
  const points = tex(canvas(32, 32, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 20); for (let x = 0; x < 32; x += 8) { g.beginPath(); g.moveTo(x, 19); g.lineTo(x + 4, 32); g.lineTo(x + 8, 19); g.fill(); } g.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 32; x += 8) { g.fillRect(x + 3, 21, 2, 4); g.fillRect(x + 1, 13, 2, 3); g.fillRect(x + 5, 13, 2, 3); } g.globalCompositeOperation = 'source-over'; g.fillStyle = '#d5c9e0'; g.fillRect(0, 3, 32, 1); g.fillRect(0, 10, 32, 1); for (let x = 0; x < 32; x += 4) g.fillRect(x, 5, 2, 3); const d = g.getImageData(0, 0, 32, 32); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 127 ? 255 : 0; g.putImageData(d, 0, 0); }));
  const net = tex(canvas(32, 32, g => { g.fillStyle = '#fff'; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 4 === 0 || (x - y + 32) % 4 === 0) g.fillRect(x, y, 1, 1); for (const [x, y] of [[8, 8], [24, 24]]) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.fillRect(Math.round(x + Math.cos(a) * 4) - 2, Math.round(y + Math.sin(a) * 4) - 2, 4, 4); } }));
  const thread = tex(canvas(32, 16, g => { g.fillStyle = '#241730'; g.fillRect(0, 0, 32, 16); g.fillStyle = '#fff3e2'; for (let x = 0; x < 32; x += 8) g.fillRect(x + 1, 6, 5, 4); g.fillStyle = '#54406a'; for (let x = 0; x < 32; x += 4) { g.fillRect(x, 1, 2, 2); g.fillRect(x + 1, 13, 2, 2); } }));
  // The knit: her photo's folds kept faint, then pairs of tiny flecks, some catching the light and some see-through
  const knit = (n, w, h, pleats, dx, dy) => tex(canvas(w, h, g => {
    g.fillStyle = '#f1eef3'; g.fillRect(0, 0, w, h); g.globalAlpha = .3; g.drawImage(pic(n).image, 0, 0, w, h); g.globalAlpha = 1;
    for (let i = 0; i < pleats; i++) { const x = Math.round((i + .5) * w / pleats + (i * 7 % 5) - 2); g.fillStyle = 'rgba(160,146,180,.38)'; g.fillRect(x, 0, 1, h); g.fillStyle = 'rgba(160,146,180,.16)'; g.fillRect(x + 1, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 2, 0, 2, h); }
    for (let y = 2, j = 0; y < h - 1; y += dy, j++) for (let x = 1 + j % 2 * (dx >> 1), i = 0; x < w - 2; x += dx, i++) { g.fillStyle = (i * 5 + j * 3) % 7 < 3 ? '#ffffff' : '#bdb3c8'; g.fillRect(x, y, 1, 2); g.fillRect(x + 2, y, 1, 2); }
  }));
  const shirr = tex(canvas(32, 16, g => { g.fillStyle = '#f4f1f5'; g.fillRect(0, 0, 32, 16); for (let y = 0; y < 16; y += 4) { g.fillStyle = '#b3a6c2'; g.fillRect(0, y, 32, 1); for (let x = y / 4 % 2 * 2; x < 32; x += 4) { g.fillStyle = '#a294b4'; g.fillRect(x, y + 1, 1, 2); g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1, 2, 2); } } }));
  const soft = { double: true, shade: '#b491b4' };
  Object.assign(M, {
    e1top: mat(knit('e1-top', 192, 72, 0, 8, 5), soft), e1skirt: mat(knit('e1-skirt', 256, 96, 22, 8, 6), soft), e1sleeve: mat(knit('e2-cloth', 96, 40, 0, 8, 5), soft), e1waist: mat(shirr, soft), button: mat(flat('#b9adc8', '#8f82a4', '#ffffff')), e1edge: mat(satin('#f6f3f7', '#cfc6d8', '#ffffff'), soft), blacklace: mat(points, { double: true, tint: '#3a2a46' }), e2cloth: P('e2-cloth', soft), points: mat(points, soft), net: mat(net, soft),
    baby: P('e3-lace', { shade: '#8a6a9a' }), thread: mat(thread, { double: true }), edge: mat(flat('#d3bfe2', '#c0a8d4', '#e6d8f0'), { double: true }), cream: mat(satin('#fff6e6', '#ead6c4', '#ffffff'), soft), satin: mat(satin('#ffffff', '#ddd6e6', '#f6f2fa'), soft),
  });
  pic('headband').wrapS = pic('d2-lace').wrapS = THREE.MirroredRepeatWrapping;
  return M;
}
// thin strip of cloth between points
// puffy bits that tuck away when the poncho goes over the top
const puffy = o => { o.userData.puffy = true; return o; };
const strap = (pts, w, m) => { const g = new THREE.Group(); for (let i = 1; i < pts.length; i++) { const a = new THREE.Vector3(...pts[i - 1]), b = new THREE.Vector3(...pts[i]), e = mesh(box(w, a.distanceTo(b) + .03, .05), m); e.position.copy(a).add(b).multiplyScalar(.5); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(e); } return g; };
const around = (a, r, k = .9) => [Math.sin(a) * r, Math.cos(a) * r * k];
const facing = (o, a, y, r, tilt = -.3, k = .9) => { const [x, z] = around(a, r, k); o.position.set(x, y, z); o.rotation.set(tilt, a, 0, 'YXZ'); return o; };
const star = pts => s => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * pts, Math.sin(a) * r * pts); } };
const BUST = [[-.12, .37, .31], [.12, .37, .31], [.45, .52, .43, 0, .04], [.76, .56, .48, 0, .1]];

export const CLOTHES = {
  // Black ribbon-strap dress: soft gathered skirt, white lace at the bust
  ribbon() {
    const torso = [wrap([...BUST, [.93, .55, .42, 0, .07]], 12, M.d1top, M.d1top, { u: q => q * .5, ub: q => .5 + q * .5 }), mesh(loft([[.88, .55, .42, 0, .07, .03, 14], [1.02, .6, .48, 0, .07, .08, 14]], 28, { rep: 4 }), M.black)];
    for (const s of [-1, 1]) torso.push(strap([[s * .4, .9, .46], [s * .47, 1.2, .2], [s * .48, 1.26, 0], [s * .44, 1.16, -.24], [s * .38, .92, -.33]], .15, M.black), puffy(put(new THREE.Group(), bow(M.black, .5), s * .5, 1.3, .06, .1, s * .5, s * -.25).parent));
    torso.push(put(new THREE.Group(), flatShape(star(.12), .05, M.gold), 0, .8, .6).parent);
    const hips = [wrap([[.36, .37, .31], [.12, .6, .52, 0, 0, .02, 9], [-.6, 1.12, 1.0, 0, 0, .03, 9], [-1.6, 1.62, 1.46, 0, 0, .05, 9], [-2.35, 1.9, 1.72, 0, 0, .06, 9, .03]], 18, M.d1skirt, M.d1skirt, { u: q => q * .5, ub: q => .5 + q * .5 }), mesh(loft([[-2.2, 1.78, 1.6, 0, 0, .05, 18], [-2.52, 1.98, 1.8, 0, 0, .08, 18, .03]], 36, { rep: 6 }), M.black)];
    return { torso, hips, skirt: [[.36, .4], [.12, .62], [-.6, 1.15], [-1.6, 1.66], [-2.5, 2]] };
  },
  // Moonrise Theater JSK: crossed lace front, framed panel, three lace tiers, big back bow
  lacing() {
    const torso = [wrap([...BUST, [.98, .55, .4, 0, .06]], 12, M.d2top, M.d2top, { u: q => q * .5, ub: q => .5 + q * .5 }), mesh(loft([[.93, .54, .4, 0, .06, .02, 14], [1.05, .58, .45, 0, .06, .06, 14]], 28, { rep: 5 }), M.lace2)];
    for (const s of [-1, 1]) {
      torso.push(strap([[s * .4, .95, .42], [s * .46, 1.2, .2], [s * .48, 1.26, 0], [s * .42, 1.14, -.24], [s * .34, .92, -.33]], .19, M.cloth), strap([[s * .52, .95, .4], [s * .59, 1.2, .18], [s * .6, 1.26, 0], [s * .54, 1.14, -.22]], .09, M.lace2));
      const fr = mesh(loft([[0, .02, .06], [.05, .13, .07], [.4, .2, .09, s * .05], [.8, .18, .09, s * .07], [.95, .03, .03, s * .05]], 6, { rep: 2, repV: 3 }), M.lace2); torso.push(put(new THREE.Group(), fr, s * .4, .1, .36, .08, s * .5, s * -.1).parent);
      torso.push(put(new THREE.Group(), bow(M.black, .38), s * .42, 1.0, .5, 0, s * .3).parent);
    }
    const hips = [wrap([[.36, .37, .31], [.12, .9, .78], [-.4, 1.44, 1.28, 0, 0, .015, 9], [-.85, 1.74, 1.55, 0, 0, .02, 9]], 18, M.d2front, M.cloth, {}), wrap([[-.83, 1.73, 1.54, 0, 0, .02, 9], [-1.4, 1.94, 1.74, 0, 0, .03, 9], [-1.95, 2.02, 1.8, 0, 0, .04, 9]], 18, M.zig, M.cloth, { u: q => q * 2, v1: 1 })];
    const ruffle = (y, r, a) => mesh(loft([[y, r, r * .9, 0, 0, .02, 13], [y - .08, r * 1.03, r * .93, 0, 0, .03, 13], [y - .34, r * 1.14, r * 1.03, 0, 0, .07, 13, .03]], a ? 30 : 39, a ? { a0: a, a1: TAU - a, rep: 6 } : { rep: 8 }), M.lace2);
    hips.push(ruffle(-.24, 1.36, .85), ruffle(-1.0, 1.84, .7), ruffle(-1.82, 2.0));
    for (const s of [-1, 1]) { hips.push(facing(bow(M.black, .34), s * .82, -.42, 1.5), facing(bow(M.black, .36), s * .68, -1.16, 1.98)); }
    const front = new THREE.Group(); for (const [k, m, z] of [[1.0, M.lace2, 0], [.8, M.black, .08]]) put(front, bow(m, k), 0, 0, z); hips.push(facing(front, 0, .16, .62, -.12));
    hips.push(facing(bow(M.black, 1.3), Math.PI, .3, .62, .05));
    return { torso, hips, skirt: [[.36, .5], [.12, .95], [-.4, 1.55], [-1, 1.98], [-2.1, 2.25]] };
  },
  // The cupcake: six curved tiers of lace, flutter sleeves, pearls and a matching choker
  cupcake() {
    const torso = [wrap([...BUST, [1.0, .56, .42, 0, .06]], 12, M.d3top, M.d3satin), mesh(loft([[.95, .55, .42, 0, .06, .03, 14], [1.1, .6, .47, 0, .06, .09, 14]], 28, { rep: 5 }), M.d3lace), mesh(loft([[1.4, .2, .2], [1.46, .25, .25, 0, 0, .1, 12], [1.56, .21, .21]], 24, { rep: 4 }), M.d3lace)];
    for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 2.4; torso.push(put(new THREE.Group(), mesh(ball(.035, .035, .035, 5, 3), M.pearl, false), Math.sin(a) * .33, 1.32 - Math.cos(a) * .07, Math.cos(a) * .33 + .02).parent); }
    const jewel = k => { const g = bow(M.d3satin, k); put(g, mesh(ball(.13, .15, .09, 6, 4), M.gem), 0, 0, .2); return g; };
    torso.push(put(new THREE.Group(), jewel(.62), 0, .84, .6, -.1).parent, put(new THREE.Group(), jewel(.3), 0, 1.47, .27).parent);
    for (const s of [-1, 1]) torso.push(strap([[s * .38, .95, .44], [s * .45, 1.2, .2], [s * .47, 1.27, 0], [s * .4, 1.12, -.26]], .16, M.d3satin), puffy(put(new THREE.Group(), bow(M.d3satin, .3), s * .45, 1.26, .16, -.4, s * .3).parent));
    const n = 6, top = .36, prof = [.38, 1.24, 1.72, 2.06, 2.3, 2.44, 2.5], hips = [];
    for (let i = 0; i < n; i++) { const y0 = top - i * .4, y1 = y0 - .5, r0 = i ? prof[i] * .92 : .38, r1 = prof[i + 1] * 1.03, v1 = 1 - i / n, v0 = Math.max(0, 1 - (i + 1.12) / n); hips.push(wrap([[y0, r0, r0 * .88], [y0 - .12, (r0 + r1) * .53, (r0 + r1) * .47, 0, 0, .015, 12], [y1, r1, r1 * .9, 0, 0, .045, 12, .035]], 22, M.d3skirt, M.d3skirt, { v0, v1 })); }
    hips.push(mesh(loft([[-1.95, 2.36, 2.12, 0, 0, .03, 15], [-2.36, 2.5, 2.26, 0, 0, .07, 15, .04]], 45, { rep: 9 }), M.d3lace));
    hips.push(facing(bow(M.d3satin, .7), 0, .26, .6, -.2), facing(bow(M.d3satin, 1.2), Math.PI, .26, .66, .05));
    for (const s of [-1, 1]) hips.push(facing(jewel(.44), s * .5, -.3, 1.72, -.55));
    const ua = s => [0, 1].map(i => { const e = mesh(loft([[.16 - i * .05, .16, .15], [-.02 - i * .1, .3 + i * .05, .28 + i * .05, 0, 0, .05, 9], [-.24 - i * .16, .46 + i * .08, .43 + i * .08, 0, 0, .1, 9, .03]], 20, { rep: 3 }), M.d3lace); e.rotation.z = s * .18; return puffy(e); });
    return { torso, hips, ua, skirt: [[.36, .5], [-.14, 1.3], [-.54, 1.8], [-.94, 2.14], [-1.34, 2.38], [-2.3, 2.6]] };
  },
  // Lace headband threaded with black ribbon, trailing bows and the gold crown charm
  headband() {
    const g = new THREE.Group(), arc = loft([[-.17, 1.0, 1.1, 0, 0, .03, 15], [0, 1.09, 1.22], [.17, 1.15, 1.34, 0, 0, .04, 15]], 30, { a0: -1.85, a1: 1.85, uv: (a, t) => [(a + 1.85) / 3.7 * 3.2, t] });
    put(g, mesh(arc, M.band), 0, .94, .12, -Math.PI / 2 + .1);
    for (const s of [-1, 1]) { const b = bow(M.black, .4); put(g, b, s * .92, 1.62, .3, 0, s * .8, s * -.5); for (const k of [-1, 1]) put(g, mesh(box(.05, .62, .03), M.black), s * (1.16 + k * .06), 1.46 + k * .1, .38, .2, s * .6, s * (1.0 + k * .35)); }
    put(g, bow(M.black, .56), 1.0, .98, .3, 0, 1.0, 0);
    const charm = mesh(new THREE.PlaneGeometry(.34, .48), M.charm, false); put(g, charm, 1.17, .72, .42, 0, .95, 0); put(g, spike(M.gold, .05, .12), 1.16, .97, .42);
    return { head: [g] };
  },
  // Boots with fur cuffs, a jewelled bow, pearl swags and a heart cut into the heel
  heartboot() {
    const hs = (k, s) => { s.moveTo(0, -.62 * k); s.bezierCurveTo(-.2 * k, -.3 * k, -.42 * k, -.18 * k, -.4 * k, .08 * k); s.bezierCurveTo(-.38 * k, .32 * k, -.08 * k, .32 * k, 0, .12 * k); s.bezierCurveTo(.08 * k, .32 * k, .38 * k, .32 * k, .4 * k, .08 * k); s.bezierCurveTo(.42 * k, -.18 * k, .2 * k, -.3 * k, 0, -.62 * k); };
    const ft = s => {
      const foot = mesh(loft([[-.1, .02, .02], [-.08, .17, .17], [.2, .2, .23], [.52, .2, .2], [.82, .25, .21, 0, -.02], [1.08, .22, .18, 0, -.01], [1.2, .1, .08], [1.22, .01, .01]], 9), M.leather); foot.position.set(0, -.02, -.16); foot.rotation.x = 1.95;
      const sole = mesh(loft([[-.06, .15, .05], [.5, .16, .05], [.85, .25, .05], [1.12, .21, .05], [1.24, .02, .02]], 8), M.tan); sole.position.set(0, -.2, -.24); sole.rotation.x = 1.95;
      const trim = mesh(loft([[.74, .255, .235, 0, -.02, .04, 12], [.82, .27, .245, 0, -.02, .04, 12]], 24), M.pearl, false); trim.position.set(0, -.02, -.16); trim.rotation.x = 1.95;
      const heel = flatShape(q => { hs(1, q); const h = new THREE.Path(); hs(.58, h); q.holes.push(h); }, .15, M.leather); heel.rotation.y = Math.PI / 2; heel.position.set(0, -.06, -.26);
      const tip = mesh(box(.16, .07, .13), M.tan); tip.position.set(0, -.645, -.26);
      return [foot, sole, trim, heel, tip];
    };
    const ca = s => {
      const shaft = mesh(loft([[-1.02, .22, .22], [-1.35, .18, .19], [-1.72, .17, .18], [-1.86, .14, .15]], 9), M.leather);
      const fur = mesh(loft([[-.66, .16, .16], [-.64, .3, .3, 0, 0, .1, 7], [-.8, .4, .4, 0, 0, .06, 7], [-1.0, .41, .41, 0, 0, .06, 7], [-1.16, .32, .32, 0, 0, .1, 7], [-1.18, .18, .18]], 21, { rep: 3 }), M.fur);
      const g = new THREE.Group(), a = s * .62; g.position.set(Math.sin(a) * .42, -.94, Math.cos(a) * .42); g.rotation.y = a;
      put(g, bow(M.lace, .62, false), 0, 0, -.03); put(g, bow(M.ribbon, .54, false), 0, 0, .03); put(g, heart(M.gem, .34), 0, 0, .2);
      for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; put(g, mesh(ball(.034, .034, .034, 5, 3), M.pearl, false), Math.cos(q) * .13, Math.sin(q) * .13, .18); }
      for (let i = 0; i < 9; i++) { const q = (i / 8 - .5) * 2; put(g, mesh(ball(.03, .03, .03, 5, 3), M.pearl, false), q * .22, -.12 - (1 - q * q) * .2, .12); } put(g, heart(M.gold, .22), 0, -.42, .13);
      return [shaft, fur, g];
    };
    return { ft, ca };
  },
  // White knit dress with silvery woven flecks: scooped neck with a gathered edge, flat cap sleeves,
  // five covered buttons, deep shirred waist, soft pleats, satin lining and black lace below the hem
  eyelet() {
    // the neckline dips at the front and stays on the chest as it does
    const scoop = o => { o.traverse(q => { const p = q.geometry?.attributes.position; if (!p || q.geometry.userData.cut) return; q.geometry.userData.cut = true; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), k = Math.max(0, z / Math.hypot(p.getX(i), z)) ** 1.5 * Math.min(1, Math.max(0, (y - .88) / .28)); p.setY(i, y - .2 * k); p.setZ(i, z + .19 * k); } q.geometry.computeVertexNormals(); }); return o; };
    const bodice = [...BUST, [.92, .575, .47, 0, .07], [1.1, .62, .36, 0, .03], [1.2, .57, .28, 0, .0]], gather = [[1.16, .585, .3, 0, 0, .02, 16], [1.21, .57, .29, 0, 0, .05, 16], [1.27, .55, .27, 0, 0, .06, 16]];
    const torso = [scoop(wrap(bodice, 16, M.e1top, M.e1top, { u: q => q * .5, ub: q => .5 + q * .5 })), scoop(mesh(loft(gather, 48, { rep: 5 }), M.e1edge))];
    const rows = Array.from({ length: 9 }, (_, i) => [-.16 + i * .045, (i % 2 ? .425 : .4) + (i > 6 ? .01 : 0), i % 2 ? .365 : .34, 0, 0, i % 2 ? .025 : 0, 20]); torso.push(mesh(loft(rows, 40, { rep: 5, repV: 2 }), M.e1waist));
    for (const [y, z] of [[.3, .43], [.42, .485], [.54, .53], [.66, .567], [.78, .575]]) torso.push(put(new THREE.Group(), mesh(ball(.05, .05, .03, 6, 3), M.button), 0, y, z).parent);
    const ua = s => { const sleeve = mesh(loft([[.2, .06, .06], [.17, .19, .18], [.02, .225, .215], [-.2, .245, .235], [-.4, .25, .24]], 12, { rep: 1 }), M.e1sleeve), edge = mesh(loft([[-.37, .245, .235, 0, 0, .02, 12], [-.46, .275, .265, 0, 0, .06, 12]], 24, { rep: 3 }), M.e1edge, false); return [sleeve, edge].map(puffy); };
    const hips = [wrap([[.34, .41, .35], [.2, .56, .49, 0, 0, .035, 14], [-.3, .98, .88, 0, 0, .035, 14], [-1.1, 1.38, 1.25, 0, 0, .035, 14], [-2.0, 1.7, 1.54, 0, 0, .04, 14, .015]], 28, M.e1skirt, M.e1skirt, { u: q => q * .5, ub: q => .5 + q * .5 }), mesh(loft([[-1.9, 1.58, 1.43, 0, 0, .035, 14], [-2.13, 1.66, 1.5, 0, 0, .035, 14, .015]], 42, { rep: 5 }), M.satin), mesh(loft([[-2.36, 1.68, 1.52, 0, 0, .07, 17, .03], [-1.98, 1.54, 1.4, 0, 0, .04, 17]], 51, { rep: 9 }), M.blacklace, false)];
    return { torso, ua, hips, skirt: [[.34, .43], [.2, .6], [-.3, 1.02], [-1.1, 1.43], [-2.3, 1.76]] };
  },
  // White dress with a round collar, lace shoulders, long sleeves, jewelled bows and a big lace bow at the waist
  collar() {
    const yoke = [[.9, .57, .45, 0, .07], [1.08, .57, .39, 0, .04], [1.25, .6, .29], [1.39, .32, .23, 0, -.02], [1.45, .2, .2]];
    const torso = [wrap([...BUST, [.98, .57, .43, 0, .06]], 12, M.e2cloth, M.e2cloth), mesh(loft(yoke, 14, { rep: 5, repV: 2 }), M.net, false), mesh(loft([[-.12, .4, .34], [.08, .4, .34]], 12), M.satin)];
    for (const s of [-1, 1]) {
      const A = s < 0 ? [-Math.PI + .06, -.09] : [.09, Math.PI - .06];
      torso.push(mesh(loft([[1.46, .2, .2], [1.41, .38, .33, 0, .02], [1.25, .66, .53, 0, .04]], 9, { a0: A[0], a1: A[1] }), M.satin), mesh(loft([[1.27, .665, .535, 0, .04], [1.22, .69, .56, 0, .04]], 12, { a0: A[0], a1: A[1] }), M.edge, false), mesh(loft([[1.23, .61, .45, 0, .04, .02, 14], [1.1, .77, .63, 0, .05, .06, 14]], 18, { a0: A[0], a1: A[1], rep: 4 }), M.d3lace));
      // lace running down either side of the bows, to the waist
      for (const [w, z, m] of [[.17, 0, M.d3lace], [.06, .04, M.edge]]) torso.push(strap([[s * .42, 1.02, .4 + z], [s * .36, .78, .56 + z], [s * .26, .45, .47 + z], [s * .15, .12, .34 + z]], w, m));
    }
    const gem = (k, w = 1) => { const g = bow(M.satin, k, false); put(g, bow(M.edge, 1.12, false), 0, 0, -.07); g.scale.x *= w; put(g, heart(M.gem, .5), 0, 0, .22); return g; };
    [[.84, .6, .46], [.6, .57, .42], [.38, .47, .36]].forEach(([y, z, k]) => torso.push(put(new THREE.Group(), gem(k), 0, y, z, -.05).parent));
    const big = new THREE.Group(); put(big, bow(M.d3lace, 1.02), 0, 0, -.05); put(big, bow(M.satin, .86), 0, 0, .05);
    const hips = [wrap([[.36, .38, .32], [.1, .72, .64, 0, 0, .03, 8], [-.5, 1.24, 1.12, 0, 0, .05, 8], [-1.45, 1.78, 1.6, 0, 0, .06, 8, .02]], 24, M.e2cloth, M.e2cloth), facing(big, 0, .14, .62, -.2)];
    for (const [y, r, d] of [[-1.3, 1.72, .26], [-1.48, 1.74, .32]]) hips.push(mesh(loft([[y, r, r * .9, 0, 0, .05, 16], [y - d, r * 1.09, r * .98, 0, 0, .08, 16, .03]], 48, { rep: 8 }), M.d3lace));
    hips.push(mesh(loft([[-2.2, 2.02, 1.82, 0, 0, .06, 16, .03], [-1.6, 1.76, 1.58, 0, 0, .05, 16]], 48, { rep: 9 }), M.points));
    const tube = (rs, m, o) => mesh(loft(rs, 9, o), m);
    const ua = s => { const lace = mesh(loft([[.2, .08, .08], [.17, .2, .2], [0, .28, .27], [-.3, .29, .28, 0, 0, .03, 9]], 18, { rep: 4, repV: 2 }), M.net, false), edge = mesh(loft([[-.26, .27, .26, 0, 0, .04, 9], [-.42, .32, .31, 0, 0, .1, 9]], 18, { rep: 3 }), M.d3lace), b = bow(M.satin, .24); lace.rotation.z = edge.rotation.z = s * .06; put(new THREE.Group(), b, 0, 0, 0); b.parent.position.set(s * .16, -.32, .3); return [puffy(lace), puffy(edge), puffy(b.parent), tube([[-.3, .2, .19], [-.75, .19, .18], [-1.25, .16, .16]], M.e2cloth)]; };
    const el = () => [mesh(ball(.168, .168, .168, 8, 5), M.e2cloth)];
    const fa = () => [tube([[0, .16, .16], [-.4, .2, .19], [-.85, .21, .2, 0, 0, .04, 5], [-.93, .13, .13]], M.e2cloth), mesh(loft([[-.86, .13, .13, 0, 0, .04, 8], [-1.0, .22, .21, 0, 0, .08, 8], [-1.16, .27, .26, 0, 0, .1, 8]], 16, { rep: 3 }), M.d3lace, false), put(new THREE.Group(), bow(M.satin, .2), 0, -.9, .2).parent];
    return { torso, hips, ua, el, fa, skirt: [[.36, .42], [.1, .76], [-.5, 1.3], [-1.45, 1.9], [-2.2, 2.12]] };
  },
  // Floral lace babydoll, fully lined and worn over her slip: apron front, two pockets, cream frills, satin bow behind
  babydoll() {
    const N = 16, cut = a => .2 * Math.min(1, Math.abs(Math.sin(a)) * 1.7);
    const bust = sheet([[.32, .47, .39, .03, 1.75], [.5, .56, .47, .06, 1.75], [.72, .59, .52, .09, 1.7], [.78, .59, .5, .09, 1.6, cut]], N, [1.1, .42], M.baby);
    const front = sheet([[-.16, .42, .36, 0, 1.0], [.12, .41, .35, 0, .8], [.36, .5, .42, .03, 1.05]], N, [1.1, .42], M.baby);
    const torso = [bust, front, mesh(loft([[.34, .48, .39, 0, .03], [.56, .55, .43, 0, .05]], 10, { a0: 1.7, a1: TAU - 1.7, rep: 2 }), M.baby)];
    const rim = Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - .5) * 2.7; return [Math.sin(a) * .6, .78 + cut(a), .09 + Math.cos(a) * .51]; });
    torso.push(strap(rim, .09, M.thread), strap(rim.map(([x, y, z]) => [x * 1.01, y + .07, z]), .07, M.cream), strap(rim.map(([x, , z]) => [x * .93, .34, z * .87]), .04, M.black), put(new THREE.Group(), bow(M.satin, .2), 0, .8, .66).parent);
    for (const s of [-1, 1]) {
      torso.push(strap([[s * .42, .95, .46], [s * .47, 1.22, .2], [s * .48, 1.27, 0], [s * .42, 1.1, -.24], [s * .3, .55, -.42]], .08, M.black));
      const side = [[s * .44, .36, .24], [s * .31, .12, .27], [s * .36, -.14, .22]]; torso.push(strap(side, .1, M.thread), strap(side.map(([x, y, z]) => [x + s * .06, y, z - .03]), .06, M.cream));
    }
    torso.push(puffy(put(new THREE.Group(), bow(M.black, .3), -.46, 1.24, .2, 0, -.4).parent));
    const open = 2.35, hips = [sheet([[-1.0, 1.24, 1.12, 0, open], [-.5, 1.06, .95, 0, open], [.02, .74, .64, 0, open], [.3, .46, .39, 0, open]], 24, [1.5, .9], M.baby), mesh(loft([[.12, .64, .55], [.3, .47, .4]], 14, { rep: 1.5, repV: .2 }), M.baby)];
    for (const [y, r, m] of [[-.94, 1.25, M.cream], [-1.06, 1.24, M.black], [-1.14, 1.25, M.cream]]) hips.push(mesh(loft([[y, r, r * .9, 0, 0, .03, 20], [y - .16, r * 1.05, r * .95, 0, 0, .06, 20, .02]], 54, { a0: -open, a1: open, rep: 10 }), m));
    for (const s of [-1, 1]) {
      const pocket = new THREE.Group(), U = k => q => { q.moveTo(-.2 * k, .2 * k); q.lineTo(-.2 * k, -.1 * k); q.quadraticCurveTo(-.18 * k, -.24 * k, 0, -.24 * k); q.quadraticCurveTo(.18 * k, -.24 * k, .2 * k, -.1 * k); q.lineTo(.2 * k, .2 * k); };
      put(pocket, flatShape(U(1.32), .03, M.cream)); put(pocket, flatShape(U(1.12), .05, M.black)); put(pocket, flatShape(U(.88), .07, M.baby)); put(pocket, bow(M.satin, .2, false), 0, .16, .06); hips.push(facing(pocket, s * .62, -.45, 1.09, -.34));
    }
    hips.push(facing(bow(M.satin, .95), Math.PI, .2, .62, .1));
    return { torso, hips, under: true, skirt: [[.36, .48], [.02, .8], [-.5, 1.12], [-1.3, 1.36]] };
  },
  poncho() { return poncho(M); },
  // White satin platforms: square toe, block heel, ankle strap with a little buckle
  platform() {
    const ft = s => {
      const g = new THREE.Group(), last = (rs, n, o) => put(g, mesh(loft(rs, n, o), M.satin), 0, -.02, -.16, 1.95);
      last([[.6, .22, .2], [.85, .25, .19], [1.08, .24, .15], [1.21, .21, .1], [1.23, .01, .01]], 10); last([[-.12, .02, .02], [-.09, .17, .17], [.2, .2, .22], [.62, .22, .2]], 10, { a0: -2.15, a1: 2.15 });
      put(g, mesh(box(.52, .13, .74), M.satin), 0, -.585, .64); put(g, mesh(box(.5, .04, .72), M.tan), 0, -.665, .64);
      const arch = mesh(box(.3, .06, .74), M.satin); put(g, arch, 0, -.4, .08, .5);
      put(g, mesh(loft([[-.64, .24, .24], [-.4, .21, .21], [-.02, .25, .25]], 4).rotateY(Math.PI / 4), M.satin), 0, 0, -.25); put(g, mesh(box(.34, .05, .34), M.tan), 0, -.66, -.25);
      put(g, mesh(new THREE.TorusGeometry(.135, .028, 5, 12), M.satin), 0, .13, -.02, Math.PI / 2 - .15); put(g, mesh(box(.07, .22, .04), M.satin), 0, .08, -.17, .1); put(g, mesh(box(.04, .09, .08), M.gem), s * .15, .13, .02);
      return [g];
    };
    return { ft };
  },
  frill(c) {
    const m = c.cloth; return { ft: () => [toe(m)], ca: () => [mesh(loft([[-.58, .168, .178, 0, -.03], [-1.0, .15, .155, 0, -.015], [-1.74, .1, .105]], 9), m), mesh(loft([[-.5, .2, .2, 0, -.03, .06, 10], [-.58, .28, .28, 0, -.03, .1, 10], [-.74, .31, .31, 0, -.03, .12, 10]], 20, { rep: 3 }), c.lace), put(new THREE.Group(), bow(c.trim, .22), 0, -.6, .3).parent] };
  },
  garter(c) { return { ...tall(c.cloth), th: () => [...tall(c.cloth).th(), mesh(loft([[-.86, .24, .24], [-.94, .27, .27, 0, 0, .06, 10], [-1.12, .29, .29, 0, 0, .1, 10]], 20, { rep: 3 }), c.lace), mesh(loft([[-1.14, .222, .222], [-1.2, .222, .222]], 9), c.trim), put(new THREE.Group(), bow(c.trim, .3), 0, -1.16, .25).parent], ca: () => [...tall(c.cloth).ca(), ...[-.35, -.55].map(y => put(new THREE.Group(), bow(c.trim, .17, false), 0, y, -.2, 0, Math.PI).parent)] }; },
  diamond(c) { return { ...tall(c.pattern, { rep: 3, repV: 3 }), th: () => [...tall(c.pattern, { rep: 3, repV: 3 }).th(), mesh(loft([[-.84, .23, .23], [-.9, .24, .24], [-1.0, .235, .235]], 9), c.trim), mesh(loft([[-.8, .23, .23, 0, 0, .05, 10], [-.88, .27, .27, 0, 0, .1, 10]], 20, { rep: 3 }), c.lace)] }; },
};
// a panel that only goes part of the way round: rows of [height, rx, rz, z, half angle, lift(angle)]
function sheet(rows, n, [ru, rv], m) {
  const g = loft(rows.map(([y, rx, rz, z]) => [y, rx, rz, 0, z]), n, { a0: -1, a1: 1 }), p = g.attributes.position, uv = g.attributes.uv;
  rows.forEach(([y, rx, rz, z, A, lift], j) => { for (let i = 0; i <= n; i++) { const a = (i / n * 2 - 1) * A, k = j * (n + 1) + i; p.setXYZ(k, Math.sin(a) * rx, y + (lift ? lift(a) : 0), z + Math.cos(a) * rz); uv.setXY(k, .5 + a * rx * ru / 3, j / (rows.length - 1) * rv); } });
  g.computeVertexNormals(); return mesh(g, m);
}
const toe = m => put(new THREE.Group(), mesh(loft([[-.05, .1, .11], [.2, .145, .155], [.6, .165, .125], [.92, .155, .085], [1.05, .01, .01]], 8), m), 0, -.02, -.14, 2.1).parent;
const tall = (m, o) => ({ ft: () => [toe(m)], th: () => [mesh(loft([[-.9, .222, .222], [-1.3, .205, .205], [-1.86, .16, .165]], 9, o), m)], kn: () => [mesh(ball(.168, .168, .168, 8, 5), m)], ca: () => [mesh(loft([[0, .155, .155], [-.5, .182, .192, 0, -.03], [-1.2, .145, .15], [-1.74, .1, .105]], 9, o), m)] });

const SOCKS = { white: ['#fff6fa', '#e6d3e0', '#2f2138'], black: ['#35243f', '#1f1428', '#ff5fa8'], pink: ['#ff9fc4', '#ff78ac', '#ffffff'], red: ['#c81f45', '#8f1030', '#2f2138'], sax: ['#7fb8ea', '#5c94cc', '#ffffff'] };
const sockMats = new Map();
export function sockMat(way) {
  if (sockMats.has(way)) return sockMats.get(way);
  const [a, b, t] = SOCKS[way], pale = way === 'black' ? '#8a6a9a' : '#ffffff';
  const rib = tex(canvas(16, 16, g => { g.fillStyle = a; g.fillRect(0, 0, 16, 16); g.fillStyle = b; for (let x = 0; x < 16; x += 4) g.fillRect(x, 0, 1, 16); }));
  const dia = tex(canvas(32, 32, g => { g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillStyle = pale; g.beginPath(); g.moveTo(16, 6); g.lineTo(23, 16); g.lineTo(16, 26); g.lineTo(9, 16); g.fill(); g.strokeStyle = t; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 32); g.moveTo(32, 0); g.lineTo(0, 32); g.stroke(); }));
  const m = { cloth: mat(rib), pattern: mat(dia), lace: way === 'black' ? mat(satin('#4b3158', '#2f2138', '#6a4a7a'), { double: true }) : clothMats().lace, trim: mat(satin(t, t, '#ffffff')) };
  sockMats.set(way, m); return m;
}
// colourways that are a tint of the photographed fabric
export function tint(id, way) {
  const M = clothMats();
  if (id === 'cupcake') for (const m of [M.d3top, M.d3skirt, M.d3satin, M.d3lace]) m.uniforms.uTint.value.set('#fafaff');
  if (id === 'heartboot') { M.leather.uniforms.uTint.value.set(way === 'white' ? '#ffffff' : '#ffd3e2'); M.ribbon.uniforms.uTint.value.set(way === 'white' ? '#ffffff' : '#ffc9dc'); M.leather.uniforms.map.value = way === 'white' ? pearlTex : pic('boot-leather'); M.ribbon.uniforms.map.value = way === 'white' ? pearlTex : pic('boot-ribbon'); }
}
const pearlTex = satin('#ffffff', '#ece4f0', '#ffffff');
