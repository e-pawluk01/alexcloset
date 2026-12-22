import { THREE, V } from "./kit.js";

// Poses are a few numbers each; the arms and legs are solved to reach them.
// The doll and her Stand are two rigs posed by the same code.

const FL = { rest: [.1, .04, -.04, -.12, .5], splay: [.5, .17, -.14, -.46, 1.1], point: [.03, 0, 0, 0, .5], fist: [.02, 0, 0, -.02, .3] };
export const POSES = [
  { name: 'Stand', hip: [.16, 5.3, 0], hr: [0, .12, .07], tr: [-.05, -.1, -.13], hd: [.02, .16, .1], hL: [-.62, .1, .3], pL: [-1, .1, -.4], fL: [.55, -.5, .5], nL: [-.6, .2, .7], hR: [.98, -.78, .42], pR: [.6, 0, -1], fR: [.25, -1, .25], nR: [1, .1, .3], fgL: 'rest', fgR: 'rest', oL: [-.42, .05], oR: [.52, .5], yL: -.25, yR: .5, cam: [.16, .0, 17.5, 5.3], g: 1 },
  { name: 'Reveal', hip: [-.3, 5.2, 0], hr: [0, .3, -.12], tr: [-.16, -.42, .26], hd: [.05, .16, -.2], hL: [.0, 1.38, 1.6], pL: [-1, -.7, .2], fL: [-.12, 1, -.05], nL: [.15, .05, 1], hR: [.6, .02, .42], pR: [1, .1, -.5], fR: [-.5, -.6, .5], nR: [.6, .1, .7], fgL: 'splay', fgR: 'rest', oL: [-.95, -.1], oR: [.95, .7], yL: -.5, yR: .75, cam: [-.26, -.1, 16.5, 5.5], g: 1 },
  { name: 'Accuse', hip: [.1, 5.05, -.1], hr: [.05, -.5, .08], tr: [.06, .55, .16], hd: [.1, -.12, -.18], hL: [-1.0, .3, -.5], pL: [-.6, .4, -1], fL: [-.5, -1, -.2], nL: [-1, 0, .3], hR: [.55, 1.12, 2.4], pR: [1, -.6, .2], fR: [-.06, .02, 1], nR: [0, 1, 0], fgL: 'splay', fgR: 'point', oL: [-.95, -.55], oR: [.85, .95], yL: -.7, yR: .25, cam: [.3, -.11, 15.8, 5.05], g: 1 },
  { name: 'Swoon', hip: [.42, 5.15, .1], hr: [.05, .5, .22], tr: [-.3, -.35, -.42], hd: [-.1, .5, .3], hL: [-.35, 2.5, -.3], pL: [-1, .5, .2], fL: [.9, .4, -.3], nL: [0, 1, .4], hR: [2.3, 1.5, .5], pR: [.2, -1, .2], fR: [1, .5, .2], nR: [-.4, .6, .8], fgL: 'splay', fgR: 'splay', oL: [-.6, .75], oR: [.62, -.2], yL: -.2, yR: .85, cam: [.35, -.06, 16.8, 5.4], g: 1 },
];

// It poses with her: hers mirrored, answered or doubled, never the same stance twice.
export const SPOSES = [
  { hip: [0, 5.6, 0], hr: [0, -.1, -.05], tr: [.12, .1, .06], hd: [.22, -.12, -.06], hL: [-2.0, -.5, .55], pL: [-1, 0, -1], fL: [-.1, -1, .4], nL: [0, .1, 1], hR: [1.05, -.25, .5], pR: [1, .1, -.5], fR: [-.6, -.5, .5], nR: [.6, .2, .7], fgL: 'splay', fgR: 'fist', oL: [-.8, 1.6, -.2], oR: [.7, 2.1, -.9], yL: -.3, yR: .4, at: [.95, .75, -2.8, -.05] },
  { hip: [0, 5.6, 0], hr: [0, -.3, .1], tr: [.08, .3, -.16], hd: [.2, -.1, .2], hL: [-2.35, .35, 1.1], pL: [-.4, -1, -.3], fL: [-.8, .7, .3], nL: [.3, .2, 1], hR: [.62, 1.95, 1.75], pR: [1, -.8, .2], fR: [.1, 1, -.05], nR: [-.1, .05, 1], fgL: 'splay', fgR: 'splay', oL: [-1.1, 1.5, .1], oR: [.9, 2.3, -.9], yL: -.5, yR: .5, at: [1.0, .8, -2.8, -.04] },
  { hip: [0, 5.6, 0], hr: [.05, -.4, .05], tr: [.18, .35, .06], hd: [.16, -.2, -.1], hL: [-1.75, .95, .3], pL: [-1, -.2, -1], fL: [.35, .5, 1], nL: [-.3, 1, 0], hR: [1.35, 1.5, 2.5], pR: [1, -.7, 0], fR: [-.02, -.12, 1], nR: [0, 1, 0], fgL: 'fist', fgR: 'point', oL: [-1.2, 1.4, -.4], oR: [.7, 2.3, .3], yL: -.6, yR: .2, at: [-.75, .75, -2.8, .05] },
  { hip: [0, 5.6, 0], hr: [0, .25, -.14], tr: [.02, .2, .3], hd: [.14, -.1, .2], hL: [-.45, 3.55, .5], pL: [-1, .2, .3], fL: [.7, .8, 0], nL: [0, -.2, 1], hR: [2.7, -.15, .9], pR: [.3, -1, -.5], fR: [.8, -.4, .5], nR: [0, .7, .8], fgL: 'splay', fgR: 'splay', oL: [-.6, 1.7, .4], oR: [1.2, 1.9, -.7], yL: -.2, yR: .8, at: [-.95, .75, -2.8, .06] },
];

export const clone = o => JSON.parse(JSON.stringify(o));
export const lerp = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * t : (t > .5 ? b[k] : a[k]); return o; };
const DOWN = V(0, -1, 0);
let RS = {};
function bone(n, a, b) { const m = RS[n]; m.position.copy(a); m.quaternion.setFromUnitVectors(DOWN, b.clone().sub(a).normalize()); }
function twist(n, fwd) { // roll a piece so its front faces fwd
  const m = RS[n], d = DOWN.clone().applyQuaternion(m.quaternion), f = V(...fwd).sub(d.clone().multiplyScalar(d.dot(V(...fwd)))).normalize(), c = V(0, 0, 1).applyQuaternion(m.quaternion);
  const ang = Math.atan2(d.dot(c.clone().cross(f)), c.dot(f)); m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(d, ang));
}
function reach(a, t, l1, l2, pole) { const d = t.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * .998; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } const n = d.clone().normalize(), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().sub(n.clone().multiplyScalar(pole.dot(n))).normalize(); return [a.clone().add(n.multiplyScalar(x)).add(p.multiplyScalar(h)), a.clone().add(d)]; }
// Hands rest on a full skirt instead of sinking into it. The skirt is a list of [height, radius] from the hips.
function clear(w, f, H, skirt) {
  const inv = H.matrix.clone().invert(), q = w.clone().applyMatrix4(inv), tip = w.clone().add(f.clone().multiplyScalar(.62)).applyMatrix4(inv); let push = 0;
  for (const p of [q, tip]) { if (p.y > skirt[0][0] || p.y < skirt.at(-1)[0] - .2) continue; let r = skirt.at(-1)[1]; for (let i = 1; i < skirt.length; i++) if (p.y >= skirt[i][0]) { const [a, b] = [skirt[i - 1], skirt[i]]; r = a[1] + (b[1] - a[1]) * (a[0] - p.y) / (a[0] - b[0]); break; } push = Math.max(push, r + .16 - Math.hypot(p.x, p.z / .9)); }
  if (push > 0) { const l = Math.hypot(q.x, q.z) || 1; q.x += q.x / l * push; q.z += q.z / l * push * .9; }
  return q.applyMatrix4(H.matrix);
}
export function apply(P, t, rig) {
  const d = rig.d; RS = rig.seg;
  const br = Math.sin(t * 2.2) * .02, H = rig.hips, T = rig.torso, D = rig.head;
  H.position.set(...P.hip); H.rotation.set(...P.hr);
  T.position.copy(V(0, .18, 0).applyEuler(H.rotation).add(H.position)); T.rotation.set(P.tr[0] + br, P.tr[1], P.tr[2]); T.updateMatrixWorld(true); H.updateMatrixWorld(true);
  const wt = v => V(...v).applyMatrix4(T.matrix), wd = v => V(...v).applyEuler(T.rotation);
  T.updateMatrix(); H.updateMatrix();
  D.position.copy(V(...d.head).applyMatrix4(T.matrix)); D.rotation.set(P.hd[0], P.hd[1], P.hd[2]);
  for (const [s, k] of [['L', -1], ['R', 1]]) {
    const sh = V(k * d.sh[0], d.sh[1], 0).applyMatrix4(T.matrix), aim = wt(P['h' + s]), [el, wr] = reach(sh, rig.skirt ? clear(aim, V(...P['f' + s]).normalize(), H, rig.skirt) : aim, ...d.arm, wd(P['p' + s]));
    RS['sh' + s].position.copy(sh); RS['el' + s].position.copy(el); RS['wr' + s].position.copy(wr); bone('ua' + s, sh, el); bone('fa' + s, el, wr); twist('fa' + s, [0, .1, 1]); twist('ua' + s, [0, 0, 1]);
    const y = V(...P['f' + s]).normalize().negate(), z = V(...P['n' + s]), x = y.clone().cross(z).normalize(); z.copy(x).cross(y); RS['ha' + s].position.copy(wr); RS['ha' + s].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const f = FL[P['fg' + s]], q = s === 'L' ? 1 : -1; RS['ha' + s].fingers.forEach((e, i) => { e.rotation.set(P['fg' + s] === 'fist' || P['fg' + s] === 'point' && i > 0 ? (i === 4 ? 1.1 : 2.5) : -.18, 0, f[i] * q); });
    const hp = V(k * d.hip[0], d.hip[1], 0).applyMatrix4(H.matrix), o = P['o' + s], yw = P['y' + s], an = rig.float ? V(...o) : V(o[0] - Math.sin(yw) * .05, .72, o[1]), [kn, an2] = reach(hp, an, ...d.leg, V(k * .35 + Math.sin(yw), 0, 1));
    bone('th' + s, hp, kn); bone('ca' + s, kn, an2); twist('ca' + s, [Math.sin(yw), 0, Math.cos(yw)]); RS['kn' + s].position.copy(kn); RS['ft' + s].position.copy(an2); if (rig.float) RS['ft' + s].rotation.set(1.05, yw, 0, 'YXZ'); else { RS['ft' + s].rotation.set(0, yw, 0); }
  }
}

