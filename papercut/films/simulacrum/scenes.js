// Simulacrum: a documentary in interviews. Paul, the inventor; Anna, his grown daughter; and the glowing
// seven-year-old Anna he keeps playing. Frontal interview framing, pastel rooms, projector light.
'use strict';
Object.assign(LOOKS, {
  paul: { body: 'adult', skin: '#f2d2b8', hair: '#c4beb6', hairStyle: 'dad', top: '#8a6a4a', top2: '#7a5a3a', bottom: '#4a4a5a', glasses: true, h: 1.02 },
  paulYoung: { body: 'adult', skin: '#f2d2b8', hair: '#5a4030', hairStyle: 'dad', top: '#b9d2e0', top2: '#a3c0d0', bottom: '#4a4a5a', h: 1.02 },
  anna: { body: 'adult', skin: '#f6dcc8', hair: '#2a1e1a', hairStyle: 'short', top: '#3a4a6a', top2: '#2a3a5a', bottom: '#2a2a34', h: 0.95 },
  annaTeen: { body: 'teen', skin: '#f6dcc8', hair: '#2a1e1a', hairStyle: 'long', top: '#9fcab0', top2: '#86b096', bottom: '#4a5a6a' },
  annak: { body: 'kid10', skin: '#f8e2d0', hair: '#5a3a26', hairStyle: 'long', top: '#f2b8c8', top2: '#e2a0b4', bottom: '#f2b8c8', skirt: true },
  erin: { body: 'adult', skin: '#f6dcc8', hair: '#8a5a35', hairStyle: 'bun', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true, h: 0.94 },
  erinBed: { body: 'adult', skin: '#efd6c4', hair: '#8a5a35', hairStyle: 'long', top: '#cfe6d4', top2: '#b9d6c0', bottom: '#cfe6d4', h: 0.94 },
});
const SIMC = 'rgba(140,230,240,A)';
// ---------- the glowing simulacrum ----------
function holo(ctx, S, x, y, s, o, k = 1) {
  if (k <= 0) return;
  const fl = 0.82 + 0.1 * Math.sin(S.t * 23) * Math.sin(S.t * 7);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y - 120 * s, 200 * s, SIMC, 0.35 * k); ctx.restore();
  ctx.save(); ctx.globalAlpha = k * fl; person(ctx, x, y, s, { ...o, shadow: false }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.38 * k; mono(ctx, '#8ff0ff', c => person(c, x, y, s, { ...o, shadow: false }), 0); ctx.restore();
  // a bow in her hair
  if (o.look === 'annak') { const hy = y - 176 * s - 30 * s; ctx.save(); ctx.globalAlpha = k * fl; ctx.translate(x + 20 * s, hy); for (const sd of [-1, 1]) paint(ctx, P('bow' + sd, () => [[0, 0], [sd * 22, -12], [sd * 22, 12]]), '#e7698a', 1); ctx.restore(); }
  // scanlines across the figure
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#9ff0ff';
  const top = y - 300 * s; for (let yy = top + ((S.t * 40) % 6); yy < y; yy += 6) ctx.fillRect(x - 90 * s, yy, 180 * s, 1.5);
  ctx.restore();
}
function projector(ctx, x, y, s, t, on = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('projB', () => rrect(-40, -36, 80, 36, 8)), '#c48a3a', 3);
  ctx.save(); ctx.rotate(t * 0.6); paint(ctx, P('projC', () => star(0, 0, 30, 26, 10, 0)), '#e2b24a', 2); ctx.restore(); ctx.save(); ctx.translate(0, -50); ctx.rotate(t * 0.6); paint(ctx, P('projW', () => star(0, 0, 26, 22, 10, 0)), '#d9a13a', 2); ctx.restore();
  paint(ctx, P('projL', () => ell(44, -18, 10, 10, 12)), '#2a2a32', 1);
  if (on) { ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.arc(44, -18, 5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function beam(ctx, x0, y0, x1, y1, w, a = 0.18) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(160,240,250,${a * 1.6})`); g.addColorStop(1, `rgba(160,240,250,${a * 0.3})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0 - 4); ctx.lineTo(x1, y1 - w); ctx.lineTo(x1, y1 + w); ctx.lineTo(x0, y0 + 4); ctx.fill(); ctx.restore(); }
function lowerThird(ctx, name, role, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; paint(ctx, P('l3', () => rect(80, 560, 420, 64)), '#fbf6ea', 3); ctx.fillStyle = '#a8443e'; ctx.fillRect(80, 560, 8, 64); ctx.restore(); textCard(ctx, name.toUpperCase(), 290, 582, 18, '#3a2a20', 'Jost', 'center', a, false, 5, '600'); textCard(ctx, role, 290, 606, 17, '#8a5a35', 'EBGaramondI', 'center', a, false); }
// ---------- sets ----------
function studyBg() {
  return bgOf('simstudy', g => {
    room(g, { ...PAL.lilac, bg: '#e2d6ea' }, { floor: '#8a7aa4' });
    mirror(g, c => { for (let r = 0; r < 4; r++) { paint(c, cut(rect(60, 110 + r * 84, 300, 10), 3 + r), '#6a4a3a', 2); for (let b = 0; b < 10; b++) { const h = 50 + ((b * 7 + r) % 4) * 6; paint(c, cut(rect(66 + b * 29, 120 + r * 84 - h, 24, h), 10 + r * 10 + b, 0.4), ['#6e5a9a', '#a8443e', '#4f8a72', '#c48a3a', '#4a7a9a'][(b + r) % 5], 1); } } });
    // a framed photo of a kite on the wall behind the chair
    paint(g, cut(rect(W / 2 - 80, 110, 160, 120), 50), '#c48a3a', 3); g.fillStyle = '#bfe6f6'; g.fillRect(W / 2 - 66, 124, 132, 92); paint(g, cut([[W / 2, 140], [W / 2 + 22, 170], [W / 2, 200], [W / 2 - 22, 170]], 51), '#e7698a', 1);
    paint(g, cut(rrect(W / 2 - 150, 300, 300, 300, 50), 60), '#6e5a9a', 5);
  });
}
function annaBg() {
  return bgOf('simanna', g => {
    g.fillStyle = '#eef4f6'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) paint(g, cut(rect(80 + i * 200, 90, 120, 360), 3 + i), '#f8fbfc', 2);
    paint(g, cut(rect(-10, 560, W + 20, 200), 10), '#cfdce2', 3);
    mirror(g, c => { for (let i = 0; i < 6; i++) paint(c, cut(rect(140, 520 - i * 18, 110 - (i % 3) * 8, 18), 20 + i, 0.4), ['#4a7a9a', '#fbf6ea', '#a8443e', '#a9cfe0', '#3a4a6a', '#f6e0a0'][i], 1); });
    paint(g, cut(rect(W / 2 - 130, 330, 260, 30), 30), '#a9cfe0', 4); paint(g, cut(rect(W / 2 - 120, 360, 240, 220), 31), '#8ab4c8', 4);
  });
}
function homeBg(night) {
  return bgOf('simhome' + (night ? 'n' : ''), g => {
    room(g, { ...PAL.yellow, bg: night ? '#c8c0a8' : '#f6ecc8' }, { floor: '#c49a6a' });
    paint(g, cut(rect(W / 2 - 200, 110, 400, 260), 3), '#fbf6ea', 4); g.fillStyle = night ? '#25305e' : '#bfe6f6'; g.fillRect(W / 2 - 184, 126, 368, 228);
    if (!night) { hills(g, 330, 20, '#8ac47a', 5, 2, 4); paint(g, cut([[W / 2 + 90, 160], [W / 2 + 116, 196], [W / 2 + 90, 232], [W / 2 + 64, 196]], 6), '#e7698a', 1); g.strokeStyle = '#3a2a20'; g.beginPath(); g.moveTo(W / 2 + 90, 232); g.quadraticCurveTo(W / 2 + 60, 290, W / 2 + 100, 354); g.stroke(); }
    g.fillStyle = '#fbf6ea'; g.fillRect(W / 2 - 4, 126, 8, 228);
    mirror(g, c => { paint(c, cut(rect(90, 150, 140, 180), 7), '#c48a3a', 3); c.fillStyle = '#f6e0a0'; c.fillRect(104, 164, 112, 152); });
  });
}
// ---------- scenes ----------
SC.title_sim = (ctx, S) => {
  ctx.fillStyle = '#1e2236'; ctx.fillRect(0, 0, W, H);
  projector(ctx, W / 2 - 360, 560, 1.4, S.t);
  const k = ease(seg(S.t, 1.5, 3.5));
  beam(ctx, W / 2 - 296, 535, W / 2 + 40, 470, 220, 0.2 * k);
  holo(ctx, S, W / 2 + 60, 640, 1.2, { look: 'annak', t: S.t, smile: 0.8, eyes: 'open', aR: 0.4 + Math.sin(S.t * 2) * 0.2, blinkSeed: 7 }, k);
  textCard(ctx, 'S I M U L A C R U M', W / 2, 150, 66, '#9ff0ff', 'Jost', 'center', ease(seg(S.t, 0.4, 1.6)), true, 8, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 226, 26, '#e2d6ea', 'EBGaramondI', 'center', ease(seg(S.t, 1.4, 2.6)));
};
SC.interview_paul = (ctx, S, shot) => {
  const c = S.cur, late = shot.id === 'p3';
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, studyBg());
  if (!late && c === 1) {
    // a memory: the young father carrying the baby round the moonlit living room
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(1), 0.5, 2)) * 0.95; ctx.fillStyle = '#1e2648'; ctx.fillRect(0, 0, W, H);
    paint(ctx, P('simmoon', () => ell(W / 2, 140, 40, 40, 30)), '#f6efd0', 2);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 300, 380, 'rgba(200,210,255,A)', 0.2); ctx.restore();
    const x = W / 2 + Math.sin(S.t * 0.5) * 220;
    person(ctx, x, 700, 1.25, { look: 'paulYoung', t: S.t, face: Math.cos(S.t * 0.5) > 0 ? 1 : -1, walk: S.t * 3, smile: 0.5, eyes: 'down', mouth: 0.15 + 0.1 * Math.sin(S.t * 3), aR: 1.3, eR: 1.6, aL: 1.1, eL: 1.7, blinkSeed: 1, hold: (cc, B) => { paint(cc, P('baby', () => ell(-6, B.shY + 20, 22, 30, 16)), '#f6e0e8', 2); paint(cc, P('babyh', () => ell(-6, B.shY - 4, 13, 12, 14)), '#f8e2d0', 1); } });
    for (let i = 0; i < 4; i++) { const q = (S.t * 0.25 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; ctx.translate(x + 30 + q * 120, 400 - q * 120); ctx.fillStyle = '#f6efd0'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(4, -20, 2, 20); ctx.restore(); }
    ctx.restore();
    return;
  }
  person(ctx, W / 2, 700, 1.3, { look: 'paul', t: S.t, sit: true, smile: late ? -0.2 : 0.3, brows: late ? 'sad' : undefined, eyes: late && c === 1 ? 'down' : 'open', mouth: S.mouth('paul'), aR: 0.6, eR: 1.4, aL: 0.6, eL: 1.4, blinkSeed: 1 });
  paint(ctx, P('simlamp', () => [[-30, -50], [30, -50], [20, 0], [-20, 0]]), '#f6e0a0', 2); ctx.save(); ctx.translate(W / 2 + 300, 420); paint(ctx, P('simlamp', () => [[-30, -50], [30, -50], [20, 0], [-20, 0]]), '#f6e0a0', 2); ctx.fillStyle = '#6a4a3a'; ctx.fillRect(-3, 0, 6, 180); ctx.restore();
  lowerThird(ctx, 'Paul Larimore', 'inventor of the simulacrum', ease(seg(S.t, 1, 2)) * (1 - ease(seg(S.t, 8, 9))));
  if (!late && c === 2) {
    // an explanatory placard and a cut-paper diagram of the camera
    tint(ctx, '#e2d6ea', 0.7);
    const k = S.since(2);
    paint(ctx, P('camdia', () => rrect(W / 2 - 340, 230, 260, 150, 20)), '#c48a3a', 4); paint(ctx, P('camlens', () => ell(W / 2 - 80, 305, 50, 50, 24)), '#2a2a32', 3);
    ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.arc(W / 2 - 80, 305, 24 + Math.sin(S.t * 4) * 3, 0, TAU); ctx.fill();
    textCard(ctx, 'a picture', W / 2 + 180, 270, 26, '#3a2a5a', 'EBGaramondI', 'center', ease(seg(k, 2, 3)), false);
    textCard(ctx, '+ how they think and feel', W / 2 + 180, 320, 26, '#3a2a5a', 'EBGaramondI', 'center', ease(seg(k, 4, 5)), false);
    textCard(ctx, '=  a simulacrum', W / 2 + 180, 380, 30, '#a8443e', 'Jost', 'center', ease(seg(k, 7, 8)), false, 4, '600');
    holo(ctx, S, W / 2 + 180, 640, 0.8, { look: 'annak', t: S.t, smile: 0.8, blinkSeed: 7 }, ease(seg(k, 9, 10)));
  }
};
function simRoom(ctx, S, o = {}) {
  blit(ctx, homeBg(o.night));
  projector(ctx, W / 2 - 420, 520, 1.0, S.t);
  paint(ctx, P('projtable', () => rect(W / 2 - 480, 520, 120, 14)), '#8a5a35', 3); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(W / 2 - 430, 534, 20, 170);
  beam(ctx, W / 2 - 376, 502, W / 2 + 80, 470, 180, 0.12);
}
SC.sim_anna = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 430);
  simRoom(ctx, S);
  holo(ctx, S, W / 2 + 80, 720, 1.25, { look: 'annak', t: S.t, smile: c === 1 || c === 3 ? 0.9 : c === 2 ? -0.2 : 0.6, eyes: c === 1 ? 'happy' : 'open', mouth: S.mouth('annak'), aR: c === 1 ? 2.4 : c === 3 ? 1.0 : 0.3, eR: 0.3, lookX: 1, blinkSeed: 7, hold: (cc, B) => { if (c >= 3) paint(cc, P('doll', () => rrect(B.shW + 10, B.shY + 70, 20, 40, 6)), '#f6e0a0', 1); } }, ease(seg(S.since(0), 2, 4)));
  person(ctx, W / 2 + 330, 720, 1.25, { look: 'paul', t: S.t, face: -1, smile: 0.7, mouth: S.mouth('paul'), eyes: 'open', lookX: -1, blinkSeed: 1 });
  if (c === 0) placard(ctx, W / 2, 110, 280, ['Simulacrum No. 1', 'Anna, aged seven'], PAL.yellow, ease(seg(S.since(0), 3, 4)));
};
SC.interview_anna = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.14 : 1.06, W / 2, 380);
  blit(ctx, annaBg());
  if (c === 1 || c === 2) {
    // a memory: the teenager at the bedroom door, frozen, the door half open; we never see inside
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(c), 0, 1.5)); ctx.fillStyle = '#e8e2d8'; ctx.fillRect(0, 0, W, H);
    for (const sd of [-1, 1]) paint(ctx, P('hallpic' + sd, () => rect(W / 2 + sd * 360 - 60, 160, 120, 90)), '#c48a3a', 2);
    paint(ctx, P('bdoor', () => rect(W / 2 - 110, 160, 220, 420)), '#8a5a35', 4);
    ctx.fillStyle = '#2a2236'; ctx.fillRect(W / 2 - 96, 174, 60, 406);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 66, 360, 160, 'rgba(160,240,250,A)', 0.3 + 0.1 * Math.sin(S.t * 9)); ctx.restore();
    person(ctx, W / 2 + 200, 720, 1.2, { look: 'annaTeen', t: S.t, face: -1, eyes: 'wide', smile: -0.5, brows: 'sad', lookX: -1, blinkSeed: 2 });
    if (c === 2) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; ctx.beginPath(); let x = W / 2 + 20, y = 300; ctx.moveTo(x, y); for (let i = 0; i < 8; i++) { x += 20; y += (i % 2 ? -18 : 18) * ease(seg(S.since(2), 2, 4)); ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
    ctx.restore();
    return;
  }
  person(ctx, W / 2, 700, 1.3, { look: 'anna', t: S.t, sit: true, smile: c === 0 ? 0.1 : -0.2, mouth: S.mouth('anna'), eyes: 'open', aR: 0.6, eR: 1.4, aL: 0.6, eL: 1.4, blinkSeed: 2 });
  paint(ctx, P('annadesk', () => rect(W / 2 - 130, 560, 260, 20)), '#a9cfe0', 3);
  lowerThird(ctx, 'Anna Larimore', 'author, Against the Simulacrum', ease(seg(S.t, 1, 2)) * (1 - ease(seg(S.t, 8, 9))));
  if (c === 3) { for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 300; ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 3 + i, 4 + i)); paint(ctx, P('frameS', () => rect(-60, -46, 120, 92)), '#c48a3a', 2); ctx.translate(x, 200); paint(ctx, P('frameS', () => rect(-60, -46, 120, 92)), '#c48a3a', 2); ctx.fillStyle = '#e2d6ea'; ctx.fillRect(-50, -36, 100, 72); ctx.fillStyle = '#3a2a5a'; ctx.beginPath(); ctx.arc(0, -6, 16, 0, TAU); ctx.fill(); ctx.fillRect(-20, 10, 40, 26); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-56, -42); ctx.lineTo(56, 42); ctx.stroke(); ctx.restore(); } }
};
SC.sim_grass = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 7 ? 1.1 : 1.05, W / 2, 430);
  if (c === 7) {
    // the day the camera was taken: a sun porch, a little girl, a kite
    blit(ctx, bgOf('simporch', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efd0']], 500); hills(g, 480, 26, '#8ac47a', 7, 2, 5); paint(g, cut(rect(-10, 500, W + 20, 260), 3), '#9ad08a', 4); mirror(g, cc => { paint(cc, cut(rect(120, 220, 24, 300), 4), '#fbf6ea', 2); }); paint(g, cut(rect(80, 210, W - 160, 22), 5), '#fbf6ea', 3); paint(g, cut(rect(80, 500, W - 160, 20), 6), '#e8dcc4', 3); }));
    ctx.save(); ctx.translate(W / 2 + 220 + Math.sin(S.t) * 20, 200 + Math.cos(S.t * 1.3) * 14); paint(ctx, P('kite', () => [[0, -40], [30, 0], [0, 40], [-30, 0]]), '#e7698a', 3); ctx.restore();
    ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 + 220 + Math.sin(S.t) * 20, 240); ctx.quadraticCurveTo(W / 2 + 120, 400, W / 2 + 30, 520); ctx.stroke();
    person(ctx, W / 2, 720, 1.25, { look: 'annak', t: S.t, smile: 1, eyes: 'happy', mouth: 0.2 * Math.abs(Math.sin(S.t * 6)), aR: 1.8, eR: 0.3, blinkSeed: 7 });
    for (const [ch, x] of [['1', -1], ['2', 1]]) {}
    textCard(ctx, '2 : 00', W / 2 - 300, 140, 40, '#3a2a5a', 'Jost', 'center', 1, false, 6, '600');
    ctx.save(); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2 - 300, 140, 50, -Math.PI / 2, -Math.PI / 2 + TAU * seg(S.since(7), 0, 14)); ctx.stroke(); ctx.restore();
    return;
  }
  simRoom(ctx, S);
  holo(ctx, S, W / 2 + 80, 720, 1.25, { look: 'annak', t: S.t, smile: [0.3, 0.2, -0.3, 0.4, 0, 0.6, 0.5][c], eyes: c === 2 ? 'closed' : c === 6 ? 'happy' : 'open', brows: c === 4 ? 'sad' : undefined, mouth: S.mouth('annak'), aR: c === 2 ? 1.6 : 0.3, eR: c === 2 ? 1.8 : 0.3, aL: c === 2 ? 1.6 : 0.3, eL: c === 2 ? 1.8 : 0.3, lookX: 1, blinkSeed: 7 });
  person(ctx, W / 2 + 330, 720, 1.25, { look: 'paul', t: S.t, face: -1, smile: c === 1 || c === 5 ? 0.9 : 0.6, eyes: c === 5 ? 'happy' : 'open', mouth: S.mouth('paul'), aL: c === 3 ? 1.2 : 0.3, eL: 0.5, lookX: -1, blinkSeed: 1 });
  if (c === 1) for (let i = 0; i < 6; i++) { const q = (S.t * 0.4 + i / 6) % 1; ctx.fillStyle = '#4f8a72'; ctx.beginPath(); ctx.ellipse(W / 2 - 100 + i * 50, 200 + q * 400, 4, 8, 0, 0, TAU); ctx.fill(); }
  if (c === 3) for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 1 + i * 0.3, 1.5 + i * 0.3)); ctx.fillStyle = ['#e8743a', '#f2d98a', '#e7698a', '#4f8a72', '#4a7a9a', '#6e5a9a', '#c8302a'][i]; ctx.beginPath(); ctx.arc(W / 2 - 240 + i * 80, 200, 22, 0, TAU); ctx.fill(); if (i !== 3) { ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - 256 + i * 80, 184); ctx.lineTo(W / 2 - 224 + i * 80, 216); ctx.stroke(); } ctx.restore(); }
};
SC.hospital_sim = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.1 : 1.05, W / 2, 420);
  blit(ctx, bgOf('simhosp', g => { room(g, { ...PAL.mint, bg: '#e2efe6' }, { floor: '#a8c8b4' }); arch(g, W / 2, 110, 220, 260, '#bfe6f6', '#fbfaf6', 3); mirror(g, cc => paint(cc, cut(rect(140, 160, 140, 200), 3), '#fbfaf6', 2)); paint(g, cut(rrect(W / 2 - 280, 440, 560, 40, 10), 10), '#fbfaf6', 4); paint(g, cut(rect(W / 2 - 270, 480, 540, 120), 11), '#cfe6d4', 4); }));
  const asleep = c >= 2 ? ease(seg(S.since(2), 2, 6)) : 0;
  ctx.save(); ctx.translate(W / 2 + 150, 470); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 1.0, { look: 'erinBed', t: S.t, eyes: asleep > 0.5 || c > 2 ? 'closed' : 'open', smile: c === 1 ? 0.3 : 0.1, mouth: S.mouth('erin'), lookX: -1, shadow: false, blinkSeed: 3 }); ctx.restore();
  paint(ctx, P('simquilt', () => [[W / 2 - 170, 470], [W / 2 + 270, 470], [W / 2 + 270, 600], [W / 2 - 170, 600]]), '#b9d6c0', 4);
  // the monitor, a gentle line
  ctx.save(); ctx.translate(W / 2 + 380, 300); paint(ctx, P('mon', () => rect(-60, -40, 120, 80)), '#3a3a44', 3); ctx.strokeStyle = '#9ff0aa'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -50 + i * 2.5, ph = (i / 40 + S.t * 0.6) % 1; const y = c >= 3 ? 0 : ph > 0.45 && ph < 0.5 ? -20 : 0; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
  person(ctx, W / 2 - 320, 720, 1.2, { look: 'anna', t: S.t, sit: c < 3, face: 1, smile: -0.3, brows: 'sad', tear: c === 2 ? 0.8 : 0, eyes: 'open', mouth: S.mouth('anna'), lookX: 1, aR: c < 3 ? 1.2 : 0.3, eR: 0.6, blinkSeed: 2 });
  if (c >= 1) person(ctx, W / 2 + 470, 720, 1.25, { look: 'paul', t: S.t, face: -1, smile: -0.3, brows: 'sad', eyes: 'down', blinkSeed: 1 });
  if (c === 3) tint(ctx, '#2a3040', 0.12);
};
SC.home_sim = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.05, W / 2, 440);
    blit(ctx, homeBg(true));
    paint(ctx, P('htable', () => rect(W / 2 - 240, 540, 480, 20)), '#a8743a', 5);
    person(ctx, W / 2 - 180, 720, 1.2, { look: 'anna', t: S.t, sit: true, face: 1, smile: 0, mouth: S.mouth('anna'), lookX: 1, blinkSeed: 2 });
    person(ctx, W / 2 + 180, 720, 1.25, { look: 'paul', t: S.t, sit: true, face: -1, smile: 0.2, lookX: -1, blinkSeed: 1 });
    paint(ctx, P('htableF', () => rect(W / 2 - 230, 560, 460, 160)), '#c48a3a', 4);
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 120, 536); paint(ctx, P('tray', () => rect(-40, -8, 80, 10)), '#c0c4c8', 2); ctx.restore(); }
    const k = ease(seg(S.since(0), 8, 10)); ctx.save(); ctx.translate(lerp(W / 2 + 120, W / 2 - 60, k), 530); paint(ctx, P('disk', () => ell(0, 0, 16, 16, 20)), '#cfe8f4', 2); ctx.restore();
    return;
  }
  // her old bedroom: a little bed in the exact centre, and on it, herself at seven
  cam(ctx, S, 1.0, c === 2 ? 1.12 : 1.05, W / 2, 440);
  blit(ctx, bgOf('simbed', g => { room(g, { ...PAL.pink, bg: '#f6dce0' }, { floor: '#c98a8a' }); paint(g, cut(rect(W / 2 - 110, 110, 220, 180), 3), '#fbf6ea', 3); g.fillStyle = '#25305e'; g.fillRect(W / 2 - 96, 124, 192, 152); mirror(g, cc => { for (let i = 0; i < 3; i++) paint(cc, cut(star(150 + i * 70, 200 + (i % 2) * 40, 18, 8, 5), 4 + i), '#f6e0a0', 1); }); paint(g, cut(rrect(W / 2 - 220, 470, 440, 50, 14), 10), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 210, 520, 420, 90), 11), '#e7a2a4', 4); }));
  projector(ctx, W / 2 + 320, 520, 0.8, S.t); beam(ctx, W / 2 + 285, 505, W / 2, 470, 140, 0.12);
  holo(ctx, S, W / 2, 620, 1.15, { look: 'annak', t: S.t, sit: true, smile: 0.8, eyes: c === 2 ? 'happy' : 'open', mouth: S.mouth('annak'), aR: c === 2 ? 1.6 : 0.3, eR: 0.4, lookX: -1, blinkSeed: 7 }, c === 1 ? ease(seg(S.since(1), 3, 5)) : 1);
  const leave = c === 4 ? ease(seg(S.since(4), 6, 9)) : 0;
  person(ctx, lerp(W / 2 - 380, -150, leave), 720, 1.25, { look: 'anna', t: S.t, face: leave > 0 ? -1 : 1, walk: leave > 0 && leave < 1 ? S.t * 6 : null, eyes: c === 1 ? 'wide' : 'open', smile: c >= 3 ? -0.4 : -0.1, brows: c >= 3 ? 'sad' : undefined, mouth: S.mouth('anna'), lookX: 1, blinkSeed: 2 });
};
SC.reset = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 430);
  simRoom(ctx, S, { night: c >= 1 });
  // the clock: every two hours she starts again, the hands spinning round
  ctx.save(); ctx.translate(W / 2, 90); paint(ctx, P('rclock', () => ell(0, 0, 36, 36, 30)), '#fbf6ea', 3); const a = c === 0 ? S.since(0) * 2 : S.t * 0.05; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 26, -Math.cos(a) * 26); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a / 12) * 16, -Math.cos(a / 12) * 16); ctx.stroke(); ctx.restore();
  const flick = c === 0 ? (Math.floor(S.since(0) * 1.5) % 4) : -1;
  const appear = c === 0 ? 0.4 + 0.6 * Math.abs(Math.sin(S.since(0) * 2.3)) : 1;
  holo(ctx, S, W / 2 + 80, 720, 1.25, { look: 'annak', t: S.t, sit: c >= 1, smile: c === 5 ? 0.9 : 0.7, eyes: c === 5 ? 'happy' : 'open', mouth: S.mouth('annak'), aR: flick === 1 ? 2.2 : 0.4, eR: 0.3, lookX: 1, blinkSeed: 7 }, appear);
  person(ctx, W / 2 + 330, 720, 1.25, { look: 'paul', t: S.t, sit: c >= 1, face: -1, smile: c === 6 ? 0.5 : 0.7, eyes: c === 6 ? 'down' : 'open', mouth: S.mouth('paul'), lookX: -1, blinkSeed: 1 });
  if (c === 0) placard(ctx, W / 2, 150, 300, ['Playback', 'restarts every two hours'], PAL.yellow, ease(seg(S.since(0), 3, 4)));
};
SC.erin = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  // a small recording, played on a little screen in Anna's white room; the picture of the mother fills it
  blit(ctx, annaBg());
  paint(ctx, P('erinscr', () => rect(W / 2 - 300, 110, 600, 400)), '#2a2a32', 5);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 284, 126, 568, 368); ctx.clip();
  ctx.fillStyle = '#f6dce0'; ctx.fillRect(0, 0, W, H);
  person(ctx, W / 2, 820, 2.0, { look: 'erin', t: S.t, smile: c === 3 ? 0.5 : 0.2, brows: c === 1 || c === 3 ? 'sad' : undefined, eyes: 'open', mouth: S.mouth('erin'), shadow: false, blinkSeed: 3 });
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#000'; for (let y = 126; y < 494; y += 4) ctx.fillRect(W / 2 - 284, y, 568, 1.5); ctx.restore();
  ctx.restore();
  if (c === 2) {
    // a stencil: one outline traced over and over until the figure inside is gone
    const k = ease(seg(S.since(2), 1, 6));
    ctx.save(); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 2; for (let i = 0; i < Math.floor(k * 12); i++) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(W / 2 + Math.sin(i) * 2, 300 + Math.cos(i) * 2, 70, 90, 0, 0, TAU); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.globalAlpha = k * 0.85; ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.ellipse(W / 2, 300, 68, 88, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  person(ctx, W / 2 - 420, 720, 1.2, { look: 'anna', t: S.t, sit: true, face: 1, smile: -0.2, brows: 'sad', tear: c === 3 ? 0.8 : 0, eyes: c === 3 ? 'down' : 'open', lookX: 1, blinkSeed: 2 });
};
SC.last_sim = (ctx, S) => {
  // the study, empty but for a glowing Paul, asking
  ctx.fillStyle = '#1e2236'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.08, W / 2, 430);
  blit(ctx, studyBg()); tint(ctx, '#1e2236', 0.6);
  projector(ctx, W / 2 - 420, 560, 1.0, S.t); beam(ctx, W / 2 - 376, 542, W / 2, 470, 200, 0.14);
  holo(ctx, S, W / 2, 720, 1.3, { look: 'paul', t: S.t, smile: 0.5, eyes: 'open', mouth: S.mouth('paul'), lookX: Math.sin(S.t * 0.6), aR: 0.4, blinkSeed: 1 });
  placard(ctx, W / 2, 110, 300, ['Simulacrum', 'Paul Larimore'], PAL.lilac, ease(seg(S.t, 4, 5)));
};
