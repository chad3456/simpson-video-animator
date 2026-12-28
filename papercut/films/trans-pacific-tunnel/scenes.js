// A Brief History of the Trans-Pacific Tunnel: a city under the sea, an old Digger, a bronze plaque.
// The city is lit by arc lamps in a vaulted cavern; the official history appears as cheerful pamphlets.
'use strict';
Object.assign(LOOKS, {
  charlie: { body: 'adult', skin: '#e2b48a', hair: '#5a5050', hairStyle: 'short', top: '#fbf6ea', top2: '#e6e2da', bottom: '#3a3a44' },
  charlieY: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#e2b48a', top2: '#d2a47a', bottom: '#5a4a3a' },
  charlieBoy: { body: 'kid10', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#c4a46a', top2: '#b0905a', bottom: '#3a3a44' },
  betty: { body: 'adult', skin: '#f6dcc8', hair: '#a8603a', hairStyle: 'curly', top: '#9fcab0', top2: '#86b096', bottom: '#9fcab0', skirt: true, h: 0.95 },
  waitress: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'bun', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true, h: 0.92 },
  recruiter: { body: 'adult', skin: '#efcca5', hair: '#1c1614', hairStyle: 'short', top: '#2a2a32', top2: '#1e1e26', bottom: '#2a2a32', hat: 'pillbox', hatColor: '#2a2a32', glasses: true },
  tfather: { body: 'adult', skin: '#d9a77c', hair: '#8a8078', hairStyle: 'short', top: '#4f6a8a', top2: '#3f5a7a', bottom: '#3a3a44' },
  tmother: { body: 'adult', skin: '#d9a77c', hair: '#5a5050', hairStyle: 'bun', top: '#6e5a9a', top2: '#5e4a8a', bottom: '#3a3a44', skirt: true, h: 0.92 },
  digger: { body: 'adult', skin: '#c4a48a', hair: '#1c1614', hairStyle: 'short', top: '#c4a48a', top2: '#b4947a', bottom: '#6a5a4a' },
  soldier: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#6a6a4a', top2: '#5a5a3a', bottom: '#6a6a4a', hat: 'pillbox', hatColor: '#5a5a3a' },
  prisoner: { body: 'adult', skin: '#b8987a', hair: '#1c1614', hairStyle: 'short', top: '#8a8078', top2: '#7a7068', bottom: '#5a5050', h: 0.96 },
});
// the city cavern: a great vault of rock, arc lamps, neon signs hanging in place of stars
function cavern(g, pal, lamp = 1) {
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, W, H);
  paint(g, cut([[0, H], [0, 200], [W / 2, 30], [W, 200], [W, H]], 2), '#4a3e36', 4);
  paint(g, cut([[40, H], [40, 230], [W / 2, 80], [W - 40, 230], [W - 40, H]], 3), pal.bg, 3);
  for (let i = 0; i < 7; i++) { const x = 160 + i * 160; g.strokeStyle = '#3a3030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 80 + Math.abs(x - W / 2) * 0.26); g.lineTo(x, 150 + Math.abs(x - W / 2) * 0.26); g.stroke(); g.fillStyle = `rgba(255,236,190,${lamp})`; g.beginPath(); g.arc(x, 160 + Math.abs(x - W / 2) * 0.26, 10, 0, TAU); g.fill(); }
}
function lampGlow(ctx, a = 0.25) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 7; i++) { const x = 160 + i * 160; glow(ctx, x, 160 + Math.abs(x - W / 2) * 0.26, 120, 'rgba(255,220,160,A)', a); } ctx.restore(); }
function plaque(ctx, x, y, s, name = true, chain = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('plq', () => rect(-140, -100, 280, 200)), '#a8703a', 4); paint(ctx, P('plq2', () => rect(-126, -86, 252, 172)), '#c48a3a', 2);
  textCard(ctx, 'HONOURED  DIGGERS', 0, -60, 12, '#4a2a1a', 'Jost', 'center', 1, false, 4, '600');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(74,42,26,0.5)'; ctx.fillRect(-100, -36 + i * 22, 200, 4); }
  if (name) { ctx.fillStyle = '#c48a3a'; ctx.fillRect(-100, 2, 200, 22); textCard(ctx, 'Takumi Hayashi', 0, 18, 15, '#4a2a1a', 'EBGaramondI', 'center', 1); }
  if (chain > 0) { ctx.save(); ctx.globalAlpha = chain; ctx.strokeStyle = '#4a2a1a'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-40 + i * 40, 13, 26, 12, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
function capsule(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paint(ctx, P('caps', () => rrect(-160, -40, 320, 80, 40)), '#c0c8d4', 3); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#f6c87a'; ctx.fillRect(-120 + i * 42, -14, 26, 20); } ctx.fillStyle = '#a8443e'; ctx.fillRect(-160, 18, 320, 6); ctx.restore(); }
// ---------- title ----------
SC.title_tt = (ctx, S) => {
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'A  BRIEF  HISTORY  OF  THE', W / 2, 130, 24, '#1e3a52', 'Jost', 'center', a(0.3), false, 10, '500');
  textCard(ctx, 'TRANS-PACIFIC  TUNNEL', W / 2, 200, 60, '#1e3a52', 'Jost', 'center', a(0.8), false, 12, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 256, 24, '#a8443e', 'EBGaramondI', 'center', a(1.6));
  // a cross-section map: ocean, seafloor, and the tunnel arcing beneath from Shanghai to Seattle
  ctx.save(); ctx.globalAlpha = a(2.2);
  ctx.fillStyle = '#a9cfe0'; ctx.fillRect(120, 330, W - 240, 120); ctx.fillStyle = '#c4a46a'; ctx.fillRect(120, 450, W - 240, 150);
  ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(160, 450); ctx.quadraticCurveTo(W / 2, 600, W - 160, 450); ctx.stroke();
  for (const [x, n] of [[160, 'SHANGHAI'], [W / 2 - 200, 'TOKYO'], [W / 2 + 40, 'MIDPOINT'], [W - 160, 'SEATTLE']]) { ctx.fillStyle = '#1e3a52'; ctx.beginPath(); ctx.arc(x, x === 160 || x === W - 160 ? 450 : 450 + 100 * (1 - Math.pow((x - W / 2) / (W / 2 - 160), 2)) * 1.0, 7, 0, TAU); ctx.fill(); textCard(ctx, n, x, 320, 13, '#1e3a52', 'Jost', 'center', 1, false, 3, '600'); }
  const q = (S.t * 0.12) % 1; const cx = lerp(160, W - 160, q), cy = 450 + (1 - Math.pow((cx - W / 2) / (W / 2 - 160), 2)) * 75; capsule(ctx, cx, cy, 0.12, S.t);
  ctx.restore();
};
// ---------- part one ----------
SC.noodle = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('ttnoodle', g => { room(g, PAL.yellow, { floor: '#c4a46a' }); for (let i = 0; i < 5; i++) { paint(g, cut(rect(240 + i * 170, 90, 120, 60), 3 + i), '#fbf6ea', 2); textCard(g, ['ラーメン', '¥50', 'うどん', '¥40', 'お茶'][i], 300 + i * 170, 128, 18, '#a8443e', 'WenQuanYi Zen Hei', 'center', 1); } for (let i = 0; i < 9; i++) { g.strokeStyle = '#6a3a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(150 + i * 122, 56); g.lineTo(150 + i * 122, 190); g.stroke(); paint(g, cut(ell(150 + i * 122, 206, 22, 28, 16), 20 + i), '#c8302a', 2); } paint(g, cut(rect(W / 2 - 320, 470, 640, 20), 30), '#8a5a35', 3); }));
  const bowl = c >= 1;
  person(ctx, W / 2 - 200, 640, 1.25, { look: 'charlie', t: S.t, sit: true, face: 1, smile: c === 2 ? 0.6 : 0.3, mouth: S.mouth('charlie'), lookX: 1, blinkSeed: 1 });
  if (bowl) { paint(ctx, P('rbowl', () => [[W / 2 - 100, 456], [W / 2 - 20, 456], [W / 2 - 32, 474], [W / 2 - 88, 474]]), '#fbf6ea', 2); ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(W / 2 - 60, 450); ctx.bezierCurveTo(W / 2 - 70, 430, W / 2 - 50, 420, W / 2 - 60, 400 - Math.sin(S.t * 2) * 6); ctx.stroke(); ctx.restore(); }
  const wx = c === 0 ? lerp(W / 2 + 500, W / 2 + 120, ease(seg(S.since(0), 3, 7))) : W / 2 + 120;
  person(ctx, wx, 650, 1.15, { look: 'betty', t: S.t, face: -1, walk: c === 0 && wx > W / 2 + 121 ? S.t * 5 : null, smile: c >= 3 ? 0.8 : 0.4, mouth: S.mouth('betty'), lookX: -1, blinkSeed: 2, hold: (cc, B) => paint(cc, P('bpad', () => rect(-B.shW - 40, B.shY + 50, 30, 40)), '#fbf6ea', 1) });
  if (c === 0) person(ctx, W / 2 + 420, 650, 1.05, { look: 'waitress', t: S.t, face: 1, walk: S.t * 4, smile: 0, blinkSeed: 9 });
  paint(ctx, P('nkf', () => rect(W / 2 - 310, 490, 620, 170)), '#a8703a', 3);
  if (c === 2) placard(ctx, W / 2 - 200, 330, 200, ['Charlie', 'formerly a Digger'], PAL.yellow, ease(seg(S.since(2), 4, 5)));
  if (c === 3) placard(ctx, W / 2 + 120, 330, 160, ['Betty', 'from California'], PAL.yellow, ease(seg(S.since(3), 0.5, 1.5)));
};
function pamphletFrame(ctx, title, pal) {
  ctx.fillStyle = '#e6d8b8'; ctx.fillRect(0, 0, W, H);
  paint(ctx, P('pam', () => rect(120, 50, W - 240, H - 100)), pal.bg, 4);
  ctx.save(); ctx.strokeStyle = pal.deep; ctx.lineWidth = 3; ctx.strokeRect(140, 70, W - 280, H - 140); ctx.restore();
  textCard(ctx, title, W / 2, 110, 18, pal.deep, 'Jost', 'center', 1, false, 6, '600');
}
SC.pamphlet = (ctx, S) => {
  const c = S.cur;
  pamphletFrame(ctx, 'THE  NOVICE  TRAVELER\u2019S  GUIDE  ·  1963', PAL.ice);
  cam(ctx, S, 1.0, 1.04, W / 2, 360);
  // a cut-away diagram of a tube, with a capsule whooshing through
  ctx.save(); ctx.translate(W / 2, 330);
  paint(ctx, P('tube', () => rrect(-420, -70, 840, 140, 70)), '#8a96a8', 3); paint(ctx, P('tube2', () => rrect(-404, -56, 808, 112, 56)), '#d6e0ea', 2);
  ctx.restore();
  const q = (S.t * (c === 1 ? 0.3 : 0.15)) % 1; capsule(ctx, lerp(W / 2 - 300, W / 2 + 300, q), 330, 0.7, S.t);
  if (c === 1) { for (let i = 0; i < 6; i++) { const qq = (S.t * 0.8 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - qq; ctx.strokeStyle = '#4a7a9a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 400 + qq * 60, 300 + i * 10); ctx.lineTo(W / 2 - 360 + qq * 60, 300 + i * 10); ctx.stroke(); ctx.restore(); } textCard(ctx, 'vacuum  →', W / 2 + 330, 450, 18, '#1e3a52', 'EBGaramondI', 'center', 1); textCard(ctx, '→  air', W / 2 - 330, 450, 18, '#1e3a52', 'EBGaramondI', 'center', 1); textCard(ctx, '120 mph', W / 2, 220, 26, '#a8443e', 'Jost', 'center', ease(seg(S.since(1), 2, 3)), false, 4, '600'); }
  else { ['Shanghai', 'Tokyo', 'Seattle'].forEach((n, i) => placard(ctx, W / 2 - 300 + i * 300, 500, 160, [n], PAL.ice, ease(seg(S.since(0), 2 + i, 3 + i)))); }
};
// ---------- part two ----------
SC.village_tt = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('ttvillage', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efe0']]); hills(g, 300, 80, '#7fb090', 3, 3); paint(g, cut(rect(-10, 380, W + 20, 360), 2), '#9fcab0', 3); for (let r = 0; r < 5; r++) { g.strokeStyle = 'rgba(60,100,60,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 420 + r * 50); g.lineTo(W, 420 + r * 50); g.stroke(); } for (let i = 0; i < 3; i++) { const x = W / 2 - 300 + i * 300; paint(g, cut(rect(x - 70, 300, 140, 100), 10 + i), '#e6d8b8', 3); paint(g, cut([[x - 90, 310], [x, 250], [x + 90, 310]], 20 + i), '#a8443e', 3); } }));
  if (c <= 1) { person(ctx, W / 2 - 160, 640, 1.2, { look: 'tfather', t: S.t, face: 1, smile: 0.2, lookX: 1, blinkSeed: 4, hold: (cc, B) => { cc.strokeStyle = '#6a4a2a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(B.shW + 10, B.shY); cc.lineTo(B.shW + 40, B.shY + 200); cc.stroke(); } }); person(ctx, W / 2 + 100, 640, c === 1 ? 1.1 : 0.85, { look: c === 1 ? 'charlieY' : 'charlieBoy', t: S.t, face: -1, smile: 0.4, lookX: -1, blinkSeed: 1 }); if (c === 0) placard(ctx, W / 2, 140, 260, ['Shinchiku Prefecture', 'Formosa, 1913'], PAL.mint, ease(seg(S.since(0), 1, 2))); if (c === 1 && S.since(1) > 7) person(ctx, lerp(W + 100, W / 2 + 360, ease(seg(S.since(1), 7, 10))), 640, 1.2, { look: 'recruiter', t: S.t, face: -1, walk: S.t * 5, smile: 0.6, blinkSeed: 5 }); return; }
  // the recruiter on a crate, centre, villagers gathered symmetrically
  paint(ctx, P('crate', () => rect(W / 2 - 60, 560, 120, 80)), '#a8703a', 3);
  person(ctx, W / 2, 570, 1.2, { look: 'recruiter', t: S.t, smile: 0.7, mouth: S.mouth('recruiter'), aR: 2.2, eR: 0.4, blinkSeed: 5 });
  for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1, x = W / 2 + sd * (180 + (i % 3) * 120); person(ctx, x, 660, 1.0, { look: i === 1 ? 'charlieY' : i % 2 ? 'tfather' : 'charlieY', t: S.t, face: -sd, smile: 0.2, lookX: -sd, blinkSeed: 170 + i }); }
  ctx.save(); ctx.translate(W / 2 + 120, 300); paint(ctx, P('poster', () => rect(-80, -100, 160, 200)), '#f6e8c0', 3); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 50, 0.15, Math.PI - 0.15); ctx.stroke(); textCard(ctx, '¥ ¥ ¥', 0, -50, 22, '#a8443e', 'Jost', 'center', 1, false, 4, '600'); ctx.restore();
};
SC.dig = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#2a1e18'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  // the tunnel face, a great circle of rock at the end of a tube of arc lamps, men in a perfect row
  for (let i = 0; i < 6; i++) { const k = 1 - i * 0.13; ctx.strokeStyle = `rgba(160,120,90,${0.6 - i * 0.08})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, 360, 520 * k, 330 * k, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = `rgba(255,220,150,${0.8 - i * 0.1})`; ctx.beginPath(); ctx.arc(W / 2, 360 - 330 * k + 16, 6, 0, TAU); ctx.fill(); }
  paint(ctx, P('rockface', () => ell(W / 2, 360, 150, 96, 30)), '#8a5a3a', 4);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 360, 400, 'rgba(255,140,80,A)', 0.3 + 0.05 * Math.sin(S.t * 3)); ctx.restore();
  const crews = ['digger', 'digger', 'digger', 'charlieY', 'digger', 'digger', 'digger'];
  crews.forEach((lk, i) => { const x = W / 2 - 390 + i * 130, sw = Math.sin(S.t * 4 + i * 0.9); person(ctx, x, 660, 1.0, { look: lk, t: S.t, face: i < 3 ? 1 : i > 3 ? -1 : 0, smile: -0.2, aR: 1.8 + sw * 0.6, eR: 0.4, aL: 1.8 + sw * 0.6, eL: 0.4, blinkSeed: 180 + i, hold: (cc, B) => { cc.strokeStyle = '#6a6a72'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(0, B.shY - 30 - sw * 20); cc.lineTo(40, B.shY - 80 - sw * 20); cc.stroke(); } }); });
  // dust, everywhere
  for (let i = 0; i < 50; i++) { const q = (S.t * 0.2 + i / 50) % 1; ctx.fillStyle = 'rgba(200,170,130,0.35)'; ctx.beginPath(); ctx.arc((i * 131) % W, 600 - q * 500, 2 + (i % 3), 0, TAU); ctx.fill(); }
  if (c === 0) textCard(ctx, '50 °C', W / 2, 140, 28, '#f6c87a', 'Jost', 'center', ease(seg(S.since(0), 2, 3)), false, 4, '600');
  if (c === 1) { const names = ['Korea', 'Okinawa', 'Philippines', 'Formosa', 'China', 'Manchuria', 'Japan']; names.forEach((n, i) => textCard(ctx, n, W / 2 - 390 + i * 130, 300, 14, '#f6e0a0', 'Jost', 'center', ease(seg(S.since(1), 1 + i * 0.4, 1.6 + i * 0.4)), false, 2, '600')); }
  if (c === 2 && S.since(2) > 1 && S.since(2) < 1.4) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};
SC.square = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.15 : 1.05, W / 2, c === 2 ? 380 : 420);
  blit(ctx, bgOf('ttsquare', g => { cavern(g, PAL.lilac); const signs = [['#e7a2a4', 'SANYO'], ['#9ff0ff', 'COCA-COLA'], ['#f2d98a', 'MATSUDA'], ['#b9a6d6', 'PAN AM']]; signs.forEach(([col, t], i) => { const x = W / 2 - 330 + i * 220; g.strokeStyle = '#3a3030'; g.beginPath(); g.moveTo(x, 90 + Math.abs(x - W / 2) * 0.26); g.lineTo(x, 110 + Math.abs(x - W / 2) * 0.26); g.stroke(); g.fillStyle = '#1e1e26'; g.fillRect(x - 70, 110 + Math.abs(x - W / 2) * 0.26, 140, 40); textCard(g, t, x, 138 + Math.abs(x - W / 2) * 0.26, 16, col, 'Jost', 'center', 1, false, 4, '600'); }); paint(g, cut(rect(40, 520, W - 80, 220), 10), '#c0b4a4', 3); for (let i = 0; i < 10; i++) { g.strokeStyle = 'rgba(80,70,60,0.3)'; g.beginPath(); g.moveTo(40 + i * 120, 520); g.lineTo(40 + i * 120, H); g.stroke(); } }));
  lampGlow(ctx, 0.2);
  // the plaque on its plinth, centre
  paint(ctx, P('plinth', () => rect(W / 2 - 60, 440, 120, 200)), '#8a8078', 3);
  plaque(ctx, W / 2, 400, 0.6);
  const walk = c === 0 ? S.t * 4 : null;
  person(ctx, W / 2 - 240, 660, 1.25, { look: 'charlie', t: S.t, face: 1, walk, smile: 0.4, mouth: S.mouth('charlie'), lookX: 1, aR: c === 2 ? 1.6 : 0.3, eR: 0.6, blinkSeed: 1 });
  person(ctx, W / 2 + 240, 660, 1.15, { look: 'betty', t: S.t, face: -1, walk, smile: c === 1 ? 0.1 : 0.5, brows: c === 1 && S.since(1) > 5 ? 'sad' : null, mouth: S.mouth('betty'), lookX: -1, blinkSeed: 2 });
  if (c === 2) { textCard(ctx, '林 拓 海', W / 2, 260, 30, '#f6e0a0', 'WenQuanYi Zen Hei', 'center', ease(seg(S.since(2), 5, 6))); textCard(ctx, 'open up, sea', W / 2, 300, 18, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(2), 6, 7))); }
  if (c === 4) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#1e1626'; ctx.fillRect(0, 0, W, H); ctx.restore(); for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - i * 0.12) * ease(seg(S.since(4), 1 + i * 0.4, 2 + i * 0.4)); mono(ctx, '#c4a48a', cc => person(cc, 120 + i * 90, 600, 0.7, { look: 'digger', t: S.t, shadow: false }), 0); ctx.restore(); } }
};
SC.pamphlet2 = (ctx, S) => {
  const c = S.cur;
  pamphletFrame(ctx, 'SPLENDID  AMERICA  ·  SCHOOL  EDITION', PAL.salmon);
  cam(ctx, S, 1.0, 1.04, W / 2, 360);
  if (c === 0) {
    // two leaders shaking hands across a map, all in cheerful poster style
    ctx.fillStyle = '#a9cfe0'; ctx.fillRect(220, 170, W - 440, 280);
    paint(ctx, P('pmapL', () => [[220, 170], [380, 190], [400, 450], [220, 450]]), '#f2d98a', 2); paint(ctx, P('pmapR', () => [[W - 220, 170], [W - 380, 180], [W - 410, 450], [W - 220, 450]]), '#9fcab0', 2);
    person(ctx, W / 2 - 70, 560, 1.0, { look: 'recruiter', t: S.t, face: 1, smile: 0.7, aR: 1.4, eR: 0.2, blinkSeed: 5 }); person(ctx, W / 2 + 70, 560, 1.0, { look: 'judge' in LOOKS ? 'judge' : 'tfather', t: S.t, face: -1, smile: 0.7, aL: 1.4, eL: 0.2, blinkSeed: 6 });
    ['7,000,000 workers', '10 years', '5,880 miles'].forEach((t, i) => placard(ctx, W / 2 - 340 + i * 340, 600, 220, [t], PAL.salmon, ease(seg(S.since(0), 4 + i * 2, 5 + i * 2))));
    return;
  }
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(220, 170, W - 440, 380);
  textCard(ctx, 'A  TRIUMPH  OF  FRIENDSHIP!', W / 2, 250, 30, '#a8443e', 'Jost', 'center', 1, false, 6, '600');
  for (let i = 0; i < 9; i++) { const x = W / 2 - 320 + i * 80; person(ctx, x, 520, 0.6, { look: ['digger', 'charlieY', 'recruiter', 'betty', 'waitress', 'tfather', 'digger', 'soldier', 'charlieY'][i], t: S.t, smile: 0.9, aR: 2.2, eR: 0.3, aL: 2.2, eL: 0.3, shadow: false, blinkSeed: 190 + i }); }
  // the small print, at the bottom, too small to read
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#6a3a2a'; for (let i = 0; i < 3; i++) ctx.fillRect(W / 2 - 200, 580 + i * 8, 400 - i * 60, 3); ctx.restore();
};
SC.turtle = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c <= 1) {
    blit(ctx, bgOf('tthouse', g => { sky(g, [[0, '#f6e0a0'], [1, '#fbf6ea']]); g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(W / 2, 140, 80, 0, TAU); g.fill(); paint(g, cut(rect(-10, 470, W + 20, 270), 2), '#9fcab0', 3); paint(g, cut(rect(W / 2 - 300, 220, 600, 270), 3), '#fbf6ea', 4); paint(g, cut([[W / 2 - 340, 230], [W / 2, 130], [W / 2 + 340, 230]], 4), '#a8443e', 4); mirror(g, cc => paint(cc, cut(rect(W / 2 - 250, 280, 100, 100), 5), '#bfe6f6', 2)); paint(g, cut(rect(W / 2 - 50, 360, 100, 130), 6), '#8a5a35', 3); }));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 140, 400, 'rgba(255,250,220,A)', 0.4); ctx.restore();
    person(ctx, W / 2 - 300, 660, 1.2, { look: 'tfather', t: S.t, face: 1, smile: 0.4, mouth: S.mouth('father'), lookX: 1, blinkSeed: 4 });
    person(ctx, W / 2 - 170, 660, 1.1, { look: 'tmother', t: S.t, face: 1, smile: 0.5, lookX: 1, blinkSeed: 7 });
    person(ctx, W / 2 + 200, 660, 1.25, { look: 'charlieY', t: S.t, face: -1, smile: -0.2, eyes: c === 0 ? 'down' : 'open', lookX: -1, blinkSeed: 1 });
    if (c === 0) { const k = ease(seg(S.since(0), 6, 10)); ctx.save(); ctx.globalAlpha = k * 0.75; ctx.translate(W / 2 + 200, 520); paint(ctx, P('shell', () => ell(0, 0, 90, 140, 30)), '#6a8a4a', 3); ctx.strokeStyle = '#3a5a2a'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let k2 = 0; k2 < 6; k2++) { const a = k2 * TAU / 6; ctx.lineTo(Math.cos(a) * 30 + (i % 2) * 40 - 20, Math.sin(a) * 30 + Math.floor(i / 2) * 60 - 60); } ctx.closePath(); ctx.stroke(); } ctx.restore(); }
    return;
  }
  // too much sky: the house spins slowly, too bright; then the elevator back down
  const k = ease(seg(S.since(2), 5, 10));
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(W / 2, H / 2); ctx.rotate(Math.sin(S.t * 0.8) * 0.06); ctx.translate(-W / 2, -H / 2); blit(ctx, bgOf('tthouse', () => {})); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 140, 700, 'rgba(255,255,240,A)', 0.6); ctx.restore(); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; blit(ctx, bgOf('ttstation', g => { cavern(g, PAL.ice); paint(g, cut(rect(40, 520, W - 80, 220), 10), '#8a96a8', 3); })); lampGlow(ctx, 0.25); capsule(ctx, W / 2, 470, 1.0, S.t); person(ctx, W / 2 - 300, 660, 1.25, { look: 'charlieY', t: S.t, face: 1, smile: 0.3, eyes: 'closed', blinkSeed: 1 }); ctx.restore();
  if (k < 0.5) person(ctx, W / 2, 660, 1.25, { look: 'charlieY', t: S.t, smile: -0.4, brows: 'sad', eyes: 'wide', blinkSeed: 1 });
};
// ---------- part three ----------
function aptBg() { return bgOf('ttapt', g => { room(g, PAL.ice, { floor: '#c4a46a' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) paint(g, cut(rect(W / 2 - 380 + i * 190, 520 + j * 100, 180, 90), 3 + i + j * 4), '#d6c48a', 1); paint(g, cut(rect(W / 2 - 160, 100, 320, 220), 20), '#fbf6ea', 4); g.fillStyle = '#2a2420'; g.fillRect(W / 2 - 144, 116, 288, 188); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,220,160,0.6)'; g.beginPath(); g.arc(W / 2 - 120 + i * 30, 140 + (i % 3) * 30, 3, 0, TAU); g.fill(); } }); }
SC.window = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, aptBg());
  paint(ctx, P('ttea', () => rect(W / 2 - 120, 520, 240, 16)), '#6a3a2a', 3); for (const sd of [-1, 1]) paint(ctx, P('tcup' + sd, () => rect(W / 2 + sd * 50 - 12, 500, 24, 20)), '#fbf6ea', 1);
  person(ctx, W / 2 - 220, 660, 1.15, { look: 'betty', t: S.t, sit: true, face: 1, smile: c === 2 ? 0.7 : 0.3, mouth: S.mouth('betty'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 220, 660, 1.25, { look: 'charlie', t: S.t, sit: true, face: -1, smile: c === 3 ? 0.4 : 0, mouth: S.mouth('charlie'), eyes: c === 3 ? 'closed' : 'open', lookX: -1, blinkSeed: 1 });
  if (c === 0) { // a tiny bus, painted on the window, crossing the dark
    const k = (S.t * 0.07) % 1; ctx.save(); ctx.translate(lerp(W / 2 - 130, W / 2 + 130, k), 260); paint(ctx, P('bus', () => rrect(-40, -16, 80, 32, 6)), '#f2d98a', 2); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#1e2648'; ctx.fillRect(-32 + i * 18, -10, 12, 10); } ctx.restore(); }
  if (c === 3) { // the boy in darkness, the bubble of words
    ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = '#0e1226'; ctx.fillRect(W / 2 - 144, 116, 288, 188); ctx.restore();
    mono(ctx, '#3a3a5a', cc => person(cc, W / 2, 300, 0.45, { look: 'charlieBoy', t: S.t, shadow: false }), 0);
    const q = seg(S.since(3), 3, 9); if (q > 0 && q < 0.9) { ctx.save(); ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2 + 10, 260 - q * 120, 6 + q * 14, 0, TAU); ctx.stroke(); ctx.restore(); }
    if (q >= 0.9) { ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#f6e0a0'; ctx.fillRect(W / 2 - 144, 116, 288, 188); ctx.restore(); }
  }
};
SC.flood = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.05, W / 2, 400); blit(ctx, aptBg());
    ctx.save(); ctx.fillStyle = 'rgba(14,18,38,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    paint(ctx, P('futon', () => rect(W / 2 - 260, 560, 520, 50)), '#fbf6ea', 3);
    person(ctx, W / 2 + 80, 660, 1.25, { look: 'charlie', t: S.t, sit: true, face: -1, smile: -0.5, brows: 'sad', eyes: 'wide', blinkSeed: 1 });
    person(ctx, W / 2 - 140, 660, 1.1, { look: 'betty', t: S.t, sit: true, face: 1, smile: 0, brows: 'sad', mouth: S.mouth('betty'), lookX: 1, aR: 1.6, eR: 1.4, blinkSeed: 2 });
    return;
  }
  // the memory, drawn in grey cut paper: a side tunnel, chained men, water rising
  ctx.fillStyle = '#2a2a32'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  paint(ctx, P('stun', () => ell(W / 2, 380, 520, 300, 30)), '#4a4a52', 4);
  tint(ctx, '#1e2a3a', 0.2);
  if (c === 1) {
    for (let i = 0; i < 7; i++) { const x = W / 2 - 360 + i * 120; person(ctx, x, 620, 0.9, { look: 'prisoner', t: S.t, face: 1, walk: S.t * 2 + i, smile: -0.4, eyes: 'down', blinkSeed: 200 + i }); }
    ctx.strokeStyle = '#8a8078'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 7; i++) { const x = W / 2 - 360 + i * 120; ctx.lineTo(x, 600 + Math.sin(i + S.t) * 4); } ctx.stroke();
    person(ctx, W / 2 + 470, 640, 1.0, { look: 'soldier', t: S.t, face: -1, smile: 0, blinkSeed: 210 });
    return;
  }
  const water = c === 2 ? seg(S.since(2), 3, 12) : 1;
  const wall = c === 2 ? seg(S.since(2), 8, 12) : c >= 3 ? 1 : 0;
  ctx.save(); ctx.fillStyle = 'rgba(80,130,180,0.75)'; ctx.beginPath(); ctx.ellipse(W / 2, 380, 510, 290, 0, 0, TAU); ctx.clip(); ctx.fillRect(0, 680 - water * 260, W / 2 + 60, H); ctx.restore();
  // the wall going up between the two halves
  ctx.save(); ctx.fillStyle = '#6a5a4a'; ctx.fillRect(W / 2 + 40, 680 - wall * (c === 3 ? 340 : 400) - (c === 4 ? 60 : 0), 60, 600); ctx.restore();
  // Charlie on the near side, the right
  person(ctx, W / 2 + 280, 650, 1.2, { look: 'charlieY', t: S.t, face: -1, smile: -0.4, brows: 'sad', eyes: c === 4 ? 'closed' : 'wide', tear: c === 4 ? 0.6 : 0, aL: c === 3 ? 2.2 : 0.3, eL: 0.3, lookX: -1, blinkSeed: 1 });
  if (c === 3) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2 + 40, H); ctx.clip(); person(ctx, W / 2 - 40, 520, 1.0, { look: 'prisoner', t: S.t, face: 1, smile: -0.7, brows: 'sad', eyes: 'wide', mouth: S.mouth('prisoner'), aR: 2.6, eR: 0.2, aL: 2.4, eL: 0.2, blinkSeed: 220 }); ctx.restore(); }
  if (c === 4) { const k = ease(seg(S.since(4), 8, 12)); ctx.save(); ctx.translate(W / 2 + 280, 400); ctx.globalAlpha = k; paint(ctx, P('report', () => rect(-60, -80, 120, 160)), '#fbf6ea', 2); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3a3030'; ctx.fillRect(-46, -60 + i * 18, 92 - (i % 2) * 20, 3); } ctx.fillStyle = '#a8201a'; ctx.beginPath(); ctx.arc(30, 56, 12, 0, TAU); ctx.fill(); ctx.restore(); }
};
// ---------- part four ----------
SC.carve = (ctx, S) => {
  const c = S.cur;
  const on = c === 5 ? ease(seg(S.since(5), 4, 6)) : 0;
  cam(ctx, S, 1.0, c >= 1 && c <= 3 ? 1.25 : 1.05, W / 2, c >= 1 && c <= 3 ? 360 : 420);
  blit(ctx, bgOf('ttsquareN', g => { cavern(g, { bg: '#3a3048' }, 0.2); paint(g, cut(rect(40, 520, W - 80, 220), 10), '#5a5460', 3); }));
  if (on > 0) { ctx.save(); ctx.globalAlpha = on; blit(ctx, bgOf('ttsquare', () => {})); lampGlow(ctx, 0.3); ctx.restore(); }
  paint(ctx, P('plinth', () => rect(W / 2 - 60, 440, 120, 200)), '#8a8078', 3);
  const gone = c === 0 ? 0 : c === 1 ? ease(seg(S.since(1), 0, 4)) : 1;
  const chain = c === 1 ? ease(seg(S.since(1), 5, 9)) : c >= 2 ? 1 : 0;
  ctx.save(); plaque(ctx, W / 2, 400, 0.6, gone < 1, chain); if (gone > 0 && gone < 1) { ctx.fillStyle = '#c48a3a'; ctx.fillRect(W / 2 - 60, 400 + 1, 120 * gone, 14); } ctx.restore();
  const strike = Math.max(0, Math.sin(S.t * 6));
  if (c <= 3) { person(ctx, W / 2 + 150, 660, 1.25, { look: 'charlie', t: S.t, face: -1, smile: c === 3 ? 0.2 : -0.1, tear: c >= 2 ? 0.5 : 0, aL: 1.6 + strike * 0.5, eL: 0.6, aR: 1.4, eR: 1.2, lookX: -1, blinkSeed: 1 }); for (let i = 0; i < 3; i++) { const q = (S.t * 1.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * strike; ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2 + 40 + q * 30, 410 - q * 40, 2, 0, TAU); ctx.fill(); ctx.restore(); } }
  else person(ctx, W / 2 + 150, 660, 1.25, { look: 'charlie', t: S.t, face: -1, smile: on > 0 ? 0.5 : 0, eyes: c === 5 && on === 0 ? 'closed' : 'open', tear: 0.6, lookX: -1, blinkSeed: 1 });
  person(ctx, W / 2 - 260, 660, 1.15, { look: 'betty', t: S.t, face: c === 4 ? 1 : -1, smile: on > 0 ? 0.8 : 0.1, mouth: S.mouth('betty'), lookX: c === 4 ? 1 : -1, blinkSeed: 2 });
  if (c === 3) { ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(W / 2 + 150 + Math.cos(a) * 60, 450 + Math.sin(a) * 80); ctx.lineTo(W / 2 + 150 + Math.cos(a) * (80 + S.since(3) * 6), 450 + Math.sin(a) * (100 + S.since(3) * 6)); ctx.stroke(); } ctx.restore(); }
};
