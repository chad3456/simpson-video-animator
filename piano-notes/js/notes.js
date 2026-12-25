// Music theory helpers: note names, sargam, parsing pasted notes, formatting.
// A "song" in this app is { title, artist, notes: [{ m, d }] } where m is a MIDI
// number (60 = middle C = C4) or null for a rest, and d is a length in beats.

export const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
// Komal (flat) swaras are written with a small "k", tivra Ma with a small "t".
export const SARGAM = ['Sa', 'Re(k)', 'Re', 'Ga(k)', 'Ga', 'Ma', 'Ma(t)', 'Pa', 'Dha(k)', 'Dha', 'Ni(k)', 'Ni'];

export const KEYBOARDS = {
  '32': { lo: 53, hi: 84, label: '32 keys (F3 to C6)' },
  '37': { lo: 53, hi: 89, label: '37 keys (F3 to F6)' },
  '44': { lo: 53, hi: 96, label: '44 keys (F3 to C7)' },
  '49': { lo: 36, hi: 84, label: '49 keys (C2 to C6)' },
  '61': { lo: 36, hi: 96, label: '61 keys (C2 to C7), most Casio models' },
  '76': { lo: 28, hi: 103, label: '76 keys (E1 to G7)' },
  '88': { lo: 21, hi: 108, label: '88 keys, full piano (A0 to C8)' },
};

export const isBlack = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
export const octaveOf = m => Math.floor(m / 12) - 1;

export function midiName(m, { flats = false, octave = true } = {}) {
  if (m == null) return 'rest';
  const n = (flats ? FLAT : SHARP)[((m % 12) + 12) % 12];
  return octave ? n + octaveOf(m) : n;
}

export function sargamName(m, sa = 60) {
  if (m == null) return 'rest';
  const d = m - sa;
  const deg = ((d % 12) + 12) % 12;
  const oct = Math.floor(d / 12);
  return (oct < 0 ? '.'.repeat(-oct) : '') + SARGAM[deg] + (oct > 0 ? "'".repeat(oct) : '');
}

export const keyNumber = (m, kb) => (m == null || m < kb.lo || m > kb.hi ? null : m - kb.lo + 1);

const LETTER = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const SWARA = { sa: 0, s: 0, re: 2, ri: 2, r: 2, ga: 4, g: 4, ma: 5, m: 5, pa: 7, p: 7, dha: 9, dh: 9, d: 9, ni: 11, n: 11 };

// Parse one token. Returns { m } or { rest } or { hold } or null when unknown.
function parseToken(tok, ctx) {
  let t = tok.trim();
  if (!t) return null;
  let dur = null;
  const dm = t.match(/^(.*?)[:/*](\d*\.?\d+)$/);
  if (dm) { t = dm[1]; dur = parseFloat(dm[2]); }
  if (/^-+$/.test(t)) return { hold: t.length };
  if (/^(r|rest|x|_|~)$/i.test(t)) return { rest: true, d: dur ?? 1 };

  // Western: C, C#, Db, C4, c#5, Bb3, C♯4
  let w = t.match(/^([A-Ga-g])([#♯b♭]?)(-?\d)?$/);
  if (w && !(ctx.mode === 'sargam')) {
    let pc = LETTER[w[1].toLowerCase()] + (/[#♯]/.test(w[2]) ? 1 : /[b♭]/.test(w[2]) ? -1 : 0);
    let m;
    if (w[3] != null) m = (parseInt(w[3], 10) + 1) * 12 + pc;
    else {
      // No octave given: take the octave closest to the previous note.
      const prev = ctx.last ?? 60;
      m = pc + 12 * Math.round((prev - pc) / 12);
      ctx.guessed = true;
    }
    ctx.mode = 'western';
    return { m, d: dur ?? 1 };
  }

  // Sargam: Sa Re Ga Ma Pa Dha Ni, komal with (k) b ♭ or lowercase "komal",
  // tivra Ma with (t) # ♯. Lower octave with a leading dot, upper with ' or a trailing dot.
  const s = t.match(/^(\.*)(sa|re|ri|ga|ma|pa|dha|dh|ni|s|r|g|m|p|d|n)(\(k\)|\(t\)|[#♯b♭])?('*|\.*)$/i);
  if (s && (ctx.mode !== 'western' || s[2].length > 1)) {
    let deg = SWARA[s[2].toLowerCase()];
    const mod = (s[3] || '').toLowerCase();
    if (mod === '(k)' || mod === 'b' || mod === '♭') deg -= 1;
    if (mod === '(t)' || mod === '#' || mod === '♯') deg += 1;
    const down = s[1].length;
    const up = s[4].length;
    ctx.mode = 'sargam';
    return { m: ctx.sa + deg + 12 * (up - down), d: dur ?? 1 };
  }
  return null;
}

// Parse pasted text into notes. Bar lines, commas and new lines are separators.
export function parseNotes(text, { sa = 60 } = {}) {
  const ctx = { sa, mode: null, last: null, guessed: false };
  const notes = [];
  const bad = [];
  const toks = text.replace(/[|,;]/g, ' ').split(/\s+/).filter(Boolean);
  for (const tok of toks) {
    const r = parseToken(tok, ctx);
    if (!r) { bad.push(tok); continue; }
    if (r.hold) { if (notes.length) notes[notes.length - 1].d += r.hold; continue; }
    if (r.rest) { notes.push({ m: null, d: r.d }); continue; }
    notes.push({ m: r.m, d: r.d });
    ctx.last = r.m;
  }
  return { notes, bad, mode: ctx.mode, guessed: ctx.guessed };
}

// True when the text reads mostly as notes rather than a song title.
export function looksLikeNotes(text) {
  const toks = text.replace(/[|,;]/g, ' ').split(/\s+/).filter(Boolean);
  if (toks.length < 3) return false;
  const { notes, bad } = parseNotes(text);
  return notes.length >= 3 && bad.length <= toks.length * 0.15;
}

// Write notes back as text that parseNotes reads again exactly.
export function notesToText(notes, perLine = 8) {
  const out = [];
  let line = [];
  for (const n of notes) {
    const name = n.m == null ? 'r' : midiName(n.m);
    const d = Math.round(n.d * 100) / 100;
    line.push(d === 1 ? name : `${name}:${d}`);
    if (line.length >= perLine || n.m == null) { out.push(line.join(' ')); line = []; }
  }
  if (line.length) out.push(line.join(' '));
  return out.join('\n');
}

export const transpose = (notes, k) => notes.map(n => ({ ...n, m: n.m == null ? null : n.m + k }));

// Octave shift that puts the most notes inside the keyboard's range.
export function fitShift(notes, kb) {
  const ms = notes.filter(n => n.m != null).map(n => n.m);
  if (!ms.length) return 0;
  let best = 0, bestOut = Infinity;
  for (let k = -48; k <= 48; k += 12) {
    const out = ms.filter(m => m + k < kb.lo || m + k > kb.hi).length;
    if (out < bestOut || (out === bestOut && Math.abs(k) < Math.abs(best))) { best = k; bestOut = out; }
  }
  return best;
}

// Semitone shift (−6..+6) that leaves the fewest black keys.
export function easiestShift(notes) {
  let best = 0, bestCount = Infinity;
  for (let k = -6; k <= 6; k++) {
    const c = notes.filter(n => n.m != null && isBlack(n.m + k)).length;
    if (c < bestCount || (c === bestCount && Math.abs(k) < Math.abs(best))) { best = k; bestCount = c; }
  }
  return { shift: best, black: bestCount };
}

// Split into phrases: at rests, at long notes, or every n notes.
export function phrases(notes, max = 8) {
  const out = [];
  let cur = [];
  notes.forEach((n, i) => {
    cur.push({ ...n, i });
    if (n.m == null || n.d >= 2 || cur.length >= max) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}
