import { THREE, V, INK, canvas, tex, mat, mesh } from "./kit.js";
import { SOUNDS } from "./sound.js";

// Manga lettering that lives in the 3D world: bursts in, shakes, shoots off the top.

// Each letter has a resting place [x, y, z, size, tilt]; x is a share of the visible half-width.
// 'from' says where it comes from: behind her, out of the deep at you, from the right, or circling her.
const FLY = [
  { from: 'behind', hold: 1.15, col: ['#fff6ec', '#c78bff', '#5a1fa0'], at: [[-.7, 3.2, 1, 2.3, .2], [-.72, 6.1, .4, 1.8, .1], [.74, 7.6, .2, 1.6, -.12], [.72, 4.7, 1, 2.2, -.2]] },
  { from: 'deep', hold: 1.2, col: ['#fffbe0', '#ffd42e', '#ff5a1f'], at: [[-.62, 9.0, 1.6, 2.9, .22], [.74, 7.4, .6, 1.5, -.25], [.68, 4.5, 1.6, 2.9, -.5], [-.7, 2.4, 2, 2.8, .12]] },
  { from: 'right', hold: 1.05, col: ['#ffe9f2', '#ff5fa8', '#c4123f'], at: [[-.62, 1.9, 2.6, 3.0, .16], [-.76, 4.6, 1.4, 2.3, .12], [-.74, 7.0, .3, 1.8, .06], [-.6, 9.1, -.8, 1.4, 0]] },
  { from: 'orbit', hold: .95, col: ['#f2fffb', '#3fe0c5', '#1468c8'], at: [[-.66, 8.9, .6, 1.9, .2], [-.76, 6.6, 1, 1.9, .1], [-.7, 4.6, 1.2, 1.5, -.1], [.74, 5.2, 1.2, 1.7, .1], [.68, 2.6, 1.8, 2.5, -.2]] },
];
const glyphs = new Map();
function glyph(c, col) {
  const key = c + col; if (glyphs.has(key)) return glyphs.get(key);
  const t = tex(canvas(80, 80, g => {
    g.font = '58px "Reggae One", "Dela Gothic One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 13; g.strokeText(c, 40, 42); const q = g.createLinearGradient(0, 12, 0, 70); q.addColorStop(0, col[0]); q.addColorStop(.42, col[1]); q.addColorStop(1, col[2]); g.fillStyle = q; g.fillText(c, 40, 42);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(29,10,34,.5)'; for (let y = 6; y < 80; y += 5) g.fillRect(44 + (y * 7 % 13), y, 40, 1.6); g.fillStyle = 'rgba(255,255,255,.75)'; g.globalCompositeOperation = 'source-over';
    const d = g.getImageData(0, 0, 80, 80); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
  }));
  glyphs.set(key, t); return t;
}
// Words that burst in when she changes something, instead of a pose.
const WEAR = { dress: ['フリフリ', 1], hair: ['サラサラ', 3], head: ['キュン', 1], shoes: ['カツン', 2], socks: ['スルッ', 3], eyes: ['キラーン', 1], skin: ['ゾクッ', 0], over: ['モフモフ', 1], scene: ['ドーン', 1], random: ['ジャーン', 2] };

export function createLetters(scene, cam, calm) {
  const flock = Array.from({ length: 6 }, () => { const m = mesh(new THREE.PlaneGeometry(1, 1, 2, 2), mat(null, { lit: 0 }), false); m.visible = false; scene.add(m); return m; });
  let fly = null;
  function launch(text, i, quick) {
    const word = [...text], F = FLY[i];
    const go = () => { fly = { i, t: 0, n: word.length, hold: quick ? .35 : F.hold, size: quick ? .8 : 1 }; flock.forEach((m, k) => { m.visible = false; if (word[k]) m.material.uniforms.map.value = glyph(word[k], F.col); }); };
    document.fonts?.load ? document.fonts.load('58px "Reggae One"', text).then(go, go) : go();
  }
const back = u => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2), clamp = u => Math.max(0, Math.min(1, u));
const vR3 = V(0, 0, 0), vF = V(0, 0, 0), vP = V(0, 0, 0);
function step(dt, ty) {
  if (!fly) return; fly.t += dt;
  const F = FLY[fly.i], n = fly.n, hw = Math.min(5.6, Math.tan(cam.fov * Math.PI / 360) * cam.position.length() * cam.aspect * .98); let alive = false;
  vR3.set(1, 0, 0).applyQuaternion(cam.quaternion); vF.copy(cam.position).setY(0).normalize();
  for (let k = 0; k < n; k++) {
    const m = flock[k], [ex, ey, ez, es, er] = F.at[k], inn = clamp((fly.t - k * .08) / .42), out = clamp((fly.t - .45 - fly.hold - k * .07) / .42), e = calm ? 1 : back(inn), u = 1 - Math.pow(1 - inn, 3);
    m.visible = (calm || inn > 0) && out < 1; if (out < 1) alive = true; if (!m.visible) continue;
    let x = ex * hw, y = ey, z = ez, sz = es * 1.28 * fly.size, rot = er;
    if (F.from === 'behind') { x *= e; y = 4.4 + (y - 4.4) * e; z = -2.6 + (z + 2.6) * u; sz *= .25 + .75 * e; }
    if (F.from === 'deep') { x *= e; y = 6.2 + (y - 6.2) * e; z = -2.4 + (z + 2.4) * u + Math.sin(u * Math.PI) * 4.5; sz *= .08 + .92 * e; rot += (1 - u) * 2.4; }
    if (F.from === 'right') { x = hw * 2.6 + (x - hw * 2.6) * u; y += Math.sin(u * Math.PI) * 1.6 + (1 - u) * 3; z += Math.sin(u * Math.PI) * -2.6; sz *= 1.5 - .5 * u; }
    if (F.from === 'orbit') { const a = Math.asin(ex) - (1 - u) * 7.4; x = Math.sin(a) * hw * (1 + (1 - u) * .15); z = Math.cos(a) * 2.6 * (1 - u) + ez * u; y = -1.5 + (y + 1.5) * u; rot += (1 - u) * 1.2; }
    const shake = calm ? 0 : inn < 1 ? 0 : .07 * es, o = out * out; if (out > 0) { y += o * 17; rot *= 1 - out; }
    vP.copy(vF).multiplyScalar(z).addScaledVector(vR3, x + (Math.random() - .5) * shake); vP.y = y + (Math.random() - .5) * shake + (ty - 5.2) * .5;
    m.position.copy(vP); m.quaternion.copy(cam.quaternion); m.rotateZ(rot); m.scale.set(sz * (1 - out * .45), sz * (1 + out * 2.4), 1);
  }
  if (!alive) { fly = null; flock.forEach(m => { m.visible = false; }); }
}
  return { step, clear() { fly = null; flock.forEach(m => { m.visible = false; }); }, pose: i => launch(SOUNDS[i][0], i), wear: slot => launch(...WEAR[slot], true) };
}
