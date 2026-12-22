import { THREE, INK, canvas, tex, mat, mesh, loft, ball, put, pic, TAU } from "./kit.js";

// The bunny poncho. The cape is re-draped every frame: where an arm lifts, the
// cloth rides up over it and hangs from the elbow, like the real thing.

const COLS = 30, ROWS = [[1.44, .24, .24, -.01], [1.37, .5, .42, 0], [1.24, .84, .62, .02], [.95, 1.04, .84, .05], [.64, 1.17, .97, .06], [.32, 1.28, 1.08, .06], [.02, 1.4, 1.2, .05], [-.2, 1.48, 1.28, .04]];
const T = ROWS.length, W = COLS + 1, v = new THREE.Vector3(), q = new THREE.Vector3(), inv = new THREE.Matrix4();
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

function grid(rows, map) {
  const g = new THREE.BufferGeometry(), uv = [], idx = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < W; i++) uv.push(i / COLS * map[0], j / (rows - 1) * map[1]);
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < COLS; i++) { const p = j * W + i; idx.push(p, p + W, p + W + 1, p, p + W + 1, p + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rows * W * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function smoothSeam(g, rows) { g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j < rows; j++) { const a = j * W, b = a + COLS; v.fromBufferAttribute(n, a).add(q.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } g.attributes.position.needsUpdate = n.needsUpdate = true; }

const sticker = (w, h, fn) => { const m = mat(tex(canvas(w, h, fn)), { double: true, lit: 0 }); return m; };
const bunny = () => sticker(20, 26, g => {
  const e = (x, y, rx, ry, c) => { g.fillStyle = c; for (let j = 0; j < 26; j++) for (let i = 0; i < 20; i++) if (((i + .5 - x) / rx) ** 2 + ((j + .5 - y) / ry) ** 2 <= 1) g.fillRect(i, j, 1, 1); };
  for (const [k, c] of [[1.2, INK], [0, '#fffaf6']]) { e(6, 7, 2.6 + k, 6 + k, c); e(14, 7, 2.6 + k, 6 + k, c); e(10, 17, 7.6 + k, 7 + k, c); }
  e(6, 7, 1.1, 4, '#ffb3cf'); e(14, 7, 1.1, 4, '#ffb3cf'); g.fillStyle = INK; g.fillRect(6, 17, 2, 2); g.fillRect(12, 17, 2, 2); g.fillStyle = '#ff5fa8'; g.fillRect(9, 20, 2, 1); g.fillRect(6, 11, 3, 4); g.fillRect(11, 11, 3, 4); g.fillRect(9, 12, 2, 2);
});
const patch = () => sticker(16, 14, g => { const rows = ['..###....###..', '.#####..#####.', '##############', '##############', '##############', '.############.', '..##########..', '...########...', '....######....', '.....####.....', '......##......']; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') { const edge = r[x - 1] !== '#' || r[x + 1] !== '#' || rows[y + 1]?.[x] !== '#' || rows[y - 1]?.[x] !== '#'; g.fillStyle = edge ? '#ff5f8f' : '#fff4f8'; g.fillRect(x + 1, y + 1, 1, 1); } })); g.fillStyle = '#ff86b0'; g.fillRect(4, 4, 8, 1); g.fillRect(5, 6, 6, 1); });

export function poncho(M) {
  const plush = mat(pic('e4-plush'), { double: true, shade: '#c07ab0' }), fur = M.fur;
  const cape = grid(T, [6, 3]), hem = grid(6, [8, 1]), body = mesh(cape, plush), trim = mesh(hem, fur);
  const torso = [body, trim], stuck = [];
  const pin = (o, a, t, off = .02) => { const g = new THREE.Group(); g.add(o); torso.push(g); stuck.push([g, Math.round((a / TAU + .5) * COLS), t, off]); };
  const pom = () => mesh(loft([[-.17, .02, .02], [-.13, .11, .11], [0, .18, .18, 0, 0, .08, 5], [.13, .11, .11], [.17, .02, .02]], 10), fur);
  pin(pom(), 0, 3, .08); pin(pom(), 0, 5, .1);
  const card = (w, h, m) => mesh(new THREE.PlaneGeometry(w, h), m, false), rabbit = bunny();
  pin(card(.46, .6, rabbit), -TAU / COLS * 3, 5, .06); pin(card(.46, .6, rabbit), TAU / COLS * 3, 5, .06); pin(card(.34, .3, patch()), TAU / COLS * 3, 3, .06);

  // The hood sits on her head, so it turns with her.
  const hood = new THREE.Group(), shell = mesh(loft([[.42, .98, 1.14], [.1, 1.12, 1.28], [-.4, 1.16, 1.3], [-.85, 1.0, 1.12], [-1.15, .62, .7], [-1.26, .01, .01]], 18, { rep: 5, repV: 3 }), plush);
  put(hood, shell, 0, .94, 0, Math.PI / 2);
  const rim = new THREE.TorusGeometry(1, .15, 6, 26), p = rim.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getY(i)), k = 1 + (Math.round(a / TAU * 26) % 2 ? .035 : -.02); p.setXYZ(i, Math.cos(a) * (r + .02) * k, .94 + Math.sin(a) * (r + .17) * k, p.getZ(i) * 1.15 + .42); }
  rim.computeVertexNormals(); const u = rim.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 10, u.getY(i)); hood.add(mesh(rim, fur));
  const inner = mat(M.cream.uniforms.map.value, { tint: '#ffb3cf' });
  for (const s of [-1, 1]) { const ear = new THREE.Group(); put(ear, mesh(loft([[-.1, .14, .1], [.25, .22, .1], [.7, .3, .11], [1.0, .24, .1], [1.16, .01, .01]], 8, { rep: 1 }), plush)); put(ear, mesh(ball(.15, .34, .05, 7, 4), inner, false), 0, .66, .09); put(hood, ear, s * .66, 2.0, -.1, -.05, 0, s * -.5); }

  const P = (i, j, out) => { const a = (i / COLS - .5) * TAU, [y, rx, rz, z] = ROWS[j], fold = j > 3 ? 1 + Math.cos(a * 7) * .018 * (j - 3) : 1; return out.set(Math.sin(a) * rx * fold, y, z + Math.cos(a) * rz * fold); };
  const at = new THREE.Vector3(), goal = new THREE.Vector3(), nx = new THREE.Vector3(), ny = new THREE.Vector3(), nz = new THREE.Vector3(), basis = new THREE.Matrix4();
  function tick(rig) {
    inv.copy(rig.torso.matrix).invert(); const pos = cape.attributes.position, edge = hem.attributes.position;
    const arms = [['L', -1], ['R', 1]].map(([k, s]) => { const e = rig.seg['el' + k].position.clone().applyMatrix4(inv), sh = new THREE.Vector3(s * .64, 1.1, 0); return { s, e, sh, a: Math.atan2(s * Math.max(.4, s * e.x), e.z), m: smooth((e.y + .1) / .4 + Math.max(0, Math.abs(e.z) - .5)) }; });
    for (let i = 0; i < W; i++) {
      const a = (i / COLS - .5) * TAU;
      for (let j = 0; j < T; j++) {
        P(i, j, at);
        for (const A of arms) {
          if (j < 2 || A.m <= 0) continue; const d = Math.atan2(Math.sin(a - A.a), Math.cos(a - A.a)), w = Math.exp(-((d / .62) ** 2)) * A.m; if (w < .02) continue;
          const f = [0, 0, .12, .5, .8, 1, 1.03, 1.03][j]; goal.copy(A.sh).lerp(A.e, f); goal.y += .25; goal.x += A.s * (j > 4 ? .16 : .04); goal.y -= [0, 0, 0, 0, 0, .04, .28, .5][j];
          at.lerp(goal, w);
        }
        pos.setXYZ(j * W + i, at.x, at.y, at.z);
      }
      // a fluffy roll around the edge
      v.fromBufferAttribute(pos, (T - 1) * W + i); q.set(v.x, 0, v.z).normalize(); const puff = i % 2 ? .15 : .19;
      for (let j = 0; j < 6; j++) { const b = -j / 5 * TAU, o = Math.cos(b) * puff, y = Math.sin(b) * puff * 1.15; edge.setXYZ(j * W + i, v.x + q.x * o, v.y + y - .04, v.z + q.z * o); }
    }
    for (const [g, i, j, off] of stuck) {
      const k = j * W + i; nx.fromBufferAttribute(pos, k + 1).sub(v.fromBufferAttribute(pos, k - 1)).normalize(); ny.fromBufferAttribute(pos, k - W).sub(v.fromBufferAttribute(pos, k + W)).normalize(); nz.crossVectors(nx, ny).normalize(); ny.crossVectors(nz, nx);
      g.quaternion.setFromRotationMatrix(basis.makeBasis(nx, ny, nz)); g.position.fromBufferAttribute(pos, k).addScaledVector(nz, off);
    }
    smoothSeam(cape, T); smoothSeam(hem, 6);
  }
  return { torso, head: [hood], tick };
}
