import { THREE, INK, canvas, tex, flat, mat, mesh, loft, TAU } from "./kit.js";
import { PLACE_SETS } from "./places.js";

// The place she stands in. The first is the manga page: rays, a giant doily halo
// and a checkered floor, coloured to suit her skin. The rest are in places.js.

export function buildWorld(scene) {
  let sky, halo, floor;
  const root = new THREE.Group(), manga = new THREE.Group(), sets = new Map(); root.add(manga); scene.add(root);
  sky = mesh(new THREE.PlaneGeometry(90, 90, 10, 10), mat(null, { lit: 0 }), false); sky.position.set(0, 6, -17); manga.add(sky);
  halo = mesh(new THREE.PlaneGeometry(13.6, 13.6, 6, 6), mat(null, { lit: 0 }), false); halo.position.set(0, 7.8, -9); manga.add(halo);
  floor = mesh(new THREE.PlaneGeometry(80, 54, 40, 27), mat(null, { lit: 0 }), false); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 10); manga.add(floor);
  const u = floor.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 20, u.getY(i) * 13.5);
  const sh = mesh(loft([[0, .01, .01], [.02, 2.0, 1.5], [.03, .01, .01]], 14), mat(flat(INK, INK, INK), { lit: 0 }), false); sh.position.y = .01; root.add(sh);
  sets.set('manga', { set: manga, tick: t => { halo.rotation.z = t * .08; } });
  let now = sets.get('manga');
  function show(id) { if (!sets.has(id)) { const p = PLACE_SETS[id](); root.add(p.set); sets.set(id, p); } now.set.visible = false; now = sets.get(id); now.set.visible = true; now.tick(0); }
  return { root, shadow: sh, show, tick: t => now.tick(t), paint: L => { sky.material.uniforms.map.value = skyTex(L); halo.material.uniforms.map.value = haloTex(L); floor.material.uniforms.map.value = floorTex(L); } };
}
const skyTex = L => tex(canvas(256, 256, g => { g.fillStyle = L.sky; g.fillRect(0, 0, 256, 256); g.fillStyle = L.ray; for (let i = 0; i < 44; i += 2) { const a = i / 44 * TAU, b = a + TAU / 44 * (1 + .5 * Math.sin(i * 3)); g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 200, 128 + Math.sin(a) * 200); g.lineTo(128 + Math.cos(b) * 200, 128 + Math.sin(b) * 200); g.fill(); } }));
const haloTex = L => tex(canvas(128, 128, g => {
  g.translate(64, 64); const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
  for (const [r, q, c] of [[53, 9.5, INK], [52, 8.4, '#fffaf2']]) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.fillStyle = c; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, q, 0, TAU); g.fill(); }
  disc(54, '#fffaf2'); g.fillStyle = L.sky; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.beginPath(); g.arc(Math.cos(a) * 53, Math.sin(a) * 53, 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(Math.cos(a + .157) * 44, Math.sin(a + .157) * 44, 2, 0, TAU); g.fill(); }
  g.strokeStyle = L.hot; g.lineWidth = 2; for (const r of [48.5, 39]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.fillStyle = L.hot; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.ellipse(Math.cos(a) * 30, Math.sin(a) * 30, 6, 3, a, 0, TAU); g.fill(); }
  const im = g.getImageData(0, 0, 128, 128); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 127 ? 255 : 0; g.putImageData(im, 0, 0);
}));
const floorTex = L => tex(canvas(32, 32, g => { g.fillStyle = INK; g.fillRect(0, 0, 32, 32); g.fillStyle = L.floor; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); }));

