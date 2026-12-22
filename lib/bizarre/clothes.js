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
    d3top: P('d3-top', { shade: '#b491b4' }), d3skirt: P('d3-skirt', { shade: '#b491b4' }), d3satin: mat(satin('#fff8ea', '#ece0cc', '#ffffff'), { double: true, shade: '#b491b4' }), d3lace: mat(laceTex, { double: true, shade: '#b491b4' }),
    lace: mat(laceTex, { double: true }), black: mat(satin('#2f2138', '#20142a', '#54406a'), { double: true }), gold: mat(flat('#ffd23a', '#d99a1a', '#fff3a8')), pearl: mat(flat('#fffaf4', '#e6d3e0', '#ffffff')), gem: mat(flat('#dff4ff', '#9fc6ea', '#ffffff')),
    band: P('headband', { hatch: 0 }), charm: P('charm', { lit: 0 }), leather: P('boot-leather', { shade: '#c08ac0' }), fur: P('boot-fur', { shade: '#b8a0d0' }), ribbon: P('boot-ribbon', { shade: '#c08ac0' }), tan: mat(flat('#c98a5a', '#a86a3c', '#e0a878')),
  };
  pic('headband').wrapS = pic('d2-lace').wrapS = THREE.MirroredRepeatWrapping;
  return M;
}
// thin strip of cloth between points
const strap = (pts, w, m) => { const g = new THREE.Group(); for (let i = 1; i < pts.length; i++) { const a = new THREE.Vector3(...pts[i - 1]), b = new THREE.Vector3(...pts[i]), e = mesh(box(w, a.distanceTo(b) + .03, .05), m); e.position.copy(a).add(b).multiplyScalar(.5); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(e); } return g; };
const around = (a, r, k = .9) => [Math.sin(a) * r, Math.cos(a) * r * k];
const facing = (o, a, y, r, tilt = -.3, k = .9) => { const [x, z] = around(a, r, k); o.position.set(x, y, z); o.rotation.set(tilt, a, 0, 'YXZ'); return o; };
const star = pts => s => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * pts, Math.sin(a) * r * pts); } };
const BUST = [[-.12, .37, .31], [.12, .37, .31], [.45, .52, .43, 0, .04], [.76, .56, .48, 0, .1]];

export const CLOTHES = {
  // Black ribbon-strap dress: soft gathered skirt, white lace at the bust
  ribbon() {
    const torso = [wrap([...BUST, [.93, .55, .42, 0, .07]], 12, M.d1top, M.d1top, { u: q => q * .5, ub: q => .5 + q * .5 }), mesh(loft([[.88, .55, .42, 0, .07, .03, 14], [1.02, .6, .48, 0, .07, .08, 14]], 28, { rep: 4 }), M.black)];
    for (const s of [-1, 1]) torso.push(strap([[s * .4, .9, .46], [s * .47, 1.2, .2], [s * .48, 1.26, 0], [s * .44, 1.16, -.24], [s * .38, .92, -.33]], .15, M.black), put(new THREE.Group(), bow(M.black, .5), s * .5, 1.3, .06, .1, s * .5, s * -.25).parent);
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
    for (const s of [-1, 1]) torso.push(strap([[s * .38, .95, .44], [s * .45, 1.2, .2], [s * .47, 1.27, 0], [s * .4, 1.12, -.26]], .16, M.d3satin), put(new THREE.Group(), bow(M.d3satin, .3), s * .45, 1.26, .16, -.4, s * .3).parent);
    const n = 6, top = .36, prof = [.38, 1.24, 1.72, 2.06, 2.3, 2.44, 2.5], hips = [];
    for (let i = 0; i < n; i++) { const y0 = top - i * .4, y1 = y0 - .5, r0 = i ? prof[i] * .92 : .38, r1 = prof[i + 1] * 1.03, v1 = 1 - i / n, v0 = Math.max(0, 1 - (i + 1.12) / n); hips.push(wrap([[y0, r0, r0 * .88], [y0 - .12, (r0 + r1) * .53, (r0 + r1) * .47, 0, 0, .015, 12], [y1, r1, r1 * .9, 0, 0, .045, 12, .035]], 22, M.d3skirt, M.d3skirt, { v0, v1 })); }
    hips.push(mesh(loft([[-1.95, 2.36, 2.12, 0, 0, .03, 15], [-2.36, 2.5, 2.26, 0, 0, .07, 15, .04]], 45, { rep: 9 }), M.d3lace));
    hips.push(facing(bow(M.d3satin, .7), 0, .26, .6, -.2), facing(bow(M.d3satin, 1.2), Math.PI, .26, .66, .05));
    for (const s of [-1, 1]) hips.push(facing(jewel(.44), s * .5, -.3, 1.72, -.55));
    const ua = s => [0, 1].map(i => { const e = mesh(loft([[.16 - i * .05, .16, .15], [-.02 - i * .1, .3 + i * .05, .28 + i * .05, 0, 0, .05, 9], [-.24 - i * .16, .46 + i * .08, .43 + i * .08, 0, 0, .1, 9, .03]], 20, { rep: 3 }), M.d3lace); e.rotation.z = s * .18; return e; });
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
  frill(c) {
    const m = c.cloth; return { ca: () => [mesh(loft([[-.58, .168, .178, 0, -.03], [-1.0, .15, .155, 0, -.015], [-1.74, .1, .105]], 9), m), mesh(loft([[-.5, .2, .2, 0, -.03, .06, 10], [-.58, .28, .28, 0, -.03, .1, 10], [-.74, .31, .31, 0, -.03, .12, 10]], 20, { rep: 3 }), c.lace), put(new THREE.Group(), bow(c.trim, .22), 0, -.6, .3).parent] };
  },
  garter(c) { return { ...tall(c.cloth), th: () => [...tall(c.cloth).th(), mesh(loft([[-.86, .24, .24], [-.94, .27, .27, 0, 0, .06, 10], [-1.12, .29, .29, 0, 0, .1, 10]], 20, { rep: 3 }), c.lace), mesh(loft([[-1.14, .222, .222], [-1.2, .222, .222]], 9), c.trim), put(new THREE.Group(), bow(c.trim, .3), 0, -1.16, .25).parent], ca: () => [...tall(c.cloth).ca(), ...[-.35, -.55].map(y => put(new THREE.Group(), bow(c.trim, .17, false), 0, y, -.2, 0, Math.PI).parent)] }; },
  diamond(c) { return { ...tall(c.pattern, { rep: 3, repV: 3 }), th: () => [...tall(c.pattern, { rep: 3, repV: 3 }).th(), mesh(loft([[-.84, .23, .23], [-.9, .24, .24], [-1.0, .235, .235]], 9), c.trim), mesh(loft([[-.8, .23, .23, 0, 0, .05, 10], [-.88, .27, .27, 0, 0, .1, 10]], 20, { rep: 3 }), c.lace)] }; },
};
const tall = (m, o) => ({ th: () => [mesh(loft([[-.9, .222, .222], [-1.3, .195, .195], [-1.86, .145, .15]], 9, o), m)], kn: () => [mesh(ball(.152, .152, .152, 8, 5), m)], ca: () => [mesh(loft([[0, .142, .142], [-.5, .167, .177, 0, -.03], [-1.2, .13, .135], [-1.74, .09, .095]], 9, o), m)] });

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
  if (id === 'cupcake') for (const m of [M.d3top, M.d3skirt, M.d3satin, M.d3lace]) m.uniforms.uTint.value.set(way === 'white' ? '#eef2ff' : '#fff8ea');
  if (id === 'heartboot') { M.leather.uniforms.uTint.value.set(way === 'white' ? '#ffffff' : '#ffd3e2'); M.ribbon.uniforms.uTint.value.set(way === 'white' ? '#ffffff' : '#ffc9dc'); M.leather.uniforms.map.value = way === 'white' ? pearlTex : pic('boot-leather'); M.ribbon.uniforms.map.value = way === 'white' ? pearlTex : pic('boot-ribbon'); }
}
const pearlTex = satin('#ffffff', '#ece4f0', '#ffffff');
