import { THREE, INK, canvas, tex, flat, satin, mat, mesh, loft, ball, box, laceTex, put, TAU } from "./kit.js";

// The backgrounds. Each is a small stage set: a painted backdrop, a floor tile
// and a few props kept behind and beside her. Built the first time it's shown.
// Returns { set, tick }, where tick(t) moves whatever moves.

const paint = (w, h, fn) => tex(canvas(w, h, fn)), plain = m => mat(m, { lit: 0 }), stuff = (a, b, c, o) => mat(flat(a, b, c), o);
const bands = (g, w, h, cols) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.floor(i * h / cols.length), w, Math.ceil(h / cols.length) + 1); });
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const hard = (g, w, h) => { const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 127 ? 255 : 0; g.putImageData(d, 0, 0); };
const card = (w, h, map, o) => mesh(new THREE.PlaneGeometry(w, h, 4, 4), mat(map, { lit: 0, double: true, ...o }), false);
const tube = (r0, r1, h, n = 7) => loft([[0, .01, .01], [0, r0, r0], [h, r1, r1], [h, .01, .01]], n);

function room(backdrop, tile) {
  const set = new THREE.Group(), sky = mesh(new THREE.PlaneGeometry(76, 34, 16, 8), plain(backdrop), false), floor = mesh(new THREE.PlaneGeometry(80, 54, 40, 27), plain(tile), false);
  put(set, sky, 0, 15, -16.5); put(set, floor, 0, 0, 10, -Math.PI / 2); const u = floor.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 20, u.getY(i) * 13.5); return set;
}

export const PLACE_SETS = {
  garden() {
    const set = room(paint(304, 136, (g, w, h) => {
      bands(g, w, h, ['#6a4fb8', '#8a5fc8', '#b070cc', '#d884c4', '#f59dbc', '#ffb9b0', '#ffd6a8', '#ffe9b8']);
      for (let i = 0; i < 16; i++) { const x = i * 67 % w, y = 30 + i * 29 % 62; for (let k = 0; k < 4; k++) disc(g, x + k * 7, y - (k % 3) * 3, 6 + k % 2 * 2, i % 2 ? '#ffe3ea' : '#ffc7dc'); }
      for (let x = 0; x < w; x += 9) disc(g, x, h - 8 - x * 7 % 9, 12, x % 2 ? '#3f7a62' : '#32664f');
    }), paint(32, 32, g => { g.fillStyle = '#7cc98a'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#62b277'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#4d9966' : '#b8eaa8'; g.fillRect(i * 11 % 32, i * 19 % 32, 1, 2); } }));
    const leaf = stuff('#3f9562', '#2c7350', '#6cc47c'), iron = mat(satin('#fff6fa', '#e8cfe0', '#ffffff')), red = stuff('#e0245e', '#a80f42', '#ff6a94'), pink = stuff('#ff9cc4', '#ff6fa8', '#ffd2e4'), pot = stuff('#fff0e4', '#e2c3cf', '#ffffff');
    const rose = (p, x, y, z, k, m) => { put(p, mesh(ball(k, k * .85, k, 6, 4), m), x, y, z); put(p, mesh(ball(k * .5, k * .45, k * .5, 5, 3), m === red ? pink : red, false), x, y + k * .2, z + k * .62); };
    const arch = new THREE.Group(); put(set, arch, 0, 0, -6);
    for (const s of [-1, 1]) { put(arch, mesh(tube(.24, .2, 7), iron), s * 4.6, 0, 0); put(arch, mesh(tube(.24, .2, 7), iron), s * 4.6, 0, -1.4); for (let y = 1; y < 7; y += 1.5) put(arch, mesh(box(.14, .14, 1.4), iron), s * 4.6, y, -.7); }
    for (const z of [0, -1.4]) put(arch, mesh(new THREE.TorusGeometry(4.6, .24, 5, 14, Math.PI), iron), 0, 7, z);
    for (let i = 0; i <= 24; i++) { const t = i / 24, a = Math.PI * t, side = i < 5 || i > 19, x = side ? (i < 5 ? 4.6 : -4.6) : Math.cos((i - 5) / 14 * Math.PI) * 4.6, y = side ? 1 + (i < 5 ? i : 24 - i) * 1.35 : 7 + Math.sin((i - 5) / 14 * Math.PI) * 4.6; put(arch, mesh(ball(.75, .6, .6, 6, 4), leaf), x, y, .1); rose(arch, x + Math.sin(i * 5) * .35, y + Math.cos(i * 3) * .3, .6, .4 + i % 3 * .08, i % 2 ? red : pink); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const b = mesh(box(4.2, 3.2, 1.6), leaf); put(set, b, s * (7.6 + i * 4.4), 1.6, -8 - i * .4); for (let k = 0; k < 5; k++) rose(set, s * (6 + i * 4.4 + k * .8), 1 + k * 7 % 5 * .5, -7 - i * .4, .32, k % 2 ? pink : red); }
      put(set, mesh(tube(.55, .8, 1.1), pot), s * 6.2, 0, -3.6); put(set, mesh(tube(.12, .12, 2), iron), s * 6.2, 1, -3.6); put(set, mesh(ball(1.05, 1.05, 1.05), leaf), s * 6.2, 2.4, -3.6); put(set, mesh(ball(.7, .7, .7), leaf), s * 6.2, 4, -3.6); rose(set, s * 6.2, 4.75, -3.5, .36, red);
    }
    const petals = Array.from({ length: 16 }, (_, i) => put(set, card(.28, .2, flat('#ff9cc4', '#ffd2e4', '#ff6fa8')), i * 37 % 15 - 7.5, i, i * 23 % 7 - 5));
    return { set, tick: t => petals.forEach((p, i) => { p.position.y = 12 - (t * .9 + i * 1.7) % 12.5; p.position.x = i * 37 % 15 - 7.5 + Math.sin(t + i) * .9; p.rotation.set(t * 1.7 + i, t + i, i); }) };
  },

  tea() {
    const set = room(paint(304, 136, (g, w, h) => {
      for (let x = 0; x < w; x += 16) { g.fillStyle = x / 16 % 2 ? '#a9e4ea' : '#c8f1f0'; g.fillRect(x, 0, 16, h); if (x / 16 % 2) for (let y = 8; y < h; y += 18) { disc(g, x + 6, y, 2.4, '#ff8fbf'); disc(g, x + 10, y, 2.4, '#ff8fbf'); g.fillStyle = '#ff8fbf'; g.beginPath(); g.moveTo(x + 3.6, y + 1); g.lineTo(x + 12.4, y + 1); g.lineTo(x + 8, y + 7); g.fill(); } }
      g.fillStyle = '#fffaf2'; g.fillRect(0, h - 40, w, 40); g.fillStyle = '#ffc6dc'; g.fillRect(0, h - 42, w, 4); for (let x = 0; x < w; x += 20) g.fillRect(x, h - 32, 2, 20);
    }), paint(32, 32, g => { g.fillStyle = '#fff6fa'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#ffb9d4'; g.fillRect(0, 0, 32, 16); g.fillRect(0, 0, 16, 32); g.fillStyle = '#ff86b6'; g.fillRect(0, 0, 16, 16); }));
    const cream = stuff('#fffaf2', '#f0dbe4', '#ffffff'), pink = stuff('#ff9cc4', '#ff7db2', '#ffc6dc'), red = stuff('#e8294f', '#b8143c', '#ffd2a8'), mint = stuff('#9fe8cf', '#74cdb2', '#d0fbee'), lilac = stuff('#c4a8f0', '#a486dc', '#e2d2ff'), gold = stuff('#ffd23a', '#d99a1a', '#fff3a8'), choc = stuff('#7a4030', '#5a2a24', '#a86448'), tea = stuff('#c8743a', '#a85a28', '#e09a5a'), lace = mat(laceTex, { double: true });
    // the cake
    const cake = put(set, new THREE.Group(), 0, 0, -9.5); put(cake, mesh(loft([[0, .01, .01], [0, 2.2, 2.2], [.8, .7, .7], [1.6, .7, .7], [1.9, 5.6, 5.6], [2.15, 5.6, 5.6], [2.2, .01, .01]], 18), cream), 0, 0, 0);
    [[2.2, 4.7, 2.9, pink], [5.1, 3.5, 2.6, mint], [7.7, 2.3, 2.3, lilac]].forEach(([y, r, h, m], i) => {
      put(cake, mesh(tube(r, r, h, 18), m), 0, y, 0); put(cake, mesh(loft([[-.95, r * 1.01, r * 1.01, 0, 0, .012, 9, .28], [.02, r * 1.05, r * 1.05], [.25, r, r], [.27, .01, .01]], 36), cream), 0, y + h, 0); put(cake, mesh(loft([[0, r * 1.09, r * 1.09, 0, 0, .04, 14], [.5, r * 1.02, r * 1.02]], 42, { rep: 12 }), lace), 0, y, 0);
      const n = 11 - i * 2; for (let k = 0; k < n; k++) { const a = k / n * TAU; put(cake, mesh(loft([[-.1, .01, .01], [.05, .3, .3], [.35, .26, .26], [.72, .01, .01]], 6), red), Math.sin(a) * r * .84, y + h + .2, Math.cos(a) * r * .84); }
    }); put(cake, mesh(ball(.62, .58, .62), red), 0, 10.8, 0); put(cake, mesh(tube(.05, .05, .9, 4), choc), .1, 11.2, 0, 0, 0, -.3);
    // cups and a teapot as big as she is
    const cup = (x, y, z, m, r = 0) => { const c = put(set, new THREE.Group(), x, y, z, 0, r, 0); put(c, mesh(loft([[0, .01, .01], [0, 1.1, 1.1], [.16, 1.9, 1.9], [.26, 1.9, 1.9], [.27, .01, .01]], 14), cream)); put(c, mesh(loft([[.25, .6, .6], [.5, 1.0, 1.0], [1.1, 1.32, 1.32], [1.75, 1.45, 1.45]], 14), m)); put(c, mesh(loft([[1.6, .01, .01], [1.61, 1.4, 1.4]], 14), tea, false)); put(c, mesh(loft([[1.68, 1.48, 1.48], [1.82, 1.48, 1.48]], 14), gold)); put(c, mesh(new THREE.TorusGeometry(.48, .13, 5, 10), m), 1.6, 1.0, 0); return c; };
    cup(-5.2, 0, -4.2, pink, 2.8); cup(-5.0, 1.75, -4.2, mint, 3.6); cup(-4.9, 3.5, -4.2, lilac, 2.5);
    const pot = put(set, new THREE.Group(), 6.2, 0, -5.2, 0, -.35, 0); put(pot, mesh(loft([[0, .01, .01], [0, 1.2, 1.2], [.3, 1.0, 1.0], [1.0, 2.0, 2.0], [2.1, 2.3, 2.3], [3.1, 1.7, 1.7], [3.4, 1.1, 1.1], [3.45, .01, .01]], 14), lilac)); put(pot, mesh(loft([[3.4, 1.2, 1.2], [3.7, 1.0, 1.0], [4.0, .4, .4], [4.01, .01, .01]], 12), cream)); put(pot, mesh(ball(.32, .32, .32), gold), 0, 4.25, 0); put(pot, mesh(new THREE.TorusGeometry(1.0, .2, 5, 12), cream), 2.5, 2.1, 0); put(pot, mesh(loft([[0, .55, .55], [1.1, .34, .34, -.5], [2.2, .28, .28, -.8], [2.3, .01, .01, -.8]], 8), lilac), -1.8, 1.5, 0, 0, 0, .55);
    [pink, cream, mint, cream, lilac].forEach((m, i) => put(set, mesh(m === cream ? tube(1.0, 1.0, .35, 12) : loft([[0, .01, .01], [0, 1.15, 1.15], [.3, 1.2, 1.2], [.6, .9, .9], [.68, .01, .01]], 12), m), -9.6 + (i % 2) * .15, i * .5, -6)); cup(11.4, 0, -6, mint, .4);
    const steam = Array.from({ length: 4 }, (_, i) => put(set, card(.7, .7, paint(16, 16, g => { disc(g, 8, 8, 6, '#ffffff'); disc(g, 10, 9, 3, '#e4f6f6'); hard(g, 16, 16); })), -4.9, 6, -4));
    return { set, tick: t => steam.forEach((p, i) => { const u = (t * .35 + i / 4) % 1; p.position.set(-4.9 + Math.sin(u * 7 + i) * .5, 5.6 + u * 4, -4); p.scale.setScalar(.5 + u); p.visible = u < .92; }) };
  },

  chapel() {
    const glass = ['#ff5fa8', '#ffd42e', '#3fb8e0', '#8a4fe0', '#e8294f', '#3fcf9a'];
    const set = room(paint(304, 136, (g, w, h) => { bands(g, w, h, ['#3a2466', '#442b74', '#4f3282', '#5a3a90', '#64439c']); g.fillStyle = 'rgba(29,10,34,.4)'; for (let y = 0; y < h; y += 8) { g.fillRect(0, y, w, 1); for (let x = (y / 8 % 2) * 9; x < w; x += 18) g.fillRect(x, y, 1, 8); } }),
      paint(32, 32, g => { g.fillStyle = '#efe6fa'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#4a3270'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); g.fillStyle = '#c4b2e0'; for (let i = 0; i < 14; i++) g.fillRect(16 + i, (i * 5) % 16, 2, 1); g.fillStyle = '#6a4c98'; for (let i = 0; i < 14; i++) g.fillRect(i, 3 + i * 3 % 12, 2, 1); }));
    const stone = stuff('#b9a6d8', '#9784bc', '#dccff2', { shade: '#5a3f90' }), gold = stuff('#ffd23a', '#d99a1a', '#fff3a8'), wax = stuff('#fff6e4', '#e8d3c4', '#ffffff'), red = mat(satin('#c4164f', '#9c0c3c', '#e23c74'), { lit: 0 });
    const rose = paint(128, 128, g => {
      g.translate(64, 64); disc(g, 0, 0, 63, '#d8caf0'); disc(g, 0, 0, 58, INK);
      for (const [n, r, a, b, o] of [[16, 47, 8.4, 9, 0], [8, 28, 9, 12, .2]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU + o); g.fillStyle = glass[(i + (n === 8 ? 2 : 0)) % 6]; g.beginPath(); g.ellipse(r, 0, b, a * (n === 16 ? .9 : .95), 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(r - 2, -2, b * .4, a * .35, 0, 0, TAU); g.fill(); g.restore(); }
      disc(g, 0, 0, 13, '#ffd42e'); g.fillStyle = '#e8294f'; g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-15, -2, -7, -12, 0, -4); g.bezierCurveTo(7, -12, 15, -2, 0, 9); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); hard(g, 128, 128);
    });
    put(set, card(12, 12, rose), 0, 9.4, -12);
    const lancet = k => paint(48, 128, g => { const shape = q => { g.beginPath(); g.moveTo(q, 128 - q); g.lineTo(q, 44); g.quadraticCurveTo(q, 16, 24, q); g.quadraticCurveTo(48 - q, 16, 48 - q, 44); g.lineTo(48 - q, 128 - q); g.fill(); }; g.fillStyle = '#d8caf0'; shape(0); g.fillStyle = INK; shape(4); g.save(); g.beginPath(); g.moveTo(6, 122); g.lineTo(6, 44); g.quadraticCurveTo(6, 20, 24, 7); g.quadraticCurveTo(42, 20, 42, 44); g.lineTo(42, 122); g.clip(); for (let y = 6, j = 0; y < 124; y += 14, j++) for (let i = 0; i < 3; i++) { g.fillStyle = glass[(i * 2 + j + k) % 6]; g.beginPath(); g.moveTo(6 + i * 12 + 6, y + 1); g.lineTo(6 + i * 12 + 11, y + 7); g.lineTo(6 + i * 12 + 6, y + 13); g.lineTo(6 + i * 12 + 1, y + 7); g.fill(); } g.restore(); hard(g, 48, 128); });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(set, card(3.4, 9, lancet(i + s)), s * (9 + i * 5), 6.5, -12);
    for (const s of [-1, 1]) for (const [x, z] of [[5.4, -6.5], [11.5, -7], [18, -7.5]]) { put(set, mesh(loft([[0, .01, .01], [0, 1.3, 1.3], [.6, 1.3, 1.3], [.7, .85, .85, 0, 0, .06, 8], [13, .8, .8, 0, 0, .06, 8], [13.4, 1.3, 1.3], [15, 1.6, 1.6]], 16, { rep: 2, repV: 6 }), stone), s * x, 0, z); }
    for (let i = 0; i < 4; i++) { const a = mesh(new THREE.TorusGeometry(5.4, .55, 4, 12, Math.PI), stone); if (i === 0) put(set, a, 0, 14, -6.5); }
    const carpet = mesh(new THREE.PlaneGeometry(5, 40, 5, 20), red, false); put(set, carpet, 0, .02, 4, -Math.PI / 2); for (const s of [-1, 1]) put(set, mesh(new THREE.PlaneGeometry(.35, 40, 1, 20), mat(flat('#ffd23a', '#d99a1a', '#fff3a8'), { lit: 0 }), false), s * 2.35, .035, 4, -Math.PI / 2);
    const fire = paint(16, 24, g => { g.fillStyle = '#ff8a2e'; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(18, 14, 8, 23); g.quadraticCurveTo(-2, 14, 8, 0); g.fill(); g.fillStyle = '#fff3a8'; g.beginPath(); g.ellipse(8, 16, 3, 5, 0, 0, TAU); g.fill(); hard(g, 16, 24); }), flames = [];
    for (const s of [-1, 1]) { const c = put(set, new THREE.Group(), s * 4.4, 0, -3.8); put(c, mesh(loft([[0, .01, .01], [0, .8, .8], [.2, .7, .7], [.4, .14, .14], [2.4, .12, .12], [2.5, .3, .3], [2.7, .12, .12], [4.2, .12, .12]], 8), gold)); put(c, mesh(box(2.4, .16, .16), gold), 0, 3.6, 0); for (const [x, y] of [[-1.15, 3.7], [0, 4.2], [1.15, 3.7]]) { put(c, mesh(tube(.26, .3, .16, 8), gold), x, y, 0); put(c, mesh(tube(.15, .15, .8, 6), wax), x, y + .15, 0); flames.push(put(c, card(.42, .66, fire), x, y + 1.28, .05)); } }
    return { set, tick: t => flames.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 9 + i * 2) * .14, 1 + Math.sin(t * 11 + i) * .18, 1); }) };
  },

  graves() {
    const set = room(paint(304, 136, (g, w, h) => {
      bands(g, w, h, ['#241a5c', '#2f2272', '#3f2d8a', '#553aa0', '#7248b4', '#935ac2', '#b06fca']); for (let i = 0; i < 90; i++) { g.fillStyle = i % 4 ? '#e8dcff' : '#ffe14a'; g.fillRect(i * 71 % w, i * 43 % 84, i % 9 ? 1 : 2, i % 9 ? 1 : 2); }
      g.fillStyle = '#241844'; for (let x = 0; x < w; x += 2) { const y = h - 16 - Math.sin(x * .05) * 6 - Math.sin(x * .13) * 3; g.fillRect(x, y, 2, h - y); }
      for (const x of [78, 232]) { g.fillRect(x - 13, h - 46, 26, 40); for (const [k, t] of [[-15, 58], [9, 66], [-3, 78]]) { g.fillRect(x + k, h - t, 7, t); g.beginPath(); g.moveTo(x + k - 2, h - t); g.lineTo(x + k + 3.5, h - t - 14); g.lineTo(x + k + 9, h - t); g.fill(); } g.fillStyle = '#ffd42e'; for (const [k, t] of [[-13, 50], [11, 56], [-1, 66], [-8, 34], [5, 34]]) g.fillRect(x + k, h - t, 2, 4); g.fillStyle = '#241844'; }
    }), paint(32, 32, g => { g.fillStyle = '#3f8a7c'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#327266'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); for (let i = 0; i < 30; i++) { g.fillStyle = i % 3 ? '#285c58' : '#6cc0a0'; g.fillRect(i * 11 % 32, i * 19 % 32, 1, 2); } }));
    put(set, card(13, 13, paint(96, 96, g => { disc(g, 48, 48, 47, '#ffb84a'); disc(g, 48, 48, 44, '#ffe98a'); for (const [x, y, r] of [[30, 34, 9], [62, 26, 6], [66, 60, 11], [36, 68, 7], [50, 46, 4], [20, 54, 4]]) { disc(g, x, y, r, '#f5cf60'); disc(g, x + 1.5, y + 1.5, r * .72, '#ffdf78'); } hard(g, 96, 96); })), 0, 9.6, -13);
    const stone = stuff('#a79cc8', '#8478aa', '#d2c8ee'), dark = stuff('#4a3560', '#33224a', '#6a5088'), pump = stuff('#ff8a2e', '#e0641a', '#ffb45a'), glow = mat(flat('#ffe14a', '#ffd42e', '#fff3a8'), { lit: 0 }), rose = stuff('#e0245e', '#a80f42', '#ff6a94');
    const grave = (x, z, k, r, kind) => { const t = put(set, new THREE.Group(), x, 0, z, 0, r * .6, r); t.scale.setScalar(k); put(t, mesh(box(2.2, .5, 1.1), stone), 0, .25, 0); if (kind) { put(t, mesh(box(.6, 3.4, .5), stone), 0, 2, 0); put(t, mesh(box(2, .6, .5), stone), 0, 2.7, 0); } else { put(t, mesh(box(1.7, 1.9, .55), stone), 0, 1.4, 0); const c = mesh(new THREE.CylinderGeometry(.85, .85, .55, 12), stone); put(t, c, 0, 2.35, 0, Math.PI / 2); put(t, mesh(box(.14, .8, .06), dark, false), 0, 2.1, .3); put(t, mesh(box(.5, .14, .06), dark, false), 0, 2.25, .3); } put(t, mesh(ball(.22, .2, .22, 6, 4), rose), .7, .65, .5); };
    grave(-4.9, -4, 1.15, .08, 0); grave(5.4, -5, 1.2, -.1, 1); grave(-8.6, -7, 1.3, -.06, 1); grave(9.8, -7.4, 1.2, .07, 0); grave(-13, -6, 1.2, .1, 0); grave(15, -6.5, 1.3, -.05, 1); grave(2.6, -9, 1, .05, 0); grave(-2.4, -9.6, 1, -.04, 0);
    for (let i = -11; i <= 11; i++) { put(set, mesh(tube(.1, .1, 3, 4), dark), i * 1.9, 0, -11); put(set, spike(dark), i * 1.9, 3, -11); } for (const y of [.8, 2.5]) put(set, mesh(box(44, .16, .16), dark), 0, y, -11);
    function spike(m) { return mesh(loft([[0, .22, .22], [.6, .01, .01]], 4), m); }
    const limb = (p, l, r, x, y, a, depth) => { const b = put(p, new THREE.Group(), x, y, 0, depth * .15, 0, a); put(b, mesh(tube(r, r * .6, l, 5), dark)); if (depth) { limb(b, l * .72, r * .6, 0, l * .95, .55, depth - 1); limb(b, l * .66, r * .55, 0, l * .9, -.65, depth - 1); if (depth > 1) limb(b, l * .5, r * .4, 0, l * .55, 1.0, 0); } };
    for (const [x, z, k] of [[-7, -8.5, 1], [12, -9, 1.15]]) { const t = put(set, new THREE.Group(), x, 0, z); t.scale.setScalar(k); limb(t, 4.2, .55, 0, 0, x < 0 ? -.12 : .12, 3); }
    const lamp = (x, z, k) => { const p = put(set, new THREE.Group(), x, .75 * k, z, 0, x < 0 ? .35 : -.35, 0); p.scale.setScalar(k); put(p, mesh(loft([[-.7, .3, .3], [-.4, .85, .85, 0, 0, .06, 8], [0, 1, 1, 0, 0, .07, 8], [.45, .8, .8, 0, 0, .07, 8], [.65, .2, .2]], 24), pump)); put(p, mesh(tube(.14, .1, .4, 5), dark), 0, .6, 0); for (const s of [-1, 1]) put(p, mesh(loft([[-.16, .2, .05], [.2, .01, .01]], 3), glow, false), s * .36, .1, .93); put(p, mesh(box(.8, .16, .08), glow, false), 0, -.28, .98); for (const s of [-1, 0, 1]) put(p, mesh(box(.14, .13, .1), pump, false), s * .24, s ? -.22 : -.33, 1.0); }; lamp(-3.9, -2.6, .8); lamp(4.6, -3, .95); lamp(8, -4, .7);
    const wing = paint(32, 16, g => { g.fillStyle = INK; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(12, -2, 32, 5); g.lineTo(32, 13); g.quadraticCurveTo(26, 8, 22, 15); g.quadraticCurveTo(16, 7, 11, 13); g.quadraticCurveTo(8, 5, 0, 2); g.fill(); hard(g, 32, 16); });
    const bats = Array.from({ length: 5 }, (_, i) => { const b = put(set, new THREE.Group(), 0, 10, -8), ws = [-1, 1].map(s => { const h = put(b, new THREE.Group()), w = card(1.3, .7, wing); w.position.x = s * .68; w.scale.x = -s; h.add(w); return h; }); put(b, mesh(ball(.16, .24, .14, 5, 3), dark, false)); b.ws = ws; return b; });
    return { set, tick: t => bats.forEach((b, i) => { const a = t * (.35 + i * .05) + i * 1.4; b.position.set(Math.sin(a) * (4 + i * 1.3), 10.5 + Math.sin(a * 2.3 + i) * 1.2 + i * .5, -8 + Math.cos(a) * 1.5); b.ws.forEach((w, k) => { w.rotation.y = (k ? -1 : 1) * Math.sin(t * 13 + i * 2) * .9; }); }) };
  },
};
