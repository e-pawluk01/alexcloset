import { THREE, V, mat, mesh, shared, inkMat, loadTextures } from "./kit.js";
import { LOOKS, buildDoll, faceTex } from "./doll.js";
import { buildStand } from "./stand.js";
import { buildWorld } from "./world.js";
import { createLetters } from "./letters.js";
import { buildWig, dye, hairMat } from "./wigs.js";
import { CLOTHES, clothMats, sockMat, tint } from "./clothes.js";
import { POSES, SPOSES, apply, clone, lerp } from "./poses.js";
import { SOUNDS, play, hush } from "./sound.js";
import { TEXTURES, PLACES, byId, HAIR } from "./catalog.js";

// The 3D stage: her, her Stand and the world behind them, on one canvas.
// The pages tell it what she wears and when to pose; it does the rest.

const back = u => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);

export async function createStage(cv, first, opts = {}) {
  await loadTextures(TEXTURES); clothMats();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .5, 120), spin = new THREE.Group();
  const rig = buildDoll(), stand = buildStand(), world = buildWorld(scene), letters = createLetters(scene, cam, calm), M = rig.mats;
  spin.add(rig.group); scene.add(spin, stand.group);
  renderer.setPixelRatio(1); renderer.setClearColor('#fff6ec');

  /* ---------- What she wears ---------- */
  const made = new Map(), on = {};
  let fit = null, look = LOOKS[0], place = 'manga';
  function hang(slot, id, way) {
    const key = slot === 'socks' ? `${id}|${way}` : id;
    if (!made.has(key)) {
      const list = [];
      if (slot === 'hair') { const w = buildWig(id); rig.head.add(w); list.push(w); list.dip = w.dip; }
      else { const { skirt, tick, under, ...parts } = CLOTHES[id](slot === 'socks' ? sockMat(way) : undefined); Object.assign(list, { skirt, tick, under }); for (const [k, v] of Object.entries(parts)) { if (typeof v === 'function') for (const [s, q] of [[-1, 'L'], [1, 'R']]) for (const o of v(s)) { rig.seg[k + q].add(o); list.push(o); } else for (const o of v) { rig[k].add(o); list.push(o); } } }
      made.set(key, list);
    }
    on[slot]?.forEach(o => { o.visible = false; }); on[slot] = made.get(key); on[slot].forEach(o => { o.visible = true; });
  }
  function wear(o) {
    fit = o;
    for (const slot of ['dress', 'over', 'head', 'socks', 'shoes', 'hair']) { if (o[slot]) { hang(slot, o[slot].id, o[slot].way); tint(o[slot].id, o[slot].way); } else { on[slot]?.forEach(x => { x.visible = false; }); on[slot] = null; } }
    rig.skirt = on.dress?.skirt;
    rig.group.slip.forEach(s => { s.visible = !o.dress || !!on.dress.under; });
    shared.uHood.value = o.over ? 1 : 0; on.dress?.forEach(x => { if (x.userData.puffy) x.visible = !o.over; }); on.hair[0].ties.forEach(t => { t.visible = !o.over; }); on.over?.tick(rig);
    dye(HAIR[o.hair.a][1], HAIR[o.hair.b][1], o.hair.mix, on.hair.dip);
    // Nails match her hair: the highlight colour if there is one, or they'd still look black on dark brown.
    M.nail.uniforms.uTint.value.set(HAIR[o.hair.mix ? o.hair.b : o.hair.a][1]);
    look = LOOKS[o.skin]; M.face.uniforms.map.value?.dispose?.(); M.face.uniforms.map.value = faceTex(look, byId[o.eyes.id].eye);
    for (const m of [M.skin, M.face]) m.uniforms.uShade.value.set(look.shade); M.skin.uniforms.uTint.value.set(look.skin); world.paint(look); stand.paint(look);
  }

  /* ---------- Posing ---------- */
  let pose = opts.pose ?? 0, from, to = clone(POSES[pose]), cur = to, sfrom, sto = clone(SPOSES[pose]), scur = sto, at = 1, showStand = opts.stand ?? true, standY = showStand ? 1 : 0, sound = opts.sound ?? true;
  function strike(i, quiet) { from = clone(cur); to = clone(POSES[i]); sfrom = clone(scur); sto = clone(SPOSES[i]); pose = i; at = calm ? 1 : 0; letters.pose(i); if (!quiet) play(SOUNDS[i][1], sound); }

  /* ---------- Camera and frames: 20 a second, like the real thing ---------- */
  let near = 0, nearer = 0, yaw = 0, held = false, drag = null, clock = 0, last = 0, raf = 0, zoom = 1, covered = [0, 0];
  // Part of the canvas sits behind the controls: [pixels at the bottom, pixels on the right].
  function resize(cover = covered) {
    covered = cover; const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, k = Math.max(2, h / 330), W = Math.ceil(w / k), H = Math.ceil(h / k), vh = 1 - cover[0] / h, vw = 1 - cover[1] / w;
    renderer.setSize(W, H, false); shared.uRes.value.set(W, H); cam.aspect = W / H; zoom = Math.max(1, .6 / (W * vw / (H * vh))) * 1.12 / vh; cam.setViewOffset(W, H, Math.round(W * (1 - vw) / 2), Math.round(H * (1 - vh) / 2), W, H); cam.updateProjectionMatrix();
  }
  function frame() {
    clock += .05; if (at < 1) { at = Math.min(1, at + .14); cur = lerp(from, to, 1 - Math.pow(1 - at, 3)); scur = lerp(sfrom, sto, back(at)); }
    apply(cur, calm ? 0 : clock, rig); on.over?.tick(rig);
    standY += ((showStand ? 1 : 0) - standY) * .3; const G = stand.group, e = standY, [gx, gy, gz, gr] = scur.at, bob = calm ? 0 : Math.sin(clock * 1.9) * .1; G.visible = e > .03;
    if (G.visible) { apply(scur, calm ? 0 : clock * .8, stand); G.position.set(cur.hip[0] * .4 + gx, gy * e + bob, -.6 + (gz + .6) * e); G.rotation.z = gr; G.scale.setScalar(1.2 * (.72 + .28 * e)); stand.ears.forEach((o, k) => { o.rotation.z = (k ? 1 : -1) * (.5 + (calm ? 0 : Math.sin(clock * 1.9 + k) * .05)); }); if (e < .9 && !calm) G.visible = Math.round(clock * 20) % 2 === 1; }
    if (!calm) world.tick(clock); if (!drag && !held) yaw *= .9; spin.rotation.y = yaw;
    nearer += (near - nearer) * (calm ? 1 : .3);
    const [cy, cp, cd, ty0] = cur.cam, full = ty0 + standY * .75, ty = full + (cur.hip[1] + 1.9 - full) * nearer, a = cy + (calm ? 0 : Math.sin(clock * .5) * .07), d = cd * zoom * (1 + standY * .13) * (1 - nearer * .42), p = Math.max(-.15, cp);
    cam.position.set(Math.sin(a) * d * Math.cos(p), ty + Math.sin(p) * d, Math.cos(a) * d * Math.cos(p)); cam.lookAt(cur.hip[0] * .4, ty, 0); cam.updateMatrixWorld(); letters.step(.05, ty); renderer.render(scene, cam);
  }
  function loop(ms) { raf = requestAnimationFrame(loop); if (ms - last < 50) return; last = ms; frame(); }

  /* ---------- Card pictures: the doll photographed wearing just that piece ---------- */
  const SHOT = { dress: [4.75, 10.6, .25], hair: [7.35, 9.4, .3], head: [8.1, 6.2, .55], socks: [2.5, 8.6, .25], shoes: [1.0, 5.0, .75], eyes: [7.85, 3.7, 0], over: [6.9, 10.2, .3] };
  function pictures(items, base) {
    const W = 96, H = 104, out = {}, keep = fit, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const hidden = [world.root, stand.group], ink = shared.uRes.value.clone(); hidden.forEach(o => { o.visible = false; }); letters.clear(); renderer.setClearAlpha(0);
    renderer.setSize(W, H, false); shared.uRes.value.set(W, H); cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); spin.rotation.y = 0;
    const still = clone(POSES[0]); still.hd = [0, 0, 0]; still.tr = [-.04, 0, 0]; still.hr = [0, 0, 0]; still.hip = [0, 5.3, 0]; still.oL = [-.36, .1]; still.oR = [.36, .1]; still.yL = -.2; still.yR = .2; apply(still, 0, rig);
    for (const i of items) {
      const o = { ...base, over: null, [i.slot]: i.slot === 'hair' ? { ...base.hair, id: i.id } : { id: i.id, way: i.ways?.[0] } };
      if (i.slot === 'dress') { o.socks = null; o.shoes = null; o.head = null; } if (i.slot === 'socks') { o.shoes = null; o.dress = null; } if (i.slot === 'shoes') { o.socks = null; o.dress = null; } if (i.slot === 'hair' || i.slot === 'over') o.head = null;
      wear(o); const [y, d, a] = SHOT[i.slot]; cam.position.set(Math.sin(a) * d, y + (i.slot === 'shoes' ? .8 : .2), Math.cos(a) * d); cam.lookAt(0, y, 0); cam.updateMatrixWorld(); renderer.render(scene, cam); g.clearRect(0, 0, W, H); g.drawImage(cv, 0, 0); out[i.id] = c.toDataURL();
    }
    // backgrounds, without her in the way
    renderer.setClearAlpha(1); world.root.visible = true; world.shadow.visible = spin.visible = false; cam.position.set(0, 6.4, 23); cam.lookAt(0, 6.2, 0); cam.updateMatrixWorld();
    for (const p of PLACES) { world.show(p.id); renderer.render(scene, cam); g.drawImage(cv, 0, 0); out[p.id] = c.toDataURL(); }
    world.show(place); world.shadow.visible = spin.visible = true; hidden.forEach(o => { o.visible = true; }); shared.uRes.value.copy(ink); wear(keep || base); resize(); frame(); return out;
  }

  const down = e => { drag = [e.clientX, yaw]; held = true; cv.setPointerCapture(e.pointerId); }, move = e => { if (drag) yaw = drag[1] + (e.clientX - drag[0]) * .012; }, up = () => { drag = null; }, size = () => resize();
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); addEventListener('resize', size);
  wear(first); resize(opts.cover); frame(); raf = requestAnimationFrame(loop);
  return {
    wear, resize, pictures, strike, get pose() { return pose; }, count: POSES.length,
    place(id) { place = id; world.show(id); },
    // The picture exactly as it is on screen, enlarged without smoothing the pixels.
    photo() {
      frame(); const W = cv.width, H = cv.height, k = Math.max(1, Math.ceil(1080 / W)), c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, c.width, c.height); play('shutter', sound); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('No picture')), 'image/png'));
    },
    changed(slot) { letters.wear(slot); play('swish', sound); },
    close(v) { near = v ? 1 : 0; }, face() { held = false; }, stand(v) { showStand = v; }, sound(v) { sound = v; if (!v) hush(); },
    dispose() { cancelAnimationFrame(raf); hush(); removeEventListener('resize', size); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); renderer.dispose(); },
  };
}
