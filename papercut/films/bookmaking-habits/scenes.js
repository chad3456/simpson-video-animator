// The Bookmaking Habits of Select Species: a field guide in five exhibits, staged as symmetrical paper dioramas.
'use strict';
Object.assign(LOOKS, {
  hesperoe: { body: 'adult', skin: '#b9c6dd', hair: '#5a3a7a', hairStyle: 'spiky', top: '#f2ecf6', top2: '#ddd2ea', bottom: '#f2ecf6', skirt: true, hat: 'laurel' },
  hesSoldier: { body: 'adult', skin: '#b9c6dd', hair: '#5a3a7a', hairStyle: 'short', top: '#6e5a9a', top2: '#5a4a86', bottom: '#3a2a5a', hat: 'pillbox', hatColor: '#c9a43a' },
  mapmaker: { body: 'adult', skin: '#b9c6dd', hair: '#3a2a5a', hairStyle: 'short', top: '#b9a6d6', top2: '#a594c4', bottom: '#5a4a86', glasses: true },
});
const MS = (S, who) => S.mouth(who);

// ---------- creatures ----------
// Allatian: a pear-shaped, pastel musical creature with a long stiff nose. o: {face, nose (angle), nib, mouth, eyes, robe, t}
function allatian(ctx, x, y, s, o = {}) {
  const f = o.face == null ? 1 : o.face, t = o.t || 0, robe = o.robe || '#c86a86';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  castShadow(ctx, 0, 2, 52, 0.2);
  for (const sd of [-1, 1]) paint(ctx, P('alft' + sd, () => ell(sd * 18, -4, 14, 7, 12)), '#7a3a52', 2);
  paint(ctx, P('albody', () => { const p = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; p.push([Math.cos(a) * (48 - Math.sin(a) * 6), -6 - Math.sin(a) * 120 + (i === 0 || i === 24 ? 0 : 0)]); } return p.map(([a, b]) => [a * (1 - 0.35 * clamp((-b - 60) / 60)), b]); }), robe, 4);
  for (let i = 0; i < 3; i++) paint(ctx, P('albtn' + i, () => ell(0, -30 - i * 20, 3.2, 3.2, 8)), '#f2d98a', 1);
  paint(ctx, P('alcol', () => [[-26, -98], [26, -98], [16, -84], [0, -90], [-16, -84]]), '#fbf3e6', 2);
  // head
  ctx.save(); ctx.translate(0, -140 + Math.sin(t * 2) * 1);
  paint(ctx, P('alhead', () => ell(0, 0, 34, 32, 30)), '#e9c6d6', 3);
  paint(ctx, P('alear1', () => ell(-30, -24, 9, 16, 14)), '#e9c6d6', 2); paint(ctx, P('alear2', () => ell(28, -26, 9, 16, 14)), '#e9c6d6', 2);
  if (o.hat) { paint(ctx, P('alhat', () => rrect(-24, -58, 48, 30, 4)), '#3a2a34', 2); paint(ctx, P('alhatb', () => rect(-34, -32, 68, 6)), '#3a2a34', 2); }
  const bl = ((t + (o.seed || 0)) % 3.7) < 0.12;
  ctx.fillStyle = '#2a1f24';
  if (bl || o.eyes === 'closed') { inked(ctx, c => { c.moveTo(2, -6); c.quadraticCurveTo(7, -2, 12, -6); c.moveTo(16, -8); c.quadraticCurveTo(21, -4, 26, -8); }, '#2a1f24', 1.8); }
  else { ctx.beginPath(); ctx.arc(8, -6, 2.8, 0, TAU); ctx.arc(21, -8, 2.8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(220,100,120,0.35)'; ctx.beginPath(); ctx.ellipse(10, 8, 6, 4, 0, 0, TAU); ctx.fill();
  if (o.mouth > 0.08) { ctx.fillStyle = '#7a2e3a'; ctx.beginPath(); ctx.ellipse(14, 16, 4, 2 + o.mouth * 5, 0, 0, TAU); ctx.fill(); }
  else inked(ctx, c => { c.moveTo(10, 15); c.lineTo(18, 15); }, '#7a2e3a', 1.6);
  // the nose: a long proboscis from the middle of the face
  ctx.save(); ctx.translate(28, 2); ctx.rotate(o.nose == null ? 0.35 : o.nose);
  const vib = (o.mouth || 0) * Math.sin(t * 60) * 1.5;
  paint(ctx, P('alnose', () => [[0, -4], [96, -1.2], [98, 1.2], [0, 4]], 0.3, 40), '#d9a6be', 2);
  if (o.nib) paint(ctx, P('alnib', () => [[88, -2.4], [108, 0], [88, 2.4]], 0.2, 40), '#e8c04a', 2);
  ctx.restore();
  ctx.restore();
  // arms
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 34, -86); ctx.rotate(sd * (o.arms == null ? 0.25 : o.arms)); paint(ctx, P('alarm', () => rrect(-6, 0, 12, 46, 6)), robe, 2); paint(ctx, P('alhand', () => ell(0, 48, 8, 8, 10)), '#e9c6d6', 1); ctx.restore(); }
  ctx.restore();
}
// Quatzoli: a copper hourglass on little legs, with gauge eyes. o: {steam, t, glow, face, small}
function quatzoli(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  castShadow(ctx, 0, 2, 44, 0.22);
  for (const sd of [-1, 1]) { paint(ctx, P('qzleg' + sd, () => rect(sd * 18 - 4, -30, 8, 30)), '#8a5a2a', 2); paint(ctx, P('qzft' + sd, () => ell(sd * 20, -2, 12, 5, 12)), '#6a4420', 2); }
  const cg = ctx.createLinearGradient(-50, 0, 50, 0); cg.addColorStop(0, '#9a5a2a'); cg.addColorStop(0.45, '#e8a060'); cg.addColorStop(0.6, '#f6c48a'); cg.addColorStop(1, '#8a4a22');
  paint(ctx, P('qzlow', () => [[-46, -30], [46, -30], [40, -80], [8, -104], [-8, -104], [-40, -80]]), cg, 4);
  paint(ctx, P('qzwaist', () => rect(-9, -112, 18, 12)), '#6a4420', 2);
  paint(ctx, P('qzup', () => [[-8, -110], [8, -110], [40, -132], [46, -182], [-46, -182], [-40, -132]]), cg, 4);
  paint(ctx, P('qzcap', () => rrect(-30, -196, 60, 16, 6)), '#7a4a22', 3);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = '#f6d6a0'; ctx.beginPath(); ctx.arc(-36 + i * 14.4, -176, 1.8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-36 + i * 14.4, -36, 1.8, 0, TAU); ctx.fill(); }
  // gauge eyes
  for (const sd of [-1, 1]) {
    paint(ctx, P('qzeye' + sd, () => ell(sd * 17, -152, 12, 12, 18)), '#fbf3e6', 2);
    const a = Math.sin(t * 1.3 + sd) * 0.6 - 0.8; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sd * 17, -152); ctx.lineTo(sd * 17 + Math.cos(a) * 9, -152 + Math.sin(a) * 9); ctx.stroke();
  }
  if (o.window) { ctx.save(); ctx.fillStyle = 'rgba(30,20,10,0.55)'; ctx.beginPath(); ctx.ellipse(0, -62, 16, 18, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e9d6b0'; ctx.beginPath(); ctx.ellipse(0, -62, 8, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (o.steam) for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * 0.6 * o.steam; ctx.fillStyle = '#fbf8f2'; ctx.beginPath(); ctx.arc(Math.sin(i * 2 + t) * 8, -200 - k * 90, 8 + k * 16, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// a Tull-Tok: a ribbon of light
function ribbon(ctx, pts, t, color = '255,230,170', w = 6, a = 0.8) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, al] of [[w * 4, a * 0.15], [w * 2, a * 0.3], [w, a]]) { ctx.strokeStyle = `rgba(${color},${al})`; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  ctx.restore();
}
function ribbonPts(x0, y0, len, t, ph, amp = 30, ang = 0) { const p = []; for (let i = 0; i <= 40; i++) { const u = i / 40, d = u * len; const off = Math.sin(u * 7 + t * 1.5 + ph) * amp * Math.sin(u * Math.PI); p.push([x0 + Math.cos(ang) * d - Math.sin(ang) * off, y0 + Math.sin(ang) * d + Math.cos(ang) * off]); } return p; }
function starfield(g, n = 140, seed = 4, h = H) { const r = rng(seed); for (let i = 0; i < n; i++) { g.globalAlpha = 0.4 + r() * 0.6; g.fillStyle = r() < 0.2 ? '#f6d98a' : '#f4efe0'; g.beginPath(); g.arc(r() * W, r() * h, 0.6 + r() * 1.6, 0, TAU); g.fill(); } g.globalAlpha = 1; }
// microscope eyepiece view
function scopeView(ctx, fn, r = 300) { ctx.save(); ctx.fillStyle = '#16120f'; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.arc(W / 2, H / 2 - 10, r, 0, TAU); ctx.clip(); fn(ctx); const g = ctx.createRadialGradient(W / 2, H / 2 - 10, r * 0.75, W / 2, H / 2 - 10, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 10, r + 5, 0, TAU); ctx.stroke(); ctx.restore(); }
function dots(ctx, n, t, seed, area, color = '#2a1a10', size = 1.6, speed = 20) { const r = rng(seed); const [x0, y0, w, h] = area; ctx.fillStyle = color; for (let i = 0; i < n; i++) { const ph = r() * 100, sp = (r() - 0.5) * speed; const x = x0 + ((r() * w + t * sp) % w + w) % w, y = y0 + r() * h + Math.sin(t * 2 + ph) * 2; ctx.beginPath(); ctx.arc(x, y, size, 0, TAU); ctx.fill(); } }

// card icons
window.CARD_ICON = {
  c1: (ctx, x, y, t) => allatian(ctx, x, y + 70, 0.55, { t, nose: 0.3 }),
  c2: (ctx, x, y, t) => quatzoli(ctx, x, y + 80, 0.5, { t, steam: 1 }),
  c3: (ctx, x, y, t) => person(ctx, x, y + 110, 0.4, { look: 'hesperoe', t, smile: 0 }),
  c4: (ctx, x, y, t) => ribbon(ctx, ribbonPts(x - 120, y, 240, t, 0, 18), t, '120,90,180', 4),
  c5: (ctx, x, y, t) => { ctx.fillStyle = PAL.yellow.ink; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); textCard(ctx, '(actual size)', x, y + 30, 18, PAL.yellow.deep, 'EBGaramondI', 'center', 1, false); },
};

// ---------- title & hall ----------
function hallBg() {
  return bgOf('hallbg', g => {
    const pal = PAL.salmon; room(g, pal, { floor: '#b8665a' });
    // central arched window onto the stars, mirrored bookcases
    arch(g, W / 2, 90, 300, 360, '#1f2650', '#f6e0a0', 3);
    g.save(); g.beginPath(); g.rect(W / 2 - 150, 90, 300, 360); g.clip(); starfield(g, 60, 9, 460); g.restore();
    mirror(g, (c) => {
      paint(c, cut(rect(70, 110, 330, 330), 30), '#8a4a3a', 5);
      for (let s2 = 0; s2 < 4; s2++) { paint(c, cut(rect(84, 124 + s2 * 78, 302, 66), 40 + s2), '#6a3428', 1); const r = rng(s2 + 3); let x = 90; while (x < 372) { const w = 12 + r() * 14, h = 40 + r() * 22; paint(c, cut(rect(x, 188 + s2 * 78 - h, w, h), x * 3 + s2), ['#f2d98a', '#e7a2a4', '#9fcab0', '#b9a6d6', '#f6efe0'][Math.floor(r() * 5)], 1); x += w + 3; } }
      paint(c, cut(rect(460, 120, 20, 330), 60), '#f6e0a0', 3);
    });
  });
}
SC.title_wes = (ctx, S) => {
  const pal = PAL.salmon;
  blit(ctx, hallBg());
  const k = ease(seg(S.t, 3.5, 7));
  ctx.save(); ctx.globalAlpha = 1 - k * 0.0;
  curtains(ctx, k, pal, 3);
  ctx.restore();
  const a = ease(seg(S.t, 0.4, 1.6)) * (1 - ease(seg(S.t, 3.3, 3.9)));
  paint(ctx, P('tplaque', () => rect(W / 2 - 330, 220, 660, 230)), '#f6e0a0', 6);
  ctx.save(); ctx.strokeStyle = pal.deep; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 316, 234, 632, 202); ctx.restore();
  textCard(ctx, 'THE BOOKMAKING HABITS', W / 2, 300, 40, pal.ink, 'Jost', 'center', 1, true, 6, '600');
  textCard(ctx, 'OF SELECT SPECIES', W / 2, 352, 40, pal.ink, 'Jost', 'center', 1, true, 6, '600');
  textCard(ctx, 'a field guide in five exhibits, after a story by Ken Liu', W / 2, 408, 22, pal.deep, 'EBGaramondI', 'center', 1, false);
  ctx.globalAlpha = 1;
};
SC.hall = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  blit(ctx, hallBg());
  // lectern and the Curator, exactly centred
  const tw = S.cur >= 3;
  person(ctx, W / 2, 660, 1.25, { look: 'curator', t: S.t, smile: 0, eyes: S.cur === 1 ? 'closed' : 'open', aR: tw ? 0.6 : 0.15, eR: tw ? 1.5 : 0, aL: 0.15, blinkSeed: 2 });
  paint(ctx, P('lectern', () => [[W / 2 - 90, 520], [W / 2 + 90, 520], [W / 2 + 60, 690], [W / 2 - 60, 690]]), '#8a4a3a', 5);
  paint(ctx, P('lbook', () => [[W / 2 - 80, 500], [W / 2, 510], [W / 2 + 80, 500], [W / 2 + 80, 524], [W / 2, 534], [W / 2 - 80, 524]]), '#fbf6ea', 3);
  if (S.cur >= 3) sparkle(ctx, W / 2, 470, S.t, 8, 60);
  // a falling star in the window for "time eats everything"
  if (S.cur === 1) { const k = seg(S.since(1), 0.2, 2); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2 + 80 - k * 140, 160 + k * 160, 3, 0, TAU); ctx.fill(); ctx.restore(); }
};
SC.hall_end = (ctx, S) => {
  cam(ctx, S, 1.08, 1.0, W / 2, 380);
  blit(ctx, hallBg());
  // bubbles of light rising past the window
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 150, 90, 300, 360); ctx.clip();
  for (let i = 0; i < 14; i++) { const r = rng(i + 5); const x = W / 2 - 140 + r() * 280, y = 460 - ((S.t * (12 + r() * 20) + r() * 380) % 380), rr = 3 + r() * 6; ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y, rr * 4, 'rgba(255,230,170,A)', 0.4); ctx.restore(); ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,200,0.25)'; ctx.beginPath(); ctx.moveTo(x, y + rr); ctx.quadraticCurveTo(x + Math.sin(S.t + i) * 10, y + 30, x, y + 60); ctx.stroke(); }
  ctx.restore();
  const close = S.cur >= 1 ? ease(seg(S.since(1), 1.2, 2.4)) : 0;
  person(ctx, W / 2, 660, 1.25, { look: 'curator', t: S.t, smile: close > 0.5 ? 0.3 : 0, aR: 0.6, eR: 1.5, aL: 0.6, eL: 1.5, blinkSeed: 2 });
  paint(ctx, P('lectern', () => [[W / 2 - 90, 520], [W / 2 + 90, 520], [W / 2 + 60, 690], [W / 2 - 60, 690]]), '#8a4a3a', 5);
  ctx.save(); ctx.translate(W / 2, 510); ctx.scale(1 - close * 0.5, 1); paint(ctx, P('lbook2', () => [[-80, -10], [0, 0], [80, -10], [80, 14], [0, 24], [-80, 14]]), close > 0.5 ? '#b5556a' : '#fbf6ea', 3); ctx.restore();
};

// ---------- Exhibit One: the Allatians ----------
function allatianRoom() {
  return bgOf('alroom', g => {
    const pal = PAL.pink; room(g, pal);
    mirror(g, c => { arch(c, 300, 120, 160, 240, '#bfe0ee', '#fbf3e6', 5); paint(c, cut(rect(296, 120, 8, 240), 7), '#fbf3e6', 1); paint(c, cut(rect(150, 300, 20, 140), 8), '#b5556a', 2); paint(c, cut([[130, 300], [190, 300], [175, 260], [145, 260]], 9), '#f2d98a', 3); });
    paint(g, cut(ell(W / 2, 200, 70, 70, 30), 10), '#f2d98a', 4); paint(g, cut(ell(W / 2, 200, 58, 58, 30), 11), '#fbf3e6', 1);
    g.strokeStyle = PAL.pink.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 200); g.lineTo(W / 2, 160); g.moveTo(W / 2, 200); g.lineTo(W / 2 + 28, 200); g.stroke();
  });
}
function waxTablet(ctx, x, y, w, h, progress, env, t) {
  paint(ctx, P('tab' + w, () => rect(-w / 2, -h / 2, w, h)), '#c49a5a', 4);
  ctx.save(); ctx.translate(x, y); ctx.restore();
}
function grooveView(ctx, S, prog, reading, pal) {
  // overhead insert: the wax tablet filling the frame, the groove drawn as a waveform
  ctx.fillStyle = pal.mid; ctx.fillRect(0, 0, W, H);
  paint(ctx, P('bigtab', () => rect(140, 110, 1000, 460)), '#a87a44', 6);
  paint(ctx, P('bigwax', () => rect(170, 140, 940, 400)), '#e9c98a', 2);
  const ln = S.L.find(l => l.who === 'allatian') || S.L[0];
  const env = ln ? ln.env : [];
  const N = 380, x0 = 200, x1 = 1080;
  ctx.save(); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
  const upto = Math.floor(N * clamp(prog));
  for (let i = 0; i <= upto; i++) { const u = i / N, e = env[Math.floor(u * env.length)] || 0; const x = x0 + u * (x1 - x0), y = 340 + Math.sin(i * 1.7) * e * 70 + Math.sin(i * 0.37) * e * 30; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  // the nose tip riding the groove
  const u = clamp(prog), e = env[Math.floor(u * env.length)] || 0, i = Math.floor(N * u);
  const nx = x0 + u * (x1 - x0), ny = 340 + Math.sin(i * 1.7) * e * 70 + Math.sin(i * 0.37) * e * 30;
  ctx.save(); ctx.translate(nx, ny); ctx.rotate(-1.2); paint(ctx, P('bignose', () => [[0, -7], [520, -16], [520, 16], [0, 7]], 0.4, 40), '#d9a6be', 4); if (!reading) paint(ctx, P('bignib', () => [[-18, 0], [10, -9], [10, 9]], 0.3, 40), '#e8c04a', 2); ctx.restore();
  if (reading) for (let k = 0; k < 4; k++) { const q = (S.t * 0.8 + k / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.7; ctx.strokeStyle = pal.deep; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(nx + 200, ny - 420, 30 + q * 120, 0.3, 2.2); ctx.stroke(); ctx.restore(); }
}
SC.allatian_write = (ctx, S) => {
  const pal = PAL.pink;
  if (S.cur === 1) { const l = S.L[1]; grooveView(ctx, S, (S.t - l.s) / (l.e - l.s), false, pal); return; }
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, allatianRoom());
  const rich = S.cur >= 2;
  allatian(ctx, W / 2 - 40, 640, 1.5, { t: S.t, face: 1, nose: rich ? -0.2 : 0.62, nib: rich, hat: rich, mouth: 0.2 * Math.abs(Math.sin(S.t * 7)) * (S.cur === 0 ? 1 : 0), seed: 1 });
  paint(ctx, P('desk', () => rect(W / 2 - 200, 560, 400, 26)), '#8a4a3a', 5); paint(ctx, P('deskf', () => rect(W / 2 - 186, 586, 372, 130)), '#a8564a', 4);
  if (!rich) { paint(ctx, P('smtab', () => rect(W / 2 + 60, 548, 120, 14)), '#e9c98a', 2); }
  if (rich) { sparkle(ctx, W / 2 + 70, 470, S.t, 6, 30, '#f2d98a'); placard(ctx, W / 2, 110, 380, ['Nib, gold', 'worn by the better sort of Allatian'], pal, ease(seg(S.since(2), 0.5, 1.5))); }
};
SC.allatian_read = (ctx, S) => {
  const pal = PAL.pink;
  if (S.cur === 1) { const l = S.L[1]; grooveView(ctx, S, (S.t - l.s) / (l.e - l.s), true, pal); return; }
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, allatianRoom());
  allatian(ctx, W / 2 - 40, 640, 1.5, { t: S.t, face: 1, nose: 0.62, eyes: 'closed', seed: 2 });
  paint(ctx, P('desk', () => rect(W / 2 - 200, 560, 400, 26)), '#8a4a3a', 5); paint(ctx, P('deskf', () => rect(W / 2 - 186, 586, 372, 130)), '#a8564a', 4);
  paint(ctx, P('smtab', () => rect(W / 2 + 60, 548, 120, 14)), '#e9c98a', 2);
  if (S.cur >= 2) { const words = ['the words', 'the pauses', 'the sighs', 'the hurry']; words.forEach((w, i) => textCard(ctx, w, 230 + (i % 2) * 820, 220 + Math.floor(i / 2) * 80, 26, pal.ink, 'EBGaramondI', 'center', ease(seg(S.since(2), 0.8 + i * 0.9, 1.6 + i * 0.9)), false)); }
};
SC.allatian_vault = (ctx, S) => {
  const pal = PAL.pink;
  cam(ctx, S, 1.0, 1.1, W / 2, 380);
  blit(ctx, bgOf('vault', g => { room(g, { ...pal, bg: '#e7b8b4', mid: '#c98a8a' }); paint(g, cut(ell(W / 2, 330, 230, 230, 60), 3), '#8a6a6a', 6); paint(g, cut(ell(W / 2, 330, 200, 200, 60), 4), '#3a2a2a', 2); }));
  // the shelves of precious grooved tablets inside, then the round door rolling shut
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 330, 198, 0, TAU); ctx.clip();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { paint(ctx, P('vt' + r + c, () => rect(W / 2 - 170 + c * 58, 200 + r * 66, 48, 54)), '#e9c98a', 2); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 20; i++) ctx.lineTo(W / 2 - 166 + c * 58 + i * 2, 228 + r * 66 + Math.sin(i * 1.3 + r + c) * 8); ctx.stroke(); }
  ctx.restore();
  const shut = ease(seg(S.since(1), 1.8, 4.6));
  ctx.save(); ctx.translate(lerp(W / 2 + 420, W / 2, shut), 330); ctx.rotate(-shut * 3);
  paint(ctx, P('vdoor', () => ell(0, 0, 204, 204, 60)), '#b9a0a0', 7);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint(ctx, P('vbolt' + i, () => ell(Math.cos(a) * 160, Math.sin(a) * 160, 12, 12, 12)), '#8a6a6a', 2); }
  paint(ctx, P('vwheel', () => ell(0, 0, 50, 50, 30)), '#8a6a6a', 3); for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); paint(ctx, P('vspoke', () => rect(-70, -5, 140, 10)), '#6a4a4a', 2); ctx.restore(); }
  ctx.restore();
  // two guards, symmetric
  for (const sd of [-1, 1]) allatian(ctx, W / 2 + sd * 360, 660, 1.2, { t: S.t, face: -sd, nose: -0.5, hat: true, robe: '#6a3a52', seed: sd + 3 });
  placard(ctx, W / 2, 590, 420, ['Reading room', 'closed indefinitely'], pal, ease(seg(S.since(1), 5, 6)));
};
SC.allatian_scholars = (ctx, S) => {
  const pal = PAL.pink;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, allatianRoom());
  // two facing benches of scholars, perfectly mirrored
  const who1 = MS(S, 'scholar1'), who2 = MS(S, 'scholar2');
  for (let i = 0; i < 3; i++) {
    allatian(ctx, 140 + i * 130, 660 - i * 6, 1.0 - i * 0.05, { t: S.t, face: 1, nose: i === 0 ? 0.1 - who1 * 0.3 : 0.4, mouth: i === 0 ? who1 : 0, robe: '#b5556a', seed: i });
    allatian(ctx, W - 140 - i * 130, 660 - i * 6, 1.0 - i * 0.05, { t: S.t, face: -1, nose: i === 0 ? 0.1 - who2 * 0.3 : 0.4, mouth: i === 0 ? who2 : 0, robe: '#7a4a8a', seed: i + 5 });
  }
  // the ceremony: one great book, played on a pedestal in the middle, sound rings rising
  paint(ctx, P('pedestal', () => [[W / 2 - 60, 520], [W / 2 + 60, 520], [W / 2 + 40, 700], [W / 2 - 40, 700]]), '#f2d98a', 5);
  paint(ctx, P('greattab', () => rect(W / 2 - 70, 490, 140, 30)), '#e9c98a', 3);
  if (S.cur === 0) for (let k = 0; k < 4; k++) { const q = (S.t * 0.6 + k / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.6; ctx.strokeStyle = pal.deep; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, 480, 20 + q * 160, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); }
  if (S.cur >= 3) { textCard(ctx, 'COPY  No. 1,842', 300, 160, 20, pal.ink, 'Jost', 'center', 1, false, 4, '600'); textCard(ctx, 'COPY  No. 1,843', W - 300, 160, 20, pal.ink, 'Jost', 'center', 1, false, 4, '600'); }
};

// ---------- Exhibit Two: the Quatzoli ----------
function lavaWorld() {
  return bgOf('lava', g => {
    sky(g, [[0, '#f6c9a0'], [0.6, '#f2a88a'], [1, '#e48c78']], 520);
    for (const [x, y, r, c] of [[W / 2, 120, 46, '#fbe7a0'], [W / 2 - 300, 170, 30, '#f6d0e0'], [W / 2 + 300, 170, 30, '#bfe0ee']]) paint(g, cut(ell(x, y, r, r, 30), x), c, 2);
    mirror(g, c => { paint(c, cut([[-20, 520], [80, 300], [200, 360], [330, 260], [470, 520]], 3, 1.5, 16), '#9a5a4a', 4); paint(c, cut([[-20, 560], [140, 420], [300, 470], [520, 560]], 4, 1.5, 16), '#7a3a32', 4); });
    paint(g, cut(rect(-10, 540, W + 20, 200), 5), '#5a2a26', 4);
    paint(g, cut(ell(W / 2, 640, 420, 70, 50), 6), '#f2783a', 3); paint(g, cut(ell(W / 2, 636, 360, 54, 50), 7), '#f6a04a', 1);
  });
}
SC.quatzoli_world = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, lavaWorld());
  const s1 = S.since(1);
  const sink = ease(seg(s1, 2.5, 4.5)), steam = ease(seg(s1, 5, 6.5));
  for (const [x, sc] of [[W / 2 - 260, 0.9], [W / 2, 1.0], [W / 2 + 260, 0.9]]) {
    ctx.save(); if (sink > 0) { ctx.beginPath(); ctx.rect(0, 0, W, 640); ctx.clip(); }
    quatzoli(ctx, x, 640 + sink * 34, sc * 1.4, { t: S.t + x, steam: S.cur === 0 ? 0.3 : steam });
    ctx.restore();
  }
  for (let i = 0; i < 6; i++) { const r = rng(i); const k = (S.t * 0.5 + r()) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fbd06a'; ctx.beginPath(); ctx.arc(W / 2 - 300 + r() * 600, 640 - k * 40, 3, 0, TAU); ctx.fill(); ctx.restore(); }
};
SC.quatzoli_section = (ctx, S) => {
  const pal = PAL.mint;
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  blit(ctx, bgOf('qsec', g => { g.fillStyle = '#e9efe0'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(79,138,114,0.18)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } textCard(g, 'FIG. 2  —  A QUATZOLI, IN SECTION', W / 2, 60, 22, PAL.mint.ink, 'Jost', 'center', 1, false, 5, '600'); }));
  // big cutaway hourglass
  ctx.save(); ctx.translate(W / 2, 0);
  paint(ctx, P('secOut', () => [[-180, 640], [180, 640], [150, 460], [30, 380], [30, 350], [150, 270], [180, 110], [-180, 110], [-150, 270], [-30, 350], [-30, 380], [-150, 460]]), '#e8a060', 5);
  paint(ctx, P('secIn', () => [[-160, 624], [160, 624], [134, 466], [18, 390], [18, 340], [134, 264], [160, 126], [-160, 126], [-134, 264], [-18, 340], [-18, 390], [-134, 466]]), '#fbf3e6', 2);
  // gears in the upper chamber
  for (const [gx, gy, gr, sp] of [[-60, 200, 46, 1], [40, 190, 34, -1.35], [100, 240, 22, 2]]) { ctx.save(); ctx.translate(gx, gy); ctx.rotate(S.t * sp); paint(ctx, P('gear' + gr, () => star(0, 0, gr, gr * 0.8, 12, 0)), '#c48a4a', 2); paint(ctx, P('gearh' + gr, () => ell(0, 0, gr * 0.3, gr * 0.3, 12)), '#fbf3e6', 0); ctx.restore(); }
  // the stone mind in the lower chamber: a maze of channels, water winding through, icicles at the bottom growing
  paint(ctx, P('stone', () => rrect(-110, 440, 220, 150, 30)), '#c8c0b0', 3);
  const chans = [[-90, 460, -50, 500, -80, 540, -40, 580], [-30, 455, 0, 500, -20, 540, 10, 580], [40, 460, 70, 495, 40, 540, 80, 580], [0, 470, 30, 520, 60, 560, 30, 585]];
  ctx.strokeStyle = '#8a8270'; ctx.lineWidth = 6; chans.forEach(c => { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]); ctx.stroke(); });
  ctx.fillStyle = '#5aa8d6'; chans.forEach((c, i) => { for (let k = 0; k < 3; k++) { const u = (S.t * 0.35 + k / 3 + i * 0.2) % 1, iu = 1 - u; const x = iu ** 3 * c[0] + 3 * iu * iu * u * c[2] + 3 * iu * u * u * c[4] + u ** 3 * c[6], y = iu ** 3 * c[1] + 3 * iu * iu * u * c[3] + 3 * iu * u * u * c[5] + u ** 3 * c[7]; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); } });
  const grow = S.cur >= 1 ? ease(seg(S.since(1), 4, 10)) : 0.2;
  for (let i = 0; i < 7; i++) { const x = -84 + i * 28, h = (8 + (i % 3) * 6) * (0.4 + grow); paint(ctx, P('ic' + i + Math.round(h), () => [[x - 6, 590], [x + 6, 590], [x, 590 + h]], 0.3, 30), '#e9e3d6', 1); }
  // condensed droplets running down the upper walls
  for (let i = 0; i < 6; i++) { const u = (S.t * 0.3 + i / 6) % 1; ctx.beginPath(); ctx.arc(i < 3 ? -150 + u * 120 : 150 - u * 120, 140 + u * 230, 4, 0, TAU); ctx.fill(); }
  ctx.restore();
  for (const [x, y, txt, sd] of [[W / 2 - 330, 200, 'GEARS', -1], [W / 2 + 330, 360, 'VALVE', 1], [W / 2 - 330, 510, 'THE STONE MIND', -1], [W / 2 + 330, 600, 'NEWEST THOUGHTS', 1]]) {
    textCard(ctx, txt, x, y, 18, pal.ink, 'Jost', 'center', 1, false, 4, '600'); ctx.strokeStyle = pal.deep; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - sd * 80, y); ctx.lineTo(W / 2 + sd * 120 * (txt === 'VALVE' ? 0.3 : 1), y); ctx.stroke();
  }
  if (S.cur >= 1) { textCard(ctx, 'forgotten', W / 2 - 420, 600, 22, pal.deep, 'EBGaramondI', 'center', ease(seg(S.since(1), 1, 2))); textCard(ctx, 'understood!', W / 2 + 420, 450, 22, pal.deep, 'EBGaramondI', 'center', ease(seg(S.since(1), 3, 4))); }
};
SC.quatzoli_child = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, W / 2, 440);
  blit(ctx, bgOf('forge', g => { const pal = PAL.mint; room(g, { ...pal, bg: '#bcd8c4', mid: '#86b096' }, { floor: '#5a6a5a' }); arch(g, W / 2, 160, 260, 290, '#f2783a', '#4f8a72', 4); mirror(g, c => { paint(c, cut(rect(120, 200, 140, 240), 3), '#3a5a4a', 4); for (let i = 0; i < 4; i++) paint(c, cut(rect(140, 220 + i * 54, 100, 10), 4 + i), '#c48a4a', 1); }); }));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 330, 220, 'rgba(255,150,80,A)', 0.4 + 0.1 * Math.sin(S.t * 3)); ctx.restore();
  const k = ease(seg(S.since(0), 2.5, 4.5));
  quatzoli(ctx, W / 2 - 220, 660, 1.4, { t: S.t, window: true });
  quatzoli(ctx, W / 2 + 200, 660, 0.85, { t: S.t + 3, window: true });
  // a glowing sliver of stone passes from parent to child
  const x = lerp(W / 2 - 220, W / 2 + 200, k), y = lerp(570, 610, k) - Math.sin(k * Math.PI) * 80;
  if (S.cur === 0 || S.since(1) < 1.5) { paint(ctx, P('sliver', () => [[-10, 0], [0, -14], [12, -2], [4, 10]], 0.4, 20), '#e9e3d6', 2); ctx.save(); ctx.translate(x, y); paint(ctx, P('sliver', () => [[-10, 0], [0, -14], [12, -2], [4, 10]], 0.4, 20), '#e9e3d6', 2); ctx.restore(); sparkle(ctx, x, y, S.t, 8, 30, '#bfe8ff'); }
  if (S.cur >= 1) { for (let i = 0; i < 5; i++) { const g = ease(seg(S.since(1), i * 1.2, i * 1.2 + 1)); textCard(ctx, ['great-great-grandparent', 'great-grandparent', 'grandparent', 'parent', 'child'][i], W / 2, 120 + i * 40, 22, PAL.mint.ink, 'EBGaramondI', 'center', g * 0.9, false); } }
};
SC.quatzoli_museum = (ctx, S) => {
  const pal = { ...PAL.lilac, bg: '#cfc6d8' };
  cam(ctx, S, 1.0, 1.1, W / 2, 400);
  blit(ctx, bgOf('qmus', g => { room(g, pal, { floor: '#8a8098' }); mirror(g, c => { for (let i = 0; i < 2; i++) { paint(c, cut(rect(90 + i * 200, 170, 130, 170), 3 + i), '#b8aec6', 3); paint(c, cut(rect(102 + i * 200, 182, 106, 146), 13 + i), '#e6e0ec', 1); paint(c, cut(ell(155 + i * 200, 280, 26, 22, 16), 23 + i), '#a8a094', 2); } }); }));
  // the case in the middle
  paint(ctx, P('mped', () => rect(W / 2 - 110, 470, 220, 220)), '#f6efe0', 5);
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#e6f2f6'; ctx.fillRect(W / 2 - 120, 260, 240, 210); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 120, 260, 240, 210); ctx.beginPath(); ctx.moveTo(W / 2 - 100, 280); ctx.lineTo(W / 2 - 60, 280 + 60); ctx.stroke(); ctx.restore();
  paint(ctx, P('mstone', () => rrect(W / 2 - 70, 370, 140, 96, 26)), '#bdb5a5', 3);
  for (let i = 0; i < 5; i++) { ctx.strokeStyle = '#8a8270'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - 50 + i * 24, 380); ctx.quadraticCurveTo(W / 2 - 40 + i * 20, 420, W / 2 - 50 + i * 24, 460); ctx.stroke(); }
  placard(ctx, W / 2, 500, 200, ['Ancient book', 'origin unknown'], pal);
  // visitors stroll past without stopping
  const x1 = lerp(-100, W + 100, (S.t / 16) % 1), x2 = lerp(W + 100, -100, ((S.t + 7) / 18) % 1);
  person(ctx, x1, 700, 1.15, { look: 'hesperoe', t: S.t, face: 1, walk: S.t * 5, smile: 0, blinkSeed: 4 });
  person(ctx, x2, 705, 1.1, { look: 'mapmaker', t: S.t, face: -1, walk: S.t * 5, smile: 0, blinkSeed: 5 });
  if (S.cur >= 1) { const d = ease(seg(S.since(1), 3, 5)); ctx.fillStyle = '#5aa8d6'; ctx.globalAlpha = d; ctx.beginPath(); ctx.arc(W / 2, 290 + (S.t * 40) % 70, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
};

// ---------- Exhibit Three: the Hesperoe ----------
function forumBg() {
  return bgOf('forum', g => {
    const pal = PAL.lilac; g.fillStyle = pal.bg; g.fillRect(0, 0, W, H);
    paint(g, cut([[W / 2 - 360, 150], [W / 2, 60], [W / 2 + 360, 150]], 3), '#f2ecf6', 5);
    paint(g, cut(rect(W / 2 - 380, 150, 760, 26), 4), '#e6dcef', 4);
    for (let i = 0; i < 6; i++) { const x = W / 2 - 330 + i * 132; paint(g, cut(rect(x - 18, 176, 36, 330), 10 + i), '#f6f0fa', 4); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(110,90,154,0.12)'; g.fillRect(x - 12 + k * 10, 180, 4, 320); } }
    paint(g, cut(rect(W / 2 - 400, 500, 800, 30), 5), '#e6dcef', 4);
    for (let r = 0; r < 3; r++) paint(g, cut(rect(-10, 530 + r * 60, W + 20, 60), 6 + r), shade('#b9a6d6', -0.06 * r), 3);
  });
}
SC.hesperoe_forum = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, forumBg());
  const war = S.since(1) > 3;
  // orator at a centred podium, listeners in mirrored rows
  person(ctx, W / 2, 520, 1.1, { look: 'hesperoe', t: S.t, face: 1, mouth: S.cur === 0 ? 0.25 * Math.abs(Math.sin(S.t * 6)) : 0, aR: 1.6 + Math.sin(S.t * 2) * 0.2, eR: 0.3, smile: -0.1, brows: 'up', blinkSeed: 1 });
  paint(ctx, P('podium', () => rect(W / 2 - 70, 430, 140, 100)), '#f2ecf6', 4);
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) person(ctx, W / 2 + sd * (220 + i * 110), 640 + (i % 2) * 10, 0.85, { look: i % 2 ? 'mapmaker' : 'hesperoe', t: S.t, face: -sd, smile: 0, eyes: Math.sin(S.t + i) > 0.6 ? 'closed' : 'open', blinkSeed: i * 3 + sd });
  if (war) { const k = S.since(1) - 3; for (let i = 0; i < 7; i++) { const x = ((i * 190 + k * 70) % (W + 200)) - 100; person(ctx, x, 720, 0.9, { look: 'hesSoldier', t: S.t, face: 1, walk: k * 6, aR: 0.2, smile: -0.2, blinkSeed: i }); paint(ctx, P('banner', () => rect(0, 0, 34, 50)), '#6e5a9a', 2); ctx.save(); ctx.translate(x + 30, 470); paint(ctx, P('banner', () => rect(0, 0, 34, 50)), '#6e5a9a', 2); ctx.fillStyle = '#f2d98a'; ctx.beginPath(); ctx.arc(17, 22, 8, 0, TAU); ctx.fill(); ctx.restore(); } }
};
SC.hesperoe_crystal = (ctx, S) => {
  const pal = PAL.lilac;
  cam(ctx, S, 1.0, 1.12, W / 2, 380);
  blit(ctx, bgOf('hcanopy', g => { room(g, { ...pal, bg: '#cdbfe0' }); paint(g, cut([[W / 2 - 260, 90], [W / 2 + 260, 90], [W / 2 + 300, 160], [W / 2 - 300, 160]], 3), '#6e5a9a', 5); mirror(g, c => paint(c, cut([[W / 2 - 300, 150], [W / 2 - 250, 150], [W / 2 - 220, 600], [W / 2 - 320, 600]], 4), '#8a74b6', 4)); }));
  // the old general, resting, eyes closed, under a canopy; a crystal above fills with his light
  paint(ctx, P('hbed', () => rrect(W / 2 - 230, 500, 460, 90, 14)), '#f2ecf6', 5);
  ctx.save(); ctx.translate(W / 2 - 180, 492); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 1.0, { look: 'hesperoe', t: S.t, eyes: 'closed', smile: 0.1, shadow: false, blinkSeed: 9 }); ctx.restore();
  paint(ctx, P('hblanket', () => [[W / 2 - 120, 470], [W / 2 + 230, 470], [W / 2 + 230, 590], [W / 2 - 120, 590]]), '#b9a6d6', 4);
  const fill = ease(seg(S.since(0), 5, 8));
  ctx.save(); ctx.translate(W / 2, 280 + Math.sin(S.t) * 4);
  paint(ctx, P('crys', () => [[0, -80], [44, -20], [30, 60], [-30, 60], [-44, -20]], 0.6, 40), `rgba(220,235,255,0.75)`, 4);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, 0, 120 + fill * 60, 'rgba(200,170,255,A)', 0.25 + fill * 0.5); ctx.restore();
  ctx.strokeStyle = 'rgba(110,90,154,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 60); ctx.moveTo(-44, -20); ctx.lineTo(44, -20); ctx.stroke();
  ctx.restore();
  if (S.since(0) > 3 && fill < 1) { for (let i = 0; i < 10; i++) { const u = ((S.t * 0.5 + i / 10) % 1); ctx.fillStyle = 'rgba(220,200,255,0.8)'; ctx.beginPath(); ctx.arc(lerp(W / 2 - 160, W / 2, u) + Math.sin(i + S.t * 3) * 10, lerp(470, 300, u), 3, 0, TAU); ctx.fill(); } }
};
SC.hesperoe_maps = (ctx, S) => {
  const pal = PAL.lilac;
  cam(ctx, S, 1.0, 1.04, W / 2, 360);
  blit(ctx, bgOf('hmaps', g => { room(g, pal); paint(g, cut(rect(W / 2 - 420, 90, 840, 330), 3), '#f6f0fa', 5); g.strokeStyle = 'rgba(110,90,154,0.2)'; g.lineWidth = 1; for (let x = W / 2 - 410; x < W / 2 + 420; x += 40) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 410); g.stroke(); } }));
  // the mind map: branching rivers spreading from a crystal at the left of the chart, growing as the shot goes on
  const grow = S.p;
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 420, 90, 840, 330); ctx.clip();
  const r = rng(7);
  const branch = (x, y, a, len, d, k) => { if (d > 6 || k <= 0) return; const ex = x + Math.cos(a) * len * Math.min(1, k), ey = y + Math.sin(a) * len * Math.min(1, k); ctx.strokeStyle = d < 2 ? '#6e5a9a' : '#9a86c6'; ctx.lineWidth = 5 - d * 0.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke(); branch(ex, ey, a - 0.4 - r() * 0.3, len * 0.8, d + 1, k - 1); branch(ex, ey, a + 0.4 + r() * 0.3, len * 0.8, d + 1, k - 1); };
  branch(W / 2 - 380, 255, 0, 120, 0, grow * 7.5);
  ctx.restore();
  paint(ctx, P('hcrys', () => [[0, -26], [16, -6], [10, 20], [-10, 20], [-16, -6]], 0.5, 30), '#e6dcff', 3); ctx.save(); ctx.translate(W / 2 - 390, 255); paint(ctx, P('hcrys', () => [[0, -26], [16, -6], [10, 20], [-10, 20], [-16, -6]], 0.5, 30), '#e6dcff', 3); ctx.restore();
  // two long mirrored tables of mapmakers bent over their work
  for (const sd of [-1, 1]) { paint(ctx, P('htab' + sd, () => rect(sd < 0 ? 60 : W / 2 + 60, 590, W / 2 - 120, 24)), '#8a74b6', 5); for (let i = 0; i < 4; i++) { const x = sd < 0 ? 130 + i * 120 : W - 130 - i * 120; person(ctx, x, 700, 0.9, { look: 'mapmaker', t: S.t + i, face: -sd, sit: true, eyes: 'down', smile: 0, aR: 0.5, eR: 1.4, aL: 0.5, eL: 1.4, tilt: Math.sin(S.t * 2 + i) * 0.05, blinkSeed: i * 2 + (sd > 0 ? 9 : 0) }); } }
  for (const sd of [-1, 1]) { paint(ctx, P('htabf' + sd, () => rect(sd < 0 ? 60 : W / 2 + 60, 610, W / 2 - 120, 100)), '#6e5a9a', 4); }
  if (S.cur === 1) { textCard(ctx, 'YEAR 1  ·  YEAR 40  ·  YEAR 80  ·  YEAR 120', W / 2, 460, 18, pal.ink, 'Jost', 'center', ease(seg(S.since(1), 0.5, 2)), false, 4, '600'); }
  if (S.cur === 3) placard(ctx, W / 2, 440, 320, ['Wars this century', 'none'], pal, ease(seg(S.since(3), 1.5, 2.5)));
};

// ---------- Exhibit Four: the Tull-Toks ----------
SC.tulltok_stars = (ctx, S) => {
  const pal = PAL.blue;
  cam(ctx, S, 1.0, 1.06);
  blit(ctx, bgOf('space', g => { sky(g, [[0, '#141b3e'], [1, '#2e3a78']]); starfield(g, 220, 5); }));
  const c = S.cur;
  // a star with sunspots; a rocky planet and a ringed gas giant, set out in a row like books on a shelf
  const sx = W / 2, sy = 300;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, sx, sy, 200, 'rgba(255,200,110,A)', 0.6); ctx.restore();
  paint(ctx, P('star', () => ell(sx, sy, 90, 90, 50), 1.5, 10), '#f6c45a', 3);
  ctx.fillStyle = '#c4782a'; for (const [dx, dy, r] of [[-30, -20, 9], [20, 30, 6], [36, -36, 5]]) { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, TAU); ctx.fill(); }
  if (c >= 1) { textCard(ctx, '.', sx - 30, sy - 26, 40, '#5a3a1a', 'EBGaramond', 'center', 1, false); paint(ctx, P('rocky', () => [[220, 280], [250, 240], [290, 250], [310, 290], [290, 330], [240, 330]], 2, 8), '#a8948a', 3); ctx.save(); paint(ctx, P('giant', () => ell(W - 260, 300, 70, 70, 40)), '#e8b48a', 3); ctx.beginPath(); ctx.arc(W - 260, 300, 69, 0, TAU); ctx.clip(); ctx.fillStyle = '#c4785a'; for (let i = -3; i <= 3; i++) ctx.fillRect(W - 330, 300 + i * 20, 140, 7); ctx.restore(); ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(W - 260, 300, 110, 20, -0.2, 0, TAU); ctx.stroke(); textCard(ctx, 'a short, hard poem', 265, 380, 22, pal.ink, 'EBGaramondI', 'center', ease(seg(S.since(1), 3, 4))); textCard(ctx, 'it rhymes', W - 260, 400, 22, pal.ink, 'EBGaramondI', 'center', ease(seg(S.since(1), 5, 6))); textCard(ctx, 'an epic', sx, 420, 22, pal.ink, 'EBGaramondI', 'center', ease(seg(S.since(1), 1.5, 2.5))); }
  if (c >= 2) { paint(ctx, P('earthy', () => ell(W / 2, 560, 40, 40, 30)), '#6a9ad0', 3); paint(ctx, P('earthl', () => [[W / 2 - 20, 540], [W / 2 + 10, 536], [W / 2 + 16, 556], [W / 2 - 6, 574], [W / 2 - 24, 560]], 1, 8), '#7ab06a', 1); sparkle(ctx, W / 2, 560, S.t, 8, 60); }
  // the Tull-Toks themselves, drifting
  for (let i = 0; i < 4; i++) ribbon(ctx, ribbonPts(-100 + i * 60, 150 + i * 150, W + 200, S.t, i * 2, 40, -0.1 + i * 0.05), S.t, ['255,220,160', '200,180,255', '170,230,255', '255,190,210'][i], 4, 0.7);
};
SC.tulltok_blackhole = (ctx, S) => {
  cam(ctx, S, 1.0, 1.12);
  blit(ctx, bgOf('space2', g => { sky(g, [[0, '#0e1330'], [1, '#1e2860']]); starfield(g, 200, 8); }));
  const cx = W / 2, cy = 340;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,${170 + k * 30},${90 + k * 40},${0.5 - k * 0.12})`; ctx.lineWidth = 18 - k * 5; ctx.beginPath(); ctx.ellipse(cx, cy, 230 + k * 30, 54 + k * 8, -0.12, 0, TAU); ctx.stroke(); }
  ctx.restore();
  paint(ctx, P('bh', () => ell(cx, cy, 110, 110, 50)), '#05060c', 6);
  // a single Tull-Tok spiralling in, slowing, and then stopping at the edge
  const s1 = S.since(1), fall = S.cur === 0 ? seg(S.t, 0, S.L[0].e + 1) * 0.4 : 0.4 + 0.6 * (1 - Math.exp(-Math.max(0, s1) * 0.35));
  const pts = []; for (let i = 0; i <= 50; i++) { const u = i / 50, ang = -2.2 + fall * 4 + u * 3, rr = lerp(560, 128, Math.min(1, fall * 0.95 + u * 0.2)) + (1 - u) * 160; pts.push([cx + Math.cos(ang) * rr * 1.3, cy + Math.sin(ang) * rr * 0.45]); }
  ribbon(ctx, pts, S.t, '200,180,255', 5, 0.9);
  // her friends watching, far away
  if (S.cur >= 1) for (let i = 0; i < 3; i++) ribbon(ctx, ribbonPts(80 + i * 40, 600 + i * 26, 220, S.t, i, 10), S.t, '255,220,160', 3, 0.6);
  if (S.cur >= 1 && s1 > 6) { const a = ease(seg(s1, 6, 8)); ctx.save(); ctx.translate(W - 170, 140); ctx.globalAlpha = a; paint(ctx, P('clock', () => ell(0, 0, 40, 40, 30)), '#f4efe0', 3); ctx.strokeStyle = '#25305e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -28); ctx.moveTo(0, 0); ctx.lineTo(18, 6); ctx.stroke(); ctx.restore(); textCard(ctx, 'forever', W - 170, 210, 22, '#f4efe0', 'EBGaramondI', 'center', a); }
  if (S.cur === 2) placard(ctx, W / 2, 540, 360, ['Returns to date', 'none'], { ...PAL.blue, deep: '#25305e', ink: '#25305e' }, ease(seg(S.since(2), 1.5, 2.5)));
};

// ---------- Exhibit Five: the Caru'ee ----------
function labRoom() { return bgOf('labroom', g => { room(g, PAL.yellow); mirror(g, c => { paint(c, cut(rect(100, 140, 260, 220), 3), '#f6efe0', 4); for (let i = 0; i < 3; i++) paint(c, cut(rect(118, 160 + i * 64, 224, 6), 4 + i), '#c48a3a', 1); }); }); }
SC.caruee_scope = (ctx, S) => {
  const pal = PAL.yellow;
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, labRoom());
  if (S.cur === 0) {
    // the delegate at a brass microscope, centred
    paint(ctx, P('mtable', () => rect(W / 2 - 260, 560, 520, 24)), '#a8743a', 5);
    paint(ctx, P('mscope1', () => rect(W / 2 - 14, 390, 28, 160)), '#c4943a', 4); paint(ctx, P('mscope2', () => rrect(W / 2 - 60, 540, 120, 20, 6)), '#8a6a2a', 3); paint(ctx, P('mscope3', () => rect(W / 2 - 30, 370, 60, 30)), '#c4943a', 3);
    person(ctx, W / 2, 700, 1.25, { look: 'delegate', t: S.t, smile: 0, eyes: 'down', tilt: 0.05, aR: 0.4, eR: 1.2, aL: 0.4, eL: 1.2, blinkSeed: 4 });
    paint(ctx, P('mtablef', () => rect(W / 2 - 250, 584, 500, 140)), '#c48a3a', 4);
    ctx.fillStyle = pal.ink; ctx.beginPath(); ctx.arc(W / 2 + 180, 548, 2, 0, TAU); ctx.fill();
    placard(ctx, W / 2 + 180, 440, 210, ['A Caru\'ee', '(shown actual size)'], pal, ease(seg(S.t, 3, 4)));
  } else {
    // three gifts set out in a row, each with its label
    paint(ctx, P('gtable', () => rect(120, 520, W - 240, 24)), '#a8743a', 5); paint(ctx, P('gtablef', () => rect(130, 544, W - 260, 180)), '#c48a3a', 4);
    const items = [[W / 2 - 340, 'Clay tablet', 'script: forgotten'], [W / 2, 'Quipu', 'knotted strings'], [W / 2 + 340, 'Computer disks', 'format: unknown']];
    items.forEach(([x, a, b], i) => {
      const k = ease(seg(S.since(1), 1 + i * 2.2, 2 + i * 2.2)); if (k <= 0) return;
      ctx.save(); ctx.globalAlpha = k;
      if (i === 0) { paint(ctx, P('ctab', () => rrect(x - 70, 410, 140, 110, 10)), '#c49a6a', 4); ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2; for (let r2 = 0; r2 < 5; r2++) { ctx.beginPath(); for (let q = 0; q < 10; q++) { ctx.moveTo(x - 56 + q * 12, 428 + r2 * 18); ctx.lineTo(x - 50 + q * 12, 436 + r2 * 18 - (q % 3) * 4); } ctx.stroke(); } }
      if (i === 1) { ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 80, 400); ctx.lineTo(x + 80, 400); ctx.stroke(); for (let q = 0; q < 8; q++) { const sx = x - 70 + q * 20; ctx.strokeStyle = ['#c84a3c', '#e8c04a', '#4f8a72', '#f6efe0'][q % 4]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, 400); ctx.quadraticCurveTo(sx + Math.sin(S.t + q) * 4, 460, sx, 515); ctx.stroke(); for (let n = 0; n < 3; n++) { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(sx, 430 + n * 28 + (q % 2) * 10, 4.5, 0, TAU); ctx.fill(); } } }
      if (i === 2) { paint(ctx, P('dbox', () => rect(x - 90, 440, 180, 80)), '#e6dcc8', 4); for (let q = 0; q < 4; q++) paint(ctx, P('disk' + q, () => rect(x - 80 + q * 42, 410 - (q % 2) * 6, 36, 36)), ['#3a3a4a', '#5a5a7a', '#3a4a6a', '#4a3a4a'][q], 2); }
      ctx.restore();
      placard(ctx, x, 560, 230, [a, b], pal, k);
    });
  }
};
SC.caruee_city = (ctx, S) => {
  const pal = PAL.yellow;
  if (S.cur === 0) {
    cam(ctx, S, 1.0, 1.06);
    blit(ctx, labRoom());
    // the tablet, seen with the naked eye: nothing at all to see
    paint(ctx, P('ctab2', () => rrect(W / 2 - 180, 260, 360, 280, 18)), '#c49a6a', 5);
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3; for (let r2 = 0; r2 < 6; r2++) { ctx.beginPath(); for (let q = 0; q < 16; q++) { ctx.moveTo(W / 2 - 150 + q * 19, 290 + r2 * 40); ctx.lineTo(W / 2 - 140 + q * 19, 304 + r2 * 40 - (q % 3) * 6); } ctx.stroke(); }
    textCard(ctx, 'magnification: none', W / 2, 590, 22, pal.ink, 'EBGaramondI', 'center', 1, false);
    return;
  }
  const s1 = S.since(1), half = (S.L[1].e - S.L[1].s) * 0.45;
  scopeView(ctx, c => {
    if (s1 < half) {
      // an avenue in a groove of the tablet, walls packed with honeycomb rooms
      c.fillStyle = '#c49a6a'; c.fillRect(0, 0, W, H);
      paint(c, P('groove', () => [[W / 2 - 90, -10], [W / 2 + 90, -10], [W / 2 + 140, H + 10], [W / 2 - 140, H + 10]]), '#a87a4a', 3);
      for (const sd of [-1, 1]) for (let r2 = 0; r2 < 9; r2++) for (let q = 0; q < 4; q++) { const x = W / 2 + sd * (110 + q * 46 + r2 * 4), y = 80 + r2 * 64; c.save(); c.translate(x, y); paint(c, P('hex', () => ell(0, 0, 20, 18, 6), 0.4, 30), q % 2 ? '#e9c98a' : '#f2d9a6', 2); c.fillStyle = '#f6e0a0'; c.globalAlpha = 0.8; c.fillRect(-4, -4, 8, 8); c.restore(); }
      dots(c, 60, S.t, 3, [W / 2 - 80, 0, 160, H], pal.ink, 2.2, 40);
      textCard(c, 'AVENUE OF THE FIFTH GROOVE', W / 2, 640, 16, '#f6efe0', 'Jost', 'center', 1, false, 4, '600');
    } else {
      // a knot of the quipu turned into a market of smaller knots, each a shop
      c.fillStyle = '#f6e3a1'; c.fillRect(0, 0, W, H);
      paint(c, P('bigknot', () => ell(W / 2, H / 2 - 10, 230, 200, 40), 3, 10), '#c84a3c', 4);
      const r = rng(4); for (let i = 0; i < 42; i++) { const a = r() * TAU, d = r() * 180; const x = W / 2 + Math.cos(a) * d, y = H / 2 - 10 + Math.sin(a) * d * 0.85; c.save(); c.translate(x, y); paint(c, P('sk' + (i % 5), () => ell(0, 0, 14 + (i % 5) * 2, 11 + (i % 3) * 2, 12), 1.4, 6), ['#e0645a', '#b83a30', '#e8c04a', '#f6efe0', '#d9665a'][i % 5], 2); c.fillStyle = '#5a1a14'; c.fillRect(-3, -2, 6, 6); c.restore(); }
      dots(c, 90, S.t, 6, [W / 2 - 220, H / 2 - 200, 440, 380], '#2a1a10', 1.8, 30);
      textCard(c, 'THE GREAT MARKET', W / 2, 640, 16, pal.ink, 'Jost', 'center', 1, false, 4, '600');
    }
  });
};
SC.caruee_disco = (ctx, S) => {
  scopeView(ctx, c => {
    c.fillStyle = '#1a1830'; c.fillRect(0, 0, W, H);
    paint(c, P('disk', () => ell(W / 2, H / 2 - 10, 270, 270, 60)), '#2a2848', 3);
    // lights running along the paths of old data
    const r = rng(11);
    for (let k = 0; k < 26; k++) { const rr = 40 + k * 9, a0 = r() * TAU, len = 0.5 + r() * 1.5; c.strokeStyle = `hsla(${(k * 37 + S.t * 40) % 360},80%,72%,${0.5 + 0.4 * Math.sin(S.t * 3 + k)})`; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2 - 10, rr, a0 + S.t * 0.3, a0 + len + S.t * 0.3); c.stroke(); }
    // pairs of dancing dots
    for (let i = 0; i < 40; i++) { const a = r() * TAU + S.t * (0.2 + r() * 0.3), d = 50 + r() * 200; const x = W / 2 + Math.cos(a) * d, y = H / 2 - 10 + Math.sin(a) * d; for (const sd of [-1, 1]) { c.fillStyle = sd > 0 ? '#f6c4d8' : '#c4e8f6'; c.beginPath(); c.arc(x + Math.cos(S.t * 4 + i) * 6 * sd, y + Math.sin(S.t * 4 + i) * 6 * sd, 2.2, 0, TAU); c.fill(); } }
  });
  textCard(ctx, 'SATURDAY NIGHT, DISK No. 3', W / 2, 690, 18, '#f6e3a1', 'Jost', 'center', 1, false, 5, '600');
};
SC.caruee_visit = (ctx, S) => {
  const pal = PAL.yellow;
  if (S.cur <= 1) {
    if (S.cur === 0 && S.since(0) < 5) {
      scopeView(ctx, c => { c.fillStyle = '#f6e3a1'; c.fillRect(0, 0, W, H); paint(c, P('bigknot', () => ell(W / 2, H / 2 - 10, 230, 200, 40), 3, 10), '#c84a3c', 4); dots(c, 120, S.t, 8, [W / 2 - 220, H / 2 - 200, 440, 380], '#2a1a10', 1.8, 40); const nums = ['3 + 4', '12', '7 × 9', '1,024', 'tax: 2', '= 63']; nums.forEach((n, i) => { const q = (S.t * 0.3 + i / 6) % 1; textCard(c, n, W / 2 - 160 + (i % 3) * 160, H / 2 + 100 - q * 220, 18, '#5a1a14', 'Jost', 'center', Math.sin(q * Math.PI), false, 0, '600'); }); });
      return;
    }
    cam(ctx, S, 1.0, 1.06, W / 2, 400);
    blit(ctx, labRoom());
    paint(ctx, P('mtable', () => rect(W / 2 - 260, 560, 520, 24)), '#a8743a', 5);
    paint(ctx, P('mscope1', () => rect(W / 2 - 14, 390, 28, 160)), '#c4943a', 4); paint(ctx, P('mscope2', () => rrect(W / 2 - 60, 540, 120, 20, 6)), '#8a6a2a', 3); paint(ctx, P('mscope3', () => rect(W / 2 - 30, 370, 60, 30)), '#c4943a', 3);
    const up = S.cur === 1;
    person(ctx, W / 2, 700, 1.25, { look: 'delegate', t: S.t, smile: up ? 0.3 : 0, eyes: up ? 'wide' : 'down', lookY: up ? 0 : 1, mouth: MS(S, 'delegate'), aR: up ? 1.0 : 0.4, eR: 1.2, aL: 0.4, eL: 1.2, tear: up ? 0.3 : 0, blinkSeed: 4 });
    paint(ctx, P('mtablef', () => rect(W / 2 - 250, 584, 500, 140)), '#c48a3a', 4);
    return;
  }
  if (S.cur === 2) {
    // the Quatzoli stone, now a little university with lit windows; the Quatzoli delegation turns around and goes home
    cam(ctx, S, 1.0, 1.06, W / 2, 420);
    blit(ctx, bgOf('qmus2', g => { room(g, PAL.mint, { floor: '#86b096' }); }));
    paint(ctx, P('ustone', () => rrect(W / 2 - 170, 240, 340, 230, 50)), '#bdb5a5', 5);
    for (let r2 = 0; r2 < 4; r2++) for (let q = 0; q < 7; q++) { ctx.fillStyle = Math.sin(S.t * 2 + r2 * 3 + q) > -0.3 ? '#f6e0a0' : '#8a8270'; ctx.fillRect(W / 2 - 130 + q * 38, 270 + r2 * 46, 10, 14); }
    textCard(ctx, 'UNIVERSITY', W / 2, 500, 16, PAL.mint.ink, 'Jost', 'center', 1, false, 6, '600');
    const leave = ease(seg(S.since(2), 6, 11));
    for (let i = 0; i < 3; i++) quatzoli(ctx, W / 2 - 200 + i * 200, 690, 0.95, { t: S.t + i, window: true });
    if (leave > 0) tint(ctx, PAL.mint.bg, 0);
    return;
  }
  cam(ctx, S, 1.0, 1.1, W / 2, 360);
  scopeView(ctx, c => { c.fillStyle = '#f6e3a1'; c.fillRect(0, 0, W, H); dots(c, 160, S.t, 12, [W / 2 - 300, 60, 600, 560], '#2a1a10', 1.8, 30); for (let i = 0; i < 6; i++) { const q = (S.t * 0.25 + i / 6) % 1; textCard(c, ['?', 'a', 'b', '7', 'love', '!'][i], W / 2 - 200 + i * 80, 540 - q * 400, 22, '#5a3a1a', 'EBGaramondI', 'center', Math.sin(q * Math.PI), false); } });
};
