// The Litigation Master and the Monkey King: a crooked cottage, a courtroom of red lacquer, a forbidden book, a song.
'use strict';
Object.assign(LOOKS, {
  tian: { body: 'adult', skin: '#e6c09a', hair: '#8a8078', hairStyle: 'short', top: '#8a7a5a', top2: '#7a6a4a', bottom: '#8a7a5a', skirt: true, h: 0.98 },
  monkey: { body: 'adult', skin: '#d9a05a', hair: '#8a5a2a', hairStyle: 'spiky', top: '#e0b45a', top2: '#c89a3a', bottom: '#a8443e', h: 0.9 },
  li: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'bun', top: '#4f7a5a', top2: '#3f6a4a', bottom: '#4f7a5a', skirt: true, h: 0.92 },
  yi: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'short', top: '#2a4a7a', top2: '#1e3a6a', bottom: '#2a4a7a', skirt: true, hat: 'pillbox', hatColor: '#1e1e26', h: 1.0 },
  jie: { body: 'adult', skin: '#f0c8a0', hair: '#1c1614', hairStyle: 'short', top: '#c48a3a', top2: '#b07a2a', bottom: '#c48a3a', skirt: true, h: 0.95 },
  jing: { body: 'adult', skin: '#d9a77c', hair: '#1c1614', hairStyle: 'short', top: '#6a5a4a', top2: '#5a4a3a', bottom: '#5a4a3a' },
  falcon: { body: 'adult', skin: '#e6d0b8', hair: '#1c1614', hairStyle: 'short', top: '#1e1e26', top2: '#121218', bottom: '#1e1e26', skirt: true, hat: 'pillbox', hatColor: '#a8201a', h: 1.06 },
  bailiff: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#a8201a', top2: '#8a1a14', bottom: '#1e1e26', hat: 'pillbox', hatColor: '#1e1e26' },
  girl1: { body: 'kid5', skin: '#efcca5', hair: '#1c1614', hairStyle: 'bun', top: '#e7a2a4', bottom: '#4f7a5a' },
  girl2: { body: 'kid10', skin: '#efcca5', hair: '#1c1614', hairStyle: 'long', top: '#f2d98a', bottom: '#4f7a5a' },
  vill1: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#6a8aa8', top2: '#5a7a98', bottom: '#3a3a44' },
  vill2: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'bun', top: '#c48aa8', top2: '#b07a98', bottom: '#5a4a5a', skirt: true, h: 0.92 },
  vill3: { body: 'adult', skin: '#d9a77c', hair: '#5a5050', hairStyle: 'short', top: '#9a8a4a', top2: '#8a7a3a', bottom: '#4a4a52' },
  kidLM: { body: 'kid10', skin: '#e6c09a', hair: '#1c1614', hairStyle: 'mop', top: '#9fcab0', bottom: '#5a4a3a' },
});
// the Monkey King: gold armour, red trousers, purple cape, big ears, a golden circlet and his staff
function monkeyK(ctx, x, y, s, S, o = {}) {
  const hy = y - 262 * s * 0.9, f = o.face || 0;
  if (!o.sit) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paint(ctx, P('mkcape', () => [[-40, -230], [40, -230], [70, -20], [-70, -20]]), '#6e3a9a', 3); ctx.restore(); }
  for (const sd of [-1, 1]) { ctx.fillStyle = '#c48a4a'; ctx.beginPath(); ctx.ellipse(x + sd * 34 * s + f * 4 * s, hy, 11 * s, 14 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f0c890'; ctx.beginPath(); ctx.ellipse(x + sd * 34 * s + f * 4 * s, hy, 6 * s, 8 * s, 0, 0, TAU); ctx.fill(); }
  person(ctx, x, y, s, { look: 'monkey', t: S.t, smile: 0.7, blinkSeed: 33, mouth: S.mouth('monkey'), ...o });
  ctx.save(); ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.ellipse(x + f * 6 * s, hy - 14 * s, 31 * s, 9 * s, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.restore();
  if (o.staff !== false) { ctx.save(); ctx.translate(x + (f >= 0 ? 52 : -52) * s, y - 120 * s); ctx.rotate(0.12 * (f >= 0 ? 1 : -1)); ctx.fillStyle = '#a8201a'; ctx.fillRect(-4 * s, -170 * s, 8 * s, 300 * s); ctx.fillStyle = '#f2c84a'; ctx.fillRect(-6 * s, -176 * s, 12 * s, 18 * s); ctx.fillRect(-6 * s, 120 * s, 12 * s, 18 * s); ctx.restore(); }
}
// dream-cloud version of Monkey, floating over Tian's head
function monkeyDream(ctx, x, y, s, S, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(251,246,234,0.85)'; for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(q) * 110 * s, y - 130 * s + Math.sin(q) * 70 * s, 60 * s, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.arc(x, y - 130 * s, 110 * s, 0, TAU); ctx.fill();
  monkeyK(ctx, x, y - 40 * s + Math.sin(S.t * 2) * 6 * s, s * 0.7, S, { staff: false }); ctx.restore();
}
function tianP(ctx, x, y, s, S, o = {}) { person(ctx, x, y, s, { look: 'tian', t: S.t, blinkSeed: 21, mouth: S.mouth('tian'), ...o }); ctx.save(); ctx.fillStyle = '#b8b0a8'; ctx.beginPath(); const hy = y - 262 * s * 0.98, f = o.face || 0; ctx.moveTo(x - 10 * s + f * 4 * s, hy + 18 * s); ctx.quadraticCurveTo(x + f * 4 * s, hy + 56 * s, x + 10 * s + f * 4 * s, hy + 18 * s); ctx.fill(); ctx.restore(); }
// the red-lacquer courtroom: dais, table, a placard of four characters, columns, all symmetrical
function courtBg() {
  return bgOf('lmcourt', g => {
    g.fillStyle = '#a8443e'; g.fillRect(0, 0, W, H);
    paint(g, cut(rect(60, 60, W - 120, 420), 2), '#c8584a', 3);
    mirror(g, cc => { paint(cc, cut(rect(110, 60, 60, 520), 3), '#7a2a24', 3); paint(cc, cut(rect(250, 60, 60, 520), 4), '#7a2a24', 3); });
    paint(g, cut(rect(W / 2 - 200, 66, 400, 70), 5), '#1e1e26', 3); textCard(g, '明 鏡 高 懸', W / 2, 116, 40, '#f2c84a', 'WenQuanYi Zen Hei', 'center', 1, false, 8);
    paint(g, cut(rect(-10, 520, W + 20, 220), 6), '#c4a46a', 3); for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(80,60,40,0.3)'; g.beginPath(); g.moveTo(i * 110, 520); g.lineTo(i * 110 - 60, H); g.stroke(); }
    paint(g, cut(rect(W / 2 - 260, 330, 520, 40), 7), '#5a1a14', 3);
  });
}
function courtFront(ctx) { paint(ctx, P('ctf', () => rect(W / 2 - 250, 368, 500, 130)), '#7a2a24', 3); ctx.save(); ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 230, 384, 460, 98); ctx.restore(); }
function cottageBg() {
  return bgOf('lmcottage', g => {
    sky(g, [[0, '#d6ecd8'], [1, '#fbf6ea']]); hills(g, 300, 60, '#9fcab0', 4, 3);
    for (let i = 0; i < 14; i++) { const x = 40 + i * 92; g.strokeStyle = '#6a9a5a'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + (i % 2 ? 6 : -6), 120 + (i % 3) * 30); g.stroke(); }
    paint(g, cut(rect(-10, 460, W + 20, 280), 2), '#c4a46a', 3);
    paint(g, cut(ell(W / 2, 610, 520, 70, 30), 3), '#7fb4c8', 3);
    for (let i = 0; i < 9; i++) { const x = W / 2 - 400 + i * 100; paint(g, cut(ell(x, 610 + (i % 2) * 18, 26, 9, 12), 10 + i), '#5a9a5a', 1); if (i % 2 === 0) paint(g, cut(ell(x + 6, 600, 9, 12, 8), 20 + i), '#f2a2b4', 1); }
    // the crooked cottage, dead centre
    paint(g, cut([[W / 2 - 160, 470], [W / 2 - 150, 290], [W / 2 + 160, 300], [W / 2 + 150, 470]], 4), '#c49a5a', 4);
    paint(g, cut([[W / 2 - 200, 300], [W / 2 + 10, 190], [W / 2 + 200, 310]], 5), '#e0b45a', 4);
    paint(g, cut(rect(W / 2 - 40, 360, 80, 110), 6), '#6a4a2a', 3); for (const [x, y] of [[-110, 340], [100, 350], [-60, 440], [120, 420]]) { g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(W / 2 + x, y, 7, 0, TAU); g.fill(); }
  });
}
// ---------- title ----------
SC.title_lm = (ctx, S) => {
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'THE  LITIGATION  MASTER', W / 2, 150, 54, '#7a2a24', 'Jost', 'center', a(0.3), false, 12, '600');
  textCard(ctx, 'and the Monkey King', W / 2, 210, 34, '#7a2a24', 'EBGaramondI', 'center', a(1));
  textCard(ctx, 'after a story by Ken Liu', W / 2, 252, 20, '#a8443e', 'EBGaramondI', 'center', a(1.6));
  ctx.save(); ctx.globalAlpha = a(2.2); tianP(ctx, W / 2 - 130, 640, 1.05, S, { face: 1, smile: 0.4, lookX: 1 }); monkeyK(ctx, W / 2 + 130, 640, 1.05, S, { face: -1, lookX: -1 }); ctx.restore();
};
// ---------- part one ----------
SC.cottage = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, cottageBg());
  if (c === 0) placard(ctx, W / 2, 120, 260, ['Sanli Village', 'near Yangzhou'], PAL.mint, ease(seg(S.since(0), 1, 2)));
  if (c === 1) { tianP(ctx, W / 2 + 260, 660, 1.2, S, { face: -1, smile: 0.2, lookX: -1 }); placard(ctx, W / 2 + 260, 260, 220, ['Tian Haoli', 'a litigation master'], PAL.yellow, ease(seg(S.since(1), 1, 2))); }
  if (c >= 2) {
    // Tian asleep inside (cut-away window), Monkey in his dream cloud
    paint(ctx, P('cwin', () => rect(W / 2 - 130, 310, 260, 120)), '#3a2a20', 2);
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 126, 314, 252, 112); ctx.clip(); paint(ctx, P('bed', () => rect(W / 2 - 110, 390, 220, 30)), '#fbf6ea', 1); ctx.save(); ctx.translate(W / 2 - 40, 395); ctx.rotate(-Math.PI / 2); tianP(ctx, 0, 0, 0.4, S, { eyes: 'closed', smile: 0.6, shadow: false }); ctx.restore(); ctx.restore();
    if (c <= 3) monkeyDream(ctx, W / 2 + 60, 290, 0.9, S, ease(seg(S.since(2), 0, 1)) * (c === 3 ? 1 - ease(seg(S.since(3), 8, 10)) : 1));
    if (c === 2) placard(ctx, W / 2 - 330, 200, 220, ['The Monkey King', 'Sage Equal to Heaven'], PAL.lilac, ease(seg(S.since(2), 2, 3)));
    if (c === 4) { monkeyDream(ctx, W / 2 + 60, 290, 0.9, S, 1); person(ctx, W / 2 + 300, 660, 1.1, { look: 'li', t: S.t, face: -1, smile: -0.3, brows: 'sad', aR: 1.8 + Math.max(0, Math.sin(S.t * 8)) * 0.4, eR: 1.6, blinkSeed: 3 }); textCard(ctx, 'knock  knock', W / 2 + 190, 400, 22, '#3a2a20', 'Caveat', 'center', 0.5 + 0.5 * Math.abs(Math.sin(S.t * 4))); }
  }
};
SC.visit = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('lminside', g => { room(g, PAL.yellow, { floor: '#c4a46a' }); for (const [x, y, r] of [[200, 160, 12], [1040, 220, 9], [900, 120, 7]]) { g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } mirror(g, cc => { paint(cc, cut(rect(150, 230, 130, 160), 3), '#f6e8c0', 2); textCard(cc, '福', 215, 330, 60, '#a8201a', 'WenQuanYi Zen Hei', 'center', 1); }); paint(g, cut(rect(W / 2 - 160, 480, 320, 20), 9), '#8a5a35', 3); }));
  paint(ctx, P('vtab', () => rect(W / 2 - 150, 498, 300, 120)), '#a8703a', 3); for (const sd of [-1, 1]) paint(ctx, P('vcup' + sd, () => rect(W / 2 + sd * 60 - 10, 462, 20, 18)), '#fbf6ea', 1);
  person(ctx, W / 2 - 230, 660, 1.1, { look: 'li', t: S.t, sit: true, face: 1, smile: -0.4, brows: 'sad', tear: c === 1 ? 0.4 : 0, eyes: c === 0 ? 'down' : 'open', mouth: S.mouth('li'), lookX: 1, blinkSeed: 3 });
  tianP(ctx, W / 2 + 230, 660, 1.2, S, { sit: true, face: -1, smile: c === 2 || c === 4 ? 0.5 : 0, lookX: -1 });
  if (c === 0) { ctx.save(); ctx.translate(W / 2, 250); paint(ctx, P('contract', () => rect(-70, -90, 140, 180)), '#fbf6ea', 2); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#3a3030'; ctx.fillRect(-14 + i * -18 + 36, -70, 4, 110); } ctx.fillStyle = '#a8201a'; ctx.beginPath(); ctx.ellipse(-40, 60, 12, 15, 0.3, 0, TAU); ctx.fill(); ctx.restore(); }
  if (c === 3 || c === 4) monkeyDream(ctx, W / 2 + 360, 330, 0.6, S, 1);
  if (c === 5) { placard(ctx, W / 2 - 230, 230, 220, ['songshi', 'litigation master'], PAL.mint, ease(seg(S.since(5), 1, 2))); placard(ctx, W / 2 + 230, 230, 220, ['songgun', 'litigation hooligan'], PAL.salmon, ease(seg(S.since(5), 6, 7))); }
};
SC.court = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.06, W / 2, 400);
    blit(ctx, bgOf('lmgate', g => { sky(g, [[0, '#d6ecd8'], [1, '#fbf6ea']]); paint(g, cut(rect(-10, 520, W + 20, 220), 2), '#c0b4a4', 3); paint(g, cut(rect(W / 2 - 360, 170, 720, 360), 3), '#a8443e', 4); paint(g, cut([[W / 2 - 420, 190], [W / 2, 80], [W / 2 + 420, 190]], 4), '#3a3a44', 4); paint(g, cut(rect(W / 2 - 90, 330, 180, 200), 5), '#6a1a14', 3); mirror(g, cc => paint(cc, cut(ell(W / 2 - 240, 430, 70, 70, 20), 6), '#c48a3a', 3)); }));
    const hit = Math.max(0, Math.sin(S.t * 5));
    tianP(ctx, W / 2 - 330, 660, 1.2, S, { face: -1, smile: 0.4, aL: 2.0 + hit * 0.5, eL: 0.4, lookX: -1, hold: (cc, B) => { cc.fillStyle = '#6a4a2a'; cc.fillRect(-B.shW - 70, B.shY - 80 - hit * 20, 8, 70); } });
    person(ctx, W / 2 + 330, 660, 1.1, { look: 'li', t: S.t, face: -1, smile: -0.3, brows: 'sad', blinkSeed: 3 });
    if (hit > 0.9) { ctx.save(); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(W / 2 - 240 + Math.cos(a) * 80, 430 + Math.sin(a) * 80); ctx.lineTo(W / 2 - 240 + Math.cos(a) * 100, 430 + Math.sin(a) * 100); ctx.stroke(); } ctx.restore(); }
    return;
  }
  const close = c === 3 || c === 6;
  cam(ctx, S, close ? 1.15 : 1.0, close ? 1.2 : 1.05, W / 2, close ? 340 : 400);
  blit(ctx, courtBg());
  person(ctx, W / 2, 470, 1.15, { look: 'yi', t: S.t, smile: c === 6 ? -0.7 : -0.3, brows: c === 6 || c === 1 ? 'sad' : null, mouth: S.mouth('yi'), aR: c === 6 ? 2.2 : 0.3, eR: 0.3, blinkSeed: 4 });
  courtFront(ctx);
  mirror(ctx, (cc, sd) => person(cc, 140, 680, 1.05, { look: 'bailiff', t: S.t, face: 1, smile: -0.2, blinkSeed: sd > 0 ? 40 : 41, hold: (c2, B) => { c2.fillStyle = '#3a2a20'; c2.fillRect(B.shW + 10, B.shY - 120, 7, 300); } }));
  // the kneelers: Li, Tian, and (from line 3) Jie
  person(ctx, W / 2 - 230, 690, 1.0, { look: 'li', t: S.t, sit: true, face: 0, smile: c === 6 ? 0.6 : -0.3, eyes: 'down', blinkSeed: 3 });
  tianP(ctx, W / 2 - 60, 690, 1.05, S, { sit: true, face: 0, smile: 0.3 });
  if (c >= 3) person(ctx, W / 2 + 140, 690, 1.0, { look: 'jie', t: S.t, sit: true, face: 0, smile: c >= 6 ? -0.8 : 0.4, brows: c >= 6 ? 'sad' : null, mouth: S.mouth('jie'), eyes: c >= 6 ? 'wide' : 'open', blinkSeed: 5 });
  if (c === 4) monkeyDream(ctx, W / 2 - 360, 360, 0.6, S, 1);
  // the contract: 下 becomes 不 with one extra stroke
  if (c >= 3 && c <= 7) {
    const k = c === 3 ? ease(seg(S.since(3), 7, 9)) : 1;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + (c === 7 ? 360 : 0), c === 7 ? 260 : 240); if (c === 7) ctx.scale(0.8, 0.8);
    paint(ctx, P('cbig', () => rect(-260, -60, 520, 120)), '#fbf6ea', 3);
    const flip = c >= 6 || (c === 5 && S.since(5) > 3);
    const chars = ['上', '賣', '莊', '稼', '，', flip ? '不' : '下', '賣', '田', '地'];
    chars.forEach((ch, i) => textCard(ctx, ch, -220 + i * 55, 20, 44, i === 5 && flip ? '#a8201a' : '#1e1e26', 'WenQuanYi Zen Hei', 'center', 1));
    ctx.restore();
    if (c >= 6) textCard(ctx, '“ ... but not the field ”', W / 2 + (c === 7 ? 360 : 0), c === 7 ? 330 : 330, 22, '#fbf6ea', 'EBGaramondI', 'center', 1);
  }
  if (c === 7) { ctx.save(); ctx.translate(W / 2 - 60, 560); ctx.fillStyle = '#1e1e26'; ctx.beginPath(); ctx.arc(30, 0, 5, 0, TAU); ctx.fill(); ctx.restore(); placard(ctx, W / 2 - 360, 240, 220, ['one tiny stroke', '下  →  不'], PAL.yellow, ease(seg(S.since(7), 6, 7))); }
};
// ---------- part two ----------
function hutBg() { return bgOf('lmhut', g => { room(g, PAL.lilac, { floor: '#8a7a6a' }); paint(g, cut(rect(W / 2 + 200, 200, 160, 120), 5), '#1e2648', 2); for (let i = 0; i < 6; i++) { g.fillStyle = '#f6efe0'; g.beginPath(); g.arc(W / 2 + 220 + i * 24, 230 + (i % 3) * 22, 1.6, 0, TAU); g.fill(); } }); }
SC.hut = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 3 ? 1.12 : 1.05, W / 2, 400);
  blit(ctx, hutBg());
  tint(ctx, '#1e1a3a', 0.2);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 400, 360, 'rgba(255,200,120,A)', 0.25); ctx.restore();
  paint(ctx, P('hbed', () => rect(W / 2 - 300, 520, 300, 50)), '#c4a46a', 3);
  ctx.save(); ctx.translate(W / 2 - 150, 530); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.9, { look: 'jing', t: S.t, smile: -0.2, mouth: S.mouth('jing'), eyes: c >= 2 ? 'open' : 'closed', shadow: false, blinkSeed: 6 }); ctx.restore();
  paint(ctx, P('hblank', () => rect(W / 2 - 290, 500, 160, 30)), '#7a6a9a', 2);
  person(ctx, W / 2 + 400, 660, 0.7, { look: 'girl1', t: S.t, face: -1, smile: -0.2, blinkSeed: 7 }); person(ctx, W / 2 + 480, 660, 0.85, { look: 'girl2', t: S.t, face: -1, smile: -0.2, blinkSeed: 8 });
  person(ctx, W / 2 + 60, 660, 1.1, { look: 'li', t: S.t, face: -1, smile: -0.4, brows: 'sad', mouth: S.mouth('li'), blinkSeed: 3 });
  const book = c >= 3;
  tianP(ctx, W / 2 + 230, 660, 1.2, S, { face: -1, smile: c === 6 ? -0.4 : -0.1, brows: c >= 5 ? 'sad' : null, eyes: c === 5 ? 'down' : 'open', lookX: -1, hold: book ? (cc, B) => paint(cc, P('lmbook', () => rect(-B.shW - 50, B.shY + 40, 46, 60)), '#a8201a', 2) : null });
  if (c === 1) { ctx.save(); ctx.translate(W / 2 - 400, 260); paint(ctx, P('wanted', () => rect(-70, -90, 140, 180)), '#f6e8c0', 2); textCard(ctx, '緝', 0, -40, 40, '#a8201a', 'WenQuanYi Zen Hei', 'center', 1); ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.arc(0, 30, 30, 0, TAU); ctx.fill(); ctx.restore(); }
  if (c === 3 || c === 4) { // the book's pages: a quiet city, then smoke, drawn only as shapes
    const k = ease(seg(S.since(c), 0.5, 2)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 - 200, 200);
    paint(ctx, P('openbook', () => [[-180, -90], [0, -70], [180, -90], [180, 90], [0, 110], [-180, 90]]), '#fbf6ea', 3);
    for (let i = 0; i < 5; i++) paint(ctx, P('bcity' + i, () => rect(-160 + i * 30, 30 - (i % 3) * 20, 24, 40 + (i % 3) * 20)), '#8a8078', 1);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(80,80,90,0.4)'; ctx.beginPath(); ctx.arc(40 + i * 26, 10 - i * 10 - Math.sin(S.t + i) * 4, 16 + i * 3, 0, TAU); ctx.fill(); }
    ctx.restore(); textCard(ctx, 'An Account of Ten Days at Yangzhou', W / 2 - 200, 340, 18, '#fbf6ea', 'EBGaramondI', 'center', k);
  }
  if (c === 2) placard(ctx, W / 2 - 150, 330, 220, ['Li Xiaojing', 'a man on the run'], PAL.ice, ease(seg(S.since(2), 1, 2)));
};
SC.noodles = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('lmnoodle', g => { room(g, PAL.yellow, { floor: '#c4a46a' }); mirror(g, cc => { paint(cc, cut(rect(150, 230, 130, 160), 3), '#f6e8c0', 2); textCard(cc, '福', 215, 330, 60, '#a8201a', 'WenQuanYi Zen Hei', 'center', 1); }); }));
  paint(ctx, P('ntab', () => rect(W / 2 - 200, 498, 400, 120)), '#a8703a', 3); paint(ctx, P('nbowl', () => [[W / 2 - 160, 478], [W / 2 - 90, 478], [W / 2 - 100, 498], [W / 2 - 150, 498]]), '#fbf6ea', 2);
  tianP(ctx, W / 2 - 260, 660, 1.2, S, { sit: true, face: 1, smile: c === 2 || c === 4 ? -0.1 : -0.3, brows: c === 6 ? 'sad' : null, eyes: c === 6 && S.since(6) > 8 ? 'closed' : 'open', lookX: 1 });
  const appear = c === 0 ? ease(seg(S.since(0), 4, 6)) : 1;
  ctx.save(); ctx.globalAlpha = appear; monkeyK(ctx, W / 2 + 260, 660, 1.2, S, { sit: true, face: -1, smile: c === 5 ? 0.3 : c === 6 ? 0 : 0.6, lookX: -1, staff: true }); ctx.restore();
  if (c === 6) { const k = ease(seg(S.since(6), 10, 14)); ctx.save(); ctx.globalAlpha = 1 - k; ctx.restore(); }
  if (c === 3 || c === 5) { ctx.save(); ctx.translate(W / 2, 240); const k = ease(seg(S.since(c), 0.5, 1.5)); ctx.globalAlpha = k; mono(ctx, '#6a5a4a', cc => person(cc, 0, 120, 0.7, { look: 'jing', t: S.t, sit: true, shadow: false, hold: (c2, B) => paint(c2, P('quill', () => rect(B.shW, B.shY + 20, 30, 40)), '#fbf6ea', 1) }), 0); ctx.restore(); placard(ctx, W / 2, 150, 200, ['Wang Xiuchu', 'who wrote it down'], PAL.yellow, ease(seg(S.since(c), 1, 2))); }
};
SC.farewell = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, cottageBg()); tint(ctx, '#1e1a3a', 0.45);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2 + 420, 110, 40, 0, TAU); ctx.fill(); ctx.restore();
  const go = c === 4 ? ease(seg(S.since(4), 6, 12)) : 0;
  tianP(ctx, W / 2 - 280, 660, 1.2, S, { face: 1, smile: c === 4 ? 0.4 : 0.2, lookX: 1, aR: c <= 2 ? 1.4 : 0.3, eR: 0.3, hold: c === 0 ? (cc, B) => paint(cc, P('letter', () => rect(B.shW + 20, B.shY + 30, 40, 28)), '#fbf6ea', 1) : null });
  const off = go * 700;
  person(ctx, W / 2 + 0 + off, 660, 1.2, { look: 'jing', t: S.t, face: go > 0 ? 1 : -1, walk: go > 0 ? S.t * 4 : null, smile: 0.2, mouth: S.mouth('jing'), lookX: -1, blinkSeed: 6 });
  person(ctx, W / 2 + 150 + off, 660, 1.1, { look: 'li', t: S.t, face: go > 0 ? 1 : -1, walk: go > 0 ? S.t * 4 : null, smile: c === 3 ? -0.3 : 0.1, brows: 'sad', mouth: S.mouth('li'), lookX: -1, blinkSeed: 3 });
  person(ctx, W / 2 + 260 + off, 660, 0.7, { look: 'girl1', t: S.t, face: go > 0 ? 1 : -1, walk: go > 0 ? S.t * 5 : null, blinkSeed: 7 }); person(ctx, W / 2 + 340 + off, 660, 0.85, { look: 'girl2', t: S.t, face: go > 0 ? 1 : -1, walk: go > 0 ? S.t * 5 : null, blinkSeed: 8 });
  if (c === 1) { ctx.save(); ctx.fillStyle = '#e6e6ea'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(W / 2 - 60 + i * 8, 470 - i * 3, 14, 6, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
};
// ---------- part three ----------
SC.trial = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 4 ? 1.18 : 1.05, W / 2, c === 4 ? 360 : 400);
  blit(ctx, courtBg()); tint(ctx, '#1e1a3a', 0.25);
  person(ctx, W / 2 - 120, 470, 1.1, { look: 'yi', t: S.t, smile: c === 3 ? -0.6 : -0.4, mouth: S.mouth('yi'), eyes: c === 3 ? 'wide' : 'open', aR: c === 1 ? 2.2 : 0.3, eR: 0.3, blinkSeed: 4 });
  person(ctx, W / 2 + 120, 470, 1.15, { look: 'falcon', t: S.t, smile: -0.4, mouth: S.mouth('falcon'), eyes: 'down', blinkSeed: 9 });
  courtFront(ctx);
  mirror(ctx, (cc, sd) => person(cc, 140, 680, 1.05, { look: 'bailiff', t: S.t, face: 1, smile: -0.2, blinkSeed: sd > 0 ? 40 : 41, hold: (c2, B) => { c2.fillStyle = '#3a2a20'; c2.fillRect(B.shW + 10, B.shY - 120, 7, 300); } }));
  tianP(ctx, W / 2, 690, 1.05, S, { sit: true, face: 0, smile: c === 2 ? 0.5 : c >= 4 ? -0.3 : 0.1, brows: c >= 4 ? 'sad' : null });
  if (c === 0) placard(ctx, W / 2 + 120, 250, 200, ['a Blood Drop', 'from the capital'], PAL.ice, ease(seg(S.since(0), 3, 4)));
  if (c === 2) { placard(ctx, W / 2, 250, 220, ['sheep & pearls', 'very boring'], PAL.yellow, ease(seg(S.since(2), 2, 3))); }
  if (c === 5) monkeyDream(ctx, W / 2 - 360, 380, 0.6, S, 1);
};
SC.cell = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#2a2430'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('lmcell', g => { g.fillStyle = '#3a3440'; g.fillRect(0, 0, W, H); for (let r = 0; r < 12; r++) for (let i = 0; i < 12; i++) paint(g, cut(rect(i * 120 - (r % 2) * 60, r * 60, 116, 56), r * 12 + i), r % 2 ? '#4a4450' : '#443e4a', 1); paint(g, cut(rect(W / 2 - 60, 120, 120, 80), 300), '#9fb8d8', 2); for (let i = 0; i < 4; i++) { g.fillStyle = '#1e1a22'; g.fillRect(W / 2 - 50 + i * 30, 120, 8, 80); } paint(g, cut(rect(-10, 560, W + 20, 200), 301), '#2a2430', 2); }));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 160, 260, 'rgba(180,210,255,A)', 0.3); ctx.restore();
  const sit = c !== 5;
  tianP(ctx, W / 2 + (c >= 4 ? 0 : 120), 660, 1.2, S, { sit, face: c >= 4 ? 0 : -1, smile: c === 5 ? 0.6 : c === 6 ? 0.2 : -0.3, brows: c <= 3 ? 'sad' : null, eyes: c === 0 ? 'down' : 'open', aR: c === 5 ? 2.4 : 0.3, eR: 0.4, lookX: c >= 4 ? 0 : -1 });
  if (c <= 3) monkeyDream(ctx, W / 2 - 230, 420, 0.7, S, 1);
  if (c === 2) { const k = ease(seg(S.since(2), 6, 9)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 - 230, 160); paint(ctx, P('temple', () => [[-60, 40], [-60, -10], [-80, -10], [0, -60], [80, -10], [60, -10], [60, 40]]), '#a8443e', 2); ctx.fillStyle = '#1e1a22'; ctx.fillRect(-14, 10, 28, 30); ctx.fillRect(-40, -6, 14, 12); ctx.fillRect(26, -6, 14, 12); ctx.fillStyle = '#f2c84a'; ctx.fillRect(70, -90, 4, 90); ctx.restore(); }
  if (c >= 4) { for (let i = 0; i < 4; i++) { const x = W / 2 - 45 + i * 30; ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 60, 120, 120, 80); ctx.clip(); mono(ctx, '#2a2430', cc => person(cc, x + 15, 260, 0.35, { look: 'kidLM', t: S.t, shadow: false }), 0); ctx.restore(); } }
  if (c === 7) { const notes = ['♪', '♫', '♪']; for (let i = 0; i < 9; i++) { const q = (S.t * 0.25 + i / 9) % 1; textCard(ctx, notes[i % 3], W / 2 - 50 + (i * 37) % 110 + Math.sin(S.t + i) * 10, 200 - q * 150, 22, '#f6e0a0', 'Jost', 'center', (1 - q) * 0.9); } }
  if (c === 6) { // the words twisting into nonsense: real-looking characters shuffle and turn into little sheep and pearls
    const k = ease(seg(S.since(6), 2, 10));
    for (let i = 0; i < 8; i++) { const x = W / 2 - 280 + i * 80, y = 300 + Math.sin(S.t * 2 + i) * 10; ctx.save(); ctx.globalAlpha = 1 - k; textCard(ctx, '揚州十日記事書'[i % 7], x, y, 34, '#f6e0a0', 'WenQuanYi Zen Hei', 'center', 1); ctx.restore(); ctx.save(); ctx.globalAlpha = k; if (i % 2) { ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(x, y - 10, 16, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.arc(x + 14, y - 14, 6, 0, TAU); ctx.fill(); } else { for (let j = 0; j < 5; j++) { ctx.fillStyle = '#f6efe0'; ctx.beginPath(); ctx.arc(x - 20 + j * 10, y - 10 + Math.sin(j) * 4, 4, 0, TAU); ctx.fill(); } } ctx.restore(); }
  }
};
SC.square_lm = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 6 ? 1.12 : 1.05, W / 2, 400);
  blit(ctx, bgOf('lmsq', g => { sky(g, [[0, '#e6d8e6'], [1, '#fbf6ea']]); mirror(g, cc => { paint(cc, cut(rect(40, 220, 260, 300), 3), '#c49a5a', 3); paint(cc, cut([[20, 230], [170, 160], [320, 230]], 4), '#3a3a44', 3); }); paint(g, cut(rect(-10, 520, W + 20, 220), 2), '#c0b4a4', 3); paint(g, cut(rect(W / 2 - 160, 440, 320, 90), 5), '#8a5a35', 3); }));
  // the platform; Tian stands upright, not kneeling; the crowd in two symmetrical blocks
  tianP(ctx, W / 2, 450, 1.0, S, { face: 0, smile: c === 5 || c === 6 ? 0.4 : -0.1, brows: c === 1 ? 'sad' : null, eyes: c === 5 ? 'closed' : 'open' });
  person(ctx, W / 2 + 120, 450, 1.0, { look: 'falcon', t: S.t, face: -1, smile: -0.4, blinkSeed: 9 });
  const crowd = ['jie', 'vill1', 'vill2', 'kidLM', 'vill3', 'kidLM', 'girl2', 'vill2'];
  for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, x = W / 2 + sd * (160 + (i % 4) * 110), kid = crowd[i] === 'kidLM' || crowd[i] === 'girl2'; const lk = crowd[i]; person(ctx, x, 690, kid ? 0.8 : 1.0, { look: lk, t: S.t, face: -sd, smile: lk === 'jie' ? 0.6 : kid && (c === 2) ? 0.6 : -0.2, mouth: kid && c === 2 ? S.mouth('kids') : 0, lookX: -sd, blinkSeed: 230 + i }); }
  if (c === 2) { for (let i = 0; i < 8; i++) { const q = (S.t * 0.3 + i / 8) % 1; textCard(ctx, i % 2 ? '♪' : '♫', W / 2 + (i % 2 ? 1 : -1) * (280 + (i % 3) * 40), 560 - q * 200, 22, '#7a2a24', 'Jost', 'center', 1 - q); } }
  if (c >= 3 && c <= 5) monkeyDream(ctx, W / 2 - 330, 360, 0.6, S, 1);
  if (c === 6) { const k = ease(seg(S.since(6), 4, 8)); ctx.save(); ctx.translate(W / 2 - 220, 690); ctx.rotate(k * 0.45); monkeyK(ctx, 0, 0, 1.2, S, { face: 1, lookX: 1, smile: 0.1, eyes: k > 0.5 ? 'closed' : 'open', staff: false }); ctx.restore(); ctx.save(); ctx.globalAlpha = k * 0.5; ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 80, 330 + Math.sin(a) * 120); ctx.lineTo(W / 2 + Math.cos(a) * 140, 330 + Math.sin(a) * 180); ctx.stroke(); } ctx.restore(); if (k > 0) { ctx.save(); ctx.translate(0, 0); ctx.restore(); } }
};
SC.epilogue_lm = (ctx, S) => {
  const k = ease(seg(S.since(0), 6, 12));
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, cottageBg());
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7fb4c8'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(251,246,234,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 400 + i * 60 + Math.sin(x * 0.02 + S.t + i) * 10); ctx.stroke(); } const bx = lerp(W + 100, W / 2, ease(seg(S.since(0), 0, 6))); ctx.translate(bx, 400); paint(ctx, P('boat', () => [[-90, 0], [90, 0], [60, 30], [-60, 30]]), '#8a5a35', 2); paint(ctx, P('sail', () => [[0, -110], [0, -4], [70, -4]]), '#fbf6ea', 2); paint(ctx, P('bkred', () => rect(-20, -20, 26, 20)), '#a8201a', 1); ctx.restore();
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; placard(ctx, W / 2, 150, 300, ['Ten Days at Yangzhou', 'remembered'], PAL.salmon, 1); for (let i = 0; i < 6; i++) { const q = (S.t * 0.2 + i / 6) % 1; textCard(ctx, '♪', W / 2 - 300 + i * 120, 520 - q * 200, 22, '#7a2a24', 'Jost', 'center', 1 - q); } ctx.restore(); }
};
