// Gentle WebAudio feedback sounds, synthesized — no audio assets.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function pluckTone(frequency, seconds, gainValue, type) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "triangle";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

function softNoise(seconds, gainValue) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function playPlantSound() { pluckTone(320, 0.12, 0.08); softNoise(0.08, 0.04); }
export function playWaterSound() { softNoise(0.35, 0.07); pluckTone(520, 0.1, 0.03, "sine"); }
export function playHarvestSound() { pluckTone(660, 0.14, 0.09); pluckTone(880, 0.2, 0.07); }
export function playCoinSound() { pluckTone(990, 0.1, 0.07, "square"); pluckTone(1320, 0.16, 0.05, "square"); }
export function playDaySound() { pluckTone(440, 0.25, 0.06, "sine"); pluckTone(554, 0.3, 0.05, "sine"); }
export function playErrorSound() { pluckTone(180, 0.15, 0.06, "sawtooth"); }
