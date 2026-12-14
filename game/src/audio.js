// Tiny WebAudio synth: splashes, plinks and a soft reel whirr. No audio files.
let ctx = null, muted = false;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function toggleSound() { muted = !muted; return !muted; }
function tone(freq, dur, type = "sine", vol = 0.12, slide = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}
function noise(dur, vol = 0.15, freq = 900) {
  if (muted) return;
  try {
    const a = ac(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination); src.start();
  } catch (e) { /* ignore */ }
}
export const sfx = {
  cast: () => noise(0.25, 0.08, 1400),
  splash: () => noise(0.35, 0.18, 700),
  bite: () => { tone(880, 0.12, "square", 0.06); setTimeout(() => tone(1174, 0.14, "square", 0.06), 110); },
  hook: () => tone(520, 0.15, "triangle", 0.14, 300),
  reel: () => tone(180 + Math.random() * 60, 0.05, "sawtooth", 0.025),
  snap: () => { noise(0.12, 0.2, 2400); tone(160, 0.3, "sawtooth", 0.1, -90); },
  catch: (rare) => [523, 659, 784, rare ? 1046 : 880].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.13), i * 95)),
  coin: () => tone(1320, 0.1, "square", 0.05),
};
