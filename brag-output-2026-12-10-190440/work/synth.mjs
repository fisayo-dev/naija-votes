// 120 BPM, A minor, 20 s. Music and effects on one grid counted from t = 0.
import { writeFileSync } from "node:fs";
const SR = 48000, DUR = 20, N = SR * DUR, BEAT = 0.5;
const L = new Float32Array(N), R = new Float32Array(N);
const busRev = new Float32Array(N); // send to reverb (mono)
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const add = (buf, i, v) => { if (i >= 0 && i < N) buf[i] += v; };
const put = (i, v, pan = 0, rev = 0) => { add(L, i, v * (1 - Math.max(0, pan))); add(R, i, v * (1 + Math.min(0, pan))); add(busRev, i, v * rev); };

// biquad (RBJ)
function biquad(type, f, q) {
  const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q);
  let b0, b1, b2; const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = a; b1 = 0; b2 = -a; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}

// sidechain envelope from kicks
const kicks = [];
const duck = (t) => { let d = 1; for (const k of kicks) { const x = t - k; if (x >= 0 && x < 0.3) d = Math.min(d, 0.45 + 0.55 * (x / 0.3)); } return d; };

function kick(t0, amp = 0.9) {
  kicks.push(t0); let ph = 0;
  for (let i = 0; i < SR * 0.45; i++) { const t = i / SR; const f = 45 + 75 * Math.exp(-t / 0.03); ph += 2 * Math.PI * f / SR; put(Math.round(t0 * SR) + i, amp * Math.sin(ph) * Math.exp(-t / 0.16) * (t < 0.002 ? t / 0.002 : 1)); }
}
function clap(t0, amp = 0.22) {
  const bp = biquad("bp", 1600, 1.2), lp = biquad("lp", 6000, 0.7);
  for (let i = 0; i < SR * 0.3; i++) { const t = i / SR; let e = Math.exp(-t / 0.09); for (const o of [0, 0.011, 0.022]) if (t >= o && t < o + 0.01) e = Math.max(e, 1 - (t - o) / 0.01); put(Math.round(t0 * SR) + i, amp * lp(bp(rnd())) * e * 3, 0, 0.25); }
}
function hat(t0, amp = 0.05, pan = 0.25) {
  const hp = biquad("hp", 8000, 0.7);
  for (let i = 0; i < SR * 0.06; i++) { const t = i / SR; put(Math.round(t0 * SR) + i, amp * hp(rnd()) * Math.exp(-t / 0.018), pan, 0.05); }
}
function pluck(t0, midi, amp, dur = 0.5, pan = 0, rev = 0.35, bright = 2600) {
  const lp = biquad("lp", bright, 0.8); const f = hz(midi);
  for (let i = 0; i < SR * (dur + 0.05); i++) {
    const t = i / SR; const saw = ((t * f) % 1) * 2 - 1, saw2 = ((t * f * 1.004) % 1) * 2 - 1;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / (dur * 0.35));
    put(Math.round(t0 * SR) + i, amp * lp((saw + saw2) * 0.5) * env * duck(t0 + t), pan, rev);
  }
}
function bell(t0, midi, amp, dur = 1.2, pan = 0) {
  const f = hz(midi);
  for (let i = 0; i < SR * dur; i++) { const t = i / SR; const e = Math.min(1, t / 0.003) * Math.exp(-t / (dur * 0.3));
    put(Math.round(t0 * SR) + i, amp * e * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.01 * t) * Math.exp(-t / 0.15)), pan, 0.5); }
}
function swell(t0, t1, amp, fFrom, fTo, pan = 0) { // filtered noise swell (whoosh / riser)
  const n = Math.round((t1 - t0) * SR);
  let lp = null;
  for (let i = 0; i < n; i++) { const x = i / n; if (i % 64 === 0) lp = biquad("bp", fFrom * Math.pow(fTo / fFrom, x), 0.9); const e = Math.pow(x, 2) * (x > 0.92 ? (1 - x) / 0.08 : 1);
    put(Math.round(t0 * SR) + i, amp * lp(rnd()) * e, pan, 0.3); }
}
function pad(t0, t1, notes, amp, cutoff = 900) {
  const n = Math.round((t1 - t0) * SR);
  const fl = biquad("lp", cutoff, 0.7), fr = biquad("lp", cutoff, 0.7);
  for (let i = 0; i < n; i++) { const t = i / SR; const e = Math.min(1, t / 0.4) * Math.min(1, (n - i) / (SR * 0.4));
    let l = 0, r = 0; for (const m of notes) { const f = hz(m); l += ((t * f * 0.997) % 1) * 2 - 1; r += ((t * f * 1.003) % 1) * 2 - 1; }
    const d = duck(t0 + t); const k = Math.round(t0 * SR) + i;
    add(L, k, amp * fl(l / notes.length) * e * d); add(R, k, amp * fr(r / notes.length) * e * d); }
}
function bass(t0, midi, dur, amp = 0.3) {
  const f = hz(midi); const lp = biquad("lp", 380, 0.9);
  for (let i = 0; i < SR * dur; i++) { const t = i / SR; const e = Math.min(1, t / 0.006) * Math.min(1, (SR * dur - i) / (SR * 0.02));
    const v = Math.sin(2 * Math.PI * f * t) + 0.35 * lp(((t * f) % 1) * 2 - 1);
    put(Math.round(t0 * SR) + i, amp * v * e * duck(t0 + t)); }
}

// progression, one chord per bar (2 s): Am F C G
const CH = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]];
const ROOT = [33, 29, 36, 31];
const chordAt = (t) => Math.floor(t / 2) % 4;

// kicks first (sidechain needs them)
for (let b = 4; b < 40; b++) { const t = b * BEAT; if (t >= 2.0 && t < 3.5 && b % 2 === 0) kick(t, 0.55); if (t >= 3.5 && t < 17) kick(t, 0.85); }
kick(17.0, 0.95);

// intro pad 0–3.5 (filtered, opening up) + riser into the drop
pad(0, 3.6, CH[0].map((m) => m - 12).concat([CH[0][0]]), 0.16, 700);
swell(2.0, 3.5, 0.5, 300, 5000);
// hook arp: soft high plucks on 8ths
for (let s = 0; s < 7; s++) pluck(s * 0.5, [76, 72, 69, 72][s % 4], 0.05, 0.45, s % 2 ? 0.3 : -0.3, 0.5, 2000);

// groove 3.5–17
for (let s = 7 * 4; s < 17 * 8; s++) { const t = s * 0.125; if (t < 3.5 || t >= 17) continue;
  if (s % 4 === 2) hat(t, 0.06, 0.25); else if (s % 2 === 1) hat(t, 0.025, -0.2);
}
for (let b = 0; b < 40; b++) { const t = b * BEAT; if (t >= 3.5 && t < 17 && b % 2 === 1) clap(t); }
for (let s = 7 * 2; s < 34; s++) { const t = s * 0.5; if (t >= 17) break; // bass: 8th-note pulse, root of the bar
  const r = ROOT[chordAt(t)]; bass(t + 0.25, r, 0.22, 0.32); if (s % 2 === 0) bass(t, r, 0.2, 0.2); }
for (let s = 14; s < 68; s++) { const t = s * 0.25; if (t >= 17) break; // chord stabs on the off-8ths
  const pat = [0, 0, 1, 0, 0, 1, 0, 1]; if (!pat[s % 8]) continue;
  CH[chordAt(t)].forEach((m, k) => pluck(t, m, 0.07, 0.35, (k - 1) * 0.35, 0.3, 2200)); }
pad(3.5, 17.1, [57, 64], 0.06, 1200);
// the drop accent
CH[0].forEach((m, k) => pluck(3.5, m, 0.1, 0.8, (k - 1) * 0.3, 0.5, 3000));

// --- effects, tuned to A minor and on the grid ---
const cut = (t) => swell(t - 0.5, t, 0.12, 1500, 6000);
[6.5, 10, 13.5].forEach(cut);
const click = (t, amp = 0.16) => { pluck(t, 93, amp, 0.06, 0.1, 0.15, 6000); hat(t, 0.05, 0.1); };
click(8.0);                                                       // tap "Scan my voter's card"
[81, 84, 88, 91, 93, 96].forEach((m, k) => pluck(8.25 + k * 0.125, m, 0.04, 0.3, k % 2 ? 0.4 : -0.4, 0.6, 5000)); // scan shimmer
bell(9.0, 81, 0.09); bell(9.0, 88, 0.06, 1.2, 0.2);              // verified
swell(10.6, 11.0, 0.18, 4000, 600);                               // frost sweeps in
click(11.5, 0.12);                                                // the secret pick
click(12.5);                                                      // Review vote
[[14.0, 57], [14.5, 60], [15.0, 64]].forEach(([t, m]) => pluck(t, m - 12, 0.12, 0.6, 0, 0.4, 1400)); // podium steps
for (let t = 13.75; t < 16.6; t += 0.125) hat(t, 0.018 * (1 - (t - 13.75) / 3), 0.5); // counter ticks

// outro: final Am, rings out
pad(17.0, 20.0, [45, 57, 60, 64, 69], 0.14, 1500);
CH[0].concat([69, 76]).forEach((m, k) => pluck(17.0, m, 0.08, 2.2, (k - 2) * 0.2, 0.6, 2800));
bass(17.0, 33, 1.6, 0.35);
bell(17.5, 81, 0.05, 2.0, -0.2);

// --- reverb (Schroeder), then mix ---
function reverb(x) {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ d: Math.round(d * SR / 44100), b: null, i: 0, fb: 0.8 }));
  combs.forEach((c) => (c.b = new Float32Array(c.d)));
  const aps = [225, 556, 441].map((d) => ({ d: Math.round(d * SR / 44100), b: null, i: 0 })); aps.forEach((a) => (a.b = new Float32Array(a.d)));
  const outL = new Float32Array(N), outR = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    let s = 0; combs.forEach((c, k) => { const y = c.b[c.i]; c.b[c.i] = x[n] + y * c.fb; c.i = (c.i + 1) % c.d; s += y * (k % 2 ? -1 : 1); });
    s /= combs.length;
    for (const a of aps) { const y = a.b[a.i]; const v = s + y * 0.5; a.b[a.i] = v; a.i = (a.i + 1) % a.d; s = y - v * 0.5; }
    outL[n] = s; outR[n] = n > 23 ? outL[n - 23] : 0;
  }
  return [outL, outR];
}
const [rl, rr] = reverb(busRev);
const hpL = biquad("hp", 30, 0.7), hpR = biquad("hp", 30, 0.7);
let peak = 0; const mixL = new Float32Array(N), mixR = new Float32Array(N);
for (let n = 0; n < N; n++) {
  const t = n / SR; const fade = t > 19.0 ? Math.max(0, (20 - t) / 1.0) : 1; const fadeIn = Math.min(1, t / 0.01);
  mixL[n] = Math.tanh(1.1 * hpL(L[n] + rl[n] * 0.9)) * fade * fadeIn; mixR[n] = Math.tanh(1.1 * hpR(R[n] + rr[n] * 0.9)) * fade * fadeIn;
  peak = Math.max(peak, Math.abs(mixL[n]), Math.abs(mixR[n]));
}
const g = 0.89 / peak; const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let n = 0; n < N; n++) { buf.writeInt16LE(Math.round(mixL[n] * g * 32767), 44 + n * 4); buf.writeInt16LE(Math.round(mixR[n] * g * 32767), 46 + n * 4); }
writeFileSync("music.wav", buf); console.log("music.wav written, peak", peak.toFixed(3));
