// Pose sounds, made from scratch and crushed to sound like an old console.

export const SOUNDS = [['ゴゴゴゴ', 'rumble'], ['バァーン', 'bang'], ['ドドドド', 'pound'], ['ズキュゥン', 'zap']];
function sfx(ac, out, kind) {
  const t = ac.currentTime + .02, crush = ac.createWaveShaper(), lp = ac.createBiquadFilter(), vol = ac.createGain(), echo = ac.createDelay(), fb = ac.createGain();
  crush.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.round(Math.tanh((i / 511.5 - 1) * 1.6) * 36) / 36); lp.type = 'lowpass'; lp.frequency.value = 7000; vol.gain.value = .72; echo.delayTime.value = .13; fb.gain.value = .3;
  crush.connect(lp).connect(vol).connect(out); lp.connect(echo).connect(fb).connect(echo); fb.connect(vol);
  const env = (at, v, len, a = .005) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(v, t + at + a); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); g.connect(crush); return g; };
  const tone = (type, f, f2, at, len, v, a) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + at + len); o.connect(env(at, v, len, a)); o.start(t + at); o.stop(t + at + len); };
  const noise = (at, len, v, type, f, f2) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0), q = ac.createBiquadFilter(); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; q.type = type; q.frequency.setValueAtTime(f, t + at); q.frequency.exponentialRampToValueAtTime(f2 || f, t + at + len); n.connect(q).connect(env(at, v, len)); n.start(t + at); };
  const boom = (at, len, v) => { tone('sine', 150, 52, at, .22, v); tone('sine', 58, 47, at + .05, len, v * .8, .03); tone('triangle', 116, 94, at + .05, len * .8, v * .35, .03); };
  if (kind === 'rumble') { for (let i = 0; i < 6; i++) { tone('sawtooth', 74 - i, 46, i * .24, .3, .34); tone('square', 111, 69, i * .24, .26, .12); noise(i * .24, .26, .5, 'lowpass', 520, 90); } noise(1.3, .4, .3, 'bandpass', 500, 4200); }
  if (kind === 'bang') { boom(0, 1.5, .75); noise(0, .7, .75, 'lowpass', 6500, 850); noise(.62, .9, .3, 'lowpass', 1500, 400); for (const f of [147, 220, 294, 349, 440, 587]) { tone('sawtooth', f, f * .985, .03, 1.6, .15, .02); tone('sawtooth', f * 1.007, f, .03, 1.4, .1, .02); } }
  if (kind === 'pound') { for (let i = 0; i < 7; i++) { const v = .32 + i * .05; tone('sine', 170, 50, i * .105, .16, v); noise(i * .105, .08, v * .8, 'lowpass', 1500 + i * 400, 250); } boom(.74, .85, .75); noise(.74, .9, .7, 'lowpass', 8000, 1200); for (const f of [233, 277, 466]) tone('square', f, f * 1.02, .74, .6, .1); }
  if (kind === 'shutter') { noise(0, .05, .8, 'highpass', 3000, 2000); noise(.09, .07, .7, 'bandpass', 2200, 900); tone('square', 180, 70, .09, .06, .3); }
  if (kind === 'swish') { noise(0, .22, .4, 'bandpass', 900, 5200); tone('sine', 150, 60, .1, .18, .6); noise(.1, .1, .4, 'lowpass', 3000, 500); tone('square', 1319, 1319, .14, .12, .1); tone('square', 1976, 1976, .2, .2, .1); }
  if (kind === 'zap') { tone('sawtooth', 160, 1900, 0, .2, .26); tone('square', 1900, 210, .19, .95, .2); tone('sawtooth', 1930, 205, .2, .95, .14); noise(.05, 1.25, .34, 'bandpass', 4600, 1500); boom(.2, 1.0, .4); [1047, 1319, 1568, 2093].forEach((f, i) => tone('triangle', f, f, .42 + i * .07, .5, .14)); }
}

let ac, bus;
export function play(kind, on = true) {
  if (!on) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); hush();
    bus = ac.createGain(); bus.connect(ac.destination); sfx(ac, bus, kind);
  } catch {}
}
export function hush() { if (!bus) return; const old = bus; bus = null; old.gain.setTargetAtTime(0, ac.currentTime, .02); setTimeout(() => old.disconnect(), 200); }
