// The Paper Menagerie, retold as a storybook cinema: a dollhouse family, frontal and symmetrical,
// every room a little stage. Laohu and the menagerie come from the core puppets.
'use strict';
Object.assign(LOOKS, {
  grandmaV: { body: 'adult', skin: '#e9c49c', hair: '#3a3036', hairStyle: 'bun', top: '#3f6a8a', top2: '#2f5a7a', bottom: '#2f3a4a', h: 0.94 },
  grandpaV: { body: 'adult', skin: '#e2b88e', hair: '#2a2420', hairStyle: 'short', top: '#4f6a4a', top2: '#3f5a3a', bottom: '#2f3a2a' },
  momGirl: { body: 'kid10', skin: '#efcca5', hair: '#1c1820', hairStyle: 'long', top: '#c5544a', top2: '#a8433b', bottom: '#3a3a5a' },
});
const MOM_PAL = { bg: '#f6e2c4', mid: '#e9b49a', deep: '#a8443e', accent: '#7fb0a0', ink: '#4a2a24', floor: '#c4906a' };
function jackLook(id) { const n = +String(id).replace(/\D/g, '') || 0; return n <= 9 ? 'jack5' : n <= 18 ? 'jack10' : n === 19 ? 'jackTeen' : 'jack'; }
function shelfSquares(g, x, y, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = ['#c8302a', '#2f7a4a', '#f2d98a', '#5a7ac8'][i % 4]; g.fillRect(x - 60 + r() * 6, y - i * 7, 120, 6); } }
// ---------- sets ----------
function kitchenBg(key = 'pmkitchen', pal = MOM_PAL) {
  return bgOf(key, g => {
    room(g, pal, { floor: pal.floor });
    // a window in the centre, two tall cupboards either side, the fridge stage-right with the paper on top
    paint(g, cut(rect(W / 2 - 130, 110, 260, 200), 3), '#fbf6ea', 4); g.fillStyle = key === 'pmkitchenN' ? '#25305e' : '#bfe6f6'; g.fillRect(W / 2 - 114, 126, 228, 168);
    g.fillStyle = '#fbf6ea'; g.fillRect(W / 2 - 3, 126, 6, 168); g.fillRect(W / 2 - 114, 207, 228, 6);
    mirror(g, c => { paint(c, cut(rect(140, 110, 170, 300), 5), shade(pal.accent, -0.1), 3); paint(c, cut(rect(150, 120, 70, 280), 6), pal.accent, 1); paint(c, cut(rect(230, 120, 70, 280), 7), pal.accent, 1); c.fillStyle = '#fbf6ea'; c.fillRect(210, 250, 6, 30); c.fillRect(234, 250, 6, 30); });
    // stove centre-left and sink centre-right, both on one long counter
    paint(g, cut(rect(330, 400, 620, 24), 8), '#fbf6ea', 3); paint(g, cut(rect(340, 424, 600, 140), 9), shade(pal.accent, -0.18), 3);
    for (let i = 0; i < 4; i++) { paint(g, cut(rect(360 + i * 150, 440, 120, 110), 30 + i), pal.accent, 1); }
    if (key === 'pmkitchenN') { g.fillStyle = 'rgba(20,24,50,0.35)'; g.fillRect(0, 0, W, H); }
  });
}
function livingBg(key = 'pmliving', pal = PAL.mint) {
  return bgOf(key, g => {
    room(g, pal, { floor: pal.floor });
    // a sofa dead centre, a framed picture above, two lamps, two windows
    paint(g, cut(rect(W / 2 - 90, 120, 180, 130), 3), '#c48a3a', 4); g.fillStyle = '#f6e0a0'; g.fillRect(W / 2 - 76, 134, 152, 102); g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(W / 2, 150); g.lineTo(W / 2 + 26, 185); g.lineTo(W / 2, 220); g.lineTo(W / 2 - 26, 185); g.fill(); g.strokeStyle = '#6a3a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 220); g.quadraticCurveTo(W / 2 + 20, 228, W / 2 + 6, 236); g.stroke();
    mirror(g, c => { paint(c, cut(rect(130, 120, 170, 220), 4), '#fbf6ea', 3); c.fillStyle = '#bfe6f6'; c.fillRect(144, 134, 142, 192); c.fillStyle = '#fbf6ea'; c.fillRect(212, 134, 6, 192); paint(c, cut(rect(380, 300, 14, 220), 5), '#8a5a35', 2); paint(c, cut([[350, 300], [424, 300], [404, 250], [370, 250]], 6), '#f2d98a', 2); });
    paint(g, cut(rrect(W / 2 - 230, 360, 460, 130, 30), 10), pal.deep, 4); paint(g, cut(rect(W / 2 - 200, 420, 400, 70), 11), shade(pal.deep, 0.15), 2);
    paint(g, cut(rect(W / 2 - 300, 560, 600, 20), 12), '#c48a3a', 3);
  });
}
function bedroomBg(key = 'pmbed', pal = PAL.ice, night = true) {
  return bgOf(key, g => {
    room(g, pal, { floor: pal.floor });
    paint(g, cut(rect(W / 2 - 110, 100, 220, 180), 3), '#fbf6ea', 4); g.fillStyle = night ? '#25305e' : '#bfe6f6'; g.fillRect(W / 2 - 96, 114, 192, 152);
    if (night) { g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(W / 2 + 40, 160, 20, 0, TAU); g.fill(); }
    paint(g, cut(rrect(W / 2 - 220, 380, 440, 40, 12), 10), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 210, 420, 420, 150), 11), pal.mid, 4);
    mirror(g, c => paint(c, cut(rect(W / 2 - 360, 450, 110, 120), 12), '#8a5a35', 3));
    if (night) { g.fillStyle = 'rgba(20,24,50,0.3)'; g.fillRect(0, 0, W, H); }
  });
}
function shoebox(ctx, x, y, s, lid = 1, tape = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('shoeb', () => rect(-70, -50, 140, 50)), '#c48a5a', 3);
  ctx.save(); ctx.translate(-70, -50); ctx.rotate(-(1 - lid) * 1.9); paint(ctx, P('shoel', () => rect(-4, -12, 148, 14)), '#a8703a', 3); ctx.restore();
  if (tape && lid >= 1) { ctx.fillStyle = 'rgba(240,225,170,0.8)'; ctx.fillRect(-12, -62, 24, 62); }
  ctx.restore();
}
function paperSq(ctx, x, y, s, rot, letter = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = letter ? TEX.letter : TEX.wrap; ctx.strokeStyle = 'rgba(60,40,30,0.4)'; ctx.lineWidth = 1.5; ctx.fillRect(-50, -50, 100, 100); ctx.strokeRect(-50, -50, 100, 100);
  ctx.restore();
}
function knight(ctx, x, y, s, lit, broken = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (broken > 0) ctx.rotate(broken * 1.5);
  paint(ctx, P('kbody', () => rrect(-16, -70, 32, 50, 6)), '#9aa6b8', 2); paint(ctx, P('khead', () => ell(0, -82, 14, 14, 20)), '#c0c8d4', 2);
  ctx.fillStyle = '#2a2a32'; ctx.fillRect(-8, -86, 16, 4);
  paint(ctx, P('klegs', () => [[-14, -20], [-4, -20], [-4, 0], [-14, 0]]), '#6a7688', 1); paint(ctx, P('klegs2', () => [[4, -20], [14, -20], [14, 0], [4, 0]]), '#6a7688', 1);
  if (broken < 0.5) { ctx.save(); ctx.translate(18, -50); ctx.rotate(-0.8); ctx.fillStyle = lit ? '#9ff0ff' : '#5a8aa0'; ctx.fillRect(-3, -60, 6, 60); if (lit) { ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, -30, 40, 'rgba(120,230,255,A)', 0.5 + 0.2 * Math.sin(t * 9)); } ctx.restore(); }
  ctx.restore();
}
function laohu(ctx, x, y, s, S, o = {}) { tiger(ctx, x, y, s, { t: S.t, ...o }); }
// ---------- titles ----------
SC.title_pm = (ctx, S) => {
  ctx.fillStyle = PAL.salmon.bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = PAL.salmon.deep; ctx.lineWidth = 4; ctx.strokeRect(80, 70, W - 160, H - 140); ctx.restore();
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'THE  PAPER  MENAGERIE', W / 2, 190, 60, PAL.salmon.ink, 'Jost', 'center', a(0.4), false, 12, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 252, 26, PAL.salmon.deep, 'EBGaramondI', 'center', a(1.2));
  // the menagerie in a row, like a museum shelf, Laohu in the very middle
  paint(ctx, P('tshelf', () => rect(W / 2 - 360, 520, 720, 16)), '#a8703a', 3);
  ctx.save(); ctx.globalAlpha = a(2); goat(ctx, W / 2 - 270, 520, 0.9, {}); deer(ctx, W / 2 - 140, 520, 0.9, {}); buffalo(ctx, W / 2 + 150, 520, 0.8, { face: -1 }); ctx.restore();
  laohu(ctx, W / 2, 520, 1.5, S, { tail: 1, crouch: 0.2 });
  ctx.save(); ctx.globalAlpha = a(2.4); shark(ctx, W / 2 + 290, 470, 0.6, { t: S.t, face: -1 }); ctx.restore();
  textCard(ctx, '老虎', W / 2, 600, 34, PAL.salmon.deep, 'MaShan', 'center', a(3));
};
// ---------- ONE ----------
SC.night_house = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  blit(ctx, bgOf('pmhouse', g => {
    g.fillStyle = '#25305e'; g.fillRect(0, 0, W, H); const r = rng(4); g.fillStyle = '#f6e0a0'; for (let i = 0; i < 60; i++) g.fillRect(r() * W, r() * 300, 2, 2);
    g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(W / 2, 90, 34, 0, TAU); g.fill();
    paint(g, cut(rect(-10, 560, W + 20, 170), 2), '#3f6a4a', 4);
    paint(g, cut([[W / 2 - 260, 290], [W / 2, 150], [W / 2 + 260, 290]], 3), '#a8443e', 4);
    paint(g, cut(rect(W / 2 - 230, 290, 460, 280), 4), '#f2d98a', 4);
    mirror(g, c => { paint(c, cut(rect(W / 2 - 190, 330, 100, 90), 5), '#fbf6ea', 2); c.fillStyle = '#3a3a5a'; c.fillRect(W / 2 - 182, 338, 84, 74); paint(c, cut(rect(W / 2 - 400, 420, 60, 150), 6), '#2f5a3a', 3); paint(c, cut(ell(W / 2 - 370, 420, 70, 90, 20), 7), '#2f5a3a', 3); });
    paint(g, cut(rect(W / 2 - 40, 460, 80, 110), 8), '#8a5a35', 3);
    paint(g, cut(rect(W / 2 - 50, 200, 100, 80), 9), '#fbf6ea', 2);
  }));
  // the one lit window, upstairs, where Jack is crying
  ctx.save(); ctx.fillStyle = `rgba(255,214,140,${0.85 + 0.1 * Math.sin(S.t * 2)})`; ctx.fillRect(W / 2 - 42, 208, 84, 64); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 240, 120, 'rgba(255,200,120,A)', 0.35); ctx.restore();
  for (let i = 0; i < 3; i++) { const q = (S.t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; textCard(ctx, 'wah', W / 2 + 70 + q * 50, 220 - q * 60, 18, '#f6e0a0', 'EBGaramondI', 'center', 1); ctx.restore(); }
  placard(ctx, W / 2, 610, 300, ['Connecticut', 'a small yellow house'], PAL.yellow, ease(seg(S.t, 2, 3)));
};
SC.kitchen_night = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  blit(ctx, kitchenBg('pmkitchenN'));
  // the fridge, stage right, and the tall stack of saved wrapping paper on top
  paint(ctx, P('fridge', () => rrect(W - 330, 200, 150, 360, 10)), '#fbf6ea', 4); ctx.fillStyle = '#c0c4c8'; ctx.fillRect(W - 200, 300, 6, 60);
  const sk = c === 1 ? ease(seg(S.since(1), 1, 3)) : 0; ctx.save(); ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#c8302a', '#2f7a4a', '#f2d98a', '#5a7ac8'][i % 4]; ctx.fillRect(W - 320 + (i % 2) * 4, 192 - i * 9, 130, 8); } ctx.restore();
  if (c === 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W - 255, 150, 90, 'rgba(255,230,160,A)', 0.4 * sk); ctx.restore(); placard(ctx, W - 255, 100, 200, ['Wrapping paper', 'never torn'], PAL.salmon, sk); }
  paint(ctx, P('ktable', () => rect(W / 2 - 200, 470, 400, 20)), '#8a5a35', 3); paint(ctx, P('ktablel', () => rect(W / 2 - 180, 490, 20, 80)), '#6a3a2a', 2); paint(ctx, P('ktabler', () => rect(W / 2 + 160, 490, 20, 80)), '#6a3a2a', 2);
  const walk = c === 0 ? ease(seg(S.since(0), 2, 6)) : 1;
  person(ctx, lerp(W / 2 - 520, W / 2 + 80, walk), 640, 1.15, { look: 'mom', t: S.t, face: -1, walk: walk < 1 ? S.t * 5 : null, smile: 0.2, aR: 1.5, eR: 1.6, aL: 1.4, eL: 1.7, blinkSeed: 2, hold: (cc, B) => person(cc, B.shW - 6, B.shY + 130, 0.5, { look: 'jack5', t: S.t, eyes: 'closed', smile: -0.4, tear: 0.7, shadow: false }) });
  if (c === 0) { ctx.save(); ctx.globalAlpha = 1 - ease(seg(S.since(0), 0, 3)); person(ctx, W / 2 - 400, 640, 1.2, { look: 'dad', t: S.t, face: -1, walk: S.t * 4, smile: -0.2, brows: 'sad', blinkSeed: 5 }); ctx.restore(); }
};
SC.fold = (ctx, S) => {
  const c = S.cur;
  // overhead, perfectly centred: the table, two hands, one square of paper
  ctx.fillStyle = '#e9b49a'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.12, W / 2, 330);
  paint(ctx, P('ftable', () => rect(W / 2 - 400, 80, 800, 520)), '#c48a5a', 4); ctx.strokeStyle = 'rgba(90,50,30,0.25)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 400, 110 + i * 56); ctx.lineTo(W / 2 + 400, 110 + i * 56); ctx.stroke(); }
  const k = c === 1 ? seg(S.since(1), 0, 6) : c > 1 ? 1 : 0;
  const s = lerp(1.6, 0.5, k), rot = k * 6 + Math.sin(S.t * 4) * 0.1 * (k > 0 && k < 1);
  paperSq(ctx, W / 2, 330, s, rot);
  for (const sd of [-1, 1]) { const hx = W / 2 + sd * lerp(120, 50, k) + Math.sin(S.t * 6 + sd) * 8 * (k > 0 && k < 1), hy = 380; ctx.save(); ctx.translate(hx, hy); paint(ctx, P('fhand2' + sd, () => ell(0, 0, 40, 26, 20)), '#efcca5', 3); paint(ctx, P('fcuff' + sd, () => rect(sd * 30 - 20, -24, 40, 48)), '#c5544a', 2); ctx.restore(); }
  if (c === 0) textCard(ctx, '看，看。', W / 2, 160, 44, '#6a3a2a', 'MaShan', 'center', ease(seg(S.since(0), 0.3, 1)));
  if (c === 2) { const b = seg(S.since(2), 1, 3); for (let i = 0; i < 5; i++) { const q = (b + i / 5) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.6 * (b > 0 && b < 1); ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, 330, 40 + q * 80, 0, TAU); ctx.stroke(); ctx.restore(); } }
};
SC.tiger_born = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, kitchenBg('pmkitchenN'));
  paint(ctx, P('ktable2', () => rect(W / 2 - 300, 470, 600, 22)), '#8a5a35', 3); paint(ctx, P('ktable2f', () => rect(W / 2 - 290, 492, 580, 170)), '#a8703a', 3);
  person(ctx, W / 2 - 300, 640, 1.2, { look: 'mom', t: S.t, sit: true, face: 1, smile: 0.5, mouth: S.mouth('mom'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 300, 640, 1.15, { look: 'jack5', t: S.t, sit: true, face: -1, smile: c >= 3 ? 1 : c === 0 ? 0 : 0.5, eyes: c >= 3 ? 'closed' : 'wide', tear: c === 0 ? 0.4 : 0, aR: c === 2 ? 1.4 : 0.4, eR: 0.4, lookX: -1, blinkSeed: 3 });
  // Laohu on the table, centre stage
  const pounce = c === 2 ? seg(S.since(2), 2, 3) : 0;
  laohu(ctx, W / 2 + pounce * 120, 470 - Math.sin(pounce * Math.PI) * 60, 1.5, S, { face: 1, crouch: c === 2 && pounce === 0 ? 0.8 : 0.2, tail: 1 });
  if (c === 0) textCard(ctx, '老虎', W / 2, 330, 48, '#c8302a', 'MaShan', 'center', ease(seg(S.since(0), 0.2, 1)));
  if (c === 1) placard(ctx, W / 2, 300, 300, ['Laohu', 'tiger; wrapping paper; breath'], PAL.salmon, ease(seg(S.since(1), 2, 3)));
  if (c === 4) textCard(ctx, '折纸', W / 2, 330, 48, '#6a3a2a', 'MaShan', 'center', ease(seg(S.since(4), 0.2, 1)));
  if (c === 5) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const q = (S.t * 0.4 + i / 6) % 1; glow(ctx, lerp(W / 2 - 230, W / 2, q), lerp(380, 440, q) - Math.sin(q * Math.PI) * 40, 16, 'rgba(255,230,170,A)', Math.sin(q * Math.PI) * 0.7); } ctx.restore(); }
};
// ---------- TWO ----------
SC.menagerie = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 420);
  blit(ctx, livingBg());
  const t = S.t;
  if (c === 0) {
    // a parade, introduced one by one, left to right, each with its own placard
    const items = [['goat', W / 2 - 300], ['deer', W / 2 - 100], ['buffalo', W / 2 + 120]];
    items.forEach(([n, x], i) => { const a = ease(seg(S.since(0), 1 + i * 1.4, 1.8 + i * 1.4)); ctx.save(); ctx.globalAlpha = a; ({ goat, deer, buffalo })[n](ctx, x, 580, 1.2, { walk: t * 6 }); ctx.restore(); placard(ctx, x, 420, 140, [n === 'buffalo' ? 'Water buffalo' : n[0].toUpperCase() + n.slice(1)], PAL.mint, a); });
    laohu(ctx, W / 2 + 320, 580, 1.3, S, { face: -1, crouch: 0.4 });
    return;
  }
  // the chase: round and round the sofa, Laohu after them
  const ph = t * 0.9;
  const run = (fn, off, s) => { const a = ph + off; const x = W / 2 + Math.cos(a) * 380, y = 560 + Math.sin(a) * 30; fn(ctx, x, y, s, { walk: t * 10, face: Math.sin(a) > 0 ? -1 : 1 }); };
  run(goat, 0, 1.0); run(deer, 0.9, 1.0); run(buffalo, 1.8, 0.9);
  const sq = seg(S.since(1), 4, 4.6) - seg(S.since(1), 6, 6.6);
  run((cx, x, y, s, o) => tiger(cx, x, y, s, { ...o, t }), -0.8, 1.2);
  person(ctx, W / 2, 660, 1.0, { look: 'jack5', t, smile: 1, eyes: 'closed', aR: 2.2, eR: 0.3, aL: 2.2, eL: 0.3, blinkSeed: 3 });
  if (sq > 0) { ctx.save(); ctx.globalAlpha = sq; textCard(ctx, 'puff!', W / 2 + 120, 420, 26, '#4f8a72', 'EBGaramondI', 'center', 1); ctx.restore(); }
};
SC.soy = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    ctx.fillStyle = '#e9b49a'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.1, W / 2, 360);
    paint(ctx, P('stable', () => rect(W / 2 - 420, 120, 840, 460)), '#c48a5a', 4);
    for (const [x, y, col] of [[W / 2 - 220, 260, '#fbf6ea'], [W / 2 + 220, 260, '#fbf6ea'], [W / 2 - 220, 460, '#fbf6ea'], [W / 2 + 220, 460, '#fbf6ea']]) { paint(ctx, P('splate' + x + y, () => ell(x, y, 80, 50, 24)), col, 2); }
    paint(ctx, P('sdish', () => ell(W / 2, 360, 70, 44, 24)), '#fbf6ea', 3); ctx.fillStyle = '#3a1e12'; ctx.beginPath(); ctx.ellipse(W / 2, 360, 56, 32, 0, 0, TAU); ctx.fill();
    const j = seg(S.since(0), 3, 4.2); buffalo(ctx, lerp(W / 2 - 250, W / 2, j), 360 - Math.sin(j * Math.PI) * 120 + (j >= 1 ? 10 : 0), 0.9, { walk: j < 1 ? S.t * 8 : null });
    if (j >= 1) { ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#3a1e12'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(W / 2 + Math.cos(i) * 70, 330 - (S.since(0) - 4.2) * 30 * (i % 2 + 1) + 30, 5, 0, TAU); ctx.fill(); } ctx.restore(); }
    return;
  }
  // the windowsill: buffalo drying in the sun, legs wrapped in clear plastic
  ctx.fillStyle = '#bfe6f6'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.06, W / 2, 380);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 140, 300, 'rgba(255,236,170,A)', 0.6); ctx.restore();
  ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2, 140, 50, 0, TAU); ctx.fill();
  paint(ctx, P('sframe', () => rect(W / 2 - 360, 60, 720, 30)), '#fbf6ea', 3); mirror(ctx, cc => paint(cc, P('sframeS', () => rect(W / 2 - 360, 60, 30, 440)), '#fbf6ea', 3));
  paint(ctx, P('ssill', () => rect(W / 2 - 400, 480, 800, 40)), '#fbf6ea', 4); paint(ctx, P('swall', () => rect(-10, 520, W + 20, 210)), MOM_PAL.bg, 3);
  buffalo(ctx, W / 2, 480, 1.6, {});
  ctx.save(); ctx.globalAlpha = ease(seg(S.since(1), 3, 4)) * 0.5; ctx.fillStyle = '#e6f6ff'; for (const dx of [-40, -18, 22, 44]) ctx.fillRect(W / 2 + dx - 8, 440, 16, 40); ctx.restore();
  placard(ctx, W / 2, 580, 280, ['Water buffalo', 'now waterproof'], PAL.mint, ease(seg(S.since(1), 5, 6)));
};
SC.shark = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  blit(ctx, kitchenBg());
  // the sink, front and centre, full of water
  paint(ctx, P('sinkR', () => rect(W / 2 - 240, 300, 480, 30)), '#fbf6ea', 4); paint(ctx, P('sinkB', () => rect(W / 2 - 220, 330, 440, 240)), '#d6e0e6', 4);
  ctx.fillStyle = 'rgba(120,180,220,0.55)'; ctx.fillRect(W / 2 - 210, 350, 420, 210);
  const melt = c === 1 ? seg(S.since(1), 0, 5) : c > 1 ? 1 : 0;
  ctx.save(); ctx.globalAlpha = 1 - melt * 0.8; shark(ctx, W / 2 + Math.sin(S.t * 1.4) * 120 * (1 - melt), 420 + melt * 100, 1.0, { t: S.t, rot: melt * 0.6 }); ctx.restore();
  if (melt > 0.6) for (let i = 0; i < 5; i++) paperSq(ctx, W / 2 - 100 + i * 50, 520 + Math.sin(S.t + i) * 6, 0.2, i, false);
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = 'rgba(200,230,250,0.5)'; ctx.fillRect(W / 2 - 210, 350, 420, 210); ctx.restore();
  // Laohu's chin on the edge of the sink
  if (c === 2) laohu(ctx, W / 2 + 120, 300, 1.4, S, { face: -1, crouch: 0.9, tail: 0.2, eyesClosed: S.since(2) > 3 });
  if (c === 0) placard(ctx, W / 2, 130, 260, ['Shark', 'wrapping paper; not for water'], PAL.salmon, ease(seg(S.since(0), 3, 4)));
};
SC.fishbowl = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = PAL.mint.bg; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  paint(ctx, P('fbstand', () => rect(W / 2 - 260, 560, 520, 30)), '#a8703a', 3);
  paint(ctx, P('fbowl', () => ell(W / 2, 380, 230, 200, 40)), 'rgba(190,230,240,0.6)', 2);
  ctx.save(); ctx.beginPath(); ctx.ellipse(W / 2, 380, 220, 190, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(120,190,220,0.45)'; ctx.fillRect(W / 2 - 230, 240, 460, 360);
  for (let i = 0; i < 3; i++) { const a = S.t * 1.2 + i * 2.1, x = W / 2 + Math.cos(a) * 130, y = 400 + Math.sin(a * 1.3) * 60; ctx.save(); ctx.translate(x, y); ctx.scale(Math.sin(a) > 0 ? -1 : 1, 1); ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-36, -10); ctx.lineTo(-36, 10); ctx.fill(); ctx.restore(); }
  const a = S.t * 1.2 - 0.8; ctx.save(); ctx.filter = 'none'; shark(ctx, W / 2 + Math.cos(a) * 120, 400 + Math.sin(a * 1.3) * 50, 0.9, { t: S.t, face: Math.sin(a) > 0 ? -1 : 1, foil: true }); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 + Math.cos(a) * 120, 400 + Math.sin(a * 1.3) * 50, 60, 'rgba(220,230,255,A)', 0.4); ctx.restore();
  ctx.restore();
  if (c === 1) { ctx.save(); ctx.beginPath(); ctx.ellipse(W / 2, 380, 220, 190, 0, 0, TAU); ctx.clip(); ctx.translate(W / 2 - 40, 520); ctx.scale(2.4, 2.4); tiger(ctx, 0, 0, 1, { t: S.t, face: 1, shadow: false }); ctx.restore(); placard(ctx, W / 2, 640, 240, ['eyes', 'as big as teacups'], PAL.mint, ease(seg(S.since(1), 3, 4))); }
  else placard(ctx, W / 2, 640, 240, ['Shark, tinfoil', 'waterproof'], PAL.mint, ease(seg(S.since(0), 3, 4)));
};
SC.family = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    // a map: a village on one side of the ocean, a little house on the other, a dotted line between
    ctx.fillStyle = '#bfe6f6'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.05);
    paint(ctx, P('mapL', () => [[0, 140], [300, 160], [340, 400], [260, 620], [0, 640]]), '#9fcab0', 4); paint(ctx, P('mapR', () => [[W, 120], [W - 280, 150], [W - 330, 420], [W - 250, 640], [W, 650]]), '#f2d98a', 4);
    ctx.strokeStyle = '#a8443e'; ctx.setLineDash([10, 10]); ctx.lineWidth = 3; const k = ease(seg(S.since(0), 1, 6)); ctx.beginPath(); for (let i = 0; i <= 40 * k; i++) { const q = i / 40; const x = lerp(220, W - 220, q), y = 360 - Math.sin(q * Math.PI) * 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    textCard(ctx, '故乡', 150, 300, 36, '#2f5a3a', 'MaShan', 'center', 1); placard(ctx, W - 160, 300, 180, ['Connecticut'], PAL.yellow, 1);
    textCard(ctx, 'the Pacific Ocean', W / 2, 520, 24, '#3a6a8a', 'EBGaramondI', 'center', 1);
    return;
  }
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, kitchenBg());
  paint(ctx, P('ktable2', () => rect(W / 2 - 300, 470, 600, 22)), '#8a5a35', 3); paint(ctx, P('ktable2f', () => rect(W / 2 - 290, 492, 580, 170)), '#a8703a', 3);
  for (const x of [W / 2 - 180, W / 2, W / 2 + 180]) { paint(ctx, P('bowl' + x, () => [[x - 40, 460], [x + 40, 460], [x + 28, 474], [x - 28, 474]]), '#fbf6ea', 2); }
  ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.beginPath(); const x = W / 2 - 180 + i * 180; ctx.moveTo(x, 450); ctx.bezierCurveTo(x - 10, 430, x + 10, 420, x, 400 - Math.sin(S.t * 2 + i) * 6); ctx.stroke(); } ctx.restore();
  person(ctx, W / 2 - 330, 640, 1.2, { look: 'mom', t: S.t, sit: true, face: 1, smile: c === 3 ? 1 : 0.4, eyes: c === 3 ? 'closed' : 'open', aR: c === 3 ? 2.2 : 0.4, eR: c === 3 ? 2.6 : 0.4, lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 330, 640, 1.25, { look: 'dad', t: S.t, sit: true, face: -1, smile: 0.4, lookX: -1, blinkSeed: 5 });
  person(ctx, W / 2, 620, 0.95, { look: 'jack5', t: S.t, sit: true, smile: 0.8, mouth: S.mouth('jack'), lookX: c === 2 ? -1 : 0, aR: c === 2 ? 1.6 : 0.4, blinkSeed: 3 });
  laohu(ctx, W / 2 + 150, 470, 0.9, S, { face: -1, eyesClosed: true });
};
// ---------- THREE ----------
SC.neighbors = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, bgOf('pmporch', g => {
    sky(g, [[0, '#bfe6f6'], [1, '#e6f2f6']]); paint(g, cut(rect(-10, 560, W + 20, 170), 2), '#9fcab0', 4);
    paint(g, cut(rect(W / 2 - 360, 120, 720, 440), 3), '#e6d8f0', 4); paint(g, cut([[W / 2 - 400, 130], [W / 2, 40], [W / 2 + 400, 130]], 4), '#6e5a9a', 4);
    paint(g, cut(rect(W / 2 - 70, 330, 140, 230), 5), '#8a5a35', 3); mirror(g, cc => { paint(cc, cut(rect(W / 2 - 300, 220, 140, 120), 6), '#fbf6ea', 2); cc.fillStyle = '#bfe6f6'; cc.fillRect(W / 2 - 290, 230, 120, 100); });
    paint(g, cut(rect(W / 2 - 380, 560, 760, 20), 7), '#fbf6ea', 3);
    for (const sd of [-1, 1]) paint(g, cut(rect(W / 2 + sd * 360 - 8, 160, 16, 400), 8 + sd), '#fbf6ea', 2);
  }));
  placard(ctx, W / 2, 100, 200, ['The new house'], PAL.lilac, ease(seg(S.t, 1, 2)));
  person(ctx, W / 2 - 110, 640, 1.15, { look: 'mom', t: S.t, smile: 0.6, aR: c === 3 ? 0.4 : 1.6, eR: 0.3, blinkSeed: 2 });
  person(ctx, W / 2 + 20, 640, 0.85, { look: 'jack10', t: S.t, smile: c >= 1 ? -0.3 : 0.2, brows: c === 3 ? 'sad' : null, eyes: c === 3 ? 'down' : 'open', blinkSeed: 3 });
  for (const [x, lk, wh] of [[W / 2 + 300, 'nb1', 'nb1'], [W / 2 + 440, 'nb2', 'nb2']]) person(ctx, x, 660, 1.15, { look: lk, t: S.t, face: -1, smile: c === 1 || c === 2 ? 0 : 0.6, mouth: S.mouth(wh), lookX: c === 1 || c === 2 ? 1 : -1, blinkSeed: 20 + x % 7, hold: (cc, B) => { if (lk === 'nb1') paint(cc, P('pie', () => ell(-B.shW - 30, B.shY + 60, 30, 10, 20)), '#e7a2a4', 2); } });
  if (c === 1 || c === 2) { ctx.save(); ctx.globalAlpha = 0.8; textCard(ctx, '...', W / 2 + 370, 360, 30, '#6e5a9a', 'EBGaramondI', 'center', 1); ctx.restore(); }
};
SC.mark = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, livingBg('pmliving2', PAL.yellow));
  paint(ctx, P('mtable', () => rect(W / 2 - 160, 470, 320, 18)), '#8a5a35', 3); paint(ctx, P('mtableF', () => rect(W / 2 - 150, 488, 300, 80)), '#a8703a', 2);
  knight(ctx, W / 2 - 70, 470, 1.1, c === 1 || c === 0, 0, S.t);
  if (c === 1) { textCard(ctx, 'FEEL  THE  POWER!', W / 2 - 70, 300, 22, '#3a6a8a', 'Jost', 'center', 1, false, 4, '600'); }
  if (c >= 3) laohu(ctx, W / 2 + 70, 470, 1.1, S, { face: -1, patched: true, crouch: c === 5 ? 0.7 : 0.2 });
  person(ctx, W / 2 - 330, 640, 1.0, { look: 'mark', t: S.t, face: 1, smile: c === 5 ? 0.4 : 0.3, mouth: S.mouth('mark'), lookX: 1, aR: c === 2 ? 1.4 : 0.3, eR: 0.4, blinkSeed: 7 });
  person(ctx, W / 2 + 330, 640, 0.95, { look: 'jack10', t: S.t, face: -1, smile: c >= 4 ? -0.4 : 0, mouth: S.mouth('jack'), eyes: c >= 4 ? 'down' : 'open', lookX: -1, blinkSeed: 3 });
  if (c === 3) placard(ctx, W / 2 + 70, 330, 220, ['Laohu', 'tape; glue; years of love'], PAL.yellow, ease(seg(S.since(3), 2, 3)));
};
SC.pounce = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, livingBg('pmliving2', PAL.yellow));
  paint(ctx, P('mtable', () => rect(W / 2 - 160, 470, 320, 18)), '#8a5a35', 3); paint(ctx, P('mtableF', () => rect(W / 2 - 150, 488, 300, 80)), '#a8703a', 2);
  const fall = c === 0 ? seg(S.since(0), 1.5, 2.3) : 1;
  knight(ctx, W / 2 - 70 - fall * 160, 470 + fall * 120, 1.1, fall < 1, fall, S.t);
  if (fall >= 1) { for (let i = 0; i < 4; i++) { ctx.fillStyle = '#9aa6b8'; ctx.fillRect(W / 2 - 260 + i * 22, 590 + (i % 2) * 6, 10, 6); } }
  const torn = c >= 3 && S.since(3) > 2 || c > 3;
  const shoved = c >= 2;
  person(ctx, W / 2 - 300, 640, 1.0, { look: 'mark', t: S.t, face: 1, smile: c === 4 ? 0.3 : -0.6, brows: c <= 2 ? 'sad' : null, mouth: S.mouth('mark'), aR: c >= 2 ? 1.5 : 0.3, eR: 0.3, aL: c === 3 ? 1.6 : 0.3, eL: 0.3, lookX: 1, blinkSeed: 7, hold: (cc, B) => { if (c === 3 && !torn) tiger(cc, B.shW + 40, B.shY + 40, 0.6, { t: S.t, shadow: false, patched: true }); } });
  if (shoved) { ctx.save(); ctx.translate(W / 2 + 260, 600); ctx.rotate(-1.4); person(ctx, 0, 0, 0.95, { look: 'jack10', t: S.t, smile: -0.6, brows: 'sad', eyes: torn ? 'wide' : 'closed', tear: torn ? 0.6 : 0, shadow: false, blinkSeed: 3 }); ctx.restore(); }
  else person(ctx, W / 2 + 300, 640, 0.95, { look: 'jack10', t: S.t, face: -1, smile: -0.4, eyes: 'wide', blinkSeed: 3 });
  if (c <= 1) laohu(ctx, W / 2 + (c === 0 ? lerp(70, -60, seg(S.since(0), 1, 1.8)) : 40), 470, 1.1, S, { face: -1, patched: true, crouch: c === 0 && S.since(0) < 1 ? 0.8 : 0.2, mouth: 1 });
  if (c === 2) { const j = seg(S.since(2), 2, 3); laohu(ctx, lerp(W / 2 + 100, W / 2 - 250, j), 470 - Math.sin(j * Math.PI) * 150, 1.1, S, { face: -1, patched: true }); }
  if (torn) { const k = ease(seg(c === 3 ? S.since(3) : 99, 2, 2.6)); paperSq(ctx, W / 2 - 220 - k * 30, 330 + k * 40, 0.4, -0.4, false); paperSq(ctx, W / 2 - 150 + k * 30, 330 + k * 60, 0.38, 0.5, false); }
  if (c === 3 && S.since(3) > 2 && S.since(3) < 2.6) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};
SC.torn = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = PAL.yellow.bg; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.08, W / 2, 400);
  // overhead: the two halves of Laohu, a roll of tape, and Jack's hands
  paint(ctx, P('trug', () => ell(W / 2, 400, 420, 240, 40)), '#c98a8a', 4); paint(ctx, P('trug2', () => ell(W / 2, 400, 380, 210, 40)), '#e7a2a4', 2);
  const tr = Math.sin(S.t * 1.5) * 8;
  paperSq(ctx, W / 2 - 60 + tr, 400, 0.9, -0.2); paperSq(ctx, W / 2 + 60 - tr, 400, 0.9, 0.25);
  ctx.save(); ctx.fillStyle = 'rgba(240,225,170,0.8)'; ctx.translate(W / 2, 400); ctx.rotate(0.1); ctx.fillRect(-60, -6, 120, 12); ctx.restore();
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * (160 - tr), 470); paint(ctx, P('thand' + sd, () => ell(0, 0, 40, 26, 20)), '#f2d3b1', 3); paint(ctx, P('tcuff' + sd, () => rect(-20, 20, 40, 60)), '#5a7ac8', 2); ctx.restore(); }
  if (c === 1) { const pos = [[-300, 220, goat], [300, 220, deer], [-340, 520, buffalo], [340, 520, (cx, x, y, s, o) => shark(cx, x, y - 30, s * 0.7, { t: S.t })]]; pos.forEach(([dx, y, fn], i) => { const a = ease(seg(S.since(1), i * 1.2, i * 1.2 + 1.5)); ctx.save(); ctx.globalAlpha = a; fn(ctx, W / 2 + dx * lerp(1.4, 1, a), y, 1.0, { face: dx > 0 ? -1 : 1 }); ctx.restore(); }); }
};
// ---------- FOUR ----------
SC.school = (ctx, S) => {
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('pmschool', g => { room(g, PAL.ice, { floor: '#8ab4c8' }); paint(g, cut(rect(W / 2 - 300, 90, 600, 220), 3), '#2f4a3a', 5); paint(g, cut(rect(W / 2 - 310, 310, 620, 14), 4), '#a8703a', 2); textCard(g, 'A  B  C', W / 2, 200, 44, '#fbf6ea', 'Jost', 'center', 0.8, false, 10); }));
  // two rows of desks, perfectly even, with Jack alone in the middle of the front row
  const kids = ['kidA', 'kidB', 'kidC', 'mark', 'kidB', 'kidA'];
  for (let i = 0; i < 6; i++) { const x = W / 2 - 450 + i * 180; if (i === 3) continue; const sd = x < W / 2 ? 1 : -1; person(ctx, x, 560, 0.85, { look: kids[i], t: S.t, sit: true, face: sd, lookX: sd, smile: 0.6 + 0.2 * Math.sin(S.t * 5 + i), aR: i % 2 ? 1.8 : 0.3, eR: 0.3, blinkSeed: 40 + i }); paint(ctx, P('sdesk' + i, () => rect(x - 50, 520, 100, 80)), '#c48a5a', 3); }
  person(ctx, W / 2 + 90, 560, 0.85, { look: 'jack10', t: S.t, sit: true, smile: -0.5, brows: 'sad', eyes: 'down', blinkSeed: 3 }); paint(ctx, P('sdeskJ', () => rect(W / 2 + 40, 520, 100, 80)), '#c48a5a', 3);
  for (let i = 0; i < 4; i++) { const q = (S.t * 0.4 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; textCard(ctx, ['psst', 'ha ha', 'look', 'ha'][i], W / 2 - 400 + i * 260, 420 - q * 50, 18, '#4a7a9a', 'EBGaramondI', 'center', 1); ctx.restore(); }
  placard(ctx, W / 2, 360, 220, ['Two long weeks'], PAL.ice, ease(seg(S.t, 2, 3)));
};
SC.mirror = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.04, W / 2, 400); blit(ctx, kitchenBg());
    person(ctx, W / 2 - 200, 640, 1.2, { look: 'mom', t: S.t, face: 1, smile: 0.4, mouth: S.mouth('mom'), lookX: 1, blinkSeed: 2 });
    const k = ease(seg(S.since(0), 1.5, 4)); person(ctx, lerp(W / 2 + 150, W / 2 + 560, k), 640, 0.95, { look: 'jack10', t: S.t, face: 1, walk: k > 0 && k < 1 ? S.t * 6 : null, smile: -0.4, eyes: 'down', blinkSeed: 3 });
    return;
  }
  // the bathroom mirror, front-on: Jack, and his reflection, exactly symmetrical
  ctx.fillStyle = '#d6e9f2'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.1, W / 2, 330);
  ctx.fillStyle = '#fbf6ea'; for (let x = 0; x < W; x += 40) for (let y = 380; y < H; y += 40) { ctx.fillRect(x + 1, y + 1, 38, 38); }
  paint(ctx, P('mframe', () => rrect(W / 2 - 220, 60, 440, 340, 20)), '#c48a3a', 4); ctx.fillStyle = '#e6f2f6'; ctx.fillRect(W / 2 - 200, 80, 400, 300);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 200, 80, 400, 300); ctx.clip(); ctx.globalAlpha = 0.9; person(ctx, W / 2, 520, 1.4, { look: 'jack10', t: S.t, smile: -0.4, brows: 'sad', eyes: 'open', shadow: false, blinkSeed: 3 });
  // a second, fainter face beside it, Mama's, as Jack sees it in himself
  ctx.globalAlpha = 0.18 * ease(seg(S.since(1), 4, 7)); person(ctx, W / 2 + 6, 520, 1.42, { look: 'mom', t: S.t, smile: 0.3, shadow: false, blinkSeed: 2 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(W / 2 - 180, 90); ctx.lineTo(W / 2 - 120, 90); ctx.lineTo(W / 2 - 190, 220); ctx.fill(); ctx.restore();
  paint(ctx, P('msink', () => rect(W / 2 - 200, 420, 400, 40)), '#fbf6ea', 4);
};
SC.dinner = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, kitchenBg('pmkitchenD', { ...MOM_PAL, bg: '#e6d8c4', mid: '#c9a68a', accent: '#8aa09a' }));
  paint(ctx, P('ktable2', () => rect(W / 2 - 300, 470, 600, 22)), '#8a5a35', 3); paint(ctx, P('ktable2f', () => rect(W / 2 - 290, 492, 580, 170)), '#a8703a', 3);
  for (const x of [W / 2 - 180, W / 2, W / 2 + 180]) paint(ctx, P('bowl' + x, () => [[x - 40, 460], [x + 40, 460], [x + 28, 474], [x - 28, 474]]), '#fbf6ea', 2);
  const shrink = c === 11 ? ease(seg(S.since(11), 2, 6)) : 0;
  const act = (S.L[S.cur] || {}).act;
  const momSad = c >= 2;
  person(ctx, W / 2 - 330, 640 + shrink * 20, 1.2 * (1 - shrink * 0.12), { look: 'mom', t: S.t, sit: true, face: 1, smile: momSad ? -0.3 : 0.3, brows: momSad ? 'sad' : null, mouth: S.mouth('mom'), eyes: c === 11 ? 'down' : 'open', lookX: 1, aR: act === 'touch' ? 2.0 : act === 'lips' ? 2.4 : act === 'heart' ? 1.6 : 0.4, eR: act === 'touch' ? 0.2 : act === 'lips' ? 2.5 : act === 'heart' ? 1.9 : 0.4, blinkSeed: 2 });
  person(ctx, W / 2 + 330, 640, 1.25, { look: 'dad', t: S.t, sit: true, face: -1, smile: 0, mouth: S.mouth('dad'), lookX: -1, blinkSeed: 5 });
  person(ctx, W / 2, 620, 0.95, { look: 'jack10', t: S.t, sit: true, smile: -0.6, brows: 'sad', mouth: S.mouth('jack'), lookX: c >= 6 ? -1 : 0, aR: act === 'push' ? 2.0 : 0.4, eR: act === 'push' ? 0.2 : 0.4, aL: c === 2 ? 2.4 : 0.4, eL: 0.3, blinkSeed: 3 });
  if (c === 7) textCard(ctx, 'here', W / 2 - 230, 300, 22, '#a8443e', 'EBGaramondI', 'center', ease(seg(S.since(7), 1, 2)));
  if (c === 9) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 320, 470, 50, 'rgba(255,170,150,A)', 0.6); ctx.restore(); textCard(ctx, 'here', W / 2 - 230, 400, 22, '#a8443e', 'EBGaramondI', 'center', ease(seg(S.since(9), 1, 2))); }
};
SC.attic = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('pmattic', g => { g.fillStyle = '#3a2a2a'; g.fillRect(0, 0, W, H); paint(g, cut([[0, H], [W / 2, 40], [W, H]], 2), '#8a6a4a', 4); paint(g, cut([[60, H], [W / 2, 90], [W - 60, H]], 3), '#a8865a', 3); for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(60,40,30,0.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 90); g.lineTo(60 + i * (W - 120) / 7, H); g.stroke(); } paint(g, cut(ell(W / 2, 220, 40, 40, 24), 4), '#fbf6ea', 3); g.fillStyle = '#bfe6f6'; g.beginPath(); g.arc(W / 2, 220, 32, 0, TAU); g.fill(); }));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; lightBeam(ctx, W / 2, 220, W / 2, 600, 40, 200, 0.18); ctx.restore();
  const shake = c === 1 ? Math.sin(S.t * 30) * 2 * (Math.sin(S.t * 2) > 0.3) : 0;
  if (c === 0) { shoebox(ctx, W / 2, 590, 1.4, ease(seg(S.since(0), 2, 4)) * 0 + (1 - Math.max(0, 1 - seg(S.since(0), 3, 4.5))), seg(S.since(0), 4.5, 5) >= 1); person(ctx, W / 2 + 200, 640, 0.95, { look: 'jack10', t: S.t, face: -1, smile: -0.3, eyes: 'down', blinkSeed: 3 }); for (let i = 0; i < 4; i++) { const a = 1 - seg(S.since(0), 1 + i * 0.5, 3 + i * 0.5); if (a > 0) paperSq(ctx, W / 2 - 40 + i * 25, 520 - a * 40, 0.3, i, false); } return; }
  shoebox(ctx, W / 2 + shake, 590, 1.0, 1, true);
  placard(ctx, W / 2, 470, 220, ['The farthest corner'], PAL.salmon, ease(seg(S.since(1), 3, 4)));
};
SC.nightstand = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    // the kitchen, Mama alone; her words fade, letter by letter, until there are none
    cam(ctx, S, 1.0, 1.04, W / 2, 400); blit(ctx, kitchenBg());
    person(ctx, W / 2 - 160, 640, 1.2, { look: 'mom', t: S.t, face: 1, smile: -0.2, brows: 'sad', lookX: 1, blinkSeed: 2 });
    person(ctx, W / 2 + 200, 640, 0.95, { look: 'jack10', t: S.t, face: -1, smile: -0.2, lookX: 1, blinkSeed: 3 });
    const k = seg(S.since(0), 2, 9); const words = '你今天好吗'; for (let i = 0; i < words.length; i++) textCard(ctx, words[i], W / 2 - 100 + i * 40, 280, 34, '#a8443e', 'MaShan', 'center', clamp(1 - k * 1.6 + i * 0.12, 0, 1));
    return;
  }
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, bedroomBg());
  ctx.save(); ctx.translate(W / 2 - 40, 400); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.85, { look: 'jack10', t: S.t, eyes: c === 1 ? 'open' : 'closed', smile: -0.2, shadow: false, blinkSeed: 3 }); ctx.restore();
  paint(ctx, P('bquilt', () => [[W / 2 - 160, 390], [W / 2 + 210, 390], [W / 2 + 210, 560], [W / 2 - 160, 560]]), '#5a7ac8', 4);
  if (c === 1) { const sq = seg(S.since(1), 4, 5.5); const anim = [goat, deer, (cx, x, y, s, o) => tiger(cx, x, y, s, { ...o, t: S.t })][Math.floor(S.since(1) / 3) % 3]; ctx.save(); ctx.translate(W / 2 + 305, 450); ctx.scale(1, 1 - sq * 0.75); anim(ctx, 0, 0, 0.6, { face: -1 }); ctx.restore(); }
  if (c === 2) { ctx.save(); ctx.globalAlpha = 0.25; textCard(ctx, 'one year', W / 2 + 305, 400, 20, '#fbf6ea', 'EBGaramondI', 'center', 1); ctx.restore(); }
};
SC.moon_kitchen = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  blit(ctx, kitchenBg('pmkitchenN'));
  ctx.save(); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2, 200, 44, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 200, 120, 'rgba(255,230,160,A)', 0.3); ctx.restore();
  person(ctx, W / 2 - 120, 640, 1.05, { look: 'mom', t: S.t, face: 1, smile: 0.1, eyes: 'down', blinkSeed: 2 });
  person(ctx, W / 2 + 260, 640, 1.25, { look: 'jackTeen', t: S.t, face: -1, smile: 0, lookX: 1, blinkSeed: 3 });
  for (let i = 0; i < 3; i++) { const q = (S.t * 0.25 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; textCard(ctx, '♪', W / 2 - 100 + q * 30, 360 - q * 80, 22, '#f6e0a0', 'EBGaramond', 'center', 1); ctx.restore(); }
};
// ---------- FIVE ----------
function hospitalBg() { return bgOf('pmhosp', g => { room(g, PAL.ice, { floor: '#a9cfe0' }); paint(g, cut(rect(W / 2 - 120, 100, 240, 180), 3), '#fbf6ea', 3); g.fillStyle = '#bfe6f6'; g.fillRect(W / 2 - 104, 116, 208, 148); paint(g, cut(rrect(W / 2 - 260, 400, 520, 40, 10), 4), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 250, 440, 500, 130), 5), '#cfdce2', 4); mirror(g, cc => paint(cc, cut(rect(W / 2 - 420, 160, 14, 300), 6), '#c0c8d4', 2)); }); }
SC.hospital = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, hospitalBg());
  ctx.save(); ctx.translate(W / 2 - 160, 410); ctx.rotate(-Math.PI / 2 + 0.25); person(ctx, 0, 0, 0.95, { look: 'momSick', t: S.t, smile: 0.2, mouth: S.mouth('mom'), eyes: c === 2 ? 'open' : 'down', shadow: false, blinkSeed: 2 }); ctx.restore();
  paint(ctx, P('hquilt', () => [[W / 2 - 120, 420], [W / 2 + 250, 420], [W / 2 + 250, 570], [W / 2 - 120, 570]]), '#e7f0f4', 4);
  person(ctx, W / 2 + 380, 640, 1.25, { look: 'jack', t: S.t, face: -1, smile: -0.2, brows: 'sad', lookX: -1, blinkSeed: 3 });
  if (c === 2) { shoebox(ctx, W / 2 + 520, 300, 0.6, 1, true); ctx.save(); ctx.globalAlpha = 0.7 * ease(seg(S.since(2), 3, 4)); textCard(ctx, '清明', W / 2, 360, 36, '#4a7a9a', 'MaShan', 'center', 1); ctx.restore(); }
};
SC.crane_memory = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04);
  blit(ctx, bgOf('pmhill', g => { sky(g, [[0, '#f6d8c4'], [0.6, '#f6e8d4'], [1, '#e6f2f6']]); g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(160, 260, 60, 0, TAU); g.fill(); paint(g, cut([[0, 600], [W / 2 - 200, 520], [W / 2, 500], [W / 2 + 200, 520], [W, 600], [W, H], [0, H]], 2), '#9fcab0', 4); }));
  person(ctx, W / 2 - 40, 560, 1.15, { look: 'mom', t: S.t, face: -1, smile: 0.4, aL: c === 1 ? 2.4 : 0.4, eL: 0.3, lookX: -1, blinkSeed: 2 });
  person(ctx, W / 2 + 60, 560, 0.75, { look: 'jack5', t: S.t, face: -1, smile: 0.6, aR: c === 1 ? 2.4 : 0.4, eR: 0.3, lookX: -1, blinkSeed: 3 });
  if (c === 0) { const a = ease(seg(S.since(0), 3, 4)); ctx.save(); ctx.globalAlpha = a; paperSq(ctx, W / 2 - 90, 380, 0.5, 0.1, true); ctx.restore(); placard(ctx, W / 2, 130, 260, ['Qingming', 'a day for remembering'], PAL.salmon, ease(seg(S.since(0), 1, 2))); }
  if (c === 1) { const k = seg(S.since(1), 2.5, 9); crane(ctx, lerp(W / 2 - 80, 120, k), lerp(380, 220, k) + Math.sin(S.t * 3) * 8, lerp(0.9, 0.3, k), { flap: S.t * 6, letter: true, face: -1 }); textCard(ctx, 'west', 120, 340, 22, '#a8443e', 'EBGaramondI', 'center', ease(seg(S.since(1), 6, 7))); }
};
SC.hospital2 = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.08, W / 2 - 100, 400);
  blit(ctx, hospitalBg());
  ctx.save(); ctx.translate(W / 2 - 160, 410); ctx.rotate(-Math.PI / 2 + 0.25); person(ctx, 0, 0, 0.95, { look: 'momSick', t: S.t, smile: 0.4, mouth: S.mouth('mom'), eyes: 'open', shadow: false, blinkSeed: 2 }); ctx.restore();
  paint(ctx, P('hquilt', () => [[W / 2 - 120, 420], [W / 2 + 250, 420], [W / 2 + 250, 570], [W / 2 - 120, 570]]), '#e7f0f4', 4);
  const leave = c === 2 ? ease(seg(S.since(2), 4, 8)) : 0;
  person(ctx, lerp(W / 2 + 160, W + 200, leave), 640, 1.25, { look: 'jack', t: S.t, face: leave > 0 ? 1 : -1, walk: leave > 0 && leave < 1 ? S.t * 5 : null, smile: 0, mouth: S.mouth('jack'), lookX: -1, aR: c === 2 && leave === 0 ? 1.4 : 0.3, eR: 0.6, blinkSeed: 3, hold: (cc, B) => paint(cc, P('suitcase', () => rect(-B.shW - 50, B.shY + 120, 50, 40)), '#6a3a2a', 2) });
  if (c === 1) textCard(ctx, '孩子，妈妈爱你。', W / 2 - 120, 260, 32, '#a8443e', 'MaShan', 'center', ease(seg(S.since(1), 0.3, 1.2)));
};
SC.plane = (ctx, S) => {
  ctx.fillStyle = '#f6e8d4'; ctx.fillRect(0, 0, W, H);
  // a single oval aeroplane window, perfectly centred; clouds, then a quiet sky
  paint(ctx, P('pwall', () => rect(0, 0, W, H)), '#e6e2da', 2);
  paint(ctx, P('pwin', () => rrect(W / 2 - 160, 120, 320, 420, 150)), '#c0c4c8', 4);
  ctx.save(); ctx.beginPath(); ctx.roundRect(W / 2 - 140, 140, 280, 380, 130); ctx.clip();
  const gr = ctx.createLinearGradient(0, 140, 0, 520); gr.addColorStop(0, '#6a8ac8'); gr.addColorStop(1, '#f6d8c4'); ctx.fillStyle = gr; ctx.fillRect(W / 2 - 140, 140, 280, 380);
  for (let i = 0; i < 5; i++) { const x = W / 2 - 200 + ((i * 140 - S.t * 30) % 560 + 560) % 560; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.ellipse(x, 430 + (i % 2) * 40, 80, 24, 0, 0, TAU); ctx.fill(); }
  const k = seg(S.t, 3, 8); ctx.fillStyle = `rgba(246,224,160,${k * 0.9})`; ctx.beginPath(); ctx.arc(W / 2, 260, 6, 0, TAU); ctx.fill();
  ctx.restore();
};
SC.box_found = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('pmattic', () => {}));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; lightBeam(ctx, W / 2, 220, W / 2, 600, 40, 200, 0.18); ctx.restore();
  for (let i = 0; i < 4; i++) { paint(ctx, P('mbox' + i, () => rect(W / 2 - 460 + i * (i > 1 ? 300 : 120) + (i > 1 ? 280 : 0), 500 - (i % 2) * 40, 110, 90 + (i % 2) * 40)), '#a8865a', 3); }
  const open = c === 1 ? 1 : ease(seg(S.since(0), 4, 6));
  shoebox(ctx, W / 2, 590, 1.4, 1 - open * 0.9, false);
  if (c === 1) { const fade = 1; goat(ctx, W / 2 - 50, 560, 0.55, { faded: true }); deer(ctx, W / 2 + 10, 560, 0.55, { faded: true, face: -1 }); buffalo(ctx, W / 2 + 60, 565, 0.45, { faded: true, face: -1 }); }
  person(ctx, W / 2 - 220, 640, 1.25, { look: 'jack', t: S.t, face: 1, smile: -0.2, eyes: 'down', blinkSeed: 3 });
  person(ctx, W / 2 + 230, 640, 1.2, { look: 'dadOld', t: S.t, face: -1, smile: -0.2, brows: 'sad', eyes: 'down', blinkSeed: 5, hold: (cc, B) => paint(cc, P('dbox', () => rect(-B.shW - 70, B.shY + 70, 80, 60)), '#a8865a', 2) });
};
// ---------- SIX ----------
SC.apartment = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.15 : 1.05, c === 2 ? W / 2 + 300 : W / 2, 430);
  blit(ctx, livingBg('pmapt', { ...PAL.ice, bg: '#e2e6ea', mid: '#c4ccd4', deep: '#4a5a6a', floor: '#9aa6b0' }));
  // the TV, flickering blue, with a shark on it
  paint(ctx, P('tvset', () => rect(W / 2 - 500, 330, 200, 140)), '#2a2a32', 4); paint(ctx, P('tvstand', () => rect(W / 2 - 480, 470, 160, 100)), '#8a5a35', 3); ctx.fillStyle = `rgba(120,180,230,${0.8 + 0.1 * Math.sin(S.t * 11)})`; ctx.fillRect(W / 2 - 488, 342, 176, 116); shark(ctx, W / 2 - 400 + Math.sin(S.t) * 40, 400, 0.45, { t: S.t });
  person(ctx, W / 2, 620, 1.2, { look: 'jack', t: S.t, sit: true, smile: c === 1 ? 0.2 : 0, eyes: c === 1 ? 'closed' : 'open', lookX: c === 2 ? 1 : 0, blinkSeed: 3 });
  if (c === 1) { ctx.save(); ctx.globalAlpha = 0.5 * ease(seg(S.since(1), 1, 2)); for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 60, 200); paint(ctx, P('mhand' + sd, () => ell(0, 0, 30, 20, 16)), '#efcca5', 2); ctx.restore(); } ctx.fillStyle = '#d0d8e0'; ctx.fillRect(W / 2 - 20, 190, 40, 30); ctx.restore(); }
  // the bookshelf, stage right
  paint(ctx, P('bshelf', () => rect(W / 2 + 300, 260, 160, 300)), '#8a5a35', 3); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { ctx.fillStyle = ['#a8443e', '#4f8a72', '#f2d98a', '#5a7ac8'][(i + j) % 4]; ctx.fillRect(W / 2 + 310 + j * 24, 280 + i * 90, 18, 70); }
  if (c === 2) { const k = ease(seg(S.since(2), 2, 6)); ctx.save(); ctx.translate(W / 2 + 380, 560); ctx.scale(lerp(0.4, 1, k), lerp(0.4, 1, k)); if (k < 0.6) { ctx.fillStyle = TEX.wrapFaded; ctx.beginPath(); ctx.arc(0, -20, 24, 0, TAU); ctx.fill(); } else tiger(ctx, 0, 0, 0.9, { t: S.t, faded: true, patched: true, face: -1 }); ctx.restore(); }
};
SC.laohu_returns = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 430);
  blit(ctx, livingBg('pmapt', {}));
  paint(ctx, P('tvset', () => rect(W / 2 - 500, 330, 200, 140)), '#2a2a32', 4); paint(ctx, P('tvstand', () => rect(W / 2 - 480, 470, 160, 100)), '#8a5a35', 3); ctx.fillStyle = '#3a4a5a'; ctx.fillRect(W / 2 - 488, 342, 176, 116);
  person(ctx, W / 2, 620, 1.2, { look: 'jack', t: S.t, sit: true, smile: c === 2 ? 0.5 : 0.1, mouth: S.mouth('jack'), eyes: c === 3 ? 'down' : 'open', aR: 1.6, eR: 1.6, aL: 1.6, eL: 1.6, blinkSeed: 3 });
  const unf = c === 3 ? seg(S.since(3), 2, 7) : c > 3 ? 1 : 0;
  if (unf < 0.5) tiger(ctx, W / 2, 520, 0.9 * (1 - unf), { t: S.t, faded: true, patched: true, purr: c === 2 });
  else paperSq(ctx, W / 2, 500, lerp(0.3, 1.0, (unf - 0.5) * 2), 0, true);
  if (c === 1) placard(ctx, W / 2, 150, 260, ['Laohu', 'mended, long ago'], PAL.salmon, ease(seg(S.since(1), 1, 2)));
  if (c === 4) { ctx.save(); ctx.translate(W / 2 + 420, 200); paint(ctx, P('cal', () => rect(-70, -80, 140, 160)), '#fbf6ea', 3); ctx.fillStyle = '#a8443e'; ctx.fillRect(-70, -80, 140, 34); textCard(ctx, '清明', 0, 20, 44, '#a8443e', 'MaShan', 'center', 1); ctx.restore(); }
};
function benchBg() {
  return bgOf('pmbench', g => {
    sky(g, [[0, '#f6d8c4'], [1, '#f6ead8']]);
    // a row of shopfronts, perfectly frontal; the bench in the very middle
    for (let i = 0; i < 6; i++) { const x = i * W / 6; paint(g, cut(rect(x + 6, 120, W / 6 - 12, 400), 3 + i), ['#e7a2a4', '#f2d98a', '#9fcab0', '#9fcab0', '#f2d98a', '#e7a2a4'][i], 3); paint(g, cut(rect(x + 30, 200, W / 6 - 60, 120), 10 + i), '#fbf6ea', 2); paint(g, cut(rect(x + 20, 140, W / 6 - 40, 40), 20 + i), '#a8443e', 2); }
    textCard(g, '中华书店', W / 2 - W / 12, 160, 26, '#fbf6ea', 'MaShan', 'center', 1); textCard(g, '茶', W / 2 + W / 12, 160, 26, '#fbf6ea', 'MaShan', 'center', 1);
    paint(g, cut(rect(-10, 520, W + 20, 210), 30), '#c0b4a4', 3);
    mirror(g, cc => { paint(cc, cut(rect(W / 2 - 420, 260, 10, 300), 31), '#2a2a32', 2); paint(cc, cut(ell(W / 2 - 415, 255, 18, 14, 16), 32), '#f6e0a0', 2); });
  });
}
function bench(ctx) { paint(ctx, P('benchS', () => rect(W / 2 - 220, 530, 440, 18)), '#6a3a2a', 3); paint(ctx, P('benchB', () => rect(W / 2 - 220, 470, 440, 14)), '#6a3a2a', 3); for (const sd of [-1, 1]) paint(ctx, P('benchL' + sd, () => rect(W / 2 + sd * 200 - 6, 548, 12, 60)), '#2a2a32', 2); }
SC.downtown = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, benchBg());
  bench(ctx);
  if (c <= 1) { for (let i = 0; i < 4; i++) { const q = (S.t * 0.07 + i / 4) % 1; person(ctx, lerp(-100, W + 100, (i % 2) ? q : 1 - q), 640, 1.1, { look: ['nb1', 'kidA', 'nb2', 'dad'][i], t: S.t, face: (i % 2) ? 1 : -1, walk: S.t * 5, blinkSeed: 60 + i }); } person(ctx, W / 2 + 300, 640, 1.25, { look: 'jack', t: S.t, face: -1, smile: 0, mouth: S.mouth('jack'), aR: 1.4, eR: 1.0, blinkSeed: 3, hold: (cc, B) => paint(cc, P('jletter', () => rect(-B.shW - 50, B.shY + 50, 40, 40)), '#f2ecdc', 1) }); if (c === 1) textCard(ctx, '您会读中文吗？', W / 2 + 300, 330, 28, '#a8443e', 'MaShan', 'center', 1); return; }
  const k = c === 2 ? ease(seg(S.since(2), 1, 5)) : 1;
  person(ctx, W / 2 + 90, 620, 1.2, { look: 'jack', t: S.t, sit: true, face: -1, smile: 0, lookX: -1, blinkSeed: 3 });
  person(ctx, lerp(-100, W / 2 - 90, k), k < 1 ? 640 : 620, 1.15, { look: 'woman', t: S.t, sit: k >= 1, face: 1, walk: k < 1 ? S.t * 5 : null, smile: 0.3, mouth: S.mouth('woman'), lookX: 1, blinkSeed: 9, hold: (cc, B) => { if (k >= 1) paint(cc, P('wletter', () => rect(B.shW, B.shY + 50, 50, 50)), '#f2ecdc', 1); } });
  if (c === 3) textCard(ctx, '儿子', W / 2 - 90, 300, 40, '#a8443e', 'MaShan', 'center', ease(seg(S.since(3), 0.2, 1)));
};
SC.letter_bench = (ctx, S) => {
  const c = S.cur;
  // a close-up of the letter, filling the frame, as Mama's voice takes over
  ctx.fillStyle = '#c0b4a4'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.06, W / 2, 330);
  ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-0.03); ctx.fillStyle = TEX.letter; ctx.fillRect(-300, -250, 600, 500); ctx.strokeStyle = 'rgba(60,40,30,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(300, 0); ctx.moveTo(0, -250); ctx.lineTo(0, 250); ctx.moveTo(-300, -250); ctx.lineTo(300, 250); ctx.moveTo(300, -250); ctx.lineTo(-300, 250); ctx.stroke(); ctx.restore();
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 320, 470); paint(ctx, P('lhand' + sd, () => ell(0, 0, 40, 26, 20)), '#f2d3b1', 3); ctx.restore(); }
  if (c === 2) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 0.5, 2)) * 0.85; ctx.fillStyle = '#f6e8d4'; ctx.fillRect(W / 2 - 200, 280, 400, 100); ctx.restore(); textCard(ctx, 'My Story', W / 2, 340, 40, '#a8443e', 'EBGaramondI', 'center', ease(seg(S.since(2), 1, 2))); }
};
function villageBg() {
  return bgOf('pmvillage', g => {
    sky(g, [[0, '#cfe6d4'], [1, '#f6efe0']]);
    hills(g, 300, 60, '#9fcab0', 3, 3); hills(g, 380, 40, '#7fb090', 4, 3);
    // a row of tiled roofs, like a paper theatre flat
    for (let i = 0; i < 5; i++) { const x = W / 2 - 440 + i * 220; paint(g, cut(rect(x - 80, 400, 160, 150), 10 + i), '#f6efe0', 3); paint(g, cut([[x - 110, 410], [x, 340], [x + 110, 410]], 20 + i), '#3a4a5a', 3); paint(g, cut(rect(x - 22, 470, 44, 80), 30 + i), '#8a5a35', 2); }
    paint(g, cut(rect(-10, 550, W + 20, 180), 40), '#c4a46a', 3);
    textCard(g, '纸', W / 2, 200, 70, 'rgba(168,68,62,0.5)', 'MaShan', 'center', 1);
  });
}
SC.village = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, villageBg());
  person(ctx, W / 2 - 120, 640, 1.2, { look: 'grandmaV', t: S.t, face: 1, smile: 0.6, aR: 1.6, eR: 1.6, blinkSeed: 70 });
  person(ctx, W / 2 + 40, 640, 0.9, { look: 'momGirl', t: S.t, face: -1, smile: 0.8, aL: 1.6, eL: 1.6, blinkSeed: 71 });
  if (c === 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 40, 450, 50, 'rgba(255,230,170,A)', 0.6 + 0.2 * Math.sin(S.t * 3)); ctx.restore(); crane(ctx, W / 2 - 40, 440 - seg(S.since(0), 3, 6) * 140, 0.5, { flap: S.t * 6 }); placard(ctx, W / 2, 100, 260, ['A village', 'famous for folded paper'], PAL.mint, ease(seg(S.since(0), 1, 2))); }
  if (c === 1) { for (let i = 0; i < 6; i++) { const a = S.t * 0.8 + i; crane(ctx, W / 2 + Math.cos(a) * 400, 260 + Math.sin(a * 1.3) * 60, 0.45, { flap: S.t * 7 + i, face: Math.sin(a) > 0 ? -1 : 1 }); } for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4f8a4a'; ctx.beginPath(); ctx.ellipse(W / 2 - 400 + ((i * 230 + S.t * 140) % 900), 560 - Math.abs(Math.sin(S.t * 6 + i)) * 30, 10, 4, 0, 0, TAU); ctx.fill(); } }
};
SC.dragons = (ctx, S) => {
  ctx.fillStyle = '#25305e'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  const r = rng(9); ctx.fillStyle = '#f6e0a0'; for (let i = 0; i < 50; i++) ctx.fillRect(r() * W, r() * 300, 2, 2);
  for (let i = 0; i < 5; i++) { const x = W / 2 - 440 + i * 220; paint(ctx, P('dvh' + i, () => rect(x - 80, 400, 160, 150)), '#3a3a5a', 3); paint(ctx, P('dvr' + i, () => [[x - 110, 410], [x, 340], [x + 110, 410]]), '#1e2648', 3); ctx.fillStyle = '#f6c87a'; ctx.fillRect(x - 20, 440, 40, 30); }
  paint(ctx, P('dground', () => rect(-10, 550, W + 20, 180)), '#3a3020', 3);
  for (const [x0, y0, ph] of [[W / 2 - 200, 240, 0], [W / 2 + 200, 200, 2]]) { const x = x0 + Math.sin(S.t * 0.6 + ph) * 160; dragon(ctx, x, y0 + Math.sin(S.t + ph) * 20, 0.8, S.t + ph); }
  for (let i = 0; i < 10; i++) { const q = (S.t * 0.8 + i / 10) % 1; ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 500 + i * 110, 300 + Math.sin(i) * 80, 20 + q * 20, 'rgba(255,200,120,A)', Math.sin(q * Math.PI) * 0.7); ctx.restore(); }
  textCard(ctx, '新年', W / 2, 120, 48, '#e8403a', 'MaShan', 'center', 0.9);
};
SC.storm = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 0) {
    // the village again, grey; the girl alone in the empty doorway
    blit(ctx, villageBg()); tint(ctx, '#3a3a44', 0.55);
    for (let i = 0; i < 40; i++) { const x = (i * 71 + S.t * 200) % W; ctx.strokeStyle = 'rgba(200,200,210,0.3)'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 60, H); ctx.stroke(); }
    person(ctx, W / 2, 640, 0.9, { look: 'momGirl', t: S.t, smile: -0.6, brows: 'sad', tear: 0.7, blinkSeed: 71 });
    return;
  }
  if (c === 1) {
    // a train going south: a paper strip of carriages, the girl in one lit window
    ctx.fillStyle = '#5a6470'; ctx.fillRect(0, 0, W, H); paint(ctx, P('track', () => rect(-10, 520, W + 20, 20)), '#2a2a32', 2);
    const off = (S.t * 120) % 300;
    for (let i = -1; i < 6; i++) { const x = i * 300 - off + 300; paint(ctx, P('car', () => rect(-130, 0, 260, 120)), '#6a3a2a', 3, undefined); ctx.save(); ctx.translate(x, 400); paint(ctx, P('car2', () => rect(-130, 0, 260, 120)), '#8a4a3a', 3); for (let j = 0; j < 3; j++) { ctx.fillStyle = i === 2 && j === 1 ? '#f6c87a' : '#2a2a32'; ctx.fillRect(-100 + j * 75, 20, 50, 40); } ctx.restore(); }
    const x2 = 2 * 300 - off + 300; ctx.save(); ctx.beginPath(); ctx.rect(x2 - 25, 420, 50, 40); ctx.clip(); person(ctx, x2, 520, 0.4, { look: 'momGirl', t: S.t, smile: -0.4, shadow: false }); ctx.restore();
    placard(ctx, W / 2, 120, 200, ['South'], PAL.ice, 1);
    return;
  }
  // a ship across a paper ocean, toward a small yellow house
  ctx.fillStyle = '#bfd6e6'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = shade('#4a7a9a', i * 0.08); ctx.beginPath(); ctx.moveTo(0, 420 + i * 50); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 420 + i * 50 + Math.sin(x * 0.02 + S.t * 1.5 + i) * 10); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
  const k = seg(S.since(2), 0, 10); ctx.save(); ctx.translate(lerp(200, W - 320, k), 430 + Math.sin(S.t * 2) * 6); paint(ctx, P('ship', () => [[-80, 0], [80, 0], [60, 30], [-60, 30]]), '#fbf6ea', 3); paint(ctx, P('sail', () => [[0, -100], [0, 0], [60, -10]]), '#f2ecdc', 2); ctx.restore();
  paint(ctx, P('shouseR', () => [[W - 180, 380], [W - 120, 330], [W - 60, 380]]), '#a8443e', 3); paint(ctx, P('shouseB', () => rect(W - 170, 380, 100, 60)), '#f2d98a', 3);
};
SC.baby = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bedroomBg('pmnursery', PAL.yellow, false));
  person(ctx, W / 2 - 60, 640, 1.2, { look: 'mom', t: S.t, smile: 0.9, eyes: c === 0 ? 'open' : 'closed', tear: c === 1 ? 0.6 : 0.3, aR: 1.4, eR: 1.8, aL: 1.4, eL: 1.8, blinkSeed: 2, hold: (cc, B) => { paint(cc, P('swaddle', () => ell(0, B.shY + 50, 40, 24, 20)), '#fbf6ea', 2); cc.fillStyle = '#f2d3b1'; cc.beginPath(); cc.arc(26, B.shY + 44, 12, 0, TAU); cc.fill(); } });
  if (c === 0) { const faces = [['grandmaV', -320], ['grandpaV', 320]]; faces.forEach(([lk, dx], i) => { ctx.save(); ctx.globalAlpha = 0.35 * ease(seg(S.since(0), 2 + i, 3 + i)); person(ctx, W / 2 + dx, 600, 1.1, { look: lk, t: S.t, smile: 0.6, shadow: false }); ctx.restore(); }); }
  if (c === 1) laohu(ctx, W / 2 + 260, 560, 1.3, S, { face: -1, crouch: 0.4 + 0.3 * Math.sin(S.t * 4) });
};
SC.letter_close = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, benchBg()); bench(ctx);
  tint(ctx, '#3a3040', 0.15 * c);
  person(ctx, W / 2 - 90, 620, 1.15, { look: 'woman', t: S.t, sit: true, face: 1, smile: 0, eyes: 'down', blinkSeed: 9, hold: (cc, B) => paint(cc, P('wletter', () => rect(B.shW, B.shY + 50, 50, 50)), '#f2ecdc', 1) });
  person(ctx, W / 2 + 90, 620, 1.2, { look: 'jack', t: S.t, sit: true, face: -1, smile: -0.4, brows: 'sad', eyes: c === 0 ? 'open' : 'down', tear: 0.3 + c * 0.25, lookX: -1, blinkSeed: 3 });
  // Mama, faintly, a reflection in the shop glass behind them
  ctx.save(); ctx.globalAlpha = 0.22; mono(ctx, '#fbf6ea', cc => person(cc, W / 2, 360, 0.9, { look: 'mom', t: S.t, smile: c === 0 ? 0.4 : -0.2, shadow: false }), 0); ctx.restore();
};
SC.ai = (ctx, S) => {
  const c = S.cur;
  if (c === 2) {
    cam(ctx, S, 1.0, 1.04, W / 2, 400); blit(ctx, benchBg()); bench(ctx);
    const k = ease(seg(S.since(2), 3, 8));
    person(ctx, W / 2 + 90, 620, 1.2, { look: 'jack', t: S.t, sit: true, face: -1, smile: -0.2, eyes: 'down', tear: 0.8, blinkSeed: 3 });
    person(ctx, lerp(W / 2 - 90, -150, k), k > 0 ? 640 : 620, 1.15, { look: 'woman', t: S.t, sit: k === 0, face: k > 0 ? -1 : 1, walk: k > 0 && k < 1 ? S.t * 5 : null, smile: 0.2, aR: k === 0 ? 1.6 : 0.3, eR: 0.3, blinkSeed: 9 });
    return;
  }
  // the letter again, close: Jack's hand writes 爱 under Mama's words, over and over
  ctx.fillStyle = '#c0b4a4'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.06, W / 2, 330);
  ctx.save(); ctx.translate(W / 2, 330); ctx.fillStyle = TEX.letter; ctx.fillRect(-300, -250, 600, 500); ctx.restore();
  const n = c === 0 ? 1 : Math.floor(seg(S.since(1), 0, 8) * 12) + 1;
  for (let i = 0; i < n; i++) textCard(ctx, '爱', W / 2 - 250 + (i % 6) * 100, 160 + Math.floor(i / 6) * 110 + (i % 2) * 20, 70, '#1e2648', 'MaShan', 'center', i === n - 1 ? ease(seg((S.since(c) * 1.5) % 1, 0, 0.6)) : 1);
  if (c === 0) placard(ctx, W / 2, 560, 200, ['ài', 'love'], PAL.salmon, ease(seg(S.since(0), 2, 3)));
};
SC.walk_home = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, bgOf('pmstreet', g => { sky(g, [[0, '#f6c4a4'], [1, '#f6e0c4']]); g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(W / 2, 330, 80, 0, TAU); g.fill(); mirror(g, cc => { for (let i = 0; i < 4; i++) { paint(cc, cut(rect(40 + i * 120, 160 + i * 30, 110, 440), 3 + i), shade('#b9a6d6', -i * 0.08), 3); } }); paint(g, cut([[W / 2 - 60, 450], [W / 2 + 60, 450], [W / 2 + 420, H], [W / 2 - 420, H]], 10), '#c0b4a4', 3); paint(g, cut(rect(-10, 450, W + 20, 8), 11), '#a8865a', 1); }));
  if (c === 0) { const k = seg(S.since(0), 0, 5); person(ctx, W / 2, 640, 1.3, { look: 'jack', t: S.t, smile: 0.3, eyes: 'down', aR: 1.4, eR: 1.6, aL: 1.4, eL: 1.6, blinkSeed: 3, hold: (cc, B) => { if (k < 1) paperSq(cc, 0, B.shY + 90, lerp(0.4, 0.15, k), k * 4, true); else tiger(cc, 10, B.shY + 110, 0.6, { t: S.t, purr: true, faded: true, patched: true, shadow: false, eyesClosed: true }); } }); return; }
  const k = ease(seg(S.since(1), 0, 8));
  person(ctx, W / 2, lerp(640, 470, k), lerp(1.3, 0.35, k), { look: 'jack', t: S.t, face: 0, walk: S.t * 4, smile: 0.3, aR: 1.4, eR: 1.6, blinkSeed: 3, hold: (cc, B) => tiger(cc, 10, B.shY + 110, 0.6, { t: S.t, faded: true, patched: true, shadow: false }) });
};
SC.crane_west = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.05, W / 2, 400); blit(ctx, livingBg('pmapt', {}));
    shoebox(ctx, W / 2, 560, 1.4, 0.2, false);
    tiger(ctx, W / 2 - 40, 520, 0.6, { t: S.t, faded: true, patched: true }); goat(ctx, W / 2 + 40, 520, 0.4, { faded: true, face: -1 });
    person(ctx, W / 2 - 260, 640, 1.25, { look: 'jack', t: S.t, sit: true, face: 1, smile: 0.5, lookX: 1, blinkSeed: 3 });
    const words = ['妈', '妈', '我', '很', '好']; const n = Math.floor(seg(S.since(0), 2, 8) * words.length); for (let i = 0; i < n; i++) textCard(ctx, words[i], W / 2 - 100 + i * 50, 300, 36, '#a8443e', 'MaShan', 'center', 1);
    return;
  }
  // the ocean at sunset, perfectly level; one paper crane flying west
  ctx.fillStyle = '#f6d8c4'; ctx.fillRect(0, 0, W, H);
  const gr = ctx.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, '#e7a2a4'); gr.addColorStop(1, '#f6e0c4'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 400);
  ctx.fillStyle = '#f6c87a'; ctx.beginPath(); ctx.arc(W / 2, 400, 90, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = shade('#6a8ac8', i * 0.1); ctx.fillRect(0, 400 + i * 64, W, 64); ctx.fillStyle = 'rgba(246,224,160,0.5)'; ctx.fillRect(W / 2 - 60 + i * 6, 410 + i * 64, 120 - i * 12, 4); }
  const k = seg(S.since(1), 0, 10);
  crane(ctx, lerp(W / 2 + 200, W / 2 - 260, k), lerp(340, 200, k) + Math.sin(S.t * 3) * 10, lerp(1.0, 0.4, k), { flap: S.t * 5, letter: true, face: -1 });
  person(ctx, W / 2 + 320, 700, 1.0, { look: 'jack', t: S.t, face: -1, smile: 0.4, lookX: -1, blinkSeed: 3, shadow: false });
};
