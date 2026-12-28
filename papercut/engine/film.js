// Film player: picks the shot for time T, draws it, then paper grain, vignette, captions and transitions.
'use strict';
const FILM = { story: null, tl: null, byShot: {}, lineByShot: {} };
let CTX = null;
async function loadFilm(dir) {
  const [story, tl] = await Promise.all([fetch(dir + '/story.json').then(r => r.json()), fetch(dir + '/timeline.json').then(r => r.json())]);
  FILM.story = story; FILM.tl = tl;
  story.shots.forEach(s => FILM.byShot[s.id] = s);
  tl.lines.forEach(l => (FILM.lineByShot[l.shot] = FILM.lineByShot[l.shot] || []).push(l));
  return tl.duration;
}
function mkS(sh, T) {
  const json = FILM.byShot[sh.id], ls = FILM.lineByShot[sh.id] || [];
  const t = T - sh.start, dur = sh.end - sh.start;
  const L = ls.map(l => ({ s: l.start - sh.start, e: l.end - sh.start, who: l.who, env: l.env, json: json.lines[l.idx] }));
  let cur = -1; L.forEach((l, i) => { if (t >= l.s - 0.05) cur = i; });
  const S = { t, dur, p: clamp(t / dur), L, cur, json };
  S.since = i => (L[i] ? t - L[i].s : -1e9);
  S.mouth = who => { for (const l of L) if (l.who.startsWith(who) && t >= l.s && t < l.e && !(l.json && l.json.letter)) { const v = l.env[Math.floor((t - l.s) * 30)] || 0; return clamp(v * 0.9); } return 0; };
  S.act = name => { const i = L.findIndex(l => l.json && l.json.act === name); return i < 0 ? -1 : (t >= L[i].s ? t - L[i].s : -1); };
  return S;
}
function wrapText(ctx, text, maxW) { const words = text.split(' '), out = []; let line = ''; for (const w of words) { const tt = line ? line + ' ' + w : w; if (ctx.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; } if (line) out.push(line); return out; }
function caption(ctx, T) {
  const ln = FILM.tl.lines.find(l => T >= l.start - 0.1 && T < l.end + 0.35); if (!ln) return;
  const j = FILM.byShot[ln.shot].lines[ln.idx]; let txt = j.cap || j.text;
  const a = clamp((T - ln.start + 0.1) / 0.25) * clamp((ln.end + 0.35 - T) / 0.25);
  const letter = j.letter;
  ctx.save(); ctx.globalAlpha = a;
  const cf = FILM.story.meta.captionFont || 'EBGaramond'; ctx.font = letter ? '31px Caveat' : (cf === 'Jost' ? '23px Jost' : '25px ' + cf); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = wrapText(ctx, txt, 960), lh = letter ? 33 : 31, h = lines.length * lh + 18, y0 = H - 30 - h;
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44;
  ctx.fillStyle = letter ? 'rgba(244,236,216,0.9)' : 'rgba(250,244,232,0.86)';
  ctx.shadowColor = 'rgba(30,20,10,0.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  ctx.fill(cut(rect(W / 2 - w / 2, y0, w, h), Math.floor(ln.start * 10), 1.2, 16)); ctx.shadowColor = 'transparent';
  ctx.fillStyle = letter ? '#3a2a5a' : '#3a2a20';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + 9 + lh / 2 + i * lh));
  ctx.restore();
}
function renderAt(T) {
  const ctx = CTX; const shots = FILM.tl.shots;
  let k = shots.findIndex(s => T < s.end); if (k < 0) k = shots.length - 1;
  const sh = shots[k], S = mkS(sh, T), json = FILM.byShot[sh.id];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#efe4cc'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  try { SC[json.scene](ctx, S, json); } catch (e) { console.error('scene', json.scene, e); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.55; ctx.drawImage(TEX.grain, 0, 0); ctx.restore();
  ctx.drawImage(TEX.vig, 0, 0);
  if (!/^(title|chapter|end|card)/.test(json.scene)) caption(ctx, T);
  // transitions: chapter cards and the title wipe in with a torn paper edge; other cuts dip softly through cream paper
  const tin = T - sh.start, tout = sh.end - T;
  const chap = /^(title|chapter|end|card)/.test(json.scene) && !FILM.story.meta.cutsOnly;
  if (chap && tin < 0.9 && k > 0) { const x = lerp(0, W + 80, easeIn(tin / 0.9)); ctx.save(); ctx.shadowColor = 'rgba(30,20,10,0.4)'; ctx.shadowBlur = 10; ctx.fillStyle = '#efe4cc'; const pts = [[x, -10]]; for (let y = 0; y <= H + 10; y += 18) pts.push([x + ((y / 18) % 2 ? 10 : -6), y]); pts.push([W + 200, H + 10], [W + 200, -10]); const p = new Path2D(); pts.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); ctx.fill(p); ctx.restore(); }
  else if (tin < 0.45 && k > 0) { ctx.fillStyle = `rgba(239,228,204,${1 - tin / 0.45})`; ctx.fillRect(0, 0, W, H); }
  if (tout < 0.35 && k < shots.length - 1 && !chap) { ctx.fillStyle = `rgba(239,228,204,${1 - tout / 0.35})`; ctx.fillRect(0, 0, W, H); }
  if (k === 0 && tin < 1.2) { ctx.fillStyle = `rgba(20,14,10,${1 - tin / 1.2})`; ctx.fillRect(0, 0, W, H); }
  if (k === shots.length - 1 && tout < 2.5) { ctx.fillStyle = `rgba(20,14,10,${1 - tout / 2.5})`; ctx.fillRect(0, 0, W, H); }
}
window.PCF = { renderAt: t => renderAt(t), duration: 0 };
