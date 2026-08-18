// Generates the timer WAV sounds (tick, phase switch, finish) as raw PCM.
// Run: node scripts/generate-sounds.js
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 22050;

function writeWav(filePath, samples) {
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // fmt chunk size
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const val = Math.round(samples[i] * 32767);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, val)), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

// Short click: sine at freq with fast exponential decay
function click(freq, durationSec, decay = 40, amp = 0.8) {
  const n = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-decay * t);
    out[i] = amp * env * Math.sin(2 * Math.PI * freq * t);
  }
  return out;
}

// Beep: one or more sine tone segments (freq in Hz, duration in sec), gaps silent
function beep(tones, amp = 0.9) {
  const out = [];
  for (const { freq, dur } of tones) {
    const n = Math.floor(SAMPLE_RATE * dur);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.01, (dur - t) / 0.01); // 10ms fade in/out
      out.push(amp * Math.max(0, env) * Math.sin(2 * Math.PI * freq * t));
    }
    const gap = Math.floor(SAMPLE_RATE * 0.05);
    for (let i = 0; i < gap; i++) out.push(0);
  }
  return out;
}

const outDir = path.join(__dirname, '..', 'assets', 'sounds');
writeWav(path.join(outDir, 'tick.wav'), click(1000, 0.03, 60, 0.8));
writeWav(path.join(outDir, 'phase.wav'), beep([{ freq: 1200, dur: 0.15 }]));
writeWav(path.join(outDir, 'finish.wav'), beep([{ freq: 880, dur: 0.18 }, { freq: 660, dur: 0.18 }]));

for (const f of ['tick.wav', 'phase.wav', 'finish.wav']) {
  const p = path.join(outDir, f);
  console.log(`${f}: ${fs.statSync(p).size} bytes`);
}
