// Audio and MIDI to notes.
// - MIDI files are read exactly (the notes are in the file).
// - Audio goes through Spotify's open-source Basic Pitch model (Apache-2.0),
//   run in the browser with TensorFlow.js. That result is an estimate.
// - A small YIN pitch tracker is offered for humming or one instrument.

const BP_URL = 'https://cdn.jsdelivr.net/npm/@spotify/basic-pitch@1.0.1/+esm';
const MIDI_URL = 'https://cdn.jsdelivr.net/npm/@tonejs/midi@2.0.28/+esm';
const MODEL_URL = new URL('../model/model.json', import.meta.url).href;
const SR = 22050;

let bpModule = null;
let bpInstance = null;

export async function decodeAudio(arrayBuffer, maxSeconds = 90) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  let buf;
  try { buf = await ctx.decodeAudioData(arrayBuffer.slice(0)); }
  finally { ctx.close?.(); }
  const secs = Math.min(buf.duration, maxSeconds);
  const off = new OfflineAudioContext(1, Math.ceil(secs * SR), SR);
  const src = off.createBufferSource();
  src.buffer = buf;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return { samples: out.getChannelData(0), seconds: secs, fullSeconds: buf.duration };
}

// Polyphonic transcription with Basic Pitch. Returns [{ m, t, dur, amp }] in seconds.
export async function basicPitch(samples, onProgress = () => {}) {
  if (!bpModule) {
    onProgress(0, 'Loading the Basic Pitch model (about 3 MB, once)');
    bpModule = await import(BP_URL);
  }
  if (!bpInstance) bpInstance = new bpModule.BasicPitch(MODEL_URL);
  const frames = [], onsets = [], contours = [];
  await bpInstance.evaluateModel(samples, (f, o, c) => {
    frames.push(...f); onsets.push(...o); contours.push(...c);
  }, p => onProgress(p, 'Listening to the audio'));
  const { outputToNotesPoly, addPitchBendsToNoteEvents, noteFramesToTime } = bpModule;
  const events = noteFramesToTime(addPitchBendsToNoteEvents(contours, outputToNotesPoly(frames, onsets, 0.5, 0.3, 11)));
  return events.map(e => ({ m: e.pitchMidi, t: e.startTimeSeconds, dur: e.durationSeconds, amp: e.amplitude }));
}

// Keep one line of notes: the highest clear note at each moment, inside a range.
export function melodyLine(notes, { lo = 55, hi = 88, minDur = 0.08 } = {}) {
  if (!notes.length) return [];
  const maxAmp = Math.max(...notes.map(n => n.amp ?? 1));
  let ns = notes.filter(n => n.m >= lo && n.m <= hi && n.dur >= minDur && (n.amp ?? 1) >= maxAmp * 0.25);
  ns.sort((a, b) => a.t - b.t || b.m - a.m);
  const overlap = (a, b) => Math.max(0, Math.min(a.t + a.dur, b.t + b.dur) - Math.max(a.t, b.t));
  // Drop overtones: a quieter note an octave, twelfth or two octaves above a louder one.
  const HARM = [12, 19, 24, 28, 31, 36];
  ns = ns.filter(n => !ns.some(o => o !== n && HARM.includes(n.m - o.m)
    && (o.amp ?? 1) >= (n.amp ?? 1) * 0.8 && overlap(n, o) > n.dur * 0.5));
  ns = ns.filter(n => {
    const end = n.t + n.dur;
    let covered = 0;
    for (const o of ns) {
      if (o === n || o.m <= n.m || (o.amp ?? 1) < (n.amp ?? 1) * 0.6) continue;
      covered += Math.max(0, Math.min(end, o.t + o.dur) - Math.max(n.t, o.t));
    }
    return covered < n.dur * 0.5;
  });
  // Drop stray jumps: notes far from the running middle of their neighbours.
  ns = ns.filter((n, i) => {
    const win = ns.slice(Math.max(0, i - 4), i + 5).map(o => o.m).sort((a, b) => a - b);
    return Math.abs(n.m - win[win.length >> 1]) <= 9;
  });
  const out = [];
  for (const n of ns) {
    const prev = out[out.length - 1];
    if (prev && n.t < prev.t + 0.05) { if (n.m > prev.m) out[out.length - 1] = { ...n }; continue; }
    if (prev && prev.t + prev.dur > n.t) prev.dur = n.t - prev.t;
    out.push({ ...n });
  }
  return out;
}

// Monophonic pitch tracker (YIN) for humming, whistling or one instrument.
export function yinNotes(samples, sr = SR) {
  const W = 1024, H = 256, minLag = Math.floor(sr / 1100), maxLag = Math.floor(sr / 70);
  const pitches = [];
  const d = new Float32Array(maxLag + 1);
  for (let s = 0; s + W + maxLag < samples.length; s += H) {
    let rms = 0;
    for (let i = 0; i < W; i++) rms += samples[s + i] ** 2;
    rms = Math.sqrt(rms / W);
    if (rms < 0.01) { pitches.push(null); continue; }
    for (let tau = 1; tau <= maxLag; tau++) {
      let sum = 0;
      for (let i = 0; i < W; i++) { const x = samples[s + i] - samples[s + i + tau]; sum += x * x; }
      d[tau] = sum;
    }
    let run = 0, tauBest = -1;
    for (let tau = 1; tau <= maxLag; tau++) {
      run += d[tau];
      const cm = run ? d[tau] * tau / run : 1;
      if (tau >= minLag && cm < 0.15) {
        while (tau + 1 <= maxLag && d[tau + 1] < d[tau]) tau++;
        tauBest = tau; break;
      }
    }
    pitches.push(tauBest > 0 ? Math.round(69 + 12 * Math.log2(sr / tauBest / 440)) : null);
  }
  // Median filter of 5 frames to remove jitter.
  const med = pitches.map((_, i) => {
    const win = pitches.slice(Math.max(0, i - 2), i + 3).filter(p => p != null).sort((a, b) => a - b);
    return win.length >= 3 ? win[win.length >> 1] : null;
  });
  const out = [];
  const fr = H / sr;
  let cur = null;
  med.forEach((p, i) => {
    if (cur && p === cur.m) { cur.dur += fr; return; }
    if (cur && cur.dur >= 0.07) out.push(cur);
    cur = p == null ? null : { m: p, t: i * fr, dur: fr, amp: 1 };
  });
  if (cur && cur.dur >= 0.07) out.push(cur);
  return out;
}

// Turn timed notes into beats. Finds the beat length that best fits the gaps
// between note starts unless a tempo is known (MIDI).
export function toBeats(timed, bpm = null) {
  if (!timed.length) return { notes: [], bpm: bpm || 100 };
  let beat;
  if (bpm) beat = 60 / bpm;
  else {
    const iois = [];
    for (let i = 1; i < timed.length; i++) iois.push(timed[i].t - timed[i - 1].t);
    const use = iois.filter(x => x > 0.05 && x < 3);
    let best = 0.5, bestErr = Infinity;
    for (let b = 0.3; b <= 1.2; b += 0.005) {
      const g = b / 2;
      let err = 0;
      for (const x of use) { const q = x / g; err += Math.abs(q - Math.round(q)) + (Math.round(q) === 0 ? 1 : 0); }
      err = err / Math.max(1, use.length) + Math.abs(b - 0.5) * 0.15;
      if (err < bestErr) { bestErr = err; best = b; }
    }
    beat = best;
    bpm = Math.round(60 / beat);
  }
  const q = x => Math.max(0.25, Math.round((x / beat) * 4) / 4);
  const notes = [];
  for (let i = 0; i < timed.length; i++) {
    const n = timed[i], next = timed[i + 1];
    const gap = next ? next.t - n.t : n.dur;
    const sounding = Math.min(n.dur, gap);
    const restLen = next ? gap - sounding : 0;
    if (restLen / beat >= 0.75) {
      notes.push({ m: n.m, d: q(sounding) });
      notes.push({ m: null, d: q(restLen) });
    } else notes.push({ m: n.m, d: q(gap) });
  }
  // A long silence at the very start is not useful.
  if (timed[0].t / beat >= 1) notes.unshift({ m: null, d: Math.min(4, q(timed[0].t)) });
  return { notes, bpm };
}

// Read a MIDI file. Returns tracks with timed notes and the file's tempo.
export async function readMidi(arrayBuffer) {
  const { Midi } = await import(MIDI_URL);
  const midi = new Midi(arrayBuffer);
  const bpm = midi.header.tempos[0]?.bpm ? Math.round(midi.header.tempos[0].bpm) : 120;
  const tracks = midi.tracks
    .map((t, i) => ({
      name: t.name || t.instrument?.name || `Track ${i + 1}`,
      drums: t.instrument?.percussion,
      notes: t.notes.map(n => ({ m: n.midi, t: n.time, dur: n.duration, amp: n.velocity })),
    }))
    .filter(t => t.notes.length && !t.drums);
  return { name: midi.name, bpm, tracks };
}
