import {
  KEYBOARDS, SHARP, isBlack, midiName, sargamName, keyNumber, parseNotes, looksLikeNotes,
  notesToText, transpose, fitShift, easiestShift, phrases,
} from './notes.js';
import { LIBRARY } from './library.js';
import { searchSongs, linkToQuery, fetchPreview, geniusSearch, geniusSearchLink, spotifySearchLink, youtubeTutorialLink } from './sources.js';
import { decodeAudio, basicPitch, melodyLine, yinNotes, toBeats, readMidi } from './transcribe.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } },
};

const state = {
  song: null,          // { id, title, artist, notes, exact, source, bpm }
  shift: 0,            // semitones the user picked
  pos: 0,              // current note index
  practice: false,
  playing: null,
  notation: store.get('pn.notation', 'letters'),
  kb: store.get('pn.kb', '61'),
  sa: store.get('pn.sa', 60),
  mine: store.get('pn.library.v1', []),
  midi: null,          // last MIDI file read, for track switching
};

const kb = () => KEYBOARDS[state.kb];
const shown = () => (state.song ? transpose(state.song.notes, state.shift) : []);

// ---------- status ----------
function status(msg, pct = null) {
  $('status').textContent = msg || '';
  $('bar').style.display = pct == null ? 'none' : 'block';
  if (pct != null) $('bar').firstElementChild.style.width = Math.round(pct * 100) + '%';
}

// ---------- keyboard ----------
let keyEls = new Map();
function drawKeyboard() {
  const { lo, hi } = kb();
  const whites = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  const el = $('kb');
  const minW = 26;
  el.style.width = `max(100%, ${whites.length * minW}px)`;
  const w = 100 / whites.length;
  let html = '';
  let wi = 0;
  for (let m = lo; m <= hi; m++) {
    const n = m - lo + 1;
    if (isBlack(m)) {
      const left = wi * w - w * 0.32;
      html += `<div class="key b" data-m="${m}" style="left:${left}%;width:${w * 0.64}%"><span class="lab"></span></div>`;
    } else {
      html += `<div class="key w" data-m="${m}" style="left:${wi * w}%;width:${w}%"><span class="num">${n}</span><span class="lab">${m % 12 === 0 ? midiName(m) : ''}</span></div>`;
      wi++;
    }
  }
  el.innerHTML = html;
  keyEls = new Map([...el.children].map(k => [+k.dataset.m, k]));
  markKeys();
}

function labelFor(m, mode = state.notation) {
  if (m == null) return 'rest';
  if (mode === 'sargam') return sargamName(m, state.sa);
  if (mode === 'keys') { const k = keyNumber(m, kb()); return k ? '#' + k : midiName(m); }
  if (mode === 'octave') return midiName(m);
  return midiName(m, { octave: false });
}

function markKeys() {
  const notes = shown();
  for (const k of keyEls.values()) k.classList.remove('lit', 'next');
  const cur = notes[state.pos];
  let nxt = null;
  for (let i = state.pos + 1; i < notes.length; i++) if (notes[i].m != null) { nxt = notes[i]; break; }
  if (nxt && nxt.m !== cur?.m) keyEls.get(nxt.m)?.classList.add('next');
  if (cur?.m != null) {
    const k = keyEls.get(cur.m);
    if (k) {
      k.classList.add('lit');
      const sc = $('kbscroll');
      const r = k.offsetLeft - sc.clientWidth / 2;
      if (k.offsetLeft < sc.scrollLeft + 40 || k.offsetLeft > sc.scrollLeft + sc.clientWidth - 40) sc.scrollTo({ left: r, behavior: 'smooth' });
    }
  }
  const out = notes.filter(n => n.m != null && (n.m < kb().lo || n.m > kb().hi)).length;
  const curTxt = cur?.m != null
    ? `Now: ${midiName(cur.m)} (${sargamName(cur.m, state.sa)}), key ${keyNumber(cur.m, kb()) ?? 'off this keyboard'} from the left.`
    : 'Press Play to hear it, or Practice to play along.';
  $('kbnote').textContent = curTxt + (out ? ` ${out} notes fall outside this keyboard: use the octave buttons in Key or pick a bigger keyboard.` : '');
  document.querySelectorAll('.chip.cur').forEach(c => c.classList.remove('cur'));
  document.querySelector(`.chip[data-i="${state.pos}"]`)?.classList.add('cur');
}

// ---------- sheet ----------
function drawSheet() {
  const notes = shown();
  const sh = $('sheet');
  if (!notes.length) { sh.innerHTML = '<p id="empty">No notes yet. Search for a song or pick one from the library.</p>'; return; }
  const sub = state.notation === 'keys' ? 'letters' : 'keys';
  sh.innerHTML = phrases(notes).map(ph => `<div class="phrase">${ph.map(n => {
    if (n.m == null) return `<div class="chip rest" data-i="${n.i}"><b>·</b><span>rest</span><i class="len" style="width:${Math.min(100, n.d * 25)}%"></i></div>`;
    const main = labelFor(n.m);
    const parts = state.notation === 'letters' ? `${esc(main)}<sub>${Math.floor(n.m / 12) - 1}</sub>` : esc(main);
    const k = keyNumber(n.m, kb());
    const small = sub === 'keys' ? (k ? 'key ' + k : 'off keys') : midiName(n.m);
    return `<button type="button" class="chip${isBlack(n.m) ? ' blk' : ''}" data-i="${n.i}" aria-label="${esc(midiName(n.m))}, ${n.d} beats"><b>${parts}</b><span>${esc(small)}</span><i class="len" style="width:${Math.min(100, n.d * 25)}%"></i></button>`;
  }).join('')}</div>`).join('');
  markKeys();
}

function drawHead() {
  const s = state.song;
  $('title').textContent = s ? s.title : 'Pick a song';
  const bits = [];
  if (s?.artist) bits.push(s.artist);
  if (s?.bpm) bits.push(`${s.bpm} beats a minute`);
  if (s) bits.push(`${s.notes.filter(n => n.m != null).length} notes`);
  if (s?.source) bits.push(s.source);
  $('songmeta').textContent = bits.join(' · ');
  const b = $('badge');
  b.hidden = !s;
  if (s) {
    b.className = 'badge ' + (s.exact ? 'exact' : 'est');
    b.textContent = s.exact ? 'Exact notes' : 'Estimated from audio: check by ear and fix with Edit notes';
  }
  $('tval').textContent = state.shift > 0 ? '+' + state.shift : String(state.shift);
}

function render() { drawHead(); drawSheet(); }

function loadSong(song, { autoFit = true, scroll = true } = {}) {
  stop();
  state.song = song;
  state.pos = 0;
  state.shift = autoFit ? fitShift(song.notes, kb()) : 0;
  $('notesText').value = notesToText(song.notes);
  render();
  if (scroll) $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- sound ----------
let ac = null;
function audio() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(m, when, len, vol = 0.22) {
  const a = audio();
  const f = 440 * 2 ** ((m - 69) / 12);
  const g = a.createGain();
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 6);
  const o1 = a.createOscillator(), o2 = a.createOscillator();
  o1.type = 'triangle'; o1.frequency.value = f;
  o2.type = 'sine'; o2.frequency.value = f * 2;
  const g2 = a.createGain(); g2.gain.value = 0.25;
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(a.destination);
  const end = when + Math.max(0.25, len) + 0.6;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(vol * 0.35, when + 0.3);
  g.gain.setValueAtTime(vol * 0.35, when + Math.max(0.3, len));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  o1.start(when); o2.start(when); o1.stop(end); o2.stop(end);
}

function play() {
  if (state.playing) { stop(); return; }
  const notes = shown();
  if (!notes.length) return;
  if (state.pos >= notes.length - 1) state.pos = 0;
  const a = audio();
  const beat = 60 / (state.song.bpm || 100) / +$('speed').value;
  const t0 = a.currentTime + 0.08;
  const times = [];
  let t = t0;
  for (let i = state.pos; i < notes.length; i++) {
    times.push([i, t]);
    if (notes[i].m != null) tone(notes[i].m, t, notes[i].d * beat * 0.95);
    t += notes[i].d * beat;
  }
  const endAt = t;
  $('play').textContent = 'Stop';
  const tick = () => {
    if (!state.playing) return;
    const now = a.currentTime;
    if (now >= endAt) { stop(); state.pos = 0; markKeys(); return; }
    let idx = state.pos;
    for (const [i, ti] of times) if (ti <= now) idx = i; else break;
    if (idx !== state.pos) { state.pos = idx; markKeys(); }
    state.playing = requestAnimationFrame(tick);
  };
  state.playing = requestAnimationFrame(tick);
}
function stop() {
  if (state.playing) cancelAnimationFrame(state.playing);
  state.playing = null;
  $('play').textContent = 'Play';
  if (ac) { ac.close(); ac = null; }
}

// ---------- practice: on-screen keys, computer keys, USB MIDI ----------
function pressed(m) {
  tone(m, audio().currentTime, 0.4);
  const k = keyEls.get(m);
  const notes = shown();
  if (!state.practice) {
    k?.classList.add('press'); setTimeout(() => k?.classList.remove('press'), 180);
    return;
  }
  while (notes[state.pos]?.m == null && state.pos < notes.length - 1) state.pos++;
  const want = notes[state.pos]?.m;
  if (m === want) {
    state.pos = Math.min(notes.length - 1, state.pos + 1);
    while (notes[state.pos]?.m == null && state.pos < notes.length - 1) state.pos++;
    if (state.pos >= notes.length - 1 && notes[state.pos]?.m === want) status('Done. You played the whole song.');
    markKeys();
  } else if (k) {
    k.classList.add('wrong'); setTimeout(() => k.classList.remove('wrong'), 300);
  }
}
const COMPUTER_KEYS = 'awsedftgyhujkolp;';
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const i = COMPUTER_KEYS.indexOf(e.key.toLowerCase());
  if (i < 0) return;
  const want = shown()[state.pos]?.m ?? 60;
  const base = Math.floor(want / 12) * 12;
  pressed(base + i);
  e.preventDefault();
});
async function connectMidi() {
  try {
    if (!navigator.requestMIDIAccess) return;
    const acc = await navigator.requestMIDIAccess();
    const hook = () => acc.inputs.forEach(inp => {
      inp.onmidimessage = ev => {
        const [st, note, vel] = ev.data;
        if ((st & 0xf0) === 0x90 && vel > 0) pressed(note);
      };
    });
    hook();
    acc.onstatechange = hook;
    if (acc.inputs.size) status(`Keyboard connected: ${[...acc.inputs.values()].map(i => i.name).join(', ')}. Turn on Practice and play.`);
  } catch { /* MIDI not allowed here */ }
}

// ---------- search ----------
function libMatches(q) {
  const s = q.toLowerCase().trim();
  if (!s) return [];
  const all = [...state.mine, ...LIBRARY.map(x => ({ ...x, exact: true }))];
  return all.filter(x => (x.title + ' ' + (x.artist || '') + ' ' + (x.tags || '')).toLowerCase().includes(s)
    || s.split(/\s+/).filter(w => w.length > 2).every(w => x.title.toLowerCase().includes(w)));
}

function libToSong(x) {
  const notes = Array.isArray(x.notes) ? x.notes : parseNotes(x.notes).notes;
  return { id: x.id, title: x.title, artist: x.artist, notes, exact: x.exact !== false, source: x.source || 'Starter library', bpm: x.bpm || 100 };
}

let lastResults = [];
function drawResults(lib, online, query, err) {
  lastResults = online;
  const box = $('results');
  const libHtml = lib.map((x, i) => `<div class="res"><div class="art">${esc(x.title[0])}</div><div>
    <h3>${esc(x.title)}</h3><div class="small">${esc(x.artist || '')} · ${x.exact !== false ? 'exact notes' : 'saved estimate'}</div>
    <div class="acts"><button type="button" class="main" data-lib="${i}">Show notes</button></div></div></div>`).join('');
  const onHtml = online.map((r, i) => `<div class="res"><div class="art">${r.art ? `<img alt="" src="${esc(r.art)}" onerror="this.remove()">` : ''}${esc(r.title[0])}</div><div>
    <h3>${esc(r.title)}</h3><div class="small">${esc(r.artist)}${r.year ? ' · ' + esc(r.year) : ''}</div>
    <div class="acts">${r.preview ? `<button type="button" class="main" data-on="${i}">Get notes from preview</button>` : '<span class="small">No preview</span>'}
    <a href="${esc(spotifySearchLink(r.title + ' ' + r.artist))}" target="_blank" rel="noopener">Spotify</a>
    <a href="${esc(geniusSearchLink(r.title + ' ' + r.artist))}" target="_blank" rel="noopener" data-genius="${i}">Lyrics on Genius</a>
    <a href="${esc(youtubeTutorialLink(r.title + ' ' + r.artist))}" target="_blank" rel="noopener">Tutorials</a></div></div></div>`).join('');
  box.innerHTML = libHtml + onHtml + (err ? `<p class="small">${esc(err)}</p>` : '')
    || `<p class="small">Nothing found for “${esc(query)}”.</p>`;
  box.querySelectorAll('[data-lib]').forEach(b => b.onclick = () => loadSong(libToSong(lib[+b.dataset.lib])));
  box.querySelectorAll('[data-on]').forEach(b => b.onclick = () => fromPreview(online[+b.dataset.on]));
  const tok = store.get('pn.genius', '');
  if (tok) online.forEach(async (r, i) => {
    try {
      const g = await geniusSearch(`${r.title} ${r.artist}`, tok);
      const a = box.querySelector(`[data-genius="${i}"]`);
      if (g && a) a.href = g.url;
    } catch { /* keep the search link */ }
  });
}

async function onAsk(text) {
  const q = text.trim();
  if (!q) return;
  if (looksLikeNotes(q)) {
    const p = parseNotes(q, { sa: state.sa });
    if (p.mode === 'sargam' && state.notation !== 'sargam') { state.notation = 'sargam'; $('notation').value = 'sargam'; }
    loadSong({ id: 'typed-' + Date.now(), title: 'Your notes', artist: '', notes: p.notes, exact: true, source: 'Typed in', bpm: 100 }, { autoFit: false });
    status(p.bad.length ? `Skipped what I could not read: ${p.bad.slice(0, 6).join(' ')}` : p.guessed ? 'Octaves were not given, so each note is placed nearest the one before. Add numbers like C5 to be exact.' : 'Showing your notes.');
    return;
  }
  let query = q, from = '';
  try {
    const l = await linkToQuery(q);
    if (l) { query = l.query; from = l.from; }
    else if (/^https?:\/\//i.test(q)) { status('That link is not one I can read. Try a Spotify, YouTube, Apple Music or Genius link, or type the song name.'); return; }
  } catch (e) {
    status(`Could not read the link (${e.message}). Type the song name instead.`); return;
  }
  const lib = libMatches(query);
  status(`${from ? `Found “${query}” on ${from}. ` : ''}Searching…`);
  let online = [], err = '';
  try { online = await searchSongs(query); }
  catch (e) {
    err = e.http
      ? `The song search is busy right now (${e.message}). Try again in a minute.`
      : 'The online song search is not reachable from this page. Open the app on its own site for search and previews, or upload an audio or MIDI file.';
  }
  drawResults(lib, online, query, err);
  status(lib.length ? `“${lib[0].title}” is in the library with exact notes.` : online.length ? `Pick the right song below, then Get notes from preview.` : err ? '' : 'No songs found.');
  if (lib.length === 1 && !from) loadSong(libToSong(lib[0]));
  else $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- audio and MIDI ----------
const range = () => $('range').value.split('-').map(Number);

async function transcribe(arrayBuffer, meta) {
  stop();
  status('Reading the audio…', 0);
  const { samples, seconds, fullSeconds } = await decodeAudio(arrayBuffer);
  let timed;
  if ($('engine').value === 'yin') {
    status('Tracking the pitch…', 0.5);
    await new Promise(r => setTimeout(r, 30));
    timed = yinNotes(samples);
  } else {
    timed = await basicPitch(samples, (p, msg) => status(`${msg}… ${Math.round(p * 100)}%`, p));
  }
  const [lo, hi] = range();
  const mel = melodyLine(timed, { lo, hi });
  if (!mel.length) { status('No clear melody was heard. Try the other listening engine, or a wider melody range in Settings.'); return; }
  const { notes, bpm } = toBeats(mel);
  loadSong({
    id: 'est-' + Date.now(), ...meta, notes, bpm, exact: false,
    source: `${meta.source}, ${Math.round(seconds)} s${fullSeconds > seconds ? ` of ${Math.round(fullSeconds)} s` : ''} transcribed`,
  });
  status(`Heard ${mel.length} melody notes. This is an estimate: play it back and fix any wrong note with Edit notes.`);
}

async function fromPreview(r) {
  try {
    status(`Getting the preview of “${r.title}”…`, 0);
    const buf = await fetchPreview(r.preview);
    await transcribe(buf, { title: r.title, artist: r.artist, source: '30-second preview' });
  } catch (e) {
    status(`Could not use the preview (${e.message}). You can upload the song as an audio file instead.`);
  }
}

function midiTrackSong() {
  const { name, bpm, tracks, file } = state.midi;
  const t = tracks[+$('track').value];
  const [lo, hi] = [0, 127];
  const mel = melodyLine(t.notes, { lo, hi, minDur: 0.02 });
  const { notes } = toBeats(mel, bpm);
  loadSong({ id: 'midi-' + Date.now(), title: name || file, artist: '', notes, bpm, exact: true, source: `MIDI file, ${t.name}` });
  status(`Read ${mel.length} notes from “${t.name}”. MIDI notes are exact; only the top note is kept where the track plays chords.`);
}

async function onFile(f) {
  if (!f) return;
  try {
    const buf = await f.arrayBuffer();
    const title = f.name.replace(/\.[^.]+$/, '');
    if (/\.midi?$/i.test(f.name) || f.type.includes('midi')) {
      status('Reading the MIDI file…');
      const m = await readMidi(buf);
      if (!m.tracks.length) { status('That MIDI file has no melody tracks.'); return; }
      state.midi = { ...m, file: title };
      // Guess the melody track: most notes, higher on average.
      const score = t => t.notes.length * (t.notes.reduce((s, n) => s + n.m, 0) / t.notes.length);
      const best = m.tracks.reduce((b, t, i) => (score(t) > score(m.tracks[b]) ? i : b), 0);
      $('track').innerHTML = m.tracks.map((t, i) => `<option value="${i}">${esc(t.name)} (${t.notes.length} notes)</option>`).join('');
      $('track').value = best;
      $('track').disabled = false;
      midiTrackSong();
    } else {
      await transcribe(buf, { title, artist: '', source: 'Your audio file' });
    }
  } catch (e) {
    status(`Could not read that file (${e.message}).`);
  }
}

let rec = null;
async function toggleRecord() {
  if (rec) { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    rec = new MediaRecorder(stream);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      rec = null;
      $('recbtn').textContent = 'Record humming';
      const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' });
      const prev = $('engine').value;
      $('engine').value = 'yin';
      try { await transcribe(await blob.arrayBuffer(), { title: 'Your humming', artist: '', source: 'Microphone' }); }
      catch (e) { status(`Could not read the recording (${e.message}).`); }
      $('engine').value = prev;
    };
    rec.start();
    $('recbtn').textContent = 'Stop recording';
    status('Recording. Hum or play the tune clearly, one note at a time, then press Stop recording.');
  } catch {
    status('The microphone is not available here. Record on your phone and upload the file instead.');
  }
}

// ---------- library ----------
let tab = 'all';
function drawLibrary() {
  const f = $('libq').value.toLowerCase();
  const items = [
    ...(tab !== 'starter' ? state.mine.map((x, i) => ({ ...x, mine: i })) : []),
    ...(tab !== 'mine' ? LIBRARY.map(x => ({ ...x, exact: true })) : []),
  ].filter(x => !f || (x.title + ' ' + (x.artist || '') + ' ' + (x.tags || '')).toLowerCase().includes(f));
  $('libgrid').innerHTML = items.map((x, i) => `<button type="button" class="card" data-i="${i}"><h3>${esc(x.title)}</h3>
    <div class="small">${esc(x.artist || 'Your song')}</div><div class="small">${x.mine != null ? (x.exact ? 'Mine · exact' : 'Mine · estimate') : 'Starter · exact'}</div></button>`).join('')
    || '<p class="small">Nothing here yet. Save a song with Save to my library.</p>';
  $('libgrid').querySelectorAll('.card').forEach(c => c.onclick = () => loadSong(libToSong(items[+c.dataset.i])));
}
function saveMine() {
  const s = state.song;
  if (!s) return;
  const item = { id: s.id, title: s.title, artist: s.artist, bpm: s.bpm, exact: s.exact, source: s.source, notes: notesToText(s.notes), saved: new Date().toString() };
  const i = state.mine.findIndex(x => x.id === s.id);
  if (i >= 0) state.mine[i] = item; else state.mine.unshift(item);
  store.set('pn.library.v1', state.mine);
  drawLibrary();
  status(`Saved “${s.title}” to your library in this browser.`);
}

function dialog(title, note, text, onOk) {
  $('dlgtitle').textContent = title;
  $('dlgnote').textContent = note;
  $('dlgtext').value = text;
  $('dlgok').onclick = () => { onOk?.($('dlgtext').value); $('dlg').close(); };
  $('dlg').showModal();
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); status('Copied.'); }
  catch { dialog('Copy these notes', 'Select all and copy.', t); }
}

function notesAsText() {
  const s = state.song;
  if (!s) return '';
  const lines = phrases(shown()).map(ph => ph.map(n => {
    if (n.m == null) return '|';
    const hold = Math.max(0, Math.round(n.d) - 1);
    return labelFor(n.m, state.notation === 'letters' ? 'octave' : state.notation) + ' -'.repeat(hold);
  }).join(' '));
  return `${s.title}${s.artist ? ' – ' + s.artist : ''}\n${s.exact ? 'Exact notes' : 'Estimated notes'}${state.shift ? `, moved ${state.shift > 0 ? 'up' : 'down'} ${Math.abs(state.shift)} semitones` : ''}\n\n${lines.join('\n')}`;
}

// ---------- wire up ----------
{
  $('kbsize').innerHTML = Object.entries(KEYBOARDS).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('');
  $('kbsize').value = state.kb;
  $('notation').value = state.notation;
  $('sa').innerHTML = SHARP.map((n, i) => `<option value="${60 + i}">${n}</option>`).join('');
  $('sa').value = state.sa;
  $('genius').value = store.get('pn.genius', '');

  $('ask').addEventListener('submit', e => { e.preventDefault(); onAsk($('q').value).catch(err => status(err.message)); });
  $('upbtn').onclick = () => $('file').click();
  $('file').onchange = e => { onFile(e.target.files[0]); e.target.value = ''; };
  $('recbtn').onclick = toggleRecord;
  $('play').onclick = () => { if (state.practice) togglePractice(); play(); };
  const togglePractice = () => {
    state.practice = !state.practice;
    $('practice').classList.toggle('on', state.practice);
    $('practice').setAttribute('aria-pressed', state.practice);
    if (state.practice) { stop(); status('Practice: press the lit key. The pale blue key comes next.'); connectMidi(); }
    else status('');
  };
  $('practice').onclick = togglePractice;
  const setShift = k => { state.shift = k; render(); };
  $('tup').onclick = () => setShift(state.shift + 1);
  $('tdown').onclick = () => setShift(state.shift - 1);
  $('easy').onclick = () => {
    if (!state.song) return;
    const base = fitShift(state.song.notes, kb());
    const { shift, black } = easiestShift(state.song.notes);
    let k = shift + base;
    k += fitShift(transpose(state.song.notes, k), kb());
    setShift(k);
    status(black ? `Moved to the key with the fewest black keys (${black} left).` : 'Moved to a key that uses white keys only.');
  };
  $('notation').onchange = e => { state.notation = e.target.value; store.set('pn.notation', state.notation); drawSheet(); };
  $('kbsize').onchange = e => { state.kb = e.target.value; store.set('pn.kb', state.kb); drawKeyboard(); drawSheet(); };
  $('sa').onchange = e => { state.sa = +e.target.value; store.set('pn.sa', state.sa); drawSheet(); };
  $('genius').onchange = e => store.set('pn.genius', e.target.value.trim());
  $('track').onchange = midiTrackSong;
  $('kb').addEventListener('pointerdown', e => { const k = e.target.closest('.key'); if (k) { e.preventDefault(); pressed(+k.dataset.m); } });
  $('sheet').addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (!c || c.classList.contains('rest')) return;
    stop();
    state.pos = +c.dataset.i;
    const n = shown()[state.pos];
    if (n?.m != null) tone(n.m, audio().currentTime, 0.5);
    markKeys();
  });
  $('edit').onclick = () => { $('editbox').hidden = !$('editbox').hidden; if (!$('editbox').hidden) $('notesText').focus(); };
  $('apply').onclick = () => {
    const p = parseNotes($('notesText').value, { sa: state.sa });
    if (!p.notes.length) { $('parsemsg').textContent = 'No notes could be read.'; return; }
    const s = state.song || { id: 'typed-' + Date.now(), title: 'Your notes', artist: '', bpm: 100, source: 'Typed in' };
    state.song = { ...s, notes: p.notes };
    state.pos = 0;
    render();
    $('parsemsg').textContent = p.bad.length ? `Skipped: ${p.bad.slice(0, 8).join(' ')}` : `Using ${p.notes.length} notes.`;
  };
  $('save').onclick = saveMine;
  $('copy').onclick = () => copyText(notesAsText());
  $('libq').oninput = drawLibrary;
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    tab = b.dataset.tab;
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    drawLibrary();
  });
  $('export').onclick = () => dialog('Export my songs', 'Copy this text and keep it, or paste it into Import on another device.', JSON.stringify(state.mine, null, 1));
  $('import').onclick = () => dialog('Import songs', 'Paste text from Export, then press Done.', '', txt => {
    try {
      const arr = JSON.parse(txt);
      if (!Array.isArray(arr)) throw new Error('not a list');
      const ok = arr.filter(x => x && typeof x.title === 'string' && (typeof x.notes === 'string' || Array.isArray(x.notes)))
        .map(x => ({ id: String(x.id || 'imp-' + Math.random().toString(36).slice(2)), title: x.title, artist: String(x.artist || ''), bpm: +x.bpm || 100, exact: !!x.exact, source: String(x.source || 'Imported'), notes: typeof x.notes === 'string' ? x.notes : notesToText(x.notes) }));
      const ids = new Set(ok.map(x => x.id));
      state.mine = [...ok, ...state.mine.filter(x => !ids.has(x.id))];
      store.set('pn.library.v1', state.mine);
      drawLibrary();
      status(`Imported ${ok.length} songs.`);
    } catch { status('That text could not be read as an export.'); }
  });
  $('dlgcopy').onclick = async () => { $('dlgtext').select(); try { await navigator.clipboard.writeText($('dlgtext').value); } catch { /* selected for manual copy */ } };

  drawKeyboard();
  drawLibrary();
  drawResults([], [], '', '');
  $('results').innerHTML = '<p class="small">Search for a song above to see results here.</p>';
  loadSong(libToSong(LIBRARY[0]), { scroll: false });
}
