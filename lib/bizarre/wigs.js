import { THREE, INK, hairInk, canvas, tex, satin, mat, mesh, loft, ball, bow, put, TAU } from "./kit.js";

// Wigs, built around the head (origin at the chin, crown at about y = 2).
// Every strand is one material, so any wig takes any two colours.

const strands = tex(canvas(64, 64, g => { for (let x = 0; x < 64; x++) { const r = x * 37 % 11, v = r < 3 ? 95 : r > 8 ? 225 : 160; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 64); } g.fillStyle = 'rgba(255,255,255,.55)'; for (let x = 0; x < 64; x++) g.fillRect(x, 9 + (x * 5 % 4), 1, 5); }));
export const hairMat = mat(strands, { double: true, hair: true, shade: '#9478b4' });
const tie = mat(satin('#33203e', '#241430', '#4b3158')), H = (rings, n, o) => mesh(loft(rings, n, o), hairMat);

// blunt fringe and crown; back(y) is a shell open at the face
const cap = (k = 1) => H([[1.2, .91 * k, .95 * k, 0, -.02], [1.22, .95 * k, .99 * k, 0, -.02], [1.5, .94 * k, k, 0, -.05], [1.8, .76 * k, .84 * k, 0, -.09], [2.03, .43 * k, .5 * k, 0, -.11], [2.12, .01, .01, 0, -.11]], 16, { rep: 3 });
const shell = (rings, open = .212) => H([[1.4, .92, .97, 0, -.05], [.7, .98, .95, 0, -.12], ...rings], 14, { a0: open * TAU, a1: (1 - open) * TAU, rep: 2 });
function lock(pts, w = .18, d = .13) { return H(pts.map(([x, y, z], i) => { const t = i / (pts.length - 1), k = t < .75 ? 1 : 1 - (t - .75) * 3.4; return [y, w * k, d * k, x, z]; }), 6, { rep: .5 }); }
// a corkscrew curl hanging from the origin
function drill(len, r, turns = 5) { const n = turns * 4, rs = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * TAU, k = (1 - t * .72) * r; rs.push([-t * len, k * (i % 2 ? 1 : .8), k * (i % 2 ? 1 : .8), Math.cos(a) * k * .34, Math.sin(a) * k * .34]); } rs.push([-len - .1, .01, .01]); return H([[.08, r * .4, r * .4], ...rs], 7, { rep: 1, repV: 3 }); }
const both = fn => [-1, 1].forEach(fn);

const STYLES = {
  hime(g) { g.add(cap(), shell([[0, .96, .74, 0, -.28], [-1.4, 1.02, .6, 0, -.36], [-2.75, 1.12, .62, 0, -.34], [-2.76, .9, .5, 0, -.34]])); both(s => put(g, lock([[0, 1.32, 0], [0, .7, 0], [0, .3, 0], [0, -.02, 0]], .19), s * .84, 0, .4, 0, s * .5)); return -.7; },
  waves(g) { g.add(cap(1.02), shell([[.1, 1.1, .8, 0, -.24, .03, 7], [-.6, .98, .62, 0, -.34, .05, 7], [-1.3, 1.26, .74, 0, -.34, .06, 7], [-2.0, 1.12, .62, 0, -.36, .07, 7], [-2.7, 1.38, .7, 0, -.34, .09, 7], [-3.0, .9, .4, 0, -.34, .1, 7]]));
    both(s => { put(g, lock([[0, 1.45, 0], [s * .1, .8, .02], [s * -.04, .1, .16], [s * .16, -.6, .2], [s * -.06, -1.3, .24], [s * .1, -1.9, .2]], .27, .17), s * .84, 0, .32); put(g, lock([[0, 1.3, 0], [s * .08, .7, 0], [s * -.03, .2, .03]], .15), s * .72, 0, .62); }); return -.5; },
  drills(g) { g.add(cap(), shell([[.2, .86, .74, 0, -.2], [-.05, .6, .4, 0, -.2]])); both(s => { put(g, drill(2.9, .46, 5), s * 1.14, 1.42, -.1, 0, 0, s * .2); put(g, drill(2.1, .3, 4), s * .98, 1.2, .34, -.06, 0, s * .1); put(g, bow(tie, .62), s * 1.02, 1.56, .1, 0, s * .7, 0); }); return .1; },
  tails(g) { g.add(cap(), shell([[.2, .86, .74, 0, -.2], [-.05, .6, .4, 0, -.2]])); both(s => { put(g, H([[.1, .06, .06], [.0, .2, .2], [-.5, .36, .3, s * .28, 0], [-1.4, .42, .3, s * .5, .04], [-2.4, .36, .26, s * .42, .1], [-3.3, .22, .16, s * .66, .14], [-3.8, .01, .01, s * .86, .16]], 8, { rep: 1 }), s * .72, 2.0, -.1, 0, 0, s * .3); put(g, bow(tie, .6), s * .72, 2.02, .1, -.1, s * .3, s * -.4); put(g, lock([[0, 1.3, 0], [0, .6, 0], [0, .1, 0]], .14), s * .86, 0, .42, 0, s * .5); }); return .2; },
  ringlets(g) { g.add(cap(1.01), shell([[.3, .94, .82, 0, -.2], [-.1, .8, .5, 0, -.24]])); for (let i = 0; i < 7; i++) { const a = (.3 + i / 6 * .4) * TAU; put(g, drill(2.0 + (i % 2) * .35, .3, 4), Math.sin(a) * .9, .5, Math.cos(a) * .82 - .12, 0, a); } both(s => { put(g, drill(2.0, .26, 4), s * .92, .95, .36); put(g, drill(1.5, .2, 4), s * .82, .95, .62); }); return -.2; },
  buns(g) { g.add(cap(), shell([[0, .92, .7, 0, -.26], [-1.0, .9, .5, 0, -.32], [-1.5, .8, .4, 0, -.32], [-1.52, .6, .3, 0, -.32]])); both(s => { put(g, H([[-.42, .02, .02], [-.34, .3, .3], [-.12, .46, .44], [.12, .47, .45], [.34, .3, .3], [.42, .01, .01]], 9, { rep: 2 }), s * .74, 2.08, -.05, 0, 0, s * -.5); put(g, lock([[0, 1.3, 0], [0, .6, 0], [0, -.2, 0], [0, -.7, 0]], .13), s * .86, 0, .42, 0, s * .5); }); return -.1; },
  bob(g) { g.add(cap(1.02), shell([[.2, 1.12, .98, 0, -.12], [-.12, 1.04, .88, 0, -.1], [-.14, .84, .7, 0, -.1]], .2)); both(s => put(g, lock([[0, 1.32, 0], [s * .06, .7, 0], [s * .06, .2, .04], [s * -.08, -.1, .12]], .24, .16), s * .86, 0, .42, 0, s * .5)); return .62; },
  pomp(g) { g.add(H([[1.42, .9, .95, 0, -.1], [1.6, .93, .98, 0, -.08], [1.85, .74, .82, 0, -.1], [2.06, .42, .5, 0, -.12], [2.12, .01, .01, 0, -.12]], 16, { rep: 3 }), shell([[.2, .9, .8, 0, -.2], [-.5, .74, .5, 0, -.3], [-1.3, .4, .3, 0, -.4], [-1.9, .02, .02, 0, -.5]]));
    for (const [y, z, r, w] of [[1.84, .62, .5, 1.12], [2.24, .34, .52, 1.0], [2.5, -.1, .44, .78]]) { const roll = H([-1, -.93, -.75, -.45, 0, .45, .75, .93, 1].map(q => { const k = Math.max(.02, r * Math.sqrt(1 - q * q)); return [q * w, k, k, 0, q * q * -.3]; }), 10, { rep: 2 }); put(g, roll, 0, y, z, 0, 0, Math.PI / 2); }
    both(s => put(g, drill(1.7, .24, 4), s * .92, 1.1, .3)); return 1.75; },
  spikes(g) { g.add(cap(1.01), shell([[.3, .95, .84, 0, -.18], [0, .7, .5, 0, -.24]])); const S = [[0, 2.0, -.1, 0, 1.5], [.55, 1.9, -.1, -.6, 1.4], [-.55, 1.9, -.1, .6, 1.4], [.85, 1.5, -.3, -1.15, 1.35], [-.85, 1.5, -.3, 1.15, 1.35], [.9, 1.0, -.35, -1.7, 1.2], [-.9, 1.0, -.35, 1.7, 1.2], [.8, .5, -.4, -2.2, 1.2], [-.8, .5, -.4, 2.2, 1.2]];
    for (const [x, y, z, rz, l] of S) put(g, H([[-.3, .3, .24], [.1, .34, .26], [l * .6, .2, .15, 0, -.1], [l, .01, .01, 0, -.24]], 6, { rep: 1 }), x, y, z, -.25, 0, rz); for (const [x, y, rz] of [[0, 1.3, -2.8], [.4, .9, -2.9], [-.4, .9, 2.9]]) put(g, H([[-.2, .34, .26], [.6, .26, .18], [1.6, .01, .01, 0, .1]], 6), x, y, -.95, .2, 0, rz);
    both(s => put(g, lock([[0, 1.3, 0], [s * .1, .6, .02], [s * -.02, -.1, .08]], .2), s * .84, 0, .42, 0, s * .4)); return 1.45; },
};

export function buildWig(id) {
  const g = new THREE.Group(); g.dip = STYLES[id](g); g.updateMatrixWorld(true);
  // Each strand remembers where on the head it sits, so two-tone colouring lines up across pieces.
  g.ties = g.children.filter(o => o.material !== hairMat);
  g.traverse(o => { if (o.material !== hairMat) return; if (o.children[0]) o.children[0].material = hairInk; const p = o.geometry.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); v.toArray(a, i * 3); } o.geometry.setAttribute('aHead', new THREE.BufferAttribute(a, 3)); });
  return g;
}
export function dye(a, b, mix, dip) { const u = hairMat.uniforms; u.uA.value.set(a); u.uB.value.set(b); u.uMode.value = mix; u.uDip.value = dip; }
