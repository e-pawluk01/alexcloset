import { THREE, V, INK, canvas, tex, crisp, flat, satin, laceTex, mat, mesh, loft, ball, box, bow, spike, heart, put, TAU } from "./kit.js";

// Her Stand: a lop-eared knight in quilted armour, on the same kind of rig as the doll.

const quilt = tex(canvas(32, 32, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 32, 32); g.strokeStyle = '#a99bb8'; g.lineWidth = 1.5; for (const k of [-32, -16, 0, 16, 32]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 32, 32); g.moveTo(k + 32, 0); g.lineTo(k, 32); g.stroke(); } g.fillStyle = '#ffd23a'; for (const [x, y] of [[0, 0], [16, 0], [8, 8], [24, 8], [0, 16], [16, 16], [8, 24], [24, 24]]) g.fillRect(x - 1, y - 1, 2, 2); }));
const suit = tex(canvas(32, 32, g => { g.fillStyle = '#3a2050'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#5a3478'; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 3, 32); g.fillStyle = '#26123a'; for (let y = 0; y < 32; y += 8) g.fillRect(0, y, 32, 2); }));
const maskTex = L => tex(canvas(96, 96, g => {
  g.fillStyle = '#fff4ee'; g.fillRect(0, 0, 96, 96); g.fillStyle = '#d9bfd0'; g.fillRect(0, 78, 96, 18); g.fillRect(0, 0, 14, 96); g.fillRect(82, 0, 14, 96);
  for (const q of [-1, 1]) { g.save(); g.translate(48, 0); g.scale(q, 1);
    g.fillStyle = INK; g.beginPath(); g.moveTo(4, 50); g.lineTo(38, 30); g.lineTo(35, 50); g.lineTo(20, 58); g.fill();
    g.fillStyle = L.acc; g.beginPath(); g.moveTo(9, 50); g.lineTo(33, 37); g.lineTo(31, 48); g.lineTo(20, 54); g.fill(); g.fillStyle = '#fff'; g.fillRect(16, 47, 9, 3);
    g.fillStyle = INK; g.beginPath(); g.moveTo(2, 43); g.lineTo(40, 18); g.lineTo(38, 26); g.lineTo(5, 47); g.fill();
    g.fillStyle = L.hot; g.beginPath(); g.moveTo(17, 59); g.lineTo(29, 55); g.lineTo(21, 84); g.fill(); g.fillStyle = INK; g.fillRect(30, 60, 2, 12); g.fillRect(34, 58, 2, 10);
    g.restore(); }
  g.fillStyle = L.hot; g.beginPath(); g.moveTo(48, 30); g.bezierCurveTo(36, 20, 38, 10, 48, 17); g.bezierCurveTo(58, 10, 60, 20, 48, 30); g.fill();
  g.fillStyle = '#c79fb6'; g.fillRect(46, 50, 1, 14); g.fillRect(49, 50, 1, 14); g.fillStyle = INK; g.fillRect(43, 65, 10, 2);
  g.fillStyle = L.lip; g.beginPath(); g.moveTo(36, 75); g.lineTo(44, 71); g.lineTo(48, 73); g.lineTo(52, 71); g.lineTo(60, 75); g.lineTo(48, 82); g.fill(); g.fillStyle = INK; g.fillRect(35, 75, 26, 1.6);
  crisp(g, 96, 96);
}));
export function buildStand() {
  const guard = new THREE.Group(), SR = { group: guard, seg: {}, float: true, d: { sh: [1.2, 1.32], arm: [1.6, 1.5], head: [0, 1.86, .1], hip: [.44, -.5], leg: [2.25, 2.15] } };
  const M = { gold: mat(flat('#ffd23a', '#d99a1a', '#fff3a8')), hot: mat(satin('#ff5fa8', '#e23c8c', '#ff9cca')), lace: mat(laceTex, { double: true }) };
  const P = guard.plate = mat(quilt), D = mat(suit), F = guard.mask = mat(null, { hatch: 0 }), E = guard.fur = mat(flat('#ffffff', '#ece0f0', '#ffffff'), { shade: '#6a3f96' }), G = M.gold, H = M.hot, seg = SR.seg;
  const T = SR.torso = new THREE.Group(), K = SR.hips = new THREE.Group(), N = SR.head = new THREE.Group(); guard.add(T, K, N);
  // torso: heroic V shape, corset waist, chest plates, belly plates
  T.add(mesh(loft([[-.3, .52, .42], [.05, .46, .38], [.5, .78, .55, 0, .04], [.95, 1.02, .66, 0, .08], [1.28, 1.0, .52], [1.48, .6, .36], [1.62, .24, .24], [1.95, .22, .22, 0, .05]], 12), D));
  T.add(mesh(loft([[-.32, .57, .47], [.02, .5, .43], [.4, .74, .57, 0, .03], [.46, .7, .53, 0, .03]], 12, { rep: 4 }), P));
  for (const y of [-.2, .02, .24]) for (const q of [-1, 1]) put(T, mesh(box(.36, .055, .05), G, false), 0, y, .47 + Math.max(0, y) * .3, 0, 0, q * .55);
  for (const q of [-1, 1]) { put(T, mesh(ball(.5, .36, .3, 8, 5), P), q * .45, .98, .48, 0, q * .3, q * -.12); put(T, mesh(loft([[0, .52, .05], [.09, .5, .05]], 8), G, false), q * .45, .62, .58, 0, q * .3, q * -.12);
    for (const y of [.55]) put(T, mesh(ball(.2, .13, .12, 6, 3), D), q * .2, y, .57); }
  put(T, heart(H, .95), 0, 1.04, .8); put(T, mesh(loft([[0, .3, .3, 0, 0, .05, 9], [.2, .5, .46, 0, 0, .12, 9], [.12, .74, .6, 0, 0, .12, 9]], 27, { rep: 6 }), M.lace), 0, 1.52, .02);
  const bk = put(T, bow(H, 2.3), 0, .5, -.75); bk.rotation.y = Math.PI;
  // hips: belt, lace peplum, armour petals
  K.add(mesh(loft([[-.85, .5, .46], [-.4, .72, .58], [0, .6, .48], [.25, .5, .42]], 10), D), mesh(loft([[0, .68, .56], [.2, .6, .5]], 12), G), mesh(loft([[.04, .7, .58, 0, 0, .04, 10], [-.62, 1.3, 1.1, 0, 0, .1, 10]], 30, { rep: 6 }), M.lace));
  for (const a of [-1.75, -1.0, 0, 1.0, 1.75, Math.PI]) { const p = new THREE.Group(); p.rotation.y = a; K.add(p); put(p, mesh(loft([[-1.05, .03, .02], [-.75, .27, .07], [-.15, .3, .1], [.02, .22, .08]], 6), P), 0, .06, a ? .82 : .86, -.42); }
  put(K, heart(G, .7), 0, .08, .72);
  // head: porcelain mask in a quilted hood, gold crown, long lop ears
  const hd = [[0, .16, .14, 0, .2], [.12, .3, .32, 0, .13], [.4, .45, .5, 0, .06], [.72, .53, .58, 0, .02], [1.02, .5, .56, 0, -.02], [1.28, .33, .4, 0, -.04], [1.38, .02, .02, 0, -.04]];
  N.add(mesh(loft(hd, 14, { uv: (a, t, q) => Math.cos(a) < -.01 ? [a < 0 ? .02 : .98, .1] : [.5 + Math.sin(a) * q[1] / 1.1, Math.max(.01, q[0] / 1.38)] }), F));
  put(N, mesh(loft([[0, .001, .001], [.02, .05, .07], [.34, .02, .02]], 4), F, false), 0, .5, .56);
  N.add(mesh(loft([[-.12, .4, .3, 0, -.16], [.3, .56, .52, 0, -.12], [.8, .63, .6, 0, -.08]], 10, { a0: .24 * TAU, a1: .76 * TAU, rep: 2 }), P), mesh(loft([[1.02, .56, .63, 0, -.02], [1.2, .5, .56, 0, -.04], [1.42, .28, .34, 0, -.06], [1.5, .01, .01, 0, -.06]], 12, { rep: 3 }), P), mesh(loft([[.98, .58, .65, 0, -.02], [1.1, .59, .66, 0, -.02]], 12), G));
  for (const a of [-1.1, -.55, 0, .55, 1.1]) put(N, spike(G, .09, a ? .34 : .52), Math.sin(a) * .56, 1.08, Math.cos(a) * .62 - .02, .22, a, 0);
  SR.ears = []; for (const q of [-1, 1]) { const e = new THREE.Group(); put(N, e, q * .46, 1.2, -.04, 0, 0, q * .5); SR.ears.push(e);
    e.add(mesh(loft([[.12, .02, .02], [0, .2, .15], [-.7, .33, .13, q * .1], [-1.7, .38, .12, q * -.08], [-2.5, .28, .1, q * -.34], [-2.85, .02, .02, q * -.46]], 7), E)); const inn = mesh(loft([[-.2, .1, .03], [-.9, .2, .04, q * .08], [-1.7, .23, .04, q * -.08], [-2.4, .1, .03, q * -.3]], 5), H, false); inn.position.z = .11; e.add(inn);
    put(e, mesh(loft([[0, .27, .2], [.14, .24, .18]], 8), G), q * .04, -.5, 0); put(e, heart(G, .42), q * -.34, -2.55, .16); }
  // limbs
  const S = (n, g, m) => { seg[n] = mesh(g, m); guard.add(seg[n]); return seg[n]; };
  for (const q of ['L', 'R']) { const k = q === 'L' ? -1 : 1;
    const ua = S('ua' + q, loft([[.1, .1, .1], [0, .34, .34], [-.4, .37, .35], [-.85, .33, .31], [-1.55, .21, .21]], 9), D); S('sh' + q, ball(.34, .34, .34, 8, 5), D); S('el' + q, ball(.23, .23, .23, 7, 4), G); S('wr' + q, ball(.17, .17, .17, 6, 3), D);
    put(ua, mesh(loft([[.42, .05, .05], [.3, .42, .4], [0, .6, .56], [-.34, .64, .6], [-.4, .56, .52]], 9, { rep: 3 }), P)); put(ua, mesh(loft([[-.32, .56, .52, 0, 0, .05, 8], [-.62, .7, .66, 0, 0, .12, 8]], 24, { rep: 5 }), M.lace)); put(ua, heart(H, .8), 0, .02, .56);
    for (const a of [-.8, 0, .8]) put(ua, spike(G, .1, .34), Math.sin(a) * .34 * k, .32, Math.cos(a) * .1, 0, 0, -a * .6 * k); put(ua, mesh(loft([[-1.12, .33, .32], [-1.0, .34, .33]], 9), H));
    const fa = S('fa' + q, loft([[0, .22, .22], [-.4, .31, .29], [-1.45, .16, .16]], 9), D); put(fa, mesh(loft([[-.24, .36, .33], [-.5, .38, .35], [-1.3, .25, .24], [-1.34, .22, .2]], 9, { rep: 3 }), P)); put(fa, mesh(loft([[-1.2, .24, .23, 0, 0, .05, 7], [-1.48, .42, .4, 0, 0, .12, 7]], 21, { rep: 4 }), M.lace)); put(fa, bow(H, .4), 0, -.42, .4);
    S('th' + q, loft([[.1, .2, .2], [0, .5, .48], [-.7, .47, .45], [-2.2, .27, .28]], 9), D); S('kn' + q, ball(.32, .34, .34, 7, 4), G); put(seg['th' + q], mesh(loft([[-1.35, .42, .4], [-1.15, .45, .43]], 9), H));
    const ca = S('ca' + q, loft([[0, .27, .28], [-.6, .33, .37, 0, -.05], [-2.1, .16, .17]], 9), D); put(ca, mesh(loft([[-.3, .37, .38], [-.7, .4, .42], [-1.95, .24, .25]], 9, { rep: 3 }), P));
    const ft = seg['ft' + q] = new THREE.Group(); guard.add(ft); const last = mesh(loft([[0, .23, .25], [.5, .27, .24, 0, .08], [1.2, .14, .12, 0, .1], [1.55, .01, .01, 0, .16]], 7), P); last.rotation.x = Math.PI / 2; last.position.z = -.12; ft.add(last); put(ft, spike(G, .1, .5), 0, .05, -.2, -2.4);
    const h = seg['ha' + q] = new THREE.Group(); guard.add(h); h.fingers = []; h.scale.setScalar(2.05); h.add(mesh(loft([[0, .07, .06], [-.12, .16, .075], [-.34, .17, .07], [-.35, .01, .01]], 6), E)); put(h, heart(G, .3), 0, -.18, .09);
    for (let i = 0; i < 5; i++) { const f = new THREE.Group(), th = i === 4, c = -k, len = th ? .22 : [.34, .4, .38, .3][i]; f.add(mesh(loft([[0, .055, .052], [-len, .042, .04]], 5), E)); const n = mesh(loft([[.02, .05, .045], [-.14, .01, .01]], 5), G, false); n.position.y = -len; f.add(n); f.position.set(c * (th ? .16 : .12 - i * .08), th ? -.12 : -.32, 0); h.fingers.push(f); h.add(f); }
  }
  SR.paint = L => { E.uniforms.uTint.value.set(L.fur); P.uniforms.uTint.value.set(L.fur); P.uniforms.uShade.value.set('#7a4a9a'); F.uniforms.map.value = maskTex(L); };
  return SR;
}
