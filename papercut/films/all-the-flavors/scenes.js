// All the Flavors: a gold-rush town, a red-faced storyteller, and a girl who tells the truth.
// The town is a flat frontier storefront set; Guan Yu's tale is a red-and-gold paper theatre.
'use strict';
Object.assign(LOOKS, {
  lily: { body: 'kid10', skin: '#f6dcc8', hair: '#c4903a', hairStyle: 'long', top: '#5a7ac8', top2: '#4a6ab8', bottom: '#5a7ac8', skirt: true },
  logan: { body: 'adult', skin: '#c8604a', hair: '#1c1614', hairStyle: 'short', top: '#3f6a8a', top2: '#2f5a7a', bottom: '#2f3a4a', h: 1.14 },
  guanyu: { body: 'adult', skin: '#c8402a', hair: '#1c1614', hairStyle: 'short', top: '#2f7a4a', top2: '#1f6a3a', bottom: '#2f7a4a', h: 1.1, hat: 'pillbox', hatColor: '#2f7a4a' },
  guanBoy: { body: 'kid10', skin: '#c8604a', hair: '#1c1614', hairStyle: 'short', top: '#c4a46a', top2: '#b0905a', bottom: '#3a3a44' },
  guanDad: { body: 'adult', skin: '#c8705a', hair: '#8a8078', hairStyle: 'short', top: '#8a6a4a', top2: '#7a5a3a', bottom: '#3a3a44' },
  liubei: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'short', top: '#f2d98a', top2: '#e0c470', bottom: '#f2d98a', hat: 'pillbox', hatColor: '#f2d98a' },
  zhangfei: { body: 'adult', skin: '#8a6a5a', hair: '#1c1614', hairStyle: 'spiky', top: '#2a2a32', top2: '#1e1e26', bottom: '#2a2a32' },
  jackS: { body: 'adult', skin: '#f0cfb0', hair: '#8a5a3a', hairStyle: 'short', top: '#fbf6ea', top2: '#e6e2da', bottom: '#5a4a3a' },
  elsie: { body: 'adult', skin: '#f6dcc8', hair: '#c4903a', hairStyle: 'bun', top: '#b5556a', top2: '#a5455a', bottom: '#b5556a', skirt: true, h: 0.94 },
  ahyan: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#9fcab0', top2: '#86b096', bottom: '#2f3a4a', h: 0.94 },
  miner1: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#4f6a8a', top2: '#3f5a7a', bottom: '#2f3a4a', h: 0.95 },
  miner2: { body: 'adult', skin: '#e9c49c', hair: '#1c1614', hairStyle: 'short', top: '#6a5a4a', top2: '#5a4a3a', bottom: '#2f3a4a', h: 0.97 },
  obee: { body: 'adult', skin: '#f0cfb0', hair: '#5a4030', hairStyle: 'spiky', top: '#8a3a2a', top2: '#7a2a1a', bottom: '#3a3020' },
  crick: { body: 'adult', skin: '#e9c7a0', hair: '#2a2420', hairStyle: 'short', top: '#4a4a3a', top2: '#3a3a2a', bottom: '#3a3020', h: 1.04 },
  sheriff: { body: 'adult', skin: '#e9c7a0', hair: '#8a8078', hairStyle: 'short', top: '#8a6a4a', top2: '#7a5a3a', bottom: '#3a3a44' },
  judge: { body: 'adult', skin: '#f2d6bc', hair: '#e6e0d6', hairStyle: 'short', top: '#1e1e26', top2: '#141418', bottom: '#1e1e26', h: 1.02, glasses: true },
});
function beard(ctx, x, y, s, look = 'logan') { const h = (LOOKS[look].h || 1), hy = y - 262 * s * h; ctx.save(); ctx.fillStyle = '#1c1614'; ctx.beginPath(); ctx.moveTo(x - 20 * s, hy + 12 * s); ctx.quadraticCurveTo(x - 24 * s, hy + 60 * s, x, hy + 92 * s); ctx.quadraticCurveTo(x + 24 * s, hy + 60 * s, x + 20 * s, hy + 12 * s); ctx.quadraticCurveTo(x, hy + 30 * s, x - 20 * s, hy + 12 * s); ctx.fill(); ctx.restore(); }
function loganP(ctx, x, y, s, S, o = {}) { person(ctx, x, y, s, { look: 'logan', t: S.t, blinkSeed: 11, mouth: S.mouth('logan'), ...o }); beard(ctx, x + (o.face || 0) * 2 * s, y, s); }
function pipa(ctx, x, y, s, rot = -0.6) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); paint(ctx, P('pipa', () => [[0, -70], [10, -40], [26, 10], [20, 40], [0, 50], [-20, 40], [-26, 10], [-10, -40]]), '#c48a3a', 2); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 3, -66); ctx.lineTo(i * 6, 40); ctx.stroke(); } ctx.restore(); }
function theatreRG(ctx, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  paint(ctx, P('tgL', () => rect(-10, -10, 90, H + 20)), '#a8201a', 4); paint(ctx, P('tgR', () => rect(W - 80, -10, 90, H + 20)), '#a8201a', 4);
  paint(ctx, P('tgT', () => { const p = [[-10, -10], [W + 10, -10], [W + 10, 70]]; for (let i = 12; i >= 0; i--) p.push([i * W / 12, 70 + (i % 2 ? 0 : 22)]); p.push([-10, 70]); return p; }), '#a8201a', 4);
  ctx.fillStyle = '#e0b45a'; for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.arc(i * W / 12, 92, 6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// ---------- title ----------
SC.title_af = (ctx, S) => {
  ctx.fillStyle = '#f6e8c0'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 5; ctx.strokeRect(70, 60, W - 140, H - 120); ctx.restore();
  const a = k => ease(seg(S.t, k, k + 1));
  // a wanted-poster style frame, but for a feast
  textCard(ctx, 'ALL  THE  FLAVORS', W / 2, 170, 64, '#5a2a24', 'Jost', 'center', a(0.3), false, 12, '600');
  textCard(ctx, 'a tale of Guan Yu, the Chinese god of war, in America', W / 2, 230, 24, '#a8443e', 'EBGaramondI', 'center', a(1));
  textCard(ctx, 'after the novella by Ken Liu', W / 2, 268, 20, '#6a3a2a', 'EBGaramondI', 'center', a(1.6));
  const items = [['甜', 'sweet', '#e7a2a4'], ['酸', 'sour', '#f2d98a'], ['苦', 'bitter', '#7fb090'], ['辣', 'hot', '#c8302a'], ['咸', 'salty', '#bfe6f6']];
  items.forEach(([zh, en, col], i) => { const x = W / 2 - 400 + i * 200, aa = a(2.2 + i * 0.4); ctx.save(); ctx.globalAlpha = aa; paint(ctx, P('fbowl' + i, () => [[x - 60, 420], [x + 60, 420], [x + 44, 470], [x - 44, 470]]), '#fbf6ea', 3); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, 420, 58, 14, 0, 0, TAU); ctx.fill(); ctx.restore(); textCard(ctx, zh, x, 380, 34, '#5a2a24', 'WenQuanYi Zen Hei', 'center', aa); textCard(ctx, en, x, 510, 18, '#6a3a2a', 'EBGaramondI', 'center', aa); });
};
// ---------- the town ----------
function townBg(key, dusk) {
  return bgOf(key, g => {
    sky(g, dusk ? [[0, '#3a3a6a'], [0.6, '#e7a2a4'], [1, '#f6c8a0']] : [[0, '#bfe6f6'], [1, '#f6efe0']]);
    hills(g, 300, 70, dusk ? '#5a5a7a' : '#7fa0a0', 3, 3); for (let i = 0; i < 30; i++) { g.fillStyle = dusk ? '#2a3048' : '#2f5a4a'; const x = i * 46; g.beginPath(); g.moveTo(x, 330); g.lineTo(x + 12, 270 - (i % 3) * 10); g.lineTo(x + 24, 330); g.fill(); }
    // false-front frontier shops in a row, perfectly square to the camera
    const cols = ['#c4a46a', '#e7a2a4', '#9fcab0', '#f2d98a', '#b9a6d6', '#c4a46a'];
    const names = ['GENERAL STORE', 'BAKERY', 'ASSAY OFFICE', 'SEAVER & CO.', 'HOTEL', 'BARBER'];
    for (let i = 0; i < 6; i++) { const x = 30 + i * 205; paint(g, cut(rect(x, 230 - (i % 2) * 30, 190, 300 + (i % 2) * 30), 3 + i), cols[i], 3); paint(g, cut(rect(x + 20, 360, 60, 120), 10 + i), '#6a4a32', 2); paint(g, cut(rect(x + 100, 360, 70, 70), 20 + i), dusk ? '#f6c87a' : '#d6e9f2', 2); textCard(g, names[i], x + 95, 270 - (i % 2) * 30, 14, '#3a2a20', 'Jost', 'center', 1, false, 3, '600'); }
    paint(g, cut(rect(-10, 480, W + 20, 30), 30), '#8a6a4a', 2);
    paint(g, cut(rect(-10, 510, W + 20, 230), 31), '#c4a46a', 3);
    if (dusk) { g.fillStyle = 'rgba(30,24,50,0.25)'; g.fillRect(0, 0, W, H); }
  });
}
SC.town = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 0) {
    blit(ctx, townBg('aftown', false));
    // a ledger of what burned, ticking down the side, and charred gaps in the street
    ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 6; i++) if (i % 2 === 0) { ctx.fillStyle = '#3a3030'; ctx.fillRect(30 + i * 205, 200, 190, 280); } ctx.restore();
    const lines = ['24 saloons', '8 hotels', '7 bakeries', '36 shops']; lines.forEach((l, i) => placard(ctx, W / 2 - 360 + i * 240, 130, 180, [l], PAL.yellow, ease(seg(S.since(0), 4 + i * 1.2, 5 + i * 1.2))));
    return;
  }
  blit(ctx, townBg('aftown', false));
  if (c === 1) {
    const k = ease(seg(S.since(1), 0, 9));
    for (let i = 0; i < 7; i++) { const x = lerp(-200, W / 2 - 360, k) + i * 110; ctx.save(); person(ctx, x, 640, 1.0, { look: i === 3 ? 'logan' : i % 2 ? 'miner1' : 'miner2', t: S.t, face: 1, walk: k < 1 ? S.t * 5 + i : null, smile: 0.2, blinkSeed: 20 + i, hold: (cc, B) => { cc.strokeStyle = '#c4a46a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-60, B.shY - 10); cc.lineTo(60, B.shY - 10); cc.stroke(); cc.fillStyle = '#a8865a'; cc.fillRect(-70, B.shY - 4, 20, 26); cc.fillRect(50, B.shY - 4, 20, 26); } }); ctx.restore(); if (i === 3) beard(ctx, x, 640, 1.0); }
    placard(ctx, W / 2, 140, 220, ['twenty-seven miners'], PAL.yellow, ease(seg(S.since(1), 4, 5)));
    return;
  }
  person(ctx, W / 2 - 200, 640, 1.25, { look: 'jackS', t: S.t, face: 1, smile: 0.4, lookX: 1, blinkSeed: 2, hold: (cc, B) => paint(cc, P('akey', () => rect(B.shW + 20, B.shY + 40, 20, 10)), '#e0b45a', 1) });
  loganP(ctx, W / 2 + 120, 640, 1.2, S, { face: -1, smile: 0.4, lookX: -1 });
  ctx.save(); ctx.translate(W - 220, 300); paint(ctx, P('afwin', () => rect(-60, -50, 120, 100)), '#fbf6ea', 3); ctx.fillStyle = '#f6c87a'; ctx.fillRect(-50, -40, 100, 80); ctx.beginPath(); ctx.rect(-50, -40, 100, 80); ctx.clip(); person(ctx, 0, 150, 0.7, { look: 'lily', t: S.t, smile: 0.4, shadow: false, blinkSeed: 3 }); ctx.restore();
};
SC.porch = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, townBg('aftownD', true));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 520, 300, 'rgba(255,190,120,A)', 0.3); ctx.restore();
  if (c === 0) for (let i = 0; i < 4; i++) { const q = (S.t * 0.8 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; textCard(ctx, ['BONG', 'clack', 'CRASH', '♪'][i], W / 2 - 300 + i * 200, 360 - q * 60, 22, '#f6e0a0', 'Jost', 'center', 1, false, 3, '600'); ctx.restore(); }
  // the miners in a ring on the street, Logan in the middle with his lute
  for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1, x = W / 2 + sd * (150 + (i % 3) * 110); person(ctx, x, 650, 0.95, { look: i % 2 ? 'miner1' : 'miner2', t: S.t, sit: true, face: -sd, smile: 0.5 + 0.3 * Math.sin(S.t * 3 + i), lookX: -sd, blinkSeed: 30 + i }); }
  loganP(ctx, W / 2, 640, 1.25, S, { sit: true, smile: 0.4, eyes: c === 1 ? 'closed' : 'open', aR: 1.2, eR: 1.8, aL: 1.2, eL: 1.6 });
  pipa(ctx, W / 2 + 10, 470, 1.1);
  if (c >= 1) for (let i = 0; i < 3; i++) { const q = (S.t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; textCard(ctx, '♪', W / 2 + 60 + q * 40, 320 - q * 80, 26, '#f6e0a0', 'EBGaramond', 'center', 1); ctx.restore(); }
  if (c === 2 || c === 3) { // the Seavers' porch, stage left, in a lit doorway
    ctx.save(); paint(ctx, P('sdoor', () => rect(60, 250, 200, 270)), '#f6c87a', 3); ctx.restore();
    person(ctx, 120, 520, 0.95, { look: 'elsie', t: S.t, face: 1, smile: -0.3, mouth: S.mouth('elsie'), blinkSeed: 4 });
    person(ctx, 210, 520, 0.98, { look: 'jackS', t: S.t, face: 1, smile: 0.5, mouth: S.mouth('jack'), blinkSeed: 2 });
    person(ctx, 170, 520, 0.6, { look: 'lily', t: S.t, face: 1, smile: 0.6, lookX: 1, blinkSeed: 3 });
  }
  if (c === 4) { textCard(ctx, 'Lao Guan', W / 2 - 200, 220, 30, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(4), 0.5, 1.5))); textCard(ctx, '→  Logan', W / 2 + 120, 220, 30, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(4), 3, 4))); textCard(ctx, '老关', W / 2 - 200, 270, 26, '#e7a2a4', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(4), 0.5, 1.5))); }
};
SC.garden = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('afgarden', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efe0']]); hills(g, 280, 60, '#7fa0a0', 4, 3); paint(g, cut(rect(-10, 360, W + 20, 380), 2), '#8a6a3a', 3); for (let r = 0; r < 4; r++) { paint(g, cut(rect(120, 380 + r * 60, W - 240, 30), 10 + r), '#6a4a2a', 2); for (let i = 0; i < 14; i++) { const x = 140 + i * 72; g.fillStyle = ['#4f8a4a', '#7fb090', '#9fcab0', '#2f7a4a'][r]; g.beginPath(); g.ellipse(x, 384 + r * 60, 18, 12, 0, 0, TAU); g.fill(); if (r === 1 && i % 3 === 0) { g.fillStyle = '#f2903a'; g.beginPath(); g.arc(x, 392 + r * 60, 8, 0, TAU); g.fill(); } } } for (let i = 0; i < 26; i++) paint(g, cut(rect(i * 50, 300, 8, 70), 40 + i), '#c4a46a', 1); paint(g, cut(rect(-10, 320, W + 20, 8), 70), '#c4a46a', 1); }));
  const climb = c === 0 ? ease(seg(S.since(0), 4, 7)) : 1;
  person(ctx, lerp(120, W / 2 - 220, climb), lerp(380, 640, climb), lerp(0.7, 1.0, climb), { look: 'lily', t: S.t, face: 1, walk: climb > 0 && climb < 1 ? S.t * 6 : null, smile: 0.4, mouth: S.mouth('lily'), lookX: 1, blinkSeed: 3 });
  loganP(ctx, W / 2 + 160, 640, 1.25, S, { face: -1, smile: c >= 1 ? 0.6 : 0, lookX: -1, aR: c === 3 ? 1.6 : 0.4, eR: 1.0, hold: (cc, B) => { if (c === 0) { cc.strokeStyle = '#6a4a2a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-B.shW - 10, B.shY); cc.lineTo(-B.shW - 50, B.shY + 200); cc.stroke(); } } });
  if (c === 3) { ctx.save(); for (let i = 0; i < 12; i++) { ctx.fillStyle = '#1e1e26'; ctx.beginPath(); ctx.ellipse(W / 2 + 40 + (i % 4) * 14, 470 + Math.floor(i / 4) * 10, 4, 6, 0.4, 0, TAU); ctx.fill(); } ctx.restore(); }
};
// ---------- the story of Guan Yu ----------
SC.weiqi = (ctx, S) => {
  const c = S.cur;
  if (c === 1 || c === 2) {
    // overhead: a grid scratched in the dirt, lotus seeds and watermelon seeds
    ctx.fillStyle = '#a8865a'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.08, W / 2, 330);
    ctx.strokeStyle = 'rgba(60,40,20,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 13; i++) { const p = i * 40; ctx.beginPath(); ctx.moveTo(W / 2 - 240, 90 + p); ctx.lineTo(W / 2 + 240, 90 + p); ctx.moveTo(W / 2 - 240 + p, 90); ctx.lineTo(W / 2 - 240 + p, 570); ctx.stroke(); }
    const n = Math.floor(S.since(c) * 2 + (c === 2 ? 14 : 0)); const r = rng(5);
    for (let i = 0; i < Math.min(n, 40); i++) { const gx = Math.floor(r() * 13), gy = Math.floor(r() * 13); ctx.fillStyle = i % 2 ? '#fbf6ea' : '#1e1e26'; ctx.beginPath(); ctx.ellipse(W / 2 - 240 + gx * 40, 90 + gy * 40, i % 2 ? 11 : 7, i % 2 ? 11 : 11, 0.4, 0, TAU); ctx.fill(); }
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 360, 520); paint(ctx, P('whand' + sd, () => ell(0, 0, 50, 30, 20)), sd < 0 ? '#f6dcc8' : '#c8604a', 3); ctx.restore(); }
    return;
  }
  ctx.fillStyle = '#f6e8c0'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  // the paper theatre: a farmhouse in the dry northwest, a boy and his father
  paint(ctx, P('nwsky', () => rect(0, 0, W, 360)), '#f2d98a', 2); hills(ctx, 360, 40, '#c4a46a', 5, 3);
  paint(ctx, P('nwhouse', () => rect(W / 2 - 160, 300, 320, 220)), '#e6d8b8', 3); paint(ctx, P('nwroof', () => [[W / 2 - 190, 310], [W / 2, 240], [W / 2 + 190, 310]]), '#6a4a32', 3);
  paint(ctx, P('nwground', () => rect(-10, 520, W + 20, 220)), '#c4a46a', 3);
  person(ctx, W / 2 - 160, 650, 1.2, { look: 'guanDad', t: S.t, sit: true, face: 1, smile: 0.5, lookX: 1, blinkSeed: 40, aR: c === 3 ? 1.6 : 0.3, eR: 1.6 });
  person(ctx, W / 2 + 140, 650, 0.95, { look: 'guanBoy', t: S.t, sit: true, face: -1, smile: c === 3 ? 0.4 : 0.6, eyes: c === 3 && S.since(3) > 4 ? 'closed' : 'open', lookX: -1, blinkSeed: 41 });
  paint(ctx, P('nwtable', () => rect(W / 2 - 80, 560, 160, 16)), '#6a4a32', 2);
  if (c === 3) { const items = ['sweet', 'sour', 'bitter', 'hot', 'salty']; items.forEach((t, i) => textCard(ctx, t, W / 2 - 280 + i * 140, 200, 24, '#a8201a', 'EBGaramondI', 'center', ease(seg(S.since(3), 6 + i * 0.8, 7 + i * 0.8)))); }
  theatreRG(ctx);
};
SC.peach = (ctx, S) => {
  const c = S.cur;
  if (c === 2 || c === 4) {
    cam(ctx, S, 1.0, 1.05, W / 2, 400); blit(ctx, bgOf('afgarden', () => {}));
    person(ctx, W / 2 - 160, 640, 1.0, { look: 'lily', t: S.t, sit: true, face: 1, smile: c === 4 ? -0.4 : 0.2, brows: c === 4 ? 'sad' : null, mouth: S.mouth('lily'), lookX: 1, blinkSeed: 3 });
    loganP(ctx, W / 2 + 140, 640, 1.25, S, { sit: true, face: -1, smile: 0.2, lookX: -1 });
    return;
  }
  ctx.fillStyle = '#f6e8c0'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 3) {
    // a battlefield of paper banners, Guan Yu alone at the front while his brother rides away
    paint(ctx, P('bfsky', () => rect(0, 0, W, 400)), '#c8806a', 2); paint(ctx, P('bfground', () => rect(-10, 400, W + 20, 340)), '#8a6a4a', 3);
    for (let i = 0; i < 16; i++) { const x = 120 + i * 70, y = 330 + (i % 3) * 20; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 120); ctx.stroke(); paint(ctx, P('ban' + i, () => [[x, y - 120], [x + 40, y - 112], [x, y - 80]]), i % 2 ? '#2a2a32' : '#5a5a6a', 1); }
    const k = ease(seg(S.since(3), 2, 8)); mono(ctx, '#1e1e26', cc => person(cc, lerp(W / 2 + 100, W + 100, k), 560, 0.8, { look: 'zhangfei', t: S.t, face: 1, walk: S.t * 8, shadow: false }), 1);
    person(ctx, W / 2 - 100, 640, 1.3, { look: 'guanyu', t: S.t, face: 1, smile: 0, lookX: 1, aR: 2.4, eR: 0.3, blinkSeed: 42, hold: (cc, B) => { cc.strokeStyle = '#c0c8d4'; cc.lineWidth = 5; cc.beginPath(); cc.moveTo(B.shW, B.shY - 200); cc.lineTo(B.shW, B.shY + 200); cc.stroke(); cc.fillStyle = '#c0c8d4'; cc.beginPath(); cc.moveTo(B.shW, B.shY - 200); cc.quadraticCurveTo(B.shW + 40, B.shY - 230, B.shW + 10, B.shY - 270); cc.fill(); } }); beard(ctx, W / 2 - 100, 640, 1.3, 'guanyu');
    theatreRG(ctx); return;
  }
  // the peach orchard: pink blossoms, three brothers bowing, symmetrical
  paint(ctx, P('posky', () => rect(0, 0, W, 420)), '#f6d8d4', 2); paint(ctx, P('poground', () => rect(-10, 420, W + 20, 320)), '#9fcab0', 3);
  for (let i = 0; i < 6; i++) { const x = 150 + i * 196; paint(ctx, P('ptr' + i, () => rect(x - 10, 260, 20, 180)), '#6a4a3a', 2); paint(ctx, P('ptc' + i, () => ell(x, 230, 90, 70, 24)), '#f3cbc5', 3); }
  for (let i = 0; i < 24; i++) { const q = (S.t * 0.08 + i / 24) % 1; ctx.fillStyle = '#e7a2a4'; ctx.beginPath(); ctx.ellipse((i * 97 + Math.sin(S.t + i) * 30) % W, q * H, 5, 3, i, 0, TAU); ctx.fill(); }
  if (c === 5) { ctx.save(); const k = ease(seg(S.since(5), 4, 8)); ctx.globalAlpha = 1 - k; person(ctx, W / 2, 640, 1.3, { look: 'guanyu', t: S.t, smile: 0.3, blinkSeed: 42 }); beard(ctx, W / 2, 640, 1.3, 'guanyu'); ctx.restore(); if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 450, 200 * k + 20, 'rgba(255,220,180,A)', (1 - k) * 0.6); ctx.restore(); } placard(ctx, W / 2, 380, 260, ['Guan Yu', 'whereabouts unknown'], PAL.salmon, ease(seg(S.since(5), 9, 10))); theatreRG(ctx); return; }
  const bow = c === 1 ? Math.max(0, Math.sin(S.since(1) * 1.2)) * 0.25 : 0;
  [['liubei', -220], ['guanyu', 0], ['zhangfei', 220]].forEach(([lk, dx], i) => { ctx.save(); ctx.translate(W / 2 + dx, 640); ctx.rotate(dx < 0 ? bow : dx > 0 ? -bow : 0); person(ctx, 0, 0, 1.2, { look: lk, t: S.t, face: dx < 0 ? 1 : dx > 0 ? -1 : 0, smile: 0.4, blinkSeed: 42 + i }); if (lk === 'guanyu') beard(ctx, 0, 0, 1.2, 'guanyu'); ctx.restore(); });
  if (c === 1) textCard(ctx, '桃园结义', W / 2, 160, 40, '#a8201a', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(1), 1, 2)));
  if (c === 0) { placard(ctx, W / 2 - 220, 380, 150, ['Liu Bei', 'wise'], PAL.salmon, ease(seg(S.since(0), 6, 7))); placard(ctx, W / 2 + 220, 380, 150, ['Zhang Fei', 'loud'], PAL.salmon, ease(seg(S.since(0), 8, 9))); }
  theatreRG(ctx);
};
// ---------- the Missouri Boys ----------
SC.creek = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 3 ? 1.1 : 1.05, W / 2, 420);
  blit(ctx, bgOf('afcreek', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efe0']]); hills(g, 260, 80, '#7fa0a0', 6, 3); for (let i = 0; i < 30; i++) { g.fillStyle = '#2f5a4a'; const x = i * 46; g.beginPath(); g.moveTo(x, 360); g.lineTo(x + 14, 270 - (i % 3) * 14); g.lineTo(x + 28, 360); g.fill(); } paint(g, cut(rect(-10, 360, W + 20, 380), 2), '#a8865a', 3); paint(g, cut([[0, 560], [W, 540], [W, 620], [0, 640]], 3), '#6a9ac8', 3); }));
  if (c === 0) { ctx.save(); ctx.translate(W / 2, 330); paint(ctx, P('wanted', () => rect(-200, -160, 400, 320)), '#f6e8c0', 3); textCard(ctx, 'WANTED?', 0, -110, 34, '#5a2a24', 'Jost', 'center', 1, false, 8, '600'); ctx.beginPath(); ctx.rect(-180, -80, 360, 200); ctx.clip(); person(ctx, -90, 240, 0.9, { look: 'obee', t: S.t, smile: -0.2, shadow: false }); person(ctx, 90, 240, 0.9, { look: 'crick', t: S.t, smile: -0.2, shadow: false }); ctx.restore(); textCard(ctx, 'Obee', W / 2 - 90, 500, 20, '#5a2a24', 'EBGaramondI', 'center', 1); textCard(ctx, 'Crick', W / 2 + 90, 500, 20, '#5a2a24', 'EBGaramondI', 'center', 1); return; }
  // the miners washing gold in the creek; Lily on a rock
  const panning = c === 1;
  for (let i = 0; i < 4; i++) { const x = W / 2 - 160 + i * 110; person(ctx, x, 600, 0.9, { look: i % 2 ? 'miner1' : 'miner2', t: S.t, face: -1, smile: panning ? 0.3 : -0.3, eyes: c >= 2 ? 'wide' : 'open', aR: panning ? 1.2 : 0.3, eR: 1.4, blinkSeed: 50 + i }); }
  const throwK = c === 4 ? seg(S.since(4), 1, 2.5) : 0;
  const lx = c >= 3 ? W / 2 - 300 : W / 2 - 240;
  if (c >= 2) {
    // the outlaws on the right, pistols out
    person(ctx, W / 2 + 320, 640, 1.2, { look: 'obee', t: S.t, face: -1, smile: c === 2 ? 0.3 : -0.4, mouth: S.mouth('obee'), eyes: c === 4 ? 'wide' : 'open', aL: c <= 3 ? 1.6 : 0.3, eL: 0.2, lookX: -1, blinkSeed: 60, walk: c === 4 && S.since(4) > 6 ? S.t * 10 : null });
    if (throwK < 0.4) person(ctx, W / 2 + 450, 640, 1.15, { look: 'crick', t: S.t, face: -1, smile: 0.2, lookX: -1, aL: 1.4, eL: 0.2, blinkSeed: 61 });
    if (c === 4 && throwK >= 0.4) { const k = clamp((throwK - 0.4) / 0.6, 0, 1); ctx.save(); ctx.translate(lerp(W / 2 + 450, W / 2 + 120, k), lerp(640, 600, k) - Math.sin(k * Math.PI) * 160); ctx.rotate(k * 2.4 + 0.6); person(ctx, 0, 0, 1.0, { look: 'crick', t: S.t, eyes: 'closed', shadow: false }); ctx.restore(); if (k >= 1) { for (let i = 0; i < 6; i++) { const q = (S.since(4) * 0.8 + i / 6) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.7; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(W / 2 + 120, 600, 20 + q * 80, 6 + q * 14, 0, 0, TAU); ctx.stroke(); ctx.restore(); } } }
  }
  person(ctx, lx, 600, 0.8, { look: 'lily', t: S.t, face: 1, smile: c >= 2 ? -0.3 : 0.4, eyes: c >= 2 && c < 4 ? 'wide' : 'open', lookX: 1, blinkSeed: 3 });
  const gx = c >= 3 ? W / 2 - 160 : W / 2 - 420;
  if (c >= 3) {
    const charge = c === 4 ? ease(seg(S.since(4), 0, 1.2)) : 0;
    loganP(ctx, lerp(gx, W / 2 + 300, charge * (1 - throwK * 0.6)), 640, 1.3, S, { face: 1, smile: c === 4 && S.since(4) > 4 ? 0.3 : -0.4, brows: c === 3 ? 'sad' : null, eyes: c === 4 && S.since(4) < 3 ? 'wide' : 'open', aR: c === 4 ? 2.2 : 0.3, eR: 0.4, aL: c === 4 ? 2.2 : 0.3, eL: 0.4, lookX: c === 4 && S.since(4) > 6 ? -1 : 1, walk: charge > 0 && charge < 1 ? S.t * 8 : null });
    if (c === 3 && S.since(3) > 2.4) { ctx.fillStyle = '#a8201a'; ctx.beginPath(); ctx.arc(gx + 24, 640 - 220, 8, 0, TAU); ctx.fill(); }
    if (c === 3 && S.since(3) > 2 && S.since(3) < 2.5) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
};
SC.kitchen_af = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 2) { blit(ctx, bgOf('afgarden', () => {})); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 200, 300, 'rgba(255,230,170,A)', 0.4); ctx.restore(); loganP(ctx, W / 2, 640, 1.25, S, { smile: 0.6, eyes: 'closed', aR: 1.2, eR: 1.2, hold: (cc, B) => { cc.strokeStyle = '#6a4a2a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(B.shW + 10, B.shY); cc.lineTo(B.shW + 50, B.shY + 200); cc.stroke(); } }); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(W / 2 - 50, 640 - 230, 40, 14); for (let i = 0; i < 3; i++) { const q = (S.t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; textCard(ctx, '♪', W / 2 + 80 + q * 30, 340 - q * 60, 22, '#6a3a2a', 'EBGaramond', 'center', 1); ctx.restore(); } return; }
  blit(ctx, bgOf('afkitchen', g => { room(g, PAL.ice, { floor: '#8a6a4a' }); paint(g, cut(rect(W / 2 - 120, 110, 240, 180), 3), '#fbf6ea', 3); g.fillStyle = '#1e2648'; g.fillRect(W / 2 - 106, 124, 212, 152); g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(W / 2 + 40, 170, 16, 0, TAU); g.fill(); paint(g, cut(rect(W / 2 - 220, 470, 440, 20), 4), '#8a5a35', 3); paint(g, cut(rect(W / 2 - 210, 490, 420, 170), 5), '#a8703a', 3); }));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 440, 160, 'rgba(255,210,140,A)', 0.4); ctx.restore();
  paint(ctx, P('afcandle', () => rect(W / 2 - 6, 430, 12, 40)), '#fbf6ea', 1); ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.arc(W / 2, 424 + Math.sin(S.t * 9), 5, 0, TAU); ctx.fill();
  person(ctx, W / 2 - 200, 640, 1.0, { look: 'lily', t: S.t, sit: true, face: 1, smile: -0.2, mouth: S.mouth('lily'), lookX: 1, blinkSeed: 3 });
  person(ctx, W / 2 + 200, 640, 1.25, { look: 'jackS', t: S.t, sit: true, face: -1, smile: 0.2, mouth: S.mouth('jack'), lookX: -1, blinkSeed: 2 });
  paint(ctx, P('afkf', () => rect(W / 2 - 210, 490, 420, 170)), '#a8703a', 3);
  for (const sd of [-1, 1]) { paint(ctx, P('afcup' + sd, () => rect(W / 2 + sd * 90 - 14, 448, 28, 22)), '#fbf6ea', 1); }
};
// ---------- the feast ----------
SC.feast = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('affeast', g => { room(g, PAL.pink, { floor: '#c98a8a' }); for (let i = 0; i < 9; i++) { const x = 120 + i * 130; g.strokeStyle = '#6a3a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 110); g.stroke(); paint(g, cut(ell(x, 130, 26, 32, 18), 3 + i), '#c8302a', 2); g.fillStyle = '#e0b45a'; g.fillRect(x - 18, 100, 36, 6); g.fillRect(x - 18, 156, 36, 6); } paint(g, cut(rect(W / 2 - 100, 210, 200, 220), 20), '#8a5a35', 3); paint(g, cut(rect(W / 2 - 86, 224, 172, 206), 21), '#f6c87a', 1); paint(g, cut(rect(W / 2 - 440, 470, 880, 20), 22), '#6a3a2a', 3); }));
  if (c >= 5) { ctx.fillStyle = '#1e2648'; ctx.fillRect(W / 2 - 86, 224, 172, 206); }
  // the long banquet table, dishes in a perfect row, each a different colour
  const dishes = ['#e7a2a4', '#f2d98a', '#7fb090', '#c8302a', '#bfe6f6', '#f2903a', '#b9a6d6'];
  dishes.forEach((col, i) => { const x = W / 2 - 360 + i * 120; paint(ctx, P('fdish' + i, () => ell(x, 466, 48, 12, 20)), '#fbf6ea', 2); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, 462, 34, 9, 0, 0, TAU); ctx.fill(); if (c <= 4) { ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 450); ctx.bezierCurveTo(x - 8, 430, x + 8, 420, x, 400 - Math.sin(S.t * 2 + i) * 6); ctx.stroke(); ctx.restore(); } });
  const guests = [['elsie', -420, 'elsie'], ['jackS', -300, 'jack'], ['lily', -180, 'lily'], ['ahyan', 180, 'ahyan'], ['miner1', 300, null], ['miner2', 420, null]];
  const stop = c >= 5;
  guests.forEach(([lk, dx, who], i) => person(ctx, W / 2 + dx, 650, lk === 'lily' ? 0.9 : 1.05, { look: lk, t: S.t, sit: true, face: dx < 0 ? 1 : -1, smile: stop ? -0.3 : (lk === 'elsie' && c < 3 ? 0 : 0.7), eyes: stop ? 'wide' : 'open', mouth: who ? S.mouth(who) : 0, lookX: stop ? 0 : dx < 0 ? 1 : -1, aR: !stop && c === 4 && Math.sin(S.t * 4 + i) > 0 ? 1.8 : 0.3, eR: 0.6, blinkSeed: 70 + i }));
  paint(ctx, P('ftableF', () => rect(W / 2 - 430, 490, 860, 170)), '#8a5a35', 3);
  if (!stop) { loganP(ctx, W / 2, 640, 1.2, S, { face: 0, smile: 0.7, aR: 1.6 + Math.abs(Math.sin(S.t * 6)) * 0.5, eR: 0.4, hold: (cc, B) => { cc.fillStyle = '#2a2a32'; cc.beginPath(); cc.ellipse(-B.shW - 30, B.shY + 60, 40, 12, 0, 0, Math.PI); cc.fill(); } }); if (c === 0) for (let i = 0; i < 3; i++) { const q = (S.t * 1.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; textCard(ctx, 'chop', W / 2 + 120 + i * 50, 360 - q * 40, 18, '#6a3a2a', 'EBGaramondI', 'center', 1); ctx.restore(); } }
  else { loganP(ctx, W / 2 + 60, 640, 1.2, S, { face: -1, smile: 0, lookX: -1 }); person(ctx, W / 2, 430 + 0, 1.0, { look: 'sheriff', t: S.t, smile: -0.3, brows: 'sad', mouth: S.mouth('sheriff'), blinkSeed: 80 }); ctx.save(); ctx.globalAlpha = 0.6; mono(ctx, '#2a2a32', cc => person(cc, W / 2 + 70, 430, 0.9, { look: 'obee', t: S.t, shadow: false }), 0); ctx.restore(); }
  if (c === 1) { ['sour', 'bitter', 'hot'].forEach((t, i) => textCard(ctx, t, W / 2 - 120 + i * 120, 400, 20, '#5a2a34', 'EBGaramondI', 'center', ease(seg(S.since(1), 1 + i * 1.3, 2 + i * 1.3)))); }
};
SC.court = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('afcourt', g => { room(g, PAL.mint, { floor: '#86b096' }); paint(g, cut(rect(W / 2 - 220, 90, 440, 30), 3), '#6a4a32', 2); textCard(g, 'IDAHO  TERRITORY  COURT', W / 2, 110, 16, '#fbf6ea', 'Jost', 'center', 1, false, 6, '600'); paint(g, cut(rect(W / 2 - 160, 260, 320, 30), 4), '#6a4a32', 3); paint(g, cut(rect(W / 2 - 150, 290, 300, 180), 5), '#8a5a35', 3); mirror(g, cc => { paint(cc, cut(rect(100, 140, 170, 280), 6), '#fbf6ea', 3); cc.fillStyle = '#bfe6f6'; cc.fillRect(112, 152, 146, 256); }); }));
  // the judge, dead centre, high on the bench
  person(ctx, W / 2, 440, 1.05, { look: 'judge', t: S.t, smile: c >= 6 ? 0.9 : 0.1, eyes: c === 6 ? 'closed' : 'open', mouth: S.mouth('judge'), blinkSeed: 90, aR: c === 7 ? 1.8 : 0.3, eR: 1.0 });
  paint(ctx, P('bench', () => rect(W / 2 - 150, 290, 300, 180)), '#8a5a35', 3);
  if (c === 7) { ctx.save(); ctx.translate(W / 2 + 70, 250 - Math.abs(Math.sin(S.t * 8)) * 20); paint(ctx, P('gavel', () => rect(-20, -10, 40, 20)), '#6a3a2a', 2); ctx.restore(); }
  if (c === 0) { ctx.save(); ctx.translate(W / 2 + 300, 200); paint(ctx, P('pie', () => ell(0, 0, 50, 18, 20)), '#c48a3a', 2); ctx.restore(); placard(ctx, W / 2 + 300, 260, 200, ['County champion', 'pie-eating, 3 yrs'], PAL.mint, ease(seg(S.since(0), 2, 3))); }
  if (c === 2) { person(ctx, W / 2 - 260, 640, 0.95, { look: 'lily', t: S.t, sit: true, face: 1, smile: S.since(2) > 8 ? 0.6 : 0, eyes: 'open', lookX: 1, aR: 1.4, eR: 0.8, blinkSeed: 3 }); if (S.since(2) > 9) for (let i = 0; i < 5; i++) { const q = (S.t + i / 5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; textCard(ctx, 'clap', 150 + i * 240, 560 - q * 30, 16, '#22463a', 'EBGaramondI', 'center', 1); ctx.restore(); } return; }
  // the oath: Logan and Obee facing each other, Ah Yan between them
  const flee = c === 6 ? ease(seg(S.since(6), 0, 3)) : c > 6 ? 1 : 0;
  if (c >= 3) {
    loganP(ctx, W / 2 - 200, 650, 1.25, S, { face: 1, smile: c >= 6 ? 0.6 : 0, eyes: c === 4 ? 'wide' : 'open', aR: c === 4 || c === 5 ? 1.5 : 0.3, eR: 0.2, lookX: 1 });
    person(ctx, W / 2, 650, 1.0, { look: 'ahyan', t: S.t, face: c === 3 ? 1 : 0, smile: c >= 6 ? 1 : 0.2, mouth: S.mouth('ahyan'), blinkSeed: 81 });
    if (flee < 1) person(ctx, lerp(W / 2 + 200, W + 150, flee), 650, 1.2, { look: 'obee', t: S.t, face: flee > 0 ? 1 : -1, walk: flee > 0 ? S.t * 12 : null, smile: -0.6, eyes: 'wide', mouth: S.mouth('obee'), aL: c === 4 ? lerp(0.3, 1.4, ease(seg(S.since(4), 2, 6))) : 0.3, eL: 0.2, lookX: -1, blinkSeed: 60 });
  } else { loganP(ctx, W / 2 - 200, 650, 1.25, S, { face: 1, smile: 0, lookX: 1 }); person(ctx, W / 2 + 200, 650, 1.2, { look: 'obee', t: S.t, face: -1, smile: c === 1 ? -0.5 : 0.2, lookX: -1, blinkSeed: 60 }); }
  if (c === 1) { ctx.save(); ctx.translate(W / 2 - 200, 400); paint(ctx, P('bible', () => rect(-30, -20, 60, 40)), '#2a2a32', 2); ctx.fillStyle = '#e0b45a'; ctx.fillRect(-4, -14, 8, 28); ctx.fillRect(-12, -6, 24, 6); ctx.restore(); }
  if (c >= 6) for (let i = 0; i < 6; i++) { const q = (S.t * 1.2 + i / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; textCard(ctx, 'ha!', 120 + i * 210, 540 - q * 40, 20, '#22463a', 'EBGaramondI', 'center', 1); ctx.restore(); }
};
SC.home_af = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 5 ? 1.12 : 1.05, W / 2, 420);
  blit(ctx, townBg('aftownD', true));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 520, 300, 'rgba(255,190,120,A)', 0.3); ctx.restore();
  person(ctx, W / 2 - 140, 650, 0.95, { look: 'lily', t: S.t, sit: true, face: 1, smile: c === 2 ? -0.4 : c >= 3 ? 0.9 : 0.2, brows: c === 2 ? 'sad' : null, mouth: S.mouth('lily'), lookX: 1, blinkSeed: 3 });
  loganP(ctx, W / 2 + 120, 650, 1.25, S, { sit: true, face: -1, smile: c >= 3 ? 0.8 : 0.3, lookX: -1, aL: c === 3 ? 1.6 : 0.3, eL: 1.0 });
  pipa(ctx, W / 2 + 250, 560, 0.9, 0.3);
  if (c === 3) { // a little house, drawn in the air, being built
    const k = ease(seg(S.since(3), 1, 4)); ctx.save(); ctx.globalAlpha = k * 0.85; ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 60, 240, 120, 90); ctx.beginPath(); ctx.moveTo(W / 2 - 76, 244); ctx.lineTo(W / 2, 190); ctx.lineTo(W / 2 + 76, 244); ctx.stroke(); ctx.restore();
    ['sweet', 'bitter', 'wild', 'peaceful'].forEach((t, i) => textCard(ctx, t, W / 2 - 330 + i * 220, 150, 20, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(3), 8 + i * 1.5, 9 + i * 1.5))));
  }
  if (c === 5) { const k = ease(seg(S.since(5), 5, 10)); ctx.save(); ctx.globalAlpha = k * 0.6; for (let i = 0; i < 7; i++) mono(ctx, '#f6e0a0', cc => person(cc, lerp(-100, W / 2 - 360, k) + i * 60, 420, 0.35, { look: 'miner1', t: S.t, face: 1, walk: S.t * 5 + i, shadow: false }), 0); ctx.restore(); }
};
SC.epilogue = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.04);
    // a museum chart: a single bar, and a row of little figures, one in four filled in
    textCard(ctx, 'IDAHO  TERRITORY,  1870', W / 2, 120, 22, '#22463a', 'Jost', 'center', 1, false, 8, '600');
    for (let i = 0; i < 20; i++) { const x = W / 2 - 380 + (i % 10) * 84, y = 260 + Math.floor(i / 10) * 170; const filled = i % 4 === 0 || i === 18; const a = ease(seg(S.since(0), 1 + i * 0.12, 1.6 + i * 0.12)); ctx.save(); ctx.globalAlpha = a; mono(ctx, filled ? '#a8201a' : '#c0c8d4', cc => person(cc, x, y + 120, 0.5, { look: 'miner1', t: 0, shadow: false }), 0); ctx.restore(); }
    placard(ctx, W / 2, 600, 300, ['more than one in four', 'were Chinese'], PAL.mint, ease(seg(S.since(0), 4, 5)));
    return;
  }
  // a modern Idaho street on Chinese New Year: lanterns and a paper dragon, very small, in a row
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, townBg('aftownD', true));
  for (let i = 0; i < 9; i++) { const x = 120 + i * 130; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 150); ctx.stroke(); paint(ctx, P('nlan' + i, () => ell(x, 170, 22, 28, 16)), '#c8302a', 2); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, 170, 40, 'rgba(255,160,100,A)', 0.4); ctx.restore(); }
  dragon(ctx, ((S.t * 60) % (W + 400)) - 200, 560, 0.8, S.t);
  textCard(ctx, '新年快乐', W / 2, 300, 40, '#f6e0a0', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(1), 2, 3)));
};
