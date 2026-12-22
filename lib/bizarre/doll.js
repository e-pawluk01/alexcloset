import { THREE, INK, canvas, tex, crisp, flat, satin, mat, mesh, loft, ball, heart, put, TAU } from "./kit.js";

// The doll's body: rigid low-poly pieces with visible ball joints, like the
// fashion dolls and like the console. Clothes hang off the same pieces.

export const LOOKS = [
  { name: 'Porcelain', skin: '#f6d9c6', shade: '#c98a86', blush: '#ff8fae', lid: '#ff5fa8', lip: '#c4164f', sky: '#ffd42e', ray: '#ffe777', floor: '#ff8fbf', hot: '#ff5fa8', acc: '#ffd42e', fur: '#d3a9e6' },
  { name: 'Lilac', skin: '#c9a9ee', shade: '#7d58b8', blush: '#ff7ac0', lid: '#ffd42e', lip: '#5b1a78', sky: '#5a2fae', ray: '#7549cf', floor: '#ffb0d6', hot: '#ff86c0', acc: '#ffe14a', fur: '#ffb6da' },
  { name: 'Mint', skin: '#9fe3c4', shade: '#3f9a8b', blush: '#ff8fae', lid: '#8a3fd0', lip: '#e0245e', sky: '#ff5f9d', ray: '#ff82b4', floor: '#d9fff0', hot: '#35cfae', acc: '#fff06a', fur: '#b79bf0' },
  { name: 'Frost', skin: '#dcebff', shade: '#7f9ad0', blush: '#ff9ab8', lid: '#3b7fe0', lip: '#a50f3c', sky: '#d81e4e', ray: '#f4476c', floor: '#ffc4d4', hot: '#ff7aa8', acc: '#ffdf5a', fur: '#ff9fb8' },
];

function pupil(g, x, y, kind, c) {
  g.fillStyle = c; g.strokeStyle = c; g.beginPath();
  if (kind === 'heart') { g.moveTo(x, y + 7); g.bezierCurveTo(x - 11, y - 1, x - 6, y - 9, x, y - 3); g.bezierCurveTo(x + 6, y - 9, x + 11, y - 1, x, y + 7); g.fill(); }
  else if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 3.2 : 8; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
  else if (kind === 'cat') { g.ellipse(x, y, 1.9, 9.5, 0, 0, TAU); g.fill(); }
  else if (kind === 'cross') { g.fillRect(x - 1.6, y - 8, 3.2, 16); g.fillRect(x - 5.5, y - 4, 11, 3.2); }
  else if (kind === 'spiral') { g.lineWidth = 2.4; for (let i = 0; i < 40; i++) { const a = i * .42, r = i * .24; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15); } g.stroke(); }
  else { g.ellipse(x, y, 4, 6, 0, 0, TAU); g.fill(); }
}
export function faceTex(L, E) {
  return tex(canvas(128, 128, g => {
    g.fillStyle = L.skin; g.fillRect(0, 0, 128, 128);
    const soft = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    soft(64, 122, 40, 16, L.shade, .7); soft(64, 28, 70, 24, L.shade, .55);
    for (const s of [-1, 1]) {
      g.save(); g.translate(64, 0); g.scale(s, 1);
      soft(40, 91, 17, 10, L.blush, .85); soft(47, 101, 10, 16, L.shade, .5); soft(26, 62, 26, 17, L.lid, .95); soft(40, 57, 16, 11, L.lid, .9);
      // big tilted almond eye
      const eye = () => { g.beginPath(); g.moveTo(9, 77); g.bezierCurveTo(14, 60, 32, 55, 47, 62); g.bezierCurveTo(44, 76, 33, 84, 22, 83); g.bezierCurveTo(16, 83, 12, 81, 9, 77); };
      eye(); g.fillStyle = '#fffaf6'; g.fill(); g.save(); eye(); g.clip();
      g.fillStyle = INK; g.beginPath(); g.ellipse(27, 71, 11.5, 13, 0, 0, TAU); g.fill();
      g.fillStyle = s < 0 ? E.left || E.iris : E.iris; g.beginPath(); g.ellipse(27, 71, 9.4, 11, 0, 0, TAU); g.fill(); if (E.ring) { g.fillStyle = E.ring; g.beginPath(); g.ellipse(27, 72, 6.2, 7.6, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#ffffff'; g.globalAlpha = .4; g.beginPath(); g.ellipse(27, 78, 7, 4.5, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
      pupil(g, 27, 71, E.pupil, E.pupilColour || INK);
      g.fillStyle = 'rgba(29,10,34,.45)'; g.fillRect(5, 54, 46, 12); g.restore();
      g.fillStyle = '#ffffff'; g.fillRect(29 * 1 - (s < 0 ? 9 : 0), 63, 6, 5); g.fillRect(22 + (s < 0 ? 8 : 0), 77, 3, 3);
      // lashes and wing
      g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(8, 78); g.bezierCurveTo(14, 58, 32, 52, 50, 59); g.stroke();
      g.lineWidth = 3; for (const [a, b, c, d] of [[46, 60, 57, 50], [41, 57, 50, 46], [35, 55, 41, 45]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
      g.lineWidth = 1.8; g.beginPath(); g.moveTo(15, 82); g.bezierCurveTo(24, 87, 36, 83, 45, 69); g.stroke(); for (const x of [31, 37]) { g.beginPath(); g.moveTo(x, 83); g.lineTo(x + 4, 89); g.stroke(); }
      // arched brow
      g.fillStyle = INK; g.beginPath(); g.moveTo(9, 52); g.quadraticCurveTo(32, 33, 53, 42); g.quadraticCurveTo(33, 39, 11, 57); g.fill();
      g.restore();
    }
    // nose, lips, heart beauty mark
    g.strokeStyle = L.shade; g.lineWidth = 2; g.beginPath(); g.moveTo(60, 95); g.lineTo(64, 97); g.lineTo(68, 95); g.stroke();
    g.fillStyle = L.lip; g.beginPath(); g.moveTo(49, 107); g.quadraticCurveTo(57, 100, 64, 104); g.quadraticCurveTo(71, 100, 79, 107); g.quadraticCurveTo(64, 111, 49, 107); g.fill();
    g.fillStyle = L.hot; g.beginPath(); g.moveTo(51, 108); g.quadraticCurveTo(64, 111, 77, 108); g.quadraticCurveTo(64, 122, 51, 108); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(48, 106.5); g.quadraticCurveTo(64, 111, 80, 106.5); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(60, 112, 7, 2);
    g.fillStyle = INK; g.fillRect(96, 92, 2, 3); g.fillRect(99, 92, 2, 3); g.fillRect(96, 94, 5, 2); g.fillRect(97, 96, 3, 1); g.fillRect(98, 97, 1, 1);
    crisp(g, 128, 128);
  }));
}

export function buildDoll() {
  const doll = new THREE.Group(), seg = {}, rig = { seg, group: doll, d: { sh: [.64, 1.1], arm: [1.24, 1.14], head: [0, 1.6, .05], hip: [.27, -.45], leg: [2.14, 2.04] } };
  const M = rig.mats = { skin: mat(flat('#ffffff', '#f6ecec', '#ffffff')), face: mat(null, { hatch: 0 }), gold: mat(flat('#ffd23a', '#d99a1a', '#fff3a8')), nail: mat(flat('#ffffff', '#e6d8e6', '#ffffff'), { hatch: 0 }), slip: mat(satin('#fff6fa', '#ffe3ef', '#ffffff')) };
  const torso = rig.torso = new THREE.Group(), head = rig.head = new THREE.Group(), hips = rig.hips = new THREE.Group();
  doll.add(hips, torso, head);
  // origin of torso = waist; bust, shoulders and a long fashion-doll neck
  torso.add(mesh(loft([[-.5, .5, .38], [0, .33, .27], [.45, .47, .38, 0, .04], [.78, .5, .42, 0, .1], [1.05, .5, .32, 0, .03], [1.24, .56, .25], [1.38, .3, .2, 0, -.02], [1.44, .17, .17, 0, -.01], [1.72, .16, .16, 0, .04]], 10), M.skin));
  hips.add(mesh(loft([[-.75, .3, .3], [-.45, .58, .46], [0, .5, .4], [.3, .34, .28]], 10), M.skin));
  // head, origin at the chin
  const HD = [[-.01, .02, .02, 0, .4], [.01, .15, .12, 0, .38], [.1, .32, .28, 0, .29], [.27, .5, .47, 0, .18], [.5, .67, .65, 0, .08], [.8, .8, .79, 0, .02], [1.1, .86, .87, 0, -.02], [1.42, .84, .89, 0, -.05], [1.72, .68, .75, 0, -.08], [1.92, .4, .46, 0, -.1], [2.0, .02, .02, 0, -.1]];
  head.add(mesh(loft(HD, 18, { uv: (a, t, r) => Math.cos(a) < -.01 ? [a < 0 ? .015 : .985, .5] : [.5 + Math.sin(a) * r[1] / 1.84, Math.max(.01, r[0] / 2.02)] }), M.face));
  head.add(mesh(loft([[.6, .001, .001, 0, .78], [.61, .07, .08, 0, .76], [.93, .022, .02, 0, .81]], 4), M.skin, false));
  for (const s of [-1, 1]) { const e = mesh(ball(.09, .2, .13, 6, 4), M.skin); e.position.set(s * .83, .8, -.05); e.rotation.z = s * -.25; head.add(e); const j = mesh(ball(.09, .09, .09, 5, 3), M.gold); j.position.set(s * .87, .53, 0); head.add(j); }
  // limbs: rigid pieces with visible ball joints, like the dolls and like the console
  const limb = (r) => loft(r, 7), S = (n, g, m) => { seg[n] = mesh(g, m); doll.add(seg[n]); return seg[n]; };
  for (const s of ['L', 'R']) {
    S('ua' + s, limb([[.02, .02, .02], [0, .13, .13], [-.35, .125, .125], [-1.22, .085, .085]]), M.skin); S('fa' + s, limb([[0, .09, .09], [-.3, .108, .1], [-1.12, .058, .058]]), M.skin);
    S('el' + s, ball(.1, .1, .1, 6, 4), M.skin); S('wr' + s, ball(.066, .066, .066, 6, 3), M.skin); S('sh' + s, ball(.15, .15, .15, 7, 4), M.skin);
    S('th' + s, limb([[0, .26, .26], [-.7, .22, .22], [-1.85, .135, .14]]), M.skin); S('ca' + s, limb([[0, .13, .13], [-.5, .155, .165, 0, -.03], [-1.72, .075, .08]]), M.skin); S('kn' + s, ball(.14, .14, .14, 7, 4), M.skin);
    const h = seg['ha' + s] = new THREE.Group(); doll.add(h); h.add(mesh(loft([[0, .06, .05], [-.12, .13, .055], [-.34, .14, .05], [-.35, .01, .01]], 6), M.skin)); h.fingers = [];
    for (let i = 0; i < 5; i++) { const f = new THREE.Group(), th = i === 4, k = s === 'L' ? 1 : -1, len = th ? .24 : [.36, .42, .4, .31][i]; f.add(mesh(loft([[0, .05, .046], [-len, .038, .036]], 4), M.skin)); const n = mesh(loft([[.02, .048, .04], [-.07, .036, .03], [-.11, .01, .01]], 4), M.nail, false); n.position.y = -len; f.add(n); f.position.set(k * (th ? .13 : .1 - i * .068), th ? -.12 : -.32, 0); h.fingers.push(f); h.add(f); }
    h.scale.setScalar(1.45);
    // foot arched like a fashion doll's, ready for heels
    const ft = seg['ft' + s] = new THREE.Group(); doll.add(ft); const foot = mesh(loft([[-.02, .09, .1], [.2, .12, .13], [.6, .14, .1], [.92, .13, .06], [1.03, .01, .01]], 7), M.skin); put(ft, foot, 0, -.02, -.14, 2.1);
  }
  for (const s of ['L', 'R']) { seg['th' + s].scale.y = 2.14 / 1.88; seg['ca' + s].scale.y = 2.04 / 1.76; }
  // a plain slip, only seen if she has no dress on
  const slip = [mesh(loft([[-.1, .37, .31], [.45, .5, .41, 0, .04], [.78, .53, .45, 0, .1], [.95, .52, .36, 0, .05]], 10), M.slip), mesh(loft([[.3, .37, .31], [-.35, .74, .62], [-.8, .86, .74, 0, 0, .05, 9]], 18), M.slip)];
  torso.add(slip[0]); hips.add(slip[1]); doll.slip = slip;
  return rig;
}
