import * as THREE from "three";

// The PS1 toolkit: tiny textures, a material that snaps, warps and dithers like
// the old console, and lofts (stacks of rings) that every shape is made of.
// Moved over from the approved 3D test.

THREE.ColorManagement.enabled = false;
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const INK = '#1d0a22';

export const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; };
export const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export function crisp(g, w, h, levels = 24) { const d = g.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = Math.round(d.data[i] / 255 * levels) / levels * 255; g.putImageData(d, 0, 0); }
export const flat = (c, d, l) => tex(canvas(16, 16, g => { g.fillStyle = c; g.fillRect(0, 0, 16, 16); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? d : l; g.fillRect(i * 7 % 16, i * 11 % 16, 1, 1); } }));
export const satin = (a, b, c) => tex(canvas(32, 32, g => { for (let y = 0; y < 32; y++) { g.fillStyle = [a, a, b, a, c, a][Math.floor(y / 3 + Math.sin(y) * .6) % 6] || a; g.fillRect(0, y, 32, 1); } }));
export const laceTex = tex(canvas(64, 32, g => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#d8c3d2'; for (let x = 0; x < 64; x += 8) { g.fillRect(x + 3, 6, 2, 2); g.fillRect(x, 14, 2, 4); g.fillRect(x + 6, 14, 2, 4); g.fillRect(x + 2, 22, 4, 4); g.fillRect(x + 7, 0, 1, 32); } }));

const images = new Map();
export async function loadTextures(names) {
  await Promise.all(names.map(n => images.has(n) ? null : new Promise((ok, no) => {
    const i = new Image(); i.onload = () => { images.set(n, tex(canvas(i.width, i.height, g => g.drawImage(i, 0, 0)))); ok(); }; i.onerror = () => no(new Error(`Missing picture: ${n}`)); i.src = `/bizarre/${n}.png`;
  })));
}
export const pic = n => images.get(n);

/* ---------- Material ---------- */
export const shared = { uRes: { value: new THREE.Vector2(1, 1) }, uInk: { value: 1 }, uSnap: { value: 1 }, uTime: { value: 0 }, uHood: { value: 0 } };
// Under a hood only the fringe and front curls show; the rest is tucked in.
const TUCK = `if (uHood > .5 && (vH.z < .12 || vH.y < -.2 || dot((vH.xy - vec2(0., .95)) / vec2(.98, 1.08), (vH.xy - vec2(0., .95)) / vec2(.98, 1.08)) > 1.)) discard;`;
export function mat(map, o = {}) {
  const m = new THREE.ShaderMaterial({
    defines: o.hair ? { HAIR: 1 } : {},
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: { ...shared, map: { value: map }, uTint: { value: new THREE.Color(o.tint || '#ffffff') }, uLit: { value: o.lit ?? 1 }, uShade: { value: new THREE.Color(o.shade || '#8a5fa8') }, uHatch: { value: o.hatch ?? 1 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uMode: { value: 0 }, uDip: { value: 0 } },
    vertexShader: `uniform vec2 uRes; uniform float uSnap; varying vec3 vUvw; varying vec2 vUv2; varying float vL; varying float vR;
      #ifdef HAIR
      attribute vec3 aHead; varying vec3 vH;
      #endif
      void main(){
        #ifdef HAIR
        vH = aHead;
        #endif
        vec4 p = modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normal);
        vL = clamp(dot(n, normalize(vec3(-.62,.55,.62))) * .72 + .42, 0., 1.); vR = pow(1. - abs(n.z), 3.) * step(.1, n.x);
        gl_Position = projectionMatrix * p;
        if (uSnap > .5) { vec2 g = uRes * .5; gl_Position.xy = floor(gl_Position.xy / gl_Position.w * g + .5) / g * gl_Position.w; }
        vUvw = vec3(uv * gl_Position.w, gl_Position.w); vUv2 = uv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uTint, uShade; uniform float uLit, uInk, uSnap, uHatch; varying vec3 vUvw; varying vec2 vUv2; varying float vL; varying float vR;
      #ifdef HAIR
      // Two colours in one wig: 1 split down the middle, 2 dipped ends, 3 fine highlights all over
      uniform vec3 uA, uB; uniform float uMode, uDip, uHood; varying vec3 vH;
      float second(){ if (uMode < .5) return 0.; if (uMode < 1.5) return step(0., vH.x); if (uMode < 2.5) return step(vH.y + .16 * sin(vH.x * 21. + vH.z * 9.) + .1 * sin(vH.x * 47.), uDip); float a = atan(vH.x, vH.z) * 5.2 + .3, h = fract(sin(floor(a) * 12.99) * 437.5); return step(.22, h) * step(fract(a), .16 + .26 * h); }
      #endif
      float bayer(vec2 p){ vec2 a = mod(floor(p), 4.); float x = a.x, y = a.y; float m = mod(x + y * 2. + mod(y,2.) * 2. , 4.); return (mod(x * 2. + y * 3., 4.) * 4. + m) / 16. - .47; }
      void main(){ vec2 uv = uSnap > .5 ? vUvw.xy / vUvw.z : vUv2; vec4 t = texture2D(map, uv); if (t.a < .5) discard;
        vec3 c = t.rgb * uTint;
        #ifdef HAIR
        ${TUCK}
        vec3 hc = mix(uA, uB, second()); c = mix(hc * .42, mix(hc, vec3(1., .97, .95), .16), t.r);
        #endif
        float l = vL;
        if (uLit > .5) { c = mix(c * uShade, c, smoothstep(.1, .86, l)); c = mix(vec3(dot(c, vec3(.33))), c, 1.12); c += vR * vec3(.35,.16,.3) * (1. - l);
          if (uInk > .5 && uHatch > .5) { float s = mod(gl_FragCoord.x + gl_FragCoord.y, 4.); if (l < .3 && s < 1.5) c = mix(c, vec3(.114,.04,.133), .72); if (l < .13) c = mix(c, vec3(.114,.04,.133), .6); } }
        c = floor(c * 31. + .5 + bayer(gl_FragCoord.xy) * 1.5) / 31.; gl_FragColor = vec4(c, 1.); }`,
  });
  return m;
}
export const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { ...shared }, fragmentShader: 'void main(){ gl_FragColor = vec4(.114,.04,.133,1.); }',
  vertexShader: `uniform vec2 uRes; uniform float uSnap; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normal); vec2 d = normalize(n.xy + 1e-5) * min(1., length(n.xy) * 1.6); p.xy += d / uRes * 2.9 * p.w; vec2 g = uRes * .5; if (uSnap > .5) p.xy = floor(p.xy / p.w * g + .5) / g * p.w; p.z += .004 * p.w; gl_Position = p; }`,
});
export const hairInk = inkMat.clone(); Object.assign(hairInk.uniforms, shared);
hairInk.vertexShader = 'attribute vec3 aHead; varying vec3 vH; ' + inkMat.vertexShader.replace('void main(){', 'void main(){ vH = aHead;');
hairInk.fragmentShader = `uniform float uHood; varying vec3 vH; void main(){ ${TUCK} gl_FragColor = vec4(.114,.04,.133,1.); }`;
export function mesh(geo, m, ink = true) { const o = new THREE.Mesh(geo, m); if (ink) { const k = new THREE.Mesh(geo, inkMat); k.frustumCulled = false; o.add(k); } o.frustumCulled = false; return o; }

/* ---------- Geometry: everything is a loft of rings ---------- */
// ring = [y, rx, rz, x = 0, z = 0, ruffle = 0, count = 0]
export function loft(rings, n, o = {}) {
  if (rings[0][0] > rings[rings.length - 1][0]) rings = [...rings].reverse();
  const a0 = o.a0 ?? -Math.PI, a1 = o.a1 ?? Math.PI, full = o.a0 == null, pos = [], uv = [], idx = [], R = rings.length;
  rings.forEach((r, j) => { for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, k = 1 + (r[5] || 0) * Math.cos(a * (r[6] || 9)), sx = Math.sin(a), cz = Math.cos(a);
    pos.push((r[3] || 0) + sx * r[1] * k, r[0] + (r[7] || 0) * Math.cos(a * (r[6] || 9)), (r[4] || 0) + cz * r[2] * k);
    uv.push(...(o.uv ? o.uv(a, j / (R - 1), r) : [i / n * (o.rep || 1), j / (R - 1) * (o.repV || 1)]));
  } });
  const w = n + 1; for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const p = j * w + i; idx.push(p, p + 1, p + w + 1, p, p + w + 1, p + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (full) { const N = g.attributes.normal; for (let j = 0; j < R; j++) { const p = j * w, q = p + n, v = V(N.getX(p) + N.getX(q), N.getY(p) + N.getY(q), N.getZ(p) + N.getZ(q)).normalize(); N.setXYZ(p, v.x, v.y, v.z); N.setXYZ(q, v.x, v.y, v.z); } }
  return g;
}
export const ball = (rx, ry, rz, n = 8, m = 5) => loft(Array.from({ length: m + 1 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / m; return [Math.sin(t) * ry, Math.max(.001, Math.cos(t) * rx), Math.max(.001, Math.cos(t) * rz)]; }), n);
export const slab = (w, h, d) => loft([[-h / 2, .001, .001], [-h / 2, w * .7071, d * .7071], [h / 2, w * .7071, d * .7071], [h / 2, .001, .001]], 4).rotateY(Math.PI / 4).scale(1, 1, 1);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function bow(m, s = 1, tails = true) {
  const g = new THREE.Group();
  for (const k of [-1, 1]) { const l = mesh(loft([[0, .05, .07], [.22, .2, .16], [.62, .34, .17], [.78, .3, .1], [.8, .01, .01]], 6), m); l.rotation.z = -k * 1.45; g.add(l);
    if (tails) { const t = mesh(loft([[0, .06, .04], [-.5, .15, .05], [-.85, .2, .04], [-.86, .01, .01]], 4), m); t.rotation.z = k * .42; t.position.z = .02; g.add(t); } }
  g.add(mesh(box(.2, .25, .24), m)); g.scale.setScalar(s); return g;
}

export function spike(m, rad, h) { return mesh(loft([[0, rad, rad], [h, .01, .01]], 5), m); }
export function heart(m, k = 1) { const g = new THREE.Group(); for (const q of [-1, 1]) { const e = mesh(loft([[-.42, .02, .02, -q * .2], [-.1, .2, .11, -q * .04], [.1, .22, .12], [.24, .12, .07], [.28, .01, .01]], 6), m); e.position.x = q * .17; g.add(e); } g.scale.setScalar(k); return g; }

// A round shape whose front and back use different pictures. The picture's
// middle is the centre front; uv takes 0-1 across and up.
export function wrap(rings, n, front, back, o = {}) {
  const g = new THREE.Group(), v0 = o.v0 ?? 0, v1 = o.v1 ?? 1, u = o.u || (q => q), ub = o.ub || u;
  g.add(mesh(loft(rings, n, { a0: -Math.PI / 2, a1: Math.PI / 2, uv: (a, t) => [u(.5 + .5 * Math.sin(a)), v0 + (v1 - v0) * t] }), front));
  g.add(mesh(loft(rings, n, { a0: Math.PI / 2, a1: Math.PI * 1.5, uv: (a, t) => [ub(.5 - .5 * Math.sin(a)), v0 + (v1 - v0) * t] }), back));
  return g;
}
export function put(p, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; }
export function flatShape(pts, depth, m) { const s = new THREE.Shape(); pts(s); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -depth / 2); return mesh(g, m); }
