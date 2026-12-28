// The Man Who Ended History: a documentary in cut paper. Interviews framed dead centre, with name placards;
// the past shown as grey, silent paper; the stars as the last witness.
'use strict';
Object.assign(LOOKS, {
  akemi: { body: 'adult', skin: '#f2d3b1', hair: '#1c1614', hairStyle: 'long', top: '#4f6a8a', top2: '#3f5a7a', bottom: '#3a3a44', h: 0.94 },
  akemiY: { body: 'adult', skin: '#f2d3b1', hair: '#1c1614', hairStyle: 'long', top: '#e7a2a4', top2: '#d48a8e', bottom: '#3a3a44', h: 0.94 },
  evan: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'short', top: '#c48a3a', top2: '#b07a2a', bottom: '#3a3a44', glasses: true },
  evanT: { body: 'adult', skin: '#e6c4a6', hair: '#3a3434', hairStyle: 'short', top: '#5a5a62', top2: '#4a4a52', bottom: '#3a3a44', glasses: true },
  sam: { body: 'adult', skin: '#f6dcc8', hair: '#c48a3a', hairStyle: 'long', top: '#a8443e', top2: '#8a3a34', bottom: '#3a3a44', h: 0.94 },
  lillian: { body: 'adult', skin: '#efcca5', hair: '#b8b0a8', hairStyle: 'bun', top: '#6e5a9a', top2: '#5e4a8a', bottom: '#3a3a44', skirt: true, h: 0.92 },
  prof: { body: 'adult', skin: '#f2cfb6', hair: '#b9b2aa', hairStyle: 'dad', top: '#6a5a4a', top2: '#5a4a3a', bottom: '#4a4a52', glasses: true },
  amb: { body: 'adult', skin: '#efcca5', hair: '#3a3434', hairStyle: 'short', top: '#1e1e26', top2: '#121218', bottom: '#1e1e26' },
  host: { body: 'adult', skin: '#f6dcc8', hair: '#e0b45a', hairStyle: 'bouffant', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true, h: 0.95 },
  grandpaY: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'short', top: '#6a6a4a', top2: '#5a5a3a', bottom: '#6a6a4a', glasses: true, h: 1.04 },
  grandpaO: { body: 'adult', skin: '#efcdb6', hair: '#e0dcd6', hairStyle: 'short', top: '#8a8078', top2: '#7a7068', bottom: '#4a4a52', glasses: true, h: 0.96 },
  akemiKid: { body: 'kid5', skin: '#f2d3b1', hair: '#1c1614', hairStyle: 'bun', top: '#e7a2a4', bottom: '#3a3a44' },
  aunt: { body: 'adult', skin: '#d8c0a8', hair: '#3a3434', hairStyle: 'bun', top: '#9a9a9a', top2: '#8a8a8a', bottom: '#7a7a7a', skirt: true, h: 0.9 },
  girlP: { body: 'kid10', skin: '#d8c0a8', hair: '#3a3434', hairStyle: 'long', top: '#9a9a9a', bottom: '#7a7a7a' },
  crowd1: { body: 'adult', skin: '#efcca5', hair: '#3a3434', hairStyle: 'short', top: '#9fcab0', top2: '#86b096', bottom: '#4a4a52' },
  crowd2: { body: 'adult', skin: '#f6dcc8', hair: '#8a5a33', hairStyle: 'curly', top: '#f2d98a', top2: '#e0c47a', bottom: '#4a4a52', skirt: true, h: 0.94 },
});
function starfield(ctx, seed, n = 160, tw = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = 0.6 + r() * 1.8; ctx.fillStyle = `rgba(255,250,235,${0.4 + 0.6 * Math.abs(Math.sin(tw * 1.3 + i))})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); } }
function nightSky(ctx, S) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1226'); g.addColorStop(1, '#2a2448'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); starfield(ctx, 77, 180, S.t); }
// an interview frame: a pastel room, a chair dead centre, a lower-third placard
function interview(ctx, S, look, pal, name, role, who, o = {}) {
  blit(ctx, bgOf('int' + name, g => { room(g, pal, { floor: '#c4a46a' }); mirror(g, cc => { paint(cc, cut(rect(150, 180, 140, 200), 3), '#f6efe0', 2); paint(cc, cut(rect(162, 192, 116, 176), 4), pal.deep || '#8a8078', 1); }); paint(g, cut(rect(W / 2 - 70, 430, 140, 160), 9), '#8a5a35', 3); }));
  person(ctx, W / 2, 650, 1.25, { look, t: S.t, sit: true, smile: 0.1, mouth: S.mouth(who), blinkSeed: hashStr(name) % 97, ...o });
  placard(ctx, W / 2 - 360, 440, 240, [name, role], PAL.ice, ease(seg(S.since(0), 1, 2)));
}
function grey(ctx, a = 0.55) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = a; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// ---------- title ----------
SC.title_eh = (ctx, S) => {
  nightSky(ctx, S);
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'THE  MAN  WHO', W / 2, 200, 30, '#f6efe0', 'Jost', 'center', a(0.3), false, 12, '500');
  textCard(ctx, 'ENDED  HISTORY', W / 2, 270, 62, '#f6efe0', 'Jost', 'center', a(0.8), false, 14, '600');
  textCard(ctx, 'a documentary  ·  after a story by Ken Liu', W / 2, 324, 22, '#e7a2a4', 'EBGaramondI', 'center', a(1.6));
  ctx.save(); ctx.globalAlpha = a(2.2); ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const r = ((S.t * 30 + i * 60) % 240); ctx.globalAlpha = a(2.2) * (1 - r / 240); ctx.beginPath(); ctx.arc(W / 2, 520, r, 0, TAU); ctx.stroke(); } ctx.globalAlpha = a(2.2); ctx.fillStyle = '#7fb4c8'; ctx.beginPath(); ctx.arc(W / 2, 520, 18, 0, TAU); ctx.fill(); ctx.restore();
};
// ---------- prologue: the sphere of light ----------
SC.stars = (ctx, S) => {
  const c = S.cur;
  nightSky(ctx, S);
  cam(ctx, S, 1.0, 1.05, W / 2, 360);
  const ex = c === 0 ? W / 2 - 300 : W / 2;
  // the Earth, and its expanding shells of light carrying tiny scenes
  for (let i = 0; i < 6; i++) { const r = 40 + ((S.t * 25 + i * 70) % 420); ctx.save(); ctx.globalAlpha = 0.5 * (1 - r / 460); ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ex, 380, r, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(ex, 380); paint(ctx, P('earthb', () => ell(0, 0, 36, 36, 20)), '#7fb4c8', 2); paint(ctx, P('land', () => [[-20, -16], [4, -24], [16, -6], [-4, 10], [-18, 4]]), '#9fcab0', 1); ctx.restore();
  if (c === 0) { ctx.save(); ctx.translate(W / 2 + 320, 220); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); glow(ctx, 0, 0, 60, 'rgba(255,230,160,A)', 0.4); ctx.restore(); const k = ease(seg(S.since(0), 6, 10)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 120, 440); paint(ctx, P('yard', () => rect(-150, -10, 300, 100)), '#9fcab0', 2); person(ctx, -30, 70, 0.4, { look: 'akemiY', t: S.t, walk: S.t * 3, face: 1, shadow: false }); person(ctx, 30, 70, 0.4, { look: 'evan', t: S.t, walk: S.t * 3, face: 1, shadow: false }); ctx.restore(); placard(ctx, W / 2 + 120, 390, 160, ['Harvard Yard', '20 years ago'], PAL.yellow, k); }
  if (c === 1) { const scenes = ['a surrender', 'a castle', 'a poem', 'a first city']; scenes.forEach((t, i) => { const a = i / 4 * TAU + 0.6; textCard(ctx, t, W / 2 + Math.cos(a) * (120 + i * 60), 380 + Math.sin(a) * (110 + i * 50), 18, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(1), 1 + i, 2 + i))); }); }
  if (c === 2) { const k = ease(seg(S.since(2), 6, 9)); ctx.save(); ctx.globalAlpha = k * 0.9; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W * k * 0.5, H); ctx.fillRect(W - W * k * 0.5, 0, W, H); ctx.restore(); }
};
// ---------- part one ----------
SC.meet = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  if (c === 0 && S.since(0) < 9) {
    blit(ctx, bgOf('ehfield', g => { sky(g, [[0, '#bfe6f6'], [1, '#fbf6ea']]); hills(g, 420, 40, '#9fcab0', 6, 3); paint(g, cut(rect(-10, 500, W + 20, 240), 2), '#b0d4a0', 3); }));
    const k = ease(seg(S.since(0), 0, 6)); ctx.save(); ctx.translate(W / 2, 560); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-8, -200 * k, 16, 200 * k); ctx.restore();
    ctx.save(); ctx.translate(W / 2, 560 - 220 * k); ctx.scale(k, k); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.save(); ctx.translate(Math.cos(a) * 70, Math.sin(a) * 40); paint(ctx, P('plb' + i, () => ell(0, 0, 60, 46, 14 + i)), i % 2 ? '#b9a6d6' : '#d6c4ea', 2); ctx.restore(); } ctx.restore();
    person(ctx, W / 2 - 240, 660, 1.15, { look: 'grandpaO', t: S.t, face: 1, smile: 0.6, lookX: 1, blinkSeed: 61 }); person(ctx, W / 2 - 120, 660, 0.75, { look: 'akemiKid', t: S.t, face: -1, smile: 0.4, lookX: -1, blinkSeed: 62 });
    textCard(ctx, '桐', W / 2 + 260, 260, 70, '#6e5a9a', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(0), 3, 4)));
    return;
  }
  blit(ctx, bgOf('ehmixer', g => { room(g, PAL.pink, { floor: '#c4a46a' }); mirror(g, cc => { paint(cc, cut(rect(140, 130, 200, 260), 3), '#fbf6ea', 2); g.fillStyle = '#c8302a'; }); textCard(g, 'GRADUATE  SCHOOL  MIXER', W / 2, 150, 20, '#7a2a44', 'Jost', 'center', 1, false, 6, '600'); }));
  for (let i = 0; i < 4; i++) { const sd = i < 2 ? -1 : 1; person(ctx, W / 2 + sd * (420 + (i % 2) * 120), 650, 1.0, { look: i % 2 ? 'crowd1' : 'crowd2', t: S.t, face: -sd, smile: 0.3, blinkSeed: 63 + i }); }
  person(ctx, W / 2 - 110, 660, 1.15, { look: 'akemiY', t: S.t, face: 1, smile: c === 2 ? 0.8 : 0.4, mouth: 0, lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 110, 660, 1.2, { look: 'evan', t: S.t, face: -1, smile: 0.7, mouth: S.mouth('evan'), lookX: -1, blinkSeed: 3, hold: (cc, B) => paint(cc, P('ecup', () => rect(-B.shW - 30, B.shY + 70, 18, 24)), '#fbf6ea', 1) });
  if (c === 1) { const k = ease(seg(S.since(1), 0.5, 1.5)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 220); ctx.fillStyle = '#e0b45a'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-20, -40, 0, 0); ctx.quadraticCurveTo(20, -40, 60, 0); ctx.quadraticCurveTo(20, 10, 0, 30); ctx.quadraticCurveTo(-20, 10, -60, 0); ctx.fill(); ctx.restore(); }
  if (c === 2) { placard(ctx, W / 2 - 110, 300, 170, ['Akemi', 'physics'], PAL.pink, ease(seg(S.since(2), 1, 2))); placard(ctx, W / 2 + 110, 300, 170, ['Evan', 'history'], PAL.pink, ease(seg(S.since(2), 1.5, 2.5))); }
};
SC.lab_eh = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('ehlab', g => { room(g, PAL.mint, { floor: '#8a96a8' }); paint(g, cut(rect(W / 2 - 300, 110, 600, 280), 3), '#1e2648', 3); }));
  // the blackboard: pairs of dots, one flying away, one staying, joined by a thread
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 290, 120, 580, 260); ctx.clip();
  for (let i = 0; i < 5; i++) { const q = (S.t * 0.15 + i / 5) % 1; const x0 = W / 2 - 200 + i * 20, y0 = 330; const x1 = x0 + q * 420, y1 = y0 - q * 180; ctx.strokeStyle = 'rgba(159,240,255,0.35)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.arc(x0, y0 + Math.sin(S.t * 6 + i) * 4, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(x1, y1, 5, 0, TAU); ctx.fill(); }
  if (c === 1) ['wedding', 'first steps', 'birth'].forEach((t, i) => textCard(ctx, t, W / 2 + 160, 170 + i * 36, 18, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(1), 4 + i * 1.5, 5 + i * 1.5))));
  if (c === 2) { const k = ease(seg(S.since(2), 3, 6)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#1e2648'; ctx.fillRect(W / 2 - 290, 120, 580 * k, 260); ctx.restore(); textCard(ctx, 'ONCE  ONLY', W / 2, 260, 34, '#e7a2a4', 'Jost', 'center', k, false, 8, '600'); }
  ctx.restore();
  person(ctx, W / 2 - 240, 660, 1.2, { look: 'akemiY', t: S.t, face: 1, smile: c === 2 ? -0.2 : 0.4, mouth: S.mouth('akemi'), aR: c <= 1 ? 2.0 : 0.3, eR: 0.4, lookX: c === 3 ? 1 : 0, blinkSeed: 2 });
  person(ctx, W / 2 + 240, 660, 1.2, { look: 'evan', t: S.t, face: -1, smile: c === 3 ? 0.8 : 0.3, eyes: c === 3 ? 'wide' : 'open', mouth: S.mouth('evan'), aL: c === 3 ? 1.8 : 0.3, eL: 0.6, lookX: -1, blinkSeed: 3 });
};
// ---------- part two ----------
SC.field = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('ehharbin', g => { sky(g, [[0, '#c8ccd4'], [1, '#e6e2da']]); paint(g, cut(rect(-10, 470, W + 20, 270), 2), '#a8a496', 3); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(120,110,90,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * 34, 480); g.lineTo(i * 34 + 4, 460); g.stroke(); } paint(g, cut(rect(W / 2 - 200, 330, 400, 150), 3), '#8a8078', 3); for (let i = 0; i < 6; i++) paint(g, cut(rect(W / 2 - 180 + i * 64, 360, 34, 40), 10 + i), '#5a5460', 1); paint(g, cut([[W / 2 + 330, 480], [W / 2 + 360, 430], [W / 2 + 420, 450], [W / 2 + 450, 480]], 20), '#6a6460', 2); }));
  for (let i = 0; i < 30; i++) { const q = (S.t * 0.1 + i / 30) % 1; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc((i * 173) % W + Math.sin(S.t + i) * 10, q * H, 2, 0, TAU); ctx.fill(); }
  if (c <= 1) {
    person(ctx, W / 2, 650, 1.25, { look: 'sam', t: S.t, smile: -0.1, mouth: S.mouth('sam'), blinkSeed: 70, hold: (cc, B) => { cc.fillStyle = '#1e1e26'; cc.fillRect(B.shW - 4, B.shY + 40, 10, 30); cc.beginPath(); cc.arc(B.shW + 1, B.shY + 36, 9, 0, TAU); cc.fill(); } });
    ctx.save(); ctx.fillStyle = '#a8201a'; ctx.fillRect(40, 40, 110, 34); ctx.restore(); textCard(ctx, 'APAC  LIVE', 95, 63, 14, '#fbf6ea', 'Jost', 'center', 1, false, 3, '600');
    placard(ctx, W / 2 - 360, 440, 240, ['Samantha Paine', 'correspondent'], PAL.ice, ease(seg(S.since(0), 1, 2)));
    if (c === 1) placard(ctx, W / 2 + 330, 300, 200, ['the ruins', 'of Unit 731'], PAL.ice, ease(seg(S.since(1), 1, 2)));
    return;
  }
  person(ctx, W / 2, 650, 1.25, { look: 'evan', t: S.t, smile: -0.2, brows: 'sad', mouth: S.mouth('evan'), blinkSeed: 3 });
  placard(ctx, W / 2, 150, 240, ['Dr. Evan Wei', 'historian'], PAL.ice, ease(seg(S.since(2), 0.5, 1.5)));
  // protesters held back, symmetrical, quiet signs
  for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1, x = W / 2 + sd * (300 + (i % 3) * 110); person(ctx, x, 640, 0.85, { look: i % 2 ? 'crowd1' : 'crowd2', t: S.t, face: -sd, smile: -0.2, blinkSeed: 80 + i, aR: 2.6, eR: 0.2, hold: (cc, B) => paint(cc, P('sign' + (i % 2), () => rect(B.shW - 30, B.shY - 150, 70, 50)), i % 2 ? '#fbf6ea' : '#f2d98a', 1) }); }
};
SC.machine = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 0 ? 1.2 : 1.05, W / 2, 400);
  blit(ctx, bgOf('ehmach', g => { room(g, PAL.ice, { floor: '#c0c8d4' }); paint(g, cut(ell(W / 2, 400, 240, 220, 30), 3), '#e6eaf0', 4); paint(g, cut(ell(W / 2, 400, 110, 100, 24), 4), '#2a3448', 3); paint(g, cut(rect(W / 2 - 300, 470, 600, 40), 5), '#c0c8d4', 3); }));
  // light pouring out of the tunnel of the scanner
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 400, 160, 'rgba(160,220,255,A)', 0.3 + 0.1 * Math.sin(S.t * 2)); ctx.restore();
  for (let i = 0; i < 20; i++) { const q = (S.t * 0.4 + i / 20) % 1; ctx.fillStyle = `rgba(159,240,255,${1 - q})`; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(i * 2.4) * q * 260, 400 + Math.sin(i * 2.4) * q * 200, 2.5, 0, TAU); ctx.fill(); }
  if (c === 1) { const k = ease(seg(S.since(1), 1, 2)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 330, 260); ctx.rotate(0.05); paint(ctx, P('journal', () => rect(-90, -110, 180, 220)), '#fbf6ea', 3); textCard(ctx, 'NATURE', 0, -76, 22, '#a8201a', 'Jost', 'center', 1, false, 4, '600'); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#8a8078'; ctx.fillRect(-70, -40 + i * 20, 140 - (i % 2) * 30, 3); } ctx.restore(); textCard(ctx, '“ an illusion ”', W / 2 + 330, 430, 24, '#a8201a', 'EBGaramondI', 'center', ease(seg(S.since(1), 3, 4))); }
  person(ctx, W / 2 - 380, 660, 1.2, { look: 'akemi', t: S.t, face: 1, smile: c === 1 ? -0.4 : 0, brows: c === 1 ? 'sad' : null, mouth: S.mouth('akemi'), lookX: 1, blinkSeed: 2 });
  if (c === 2) { // the line of relatives, each going in once
    for (let i = 0; i < 5; i++) person(ctx, W / 2 + 200 + i * 90, 660, 0.95, { look: ['lillian', 'crowd1', 'grandpaO', 'crowd2', 'prof'][i], t: S.t, face: -1, smile: -0.2, brows: 'sad', blinkSeed: 90 + i }); }
};
SC.witness = (ctx, S) => {
  const c = S.cur;
  if (c === 1) {
    // the memory: grey cut paper, two cells side by side, a hand through the bars, a song
    ctx.fillStyle = '#4a4850'; ctx.fillRect(0, 0, W, H);
    cam(ctx, S, 1.0, 1.08, W / 2, 400);
    paint(ctx, P('cellwall', () => rect(60, 120, W - 120, 470)), '#6a6870', 3);
    paint(ctx, P('cellfloor', () => rect(60, 590, W - 120, 80)), '#5a5860', 2);
    person(ctx, W / 2 - 160, 650, 1.1, { look: 'aunt', t: S.t, sit: true, face: 1, smile: 0.2, eyes: S.since(1) > 6 ? 'closed' : 'open', mouth: S.since(1) > 6 ? Math.abs(Math.sin(S.t * 3)) * 0.5 : 0, aR: 1.5, eR: 0.1, lookX: 1, blinkSeed: 100 });
    person(ctx, W / 2 + 170, 650, 0.95, { look: 'girlP', t: S.t, sit: true, face: -1, smile: S.since(1) > 8 ? 0.1 : -0.5, brows: 'sad', tear: S.since(1) < 8 ? 0.5 : 0, aL: 1.5, eL: 0.1, lookX: -1, blinkSeed: 101 });
    ctx.fillStyle = '#2a2830'; for (let i = 0; i < 9; i++) ctx.fillRect(W / 2 - 4 + (i - 4) * 4, 120, 6, 470);
    ctx.fillRect(W / 2 - 6, 120, 12, 470);
    grey(ctx, 0.7);
    if (S.since(1) > 6) for (let i = 0; i < 6; i++) { const q = (S.t * 0.25 + i / 6) % 1; textCard(ctx, i % 2 ? '♪' : '♫', W / 2 - 60 + (i % 3) * 50, 420 - q * 220, 24, '#f6e0a0', 'Jost', 'center', (1 - q) * 0.9); }
    return;
  }
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  interview(ctx, S, 'lillian', PAL.lilac, 'Lillian Chang', 'whose aunt was lost', 'lillian', { smile: c === 2 ? -0.2 : -0.1, brows: 'sad', tear: c === 2 ? 0.5 : 0, eyes: c === 2 && S.since(2) > 8 ? 'closed' : 'open' });
  if (c === 0) { ctx.save(); ctx.translate(W / 2 + 300, 330); paint(ctx, P('photo', () => rect(-60, -76, 120, 152)), '#fbf6ea', 2); ctx.restore(); mono(ctx, '#8a8078', cc => person(cc, W / 2 + 300, 390, 0.44, { look: 'aunt', t: S.t, shadow: false, smile: 0.3 }), 0); }
  if (c === 2) { const k = ease(seg(S.since(2), 6, 9)); placard(ctx, W / 2 + 330, 300, 200, ['remembered'], PAL.lilac, k); }
};
// ---------- part three ----------
SC.argue_eh = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.04, W / 2, 400);
    interview(ctx, S, 'prof', PAL.yellow, 'Prof. Archibald Ezary', 'law professor', 'prof', { smile: 0.1 });
    // a map split by a dotted line, two flags tugging at it
    const k = ease(seg(S.since(0), 4, 6)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 320, 300); paint(ctx, P('mapeh', () => rect(-110, -90, 220, 180)), '#f6efe0', 2); ctx.strokeStyle = '#a8201a'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -90 + Math.sin(S.t * 2) * 6); ctx.lineTo(0, 90); ctx.stroke(); ctx.setLineDash([]); textCard(ctx, '1940 ?', 0, 6, 28, '#3a3030', 'Jost', 'center', 1, false, 4, '600'); ctx.restore();
    return;
  }
  if (c === 1 || c === 2) {
    // street interviews: two boxes, side by side, symmetrical, each with a microphone
    ctx.fillStyle = '#2a2430'; ctx.fillRect(0, 0, W, H);
    for (const [i, lk, pal] of [[0, 'crowd2', PAL.mint], [1, 'crowd1', PAL.salmon]]) { const x0 = 80 + i * 580; ctx.save(); ctx.beginPath(); ctx.rect(x0, 80, 540, 520); ctx.clip(); ctx.fillStyle = pal.bg; ctx.fillRect(x0, 80, 540, 520); person(ctx, x0 + 270, 640, 1.15, { look: lk, t: S.t, smile: -0.2, mouth: (c === 1 && i === 0) ? S.mouth('voice1') : (c === 2 && i === 1) ? S.mouth('voice2') : 0, blinkSeed: 110 + i }); ctx.restore(); ctx.save(); ctx.globalAlpha = (c === 1 && i === 1) || (c === 2 && i === 0) ? 0.5 : 0; ctx.fillStyle = '#2a2430'; ctx.fillRect(x0, 80, 540, 520); ctx.restore(); }
    return;
  }
  // the TV debate: a studio, host centre, guests at symmetrical desks
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, bgOf('ehtv', g => { g.fillStyle = '#1e2648'; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2a3458' : '#243052'; g.fillRect(i * 92, 0, 92, H); } textCard(g, 'CROSS – TALK', W / 2, 130, 44, '#f2c84a', 'Jost', 'center', 1, false, 12, '600'); paint(g, cut(rect(-10, 520, W + 20, 220), 2), '#3a4468', 3); }));
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 80 + i * 160, 60, 80, 'rgba(255,220,120,A)', 0.15 + 0.1 * Math.sin(S.t * 3 + i)); ctx.restore(); }
  person(ctx, W / 2 - 330, 650, 1.15, { look: 'amb', t: S.t, sit: true, face: 1, smile: -0.2, mouth: S.mouth('amb'), lookX: 1, blinkSeed: 120 });
  person(ctx, W / 2, 650, 1.1, { look: 'host', t: S.t, sit: true, smile: 0.8, mouth: S.mouth('host'), blinkSeed: 121 });
  person(ctx, W / 2 + 330, 650, 1.2, { look: 'evanT', t: S.t, sit: true, face: -1, smile: c === 5 ? -0.5 : -0.2, brows: c === 5 ? 'sad' : null, mouth: S.mouth('evan'), aL: c === 5 ? 1.6 : 0.3, eL: 0.6, lookX: -1, blinkSeed: 3 });
  mirror(ctx, cc => paint(cc, P('tvdesk', () => rect(W / 2 - 440, 520, 220, 130)), '#c8302a', 3));
  paint(ctx, P('tvdeskc', () => rect(W / 2 - 90, 540, 180, 110)), '#f2c84a', 3);
  if (c === 3) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, q = (S.t * 0.8 + i * 0.1) % 1; ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = ['#f2c84a', '#e7a2a4', '#9ff0ff'][i % 3]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * q * 80, 230 + Math.sin(a) * q * 60); ctx.lineTo(W / 2 + Math.cos(a) * (q * 80 + 14), 230 + Math.sin(a) * (q * 60 + 10)); ctx.stroke(); ctx.restore(); } }
  if (c === 4) placard(ctx, W / 2 - 330, 300, 220, ['Ambassador Yoshida', 'Japan'], PAL.ice, ease(seg(S.since(4), 0.5, 1.5)));
};
SC.tired = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 3) {
    blit(ctx, bgOf('ehsorghum', g => { sky(g, [[0, '#f6c8a0'], [1, '#fbe6c8']]); g.fillStyle = '#f6a85a'; g.beginPath(); g.arc(W / 2, 360, 90, 0, TAU); g.fill(); paint(g, cut(rect(-10, 380, W + 20, 360), 2), '#a8443e', 3); for (let r = 0; r < 5; r++) for (let i = 0; i < 30; i++) { g.fillStyle = r % 2 ? '#8a2a24' : '#c8584a'; g.beginPath(); g.ellipse(i * 46 + (r % 2) * 23, 420 + r * 60, 10, 18, 0, 0, TAU); g.fill(); } }));
    const px = lerp(-200, W + 200, seg(S.since(3), 0, 14)); ctx.save(); ctx.translate(px, 180); paint(ctx, P('plane', () => [[-60, 0], [50, -6], [70, 0], [50, 6]]), '#fbf6ea', 2); paint(ctx, P('wing', () => [[-10, 0], [10, -40], [24, -40], [14, 0], [24, 40], [10, 40]]), '#e6e2da', 2); ctx.restore();
    for (let i = 0; i < 40; i++) { const q = (S.t * 0.3 + i / 40) % 1; ctx.fillStyle = `rgba(90,80,80,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(px - 40 - i * 12 + Math.sin(S.t + i) * 10, 200 + q * 200, 2, 0, TAU); ctx.fill(); }
    return;
  }
  blit(ctx, bgOf('ehhome', g => { room(g, PAL.ice, { floor: '#c4a46a' }); paint(g, cut(rect(W / 2 - 140, 130, 280, 200), 3), '#1e2648', 3); for (let i = 0; i < 12; i++) { g.fillStyle = '#f6efe0'; g.beginPath(); g.arc(W / 2 - 120 + (i * 53) % 240, 150 + (i * 37) % 160, 1.5, 0, TAU); g.fill(); } }));
  tint(ctx, '#1e1a3a', 0.25);
  // newspapers piling up, letters
  for (let i = 0; i < (c === 0 ? Math.min(8, Math.floor(S.since(0) * 0.8)) : 8); i++) { ctx.save(); ctx.translate(W / 2 + 330 + (i % 3) * 20 - 20, 600 - i * 12); ctx.rotate((i % 3 - 1) * 0.08); paint(ctx, P('np' + (i % 3), () => rect(-80, -8, 160, 14)), i % 2 ? '#fbf6ea' : '#e6e2da', 1); ctx.restore(); }
  if (c === 0) ['LIES?', 'FAKE!', 'DREAMS'].forEach((t, i) => textCard(ctx, t, W / 2 + 330, 440 - i * 40, 20, '#a8201a', 'Jost', 'center', ease(seg(S.since(0), 2 + i * 2, 3 + i * 2)), false, 4, '600'));
  if (c === 1) { const k = ease(seg(S.since(1), 1, 3)); placard(ctx, W / 2, 380, 300, ['Time Travel Moratorium', 'all machines stopped'], PAL.salmon, k); }
  paint(ctx, P('ehsofa', () => rect(W / 2 - 220, 520, 300, 70)), '#7a6a9a', 3);
  person(ctx, W / 2 - 160, 660, 1.2, { look: 'akemi', t: S.t, sit: true, face: 1, smile: -0.2, brows: 'sad', mouth: S.mouth('akemi'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 20, 660, 1.2, { look: 'evanT', t: S.t, sit: true, face: -1, smile: -0.6, brows: 'sad', eyes: c === 2 ? 'down' : 'open', tear: c === 2 ? 0.6 : 0, mouth: S.mouth('evan'), lookX: -1, blinkSeed: 3 });
};
// ---------- part four ----------
SC.grandpa = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 0) {
    blit(ctx, bgOf('ehgrhome', g => { room(g, PAL.lilac, { floor: '#c4a46a' }); mirror(g, cc => paint(cc, cut(rect(150, 200, 150, 200), 3), '#fbf6ea', 2)); paint(g, cut(rect(W / 2 - 160, 500, 320, 20), 9), '#8a5a35', 3); }));
    paint(ctx, P('ehtab', () => rect(W / 2 - 150, 518, 300, 100)), '#a8703a', 3);
    person(ctx, W / 2 - 200, 660, 1.15, { look: 'grandpaO', t: S.t, sit: true, face: 1, smile: 0.6, lookX: 1, blinkSeed: 61 });
    person(ctx, W / 2 + 190, 660, 0.8, { look: 'akemiKid', t: S.t, sit: true, face: -1, smile: 0.7, lookX: -1, blinkSeed: 62 });
    const k = ease(seg(S.since(0), 2, 6)); ctx.save(); ctx.translate(W / 2, 490); ctx.scale(0.5 + k * 0.5, 0.5 + k * 0.5); crane(ctx, 0, 0, 1.2, { flap: S.t * 2 }); ctx.restore();
    return;
  }
  // 1941: the office, in grey cut paper; Akemi watches, in colour, from the doorway
  blit(ctx, bgOf('eh1941', g => { room(g, { bg: '#c8c4bc', mid: '#a8a49c', deep: '#6a665e', accent: '#d6d2ca', ink: '#3a3834', floor: '#a8a496' }, { floor: '#a8a496' }); paint(g, cut(rect(W / 2 - 90, 130, 180, 220), 3), '#d6dade', 3); for (let i = 0; i < 3; i++) { g.fillStyle = '#e0b45a'; g.fillRect(W / 2 - 80 + i * 60, 150, 40, 180); } paint(g, cut(rect(W / 2 - 240, 470, 480, 20), 9), '#6a5a4a', 3); }));
  paint(ctx, P('ehdesk', () => rect(W / 2 - 230, 488, 460, 120)), '#7a6a5a', 3);
  const writing = c <= 2 || (c === 3 && S.since(3) < 6);
  if (writing) person(ctx, W / 2, 650, 1.25, { look: 'grandpaY', t: S.t, sit: true, smile: c === 2 ? 0.5 : 0.2, eyes: 'down', mouth: S.mouth('grandpa'), aR: 1.2 + Math.sin(S.t * 5) * 0.05, eR: 1.4, blinkSeed: 130 });
  else { const k = ease(seg(S.since(3), 6, 10)); person(ctx, lerp(W / 2, W + 200, k), 660, 1.25, { look: 'grandpaY', t: S.t, face: 1, walk: S.t * 3, smile: 0, blinkSeed: 130 }); }
  grey(ctx, 0.8);
  if (c >= 2 && writing) { ctx.save(); ctx.translate(W / 2, 470); paint(ctx, P('ltr', () => rect(-60, -12, 120, 20)), '#fbf6ea', 1); ctx.restore(); }
  if (c === 2) textCard(ctx, '直子', W / 2 + 300, 280, 40, '#3a3030', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(2), 4, 5)));
  ctx.save(); ctx.globalAlpha = 0.85; person(ctx, W / 2 - 440, 660, 1.15, { look: 'akemi', t: S.t, face: 1, smile: c >= 3 ? -0.5 : -0.1, brows: c >= 3 ? 'sad' : null, tear: c >= 4 ? 0.5 : 0, eyes: c === 5 ? 'down' : 'open', mouth: S.mouth('akemi'), lookX: 1, blinkSeed: 2 }); ctx.restore();
  if (c === 1) placard(ctx, W / 2 + 330, 250, 200, ['July 9, 1941', 'Pingfang'], PAL.ice, ease(seg(S.since(1), 1, 2)));
  if (c === 4) { const k = ease(seg(S.since(4), 2, 4)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 120, 300); crane(ctx, 0, 0, 1.4, { flap: S.t * 2 }); ctx.restore(); }
};
SC.stars_end = (ctx, S) => {
  const c = S.cur;
  nightSky(ctx, S);
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  for (let i = 0; i < 7; i++) { const r = 40 + ((S.t * 22 + i * 64) % 460); ctx.save(); ctx.globalAlpha = 0.45 * (1 - r / 500); ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, 520, r, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(W / 2, 520); paint(ctx, P('earthb', () => ell(0, 0, 36, 36, 20)), '#7fb4c8', 2); paint(ctx, P('land', () => [[-20, -16], [4, -24], [16, -6], [-4, 10], [-18, 4]]), '#9fcab0', 1); ctx.restore();
  if (c === 1) { // the singing aunt, tiny, riding a shell of light outward
    const r = 120 + seg(S.since(1), 0, 14) * 260; ctx.save(); ctx.globalAlpha = 0.9; mono(ctx, '#f6e0a0', cc => { person(cc, W / 2 - 30, 520 - r, 0.3, { look: 'aunt', t: S.t, sit: true, shadow: false }); person(cc, W / 2 + 20, 520 - r, 0.26, { look: 'girlP', t: S.t, sit: true, shadow: false }); }, 0); ctx.restore(); }
  if (c === 2) { const k = ease(seg(S.since(2), 4, 8)); person(ctx, W / 2 + 300, 640, 0.95, { look: 'akemi', t: S.t, smile: 0.3, eyes: 'open', lookX: 0, blinkSeed: 2, mouth: S.mouth('akemi') }); ctx.save(); ctx.globalAlpha = k; textCard(ctx, 'tell them', W / 2, 140, 30, '#f6efe0', 'EBGaramondI', 'center', 1); ctx.restore(); }
};
