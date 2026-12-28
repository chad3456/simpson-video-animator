// The Perfect Match: Sai, his helpful assistant Tilly, and Jenny next door. Symmetrical pastel paper dioramas.
'use strict';
Object.assign(LOOKS, {
  sai: { body: 'adult', skin: '#d9a77c', hair: '#1c1614', hairStyle: 'short', top: '#9fcab0', top2: '#86b096', bottom: '#4a5a6a' },
  saiPj: { body: 'adult', skin: '#d9a77c', hair: '#1c1614', hairStyle: 'mop', top: '#b9d2e0', top2: '#a3c0d0', bottom: '#b9d2e0' },
  jenny: { body: 'adult', skin: '#f0d0b0', hair: '#141418', hairStyle: 'long', top: '#f6f4ee', top2: '#e6e2da', bottom: '#3a4a6a', h: 0.95 },
  jennyCoat: { body: 'adult', skin: '#f0d0b0', hair: '#141418', hairStyle: 'long', top: '#5a6a4a', top2: '#4a5a3a', bottom: '#5a6a4a', skirt: true, h: 0.98 },
  ellen: { body: 'adult', skin: '#f6dcc8', hair: '#c49a5a', hairStyle: 'bouffant', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true, h: 0.94 },
  rinn: { body: 'adult', skin: '#f2d2b8', hair: '#c4b49a', hairStyle: 'short', top: '#f4f2ec', top2: '#e2ded6', bottom: '#f4f2ec', h: 1.04 },
  grey: { body: 'adult', skin: '#e9c7a0', hair: '#2a2420', hairStyle: 'short', top: '#7a7e86', top2: '#686c74', bottom: '#5a5e66', h: 1.12 },
  lawyer: { body: 'adult', skin: '#f2cfb6', hair: '#6a4a30', hairStyle: 'dad', top: '#3a4a6a', top2: '#2a3a5a', bottom: '#3a4a6a', glasses: true },
  cman: { body: 'adult', skin: '#f2d6c0', hair: '#9a8a7a', hairStyle: 'dad', top: '#f4f2ec', top2: '#e2ded6', bottom: '#3a3a4a' },
});
const PM = { ...PAL.mint, bg: '#d4ebe0' };
// ---------- Tilly: a round pastel camera eye ----------
function tillyEye(ctx, x, y, r, t, talk = 0, o = {}) {
  ctx.save(); ctx.translate(x, y);
  if (o.on !== false) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, 0, r * (2.4 + talk * 1.5), 'rgba(160,240,220,A)', 0.25 + talk * 0.4); ctx.restore(); }
  paint(ctx, P('tilR' + r, () => ell(0, 0, r, r, 28)), '#f6f4ee', 3);
  paint(ctx, P('tilI' + r, () => ell(0, 0, r * 0.7, r * 0.7, 24)), '#2a3a4a', 1);
  if (o.on !== false) {
    const lx = (o.lookX || 0) * r * 0.15, ly = (o.lookY || 0) * r * 0.15;
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, r * 0.5); g.addColorStop(0, '#e6fff6'); g.addColorStop(0.5, '#6ad0b8'); g.addColorStop(1, '#2a7a72'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, r * (0.44 + talk * 0.08), 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(lx + r * 0.16, ly - r * 0.18, r * 0.1, 0, TAU); ctx.fill();
  }
  const red = o.red != null ? o.red : (o.on !== false ? 0.4 + 0.4 * Math.sin(t * 2) : 0);
  if (red > 0) { ctx.fillStyle = `rgba(230,60,60,${red})`; ctx.beginPath(); ctx.arc(r * 0.72, -r * 0.72, r * 0.12, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function talkT(S) { return S.mouth('tilly'); }
function phone(ctx, x, y, s, t, on = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paint(ctx, P('phn', () => rrect(-14, -26, 28, 52, 5)), '#2a2a32', 2); ctx.fillStyle = on ? '#9fe0cc' : '#3a3a44'; ctx.fillRect(-11, -21, 22, 40); if (on) { ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.arc(0, -2, 5, 0, TAU); ctx.fill(); } ctx.restore(); }
function couponFly(ctx, S, x0, y0, x1, y1, k, label = 'COUPON') { if (k <= 0 || k >= 1) return; const x = lerp(x0, x1, ease(k)), y = lerp(y0, y1, ease(k)) - Math.sin(k * Math.PI) * 80; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(k * 9) * 0.3); paint(ctx, P('cpn', () => rect(-34, -16, 68, 32)), '#f6e0a0', 2); ctx.strokeStyle = '#c48a3a'; ctx.setLineDash([3, 3]); ctx.strokeRect(-30, -12, 60, 24); ctx.setLineDash([]); textCard(ctx, label, 0, 0, 10, '#7a4a1a', 'Jost', 'center', 1, false, 2, '600'); ctx.restore(); }
function bubble(ctx, x, y, w, txt, pal, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); paint(ctx, P('bub' + w, () => rrect(-w / 2, -26, w, 52, 18)), '#f6f4ee', 2); ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.moveTo(-10, 24); ctx.lineTo(0, 44); ctx.lineTo(12, 24); ctx.fill(); ctx.restore(); textCard(ctx, txt, x, y, 17, pal.ink, 'EBGaramondI', 'center', a, false); }

// ---------- sets ----------
function bedroomBg(night) {
  return bgOf('pmbed' + (night ? 'n' : ''), g => {
    room(g, PM, { floor: '#86b096' });
    // a big central window with blinds frame
    paint(g, cut(rect(W / 2 - 200, 90, 400, 300), 3), '#f6f4ee', 4);
    g.fillStyle = night ? '#1e2a4a' : '#bfe6f6'; g.fillRect(W / 2 - 184, 106, 368, 268);
    if (night) { for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,250,220,0.8)'; g.fillRect(W / 2 - 180 + (i * 97) % 360, 110 + (i * 53) % 150, 2, 2); } }
    for (let i = 0; i < 4; i++) paint(g, cut(ell(W / 2 - 120 + i * 80, 180 + (i % 2) * 40, 40, 16, 16), 30 + i), night ? '#2a3a5a' : '#f6fbfd', 1);
    mirror(g, c => { paint(c, cut(rect(130, 150, 120, 160), 40), '#f6e0a0', 3); c.fillStyle = '#e48c78'; c.fillRect(146, 166, 88, 128); paint(c, cut(ell(190, 230, 26, 26, 20), 41), '#f6e0a0', 1); });
    // bed, centred
    paint(g, cut(rrect(W / 2 - 300, 400, 600, 60, 20), 50), '#4f8a72', 5);
    paint(g, cut(rrect(W / 2 - 290, 450, 580, 150, 10), 51), '#f6f4ee', 5);
    for (const sd of [-1, 1]) paint(g, cut(rrect(W / 2 + sd * 150 - 90, 430, 180, 50, 20), 52 + sd), '#fbfaf6', 3);
    for (const sd of [-1, 1]) { paint(g, cut(rect(W / 2 + sd * 390 - 60, 500, 120, 120), 60 + sd), '#c48a3a', 4); paint(g, cut(rect(W / 2 + sd * 390 - 50, 540, 100, 6), 62 + sd), '#a8743a', 1); }
  });
}
function blinds(ctx, k) { const h = 268 * (1 - k); ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 184, 106, 368, h); ctx.clip(); for (let y = 106; y < 106 + h; y += 14) { ctx.fillStyle = '#e8e4da'; ctx.fillRect(W / 2 - 184, y, 368, 12); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(W / 2 - 184, y + 10, 368, 2); } ctx.restore(); }
function bedSai(ctx, S, o = {}) {
  // Sai lying in bed, head on the left pillow, under a mint quilt
  ctx.save(); ctx.translate(W / 2 + 140, 482); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 1.15, { look: 'saiPj', t: S.t, eyes: o.eyes || 'open', smile: o.smile || 0, mouth: S.mouth('sai'), lookX: o.lookX || 0, lookY: o.lookY || 0, shadow: false, blinkSeed: 1 }); ctx.restore();
  paint(ctx, P('pmquilt', () => [[W / 2 - 110, 470], [W / 2 + 280, 470], [W / 2 + 280, 600], [W / 2 - 110, 600]]), '#9fcab0', 4);
  ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#4f8a72'; ctx.lineWidth = 2; for (let x = W / 2 - 90; x < W / 2 + 280; x += 40) { ctx.beginPath(); ctx.moveTo(x, 474); ctx.lineTo(x, 596); ctx.stroke(); } ctx.restore();
}
SC.title_pm = (ctx, S) => {
  const pal = PAL.pink;
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  mirror(ctx, c => { for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = 0.5; paint(c, PP('hrt' + i, () => { const s = 26 - i * 6, x = 160 + i * 120, y = 520 - i * 40; const p = new Path2D(); p.moveTo(x, y + s); p.bezierCurveTo(x - s * 2, y - s * 0.5, x - s * 0.6, y - s * 1.8, x, y - s * 0.6); p.bezierCurveTo(x + s * 0.6, y - s * 1.8, x + s * 2, y - s * 0.5, x, y + s); return p; }), pal.mid, 2); c.restore(); } });
  tillyEye(ctx, W / 2, 470, 90, S.t, 0.2 + 0.2 * Math.sin(S.t * 2), { lookX: Math.sin(S.t * 0.8) });
  textCard(ctx, 'THE  PERFECT  MATCH', W / 2, 210, 66, pal.ink, 'Jost', 'center', ease(seg(S.t, 0.4, 1.6)), true, 12, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 290, 26, pal.deep, 'EBGaramondI', 'center', ease(seg(S.t, 1.4, 2.6)));
};
SC.wake = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bedroomBg(false));
  blinds(ctx, c === 0 ? ease(seg(S.since(0), 1, 6)) : 1);
  if (c <= 1) { bedSai(ctx, S, { eyes: c === 0 && S.since(0) < 1.5 ? 'closed' : 'open', smile: 0.6 }); }
  else if (c >= 4) {
    // dressing: Sai standing centre, new shoes, a coupon flying in from the nightstand eye
    person(ctx, W / 2, 700, 1.3, { look: 'sai', t: S.t, smile: 0.6, mouth: S.mouth('sai'), lookX: 1, blinkSeed: 2 });
    couponFly(ctx, S, W / 2 + 390, 470, W / 2 + 60, 470, seg(S.since(4), 2, 4));
    if (c === 4) placard(ctx, W / 2, 120, 300, ['Today', 'smoothie · new shoes · a date'], PAL.mint, ease(seg(S.since(4), 4, 5)));
  } else { bedSai(ctx, S, { eyes: 'open', smile: 0.5, lookY: -1 }); }
  // Tilly's eyes: nightstand and ceiling
  const tt = talkT(S);
  tillyEye(ctx, W / 2 + 390, 470, 26, S.t, tt, { lookX: -1 });
  tillyEye(ctx, W / 2, 46, 22, S.t, tt, { lookY: 1 });
  if (c === 3) { tillyEye(ctx, W / 2 - 390, 470, 26, S.t, 0, { lookX: 1 }); for (const [x, y, lb] of [[W / 2 + 390, 420, 'nightstand'], [W / 2, 90, 'ceiling'], [W / 2 - 390, 420, 'front door']]) textCard(ctx, lb.toUpperCase(), x, y, 13, PM.ink, 'Jost', 'center', ease(seg(S.since(3), 1, 2)), false, 3, '600'); }
  if (c === 0) for (let i = 0; i < 5; i++) { const q = (S.t * 0.3 + i / 5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; ctx.translate(W / 2 + 390 - q * 300, 430 - q * 120 + Math.sin(q * 8 + i) * 12); ctx.fillStyle = PM.deep; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(4, -22, 2, 22); ctx.restore(); }
};
SC.hallway = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, bgOf('pmhall', g => {
    room(g, { ...PAL.mint, bg: '#e6efd8', mid: '#c4d6b0' }, { floor: '#a8743a' });
    for (const sd of [-1, 1]) { const x = W / 2 + sd * 260; paint(g, cut(rect(x - 90, 190, 180, 360), 3 + sd), '#f6f4ee', 4); paint(g, cut(rect(x - 76, 204, 152, 346), 5 + sd), sd < 0 ? '#4f8a72' : '#6e5a9a', 3); g.fillStyle = '#f2d98a'; g.beginPath(); g.arc(x + sd * -50, 380, 8, 0, TAU); g.fill(); textCard(g, sd < 0 ? '307' : '309', x, 250, 22, '#f6f4ee', 'Jost', 'center', 1, false, 3, '600'); }
    paint(g, cut(rect(W / 2 - 30, 140, 60, 410), 9), '#d6e2c4', 2);
  }));
  tillyEye(ctx, W / 2 - 260, 160, 20, S.t, 0, { lookX: S.cur >= 1 ? 1 : 0 });
  const walkK = c === 4 ? ease(seg(S.since(4), 0.5, 4)) : 0;
  person(ctx, lerp(W / 2 - 120, -120, walkK), 700, 1.25, { look: 'sai', t: S.t, face: walkK > 0 ? -1 : 1, walk: walkK > 0 && walkK < 1 ? S.t * 6 : null, smile: c === 2 ? 0.2 : -0.1, mouth: S.mouth('sai'), eyes: c === 3 ? 'wide' : 'open', blinkSeed: 2 });
  // Jenny, bundled up: coat, scarf over everything, ski goggles
  person(ctx, W / 2 + 120, 700, 1.25, { look: 'jennyCoat', t: S.t, face: -1, eyes: 'closed', smile: 0, aR: c === 1 ? 1.6 : 0.3, eR: 0.3, blinkSeed: 3, hold: (cc, B) => {} });
  const hx = W / 2 + 120, hyy = 700 - 1.25 * 0.98 * 262 + 6;
  ctx.save(); ctx.translate(hx, hyy);
  paint(ctx, P('jscarf', () => rrect(-40, -50, 80, 92, 34)), '#3a3040', 3);
  paint(ctx, P('jgog', () => rrect(-34, -32, 68, 26, 12)), '#e48c78', 3);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-26, -28, 14, 6);
  paint(ctx, P('jscarfT', () => [[20, 30], [44, 30], [52, 110], [30, 110]]), '#3a3040', 2);
  ctx.restore();
  if (S.L[S.cur] && S.L[S.cur].who === 'jennyf') { const k = S.mouth('jennyf'); ctx.save(); ctx.strokeStyle = '#3a3040'; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(hx, hyy, 50 + i * 14 + k * 10, -0.6, 0.6); ctx.stroke(); } ctx.restore(); }
};
SC.office_pm = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, bgOf('pmoffice', g => {
    room(g, PAL.yellow, { floor: '#c4a46a' });
    mirror(g, c => { for (let i = 0; i < 3; i++) { paint(c, cut(rect(60 + i * 120, 130, 90, 260), 3 + i), '#8a5a35', 3); for (let k = 0; k < 6; k++) paint(c, cut(rect(68 + i * 120, 140 + k * 42, 74, 34), 10 + i * 6 + k), ['#c48a3a', '#e7a2a4', '#9fcab0', '#b9a6d6'][(i + k) % 4], 1); } });
    paint(g, cut(rect(W / 2 - 160, 520, 320, 20), 30), '#8a5a35', 4); paint(g, cut(rect(W / 2 - 150, 540, 300, 160), 31), '#a8743a', 4);
  }));
  person(ctx, W / 2, 700, 1.25, { look: 'sai', t: S.t, sit: true, smile: 0.7, eyes: 'open', aR: 0.5, eR: 1.4, aL: 0.5, eL: 1.4, blinkSeed: 2 });
  paint(ctx, P('pmdeskF', () => rect(W / 2 - 150, 560, 300, 160)), '#a8743a', 4);
  paint(ctx, P('pmscreen', () => rrect(W / 2 - 60, 486, 120, 70, 6)), '#2a2a32', 3); ctx.fillStyle = '#e6f6ee'; ctx.fillRect(W / 2 - 53, 493, 106, 56);
  tillyEye(ctx, W / 2, 240, 14, S.t, 0.3, { lookY: 1 });
  // files and forms fly out of the shelves to Sai's screen, one after another
  for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, k = ((S.t * 0.35 + i / 8) % 1); const x = lerp(W / 2 + sd * 420, W / 2, ease(k)), y = lerp(200 + (i % 4) * 50, 460, ease(k)) - Math.sin(k * Math.PI) * 60; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.translate(x, y); ctx.rotate(sd * (1 - k)); paint(ctx, P('pmfile', () => rect(-18, -24, 36, 48)), '#fbfaf6', 1); ctx.fillStyle = '#c4b49a'; for (let l = 0; l < 4; l++) ctx.fillRect(-12, -16 + l * 9, 24, 2); ctx.restore(); }
};
// ---------- Part Two ----------
function restaurantBg() {
  return bgOf('pmrest', g => {
    const pal = PAL.pink; room(g, pal, { floor: '#8a3a4a' });
    arch(g, W / 2, 100, 300, 300, '#2a3a5a', '#fbf6ea', 3);
    for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.arc(W / 2 - 130 + (i * 71) % 260, 260 + (i * 37) % 120, 2, 0, TAU); g.fill(); }
    mirror(g, c => { for (let i = 0; i < 2; i++) { paint(c, cut(rect(120 + i * 180, 180, 110, 220), 5 + i), '#b5556a', 3); paint(c, cut(ell(175 + i * 180, 170, 30, 30, 20), 8 + i), '#f2d98a', 2); } });
    paint(g, cut(rect(W / 2 - 220, 520, 440, 18), 20), '#fbf6ea', 3);
    paint(g, cut([[W / 2 - 230, 536], [W / 2 + 230, 536], [W / 2 + 250, 720], [W / 2 - 250, 720]], 21), '#fbf6ea', 4);
  });
}
SC.date = (ctx, S) => {
  const c = S.cur, pal = PAL.pink;
  cam(ctx, S, 1.0, c >= 2 && c <= 5 ? 1.12 : 1.04, W / 2, 420);
  blit(ctx, restaurantBg());
  const leave = c === 8 ? ease(seg(S.since(8), 3, 6)) : 0;
  person(ctx, W / 2 - 160, 690, 1.2, { look: 'sai', t: S.t, sit: true, face: 1, smile: c <= 1 ? 0.5 : c === 4 || c === 5 ? -0.2 : 0.2, eyes: c === 1 ? 'down' : c === 3 ? 'wide' : 'open', mouth: S.mouth('sai'), lookX: 1, brows: c === 4 ? 'sad' : undefined, aR: c === 5 ? 1.8 : 0.4, eR: c === 5 ? 1.6 : 1.2, blinkSeed: 2 });
  if (leave < 1) person(ctx, lerp(W / 2 + 160, W + 140, leave), leave > 0 ? 700 : 690, 1.2, { look: 'ellen', t: S.t, sit: leave === 0, face: leave > 0 ? 1 : -1, walk: leave > 0 ? S.t * 6 : null, smile: c >= 6 ? -0.1 : 0.6, eyes: c === 6 ? 'wide' : c === 8 && S.since(8) < 3 ? 'down' : 'open', mouth: S.mouth('ellen'), lookX: -1, blinkSeed: 4 });
  paint(ctx, P('pmcloth', () => [[W / 2 - 230, 536], [W / 2 + 230, 536], [W / 2 + 250, 720], [W / 2 - 250, 720]]), '#fbf6ea', 4);
  // candle and flowers at the exact centre
  paint(ctx, P('vase', () => rrect(W / 2 - 16, 470, 32, 50, 8)), '#9fcab0', 2);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35; ctx.strokeStyle = '#4f8a72'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, 476); ctx.lineTo(W / 2 + Math.cos(a) * 46, 476 + Math.sin(a) * 46); ctx.stroke(); paint(ctx, P('flw' + i, () => ell(0, 0, 12, 12, 10), 1.5, 8), ['#e48c78', '#f2d98a', '#e7a2a4', '#f2d98a', '#e48c78'][i], 1); ctx.save(); ctx.translate(W / 2 + Math.cos(a) * 46, 476 + Math.sin(a) * 46); paint(ctx, P('flw' + i, () => ell(0, 0, 12, 12, 10), 1.5, 8), ['#e48c78', '#f2d98a', '#e7a2a4', '#f2d98a', '#e48c78'][i], 1); ctx.restore(); }
  for (const sd of [-1, 1]) { paint(ctx, P('plate', () => ell(0, 0, 40, 10, 20)), '#f6f4ee', 2); ctx.save(); ctx.translate(W / 2 + sd * 120, 532); paint(ctx, P('plate', () => ell(0, 0, 40, 10, 20)), '#f6f4ee', 2); ctx.restore(); }
  if (c === 0) { ['books', 'films', 'songs'].forEach((t, i) => textCard(ctx, t.toUpperCase() + '  ✓ ✓', W / 2, 130 + i * 34, 16, pal.ink, 'Jost', 'center', ease(seg(S.since(0), 2 + i, 3 + i)), false, 4, '600')); }
  if (c === 1) { const k = S.since(1); ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = pal.deep; for (let i = 0; i < 3; i++) { const q = (k * 0.4 + i / 3) % 1; ctx.font = '28px EBGaramondI'; ctx.fillText('z', W / 2 - 220 + q * 30, 330 - q * 60); } ctx.restore(); }
  // the earpiece buzz: a tiny Tilly eye pops up beside Sai's head
  const tt = talkT(S);
  if (c === 2 || c === 3 || c === 4) tillyEye(ctx, W / 2 - 250, 370, 18, S.t, tt);
  if (c === 3) bubble(ctx, W / 2 - 250, 300, 300, 'Japanese desserts? I have a coupon!', pal, ease(seg(S.since(3), 0.2, 0.8)));
  if (c === 5) { const k = seg(S.since(5), 1.5, 2.2); if (k < 1) tillyEye(ctx, W / 2 - 250, 370, 18 * (1 - k), S.t, 0); }
  if (c >= 7 && c <= 8 && leave === 0) tillyEye(ctx, W / 2 + 250, 370, 18, S.t, 0.3 + 0.3 * Math.sin(S.t * 6));
};
SC.car = (ctx, S) => {
  const c = S.cur;
  // a frontal view through the windscreen; the city slides past behind, lights blinking
  ctx.fillStyle = '#1e2a4a'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  const off = (S.t * 120) % 240;
  for (let i = -1; i < 8; i++) { const x = i * 240 - off; paint(ctx, P('bld' + (i & 3), () => rect(0, 0, 200, 260 + (i & 3) * 30)), ['#2a3a5a', '#34466a', '#2a3456', '#3a4a6e'][i & 3], 2); ctx.save(); ctx.translate(x, 380 - (260 + (i & 3) * 30)); paint(ctx, P('bld' + (i & 3), () => rect(0, 0, 200, 260 + (i & 3) * 30)), ['#2a3a5a', '#34466a', '#2a3456', '#3a4a6e'][i & 3], 2); for (let k = 0; k < 12; k++) { ctx.fillStyle = (k * 7 + i) % 3 ? 'rgba(246,224,160,0.8)' : 'rgba(0,0,0,0.2)'; ctx.fillRect(20 + (k % 4) * 44, 30 + Math.floor(k / 4) * 60, 22, 30); } ctx.restore(); }
  // the road signs Tilly keeps pointing at
  if (c === 1) { const k = seg(S.since(1), 0, 6); ctx.save(); ctx.translate(lerp(W + 100, -200, k), 220); paint(ctx, P('gym', () => rect(-90, -30, 180, 60)), '#e48c78', 3); textCard(ctx, 'GYM  →', 0, 0, 20, '#fbf6ea', 'Jost', 'center', 1, false, 4, '600'); ctx.restore(); }
  // car body
  paint(ctx, P('carlow', () => rect(-10, 380, W + 20, H - 370)), '#e48c78', 6);
  paint(ctx, P('carroof', () => [[250, 120], [W - 250, 120], [W - 270, 170], [270, 170]]), '#e48c78', 4);
  for (const sd of [-1, 1]) { ctx.save(); if (sd > 0) { ctx.translate(W, 0); ctx.scale(-1, 1); } paint(ctx, P('carpil', () => [[250, 120], [300, 170], [250, 384], [190, 384]]), '#e48c78', 4); paint(ctx, P('carside', () => rect(-10, 200, 200, 184)), '#d0705e', 3); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#bfe6f6'; ctx.beginPath(); ctx.moveTo(320, 170); ctx.lineTo(W - 320, 170); ctx.lineTo(W - 250, 380); ctx.lineTo(250, 380); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(320, 170); ctx.lineTo(W - 320, 170); ctx.lineTo(W - 250, 380); ctx.lineTo(250, 380); ctx.clip();
  person(ctx, W / 2, 560, 1.2, { look: 'sai', t: S.t, sit: true, smile: -0.2, eyes: c === 4 ? 'down' : 'open', mouth: S.mouth('sai'), brows: 'sad', aR: 0.9, eR: 0.8, aL: 0.9, eL: 0.8, blinkSeed: 2 });
  ctx.restore();
  ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(W / 2, 360, 70, 22, 0, Math.PI, TAU); ctx.stroke();
  paint(ctx, P('grille', () => rrect(W / 2 - 160, 470, 320, 70, 14)), '#c4705e', 3);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = '#a8443e'; ctx.fillRect(W / 2 - 140 + i * 50, 486, 30, 38); }
  for (const sd of [-1, 1]) { const x = W / 2 + sd * 360; paint(ctx, P('lamp', () => ell(0, 0, 60, 50, 24)), '#f6f4ee', 3); ctx.save(); ctx.translate(x, 500); paint(ctx, P('lamp', () => ell(0, 0, 60, 50, 24)), '#f6f4ee', 3); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill(); ctx.restore(); }
  paint(ctx, P('plateNo', () => rect(W / 2 - 80, 590, 160, 44)), '#fbf6ea', 2); textCard(ctx, 'SAI · 1', W / 2, 612, 20, '#3a2a20', 'Jost', 'center', 1, false, 5, '600');
  // the dashboard Tilly eye in the middle of the windscreen
  const off2 = c === 4 ? ease(seg(S.since(4), 2.5, 3)) : 0;
  tillyEye(ctx, W / 2, 196, 18, S.t, off2 ? 0 : talkT(S), { on: off2 < 1, red: off2 ? 0 : undefined });
};
// ---------- Part Three ----------
SC.stairs = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, bgOf('pmstairs', g => {
    g.fillStyle = '#1a2036'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) paint(g, cut(rect(W / 2 - 260 + i * 6, 700 - i * 50, 520 - i * 12, 50), 3 + i), shade('#3a3a5a', i * 0.03), 3);
    mirror(g, c => paint(c, cut(rect(120, 100, 20, 600), 20), '#2a2a44', 2));
    paint(g, cut(ell(W / 2, 90, 40, 20, 20), 30), '#3a3a50', 2);
  }));
  tint(ctx, '#0a0e1e', 0.25);
  const k = ease(seg(S.since(0), 2, 5));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 420, 380, 'rgba(160,170,220,A)', 0.25); ctx.restore();
  person(ctx, W / 2 - 300, 720, 1.25, { look: 'sai', t: S.t, face: 1, eyes: S.cur === 0 ? 'wide' : 'open', smile: 0, blinkSeed: 2 });
  ctx.save(); ctx.globalAlpha = lerp(0.3, 1, k); person(ctx, W / 2 + lerp(80, 0, k), lerp(450, 520, k), 1.15, { look: 'jenny', t: S.t, face: -1, smile: S.cur >= 1 ? 0.7 : 0.3, mouth: S.mouth('jenny'), eyes: 'open', blinkSeed: 3 }); ctx.restore();
  // white streaks in her hair
  ctx.save(); ctx.globalAlpha = lerp(0.3, 1, k) * 0.85; ctx.strokeStyle = '#f6f4ee'; ctx.lineWidth = 4; const hx = W / 2 + lerp(80, 0, k), hy = lerp(450, 520, k) - 1.15 * 0.95 * 262; for (const dx of [-14, 10]) { ctx.beginPath(); ctx.moveTo(hx + dx, hy - 34); ctx.quadraticCurveTo(hx + dx * 2.2, hy, hx + dx * 2.4, hy + 60); ctx.stroke(); } ctx.restore();
  tillyEye(ctx, W / 2 - 160, 200, 16, S.t, 0, { on: false, red: 0 });
  paint(ctx, P('tape', () => [[-26, -6], [26, 4], [24, 12], [-28, 2]]), '#f2d98a', 1); ctx.save(); ctx.translate(W / 2 - 160, 200); paint(ctx, P('tape', () => [[-26, -6], [26, 4], [24, 12], [-28, 2]]), '#f2d98a', 1); ctx.restore();
};
function jennyBg() {
  return bgOf('pmjenny', g => {
    g.fillStyle = '#2a2a44'; g.fillRect(0, 0, W, H);
    // shelves of paper books on both sides
    mirror(g, c => { for (let r = 0; r < 5; r++) { paint(c, cut(rect(40, 110 + r * 100, 300, 12), 3 + r), '#6a4a3a', 2); for (let b = 0; b < 12; b++) { const h = 60 + ((b * 7 + r * 3) % 5) * 6; paint(c, cut(rect(48 + b * 24, 122 + r * 100 - h, 20, h), 20 + r * 12 + b, 0.5), ['#b5556a', '#4f8a72', '#c48a3a', '#6e5a9a', '#d9665a', '#4a7a9a'][(b + r) % 6], 1); } } });
    // a desk, centred
    paint(g, cut(rect(W / 2 - 220, 520, 440, 20), 80), '#6a4a3a', 4); paint(g, cut(rect(W / 2 - 200, 540, 400, 180), 81), '#5a3a2a', 4);
    paint(g, cut(rect(-10, 600, W + 20, 140), 82), '#3a3a5a', 3);
    for (const sd of [-1, 1]) paint(g, cut(rect(W / 2 + sd * 300 - 40, 560, 80, 70), 83 + sd), '#c4705e', 3);
  });
}
function screens(ctx, t, x0, y0, cols, rows, w, h) {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * (w + 10), y = y0 + r * (h + 10), k = r * cols + c;
    paint(ctx, P('scr' + w, () => rect(-4, -4, w + 8, h + 8)), '#141420', 2); ctx.save(); ctx.translate(x, y); paint(ctx, P('scr' + w, () => rect(-4, -4, w + 8, h + 8)), '#141420', 2);
    ctx.fillStyle = ['#1e3a52', '#2a1e44', '#1e4434'][k % 3]; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ['#6ad0b8', '#e7a2a4', '#f2d98a'][k % 3]; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const xx = i / 20 * w, yy = h / 2 + Math.sin(i * 0.7 + t * (1 + k * 0.3) + k) * h * 0.3 * Math.sin(t * 0.5 + k); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore();
  }
}
function mesh(ctx, t) { ctx.save(); ctx.globalAlpha = 0.16 + 0.04 * Math.sin(t * 3); ctx.strokeStyle = '#d6e2f2'; ctx.lineWidth = 1; for (let x = -H; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + H, 0); ctx.lineTo(x, H); ctx.stroke(); } ctx.restore(); }
SC.jenny_flat = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, jennyBg());
  screens(ctx, S.t, W / 2 - 230, 120, 4, 3, 100, 70);
  mesh(ctx, S.t);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 230, 380, 'rgba(120,200,190,A)', 0.2 + 0.05 * Math.sin(S.t * 5)); ctx.restore();
  person(ctx, W / 2 - 300, 700, 1.2, { look: 'sai', t: S.t, sit: true, face: 1, smile: c === 4 ? 0.3 : -0.1, mouth: S.mouth('sai'), eyes: c === 0 ? 'wide' : c === 6 ? 'down' : 'open', lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 300, 700, 1.2, { look: 'jenny', t: S.t, sit: c !== 1 && c !== 2, face: -1, smile: c === 5 ? 0.6 : 0.3, mouth: S.mouth('jenny'), aL: c === 1 ? 1.4 : 0.3, eL: 0.3, lookX: -1, blinkSeed: 3 });
  // the pouch: Sai's phone goes in, and the eye disappears
  if (c <= 1) phone(ctx, W / 2 - 230, 560, 1.2, S.t, 1);
  if (c >= 2) { const k = c === 2 ? ease(seg(S.since(2), 0.5, 2.5)) : 1; if (k < 1) phone(ctx, W / 2, lerp(480, 510, k), 1.2, S.t, 1); paint(ctx, P('pouch', () => rrect(-36, -30, 72, 60, 12)), '#5a6a4a', 3); ctx.save(); ctx.translate(W / 2, 490); paint(ctx, P('pouch', () => rrect(-36, -30, 72, 60, 12)), '#5a6a4a', 3); ctx.strokeStyle = '#3a4a2a'; ctx.setLineDash([4, 3]); ctx.strokeRect(-28, -22, 56, 44); ctx.setLineDash([]); ctx.restore(); }
  if (c === 3) { const items = ['what you buy', 'what you read', 'who you meet']; items.forEach((t, i) => textCard(ctx, t, W / 2, 380 + i * 34, 22, '#f6f4ee', 'EBGaramondI', 'center', ease(seg(S.since(3), 1 + i * 1.2, 1.8 + i * 1.2)), false)); }
};
SC.street = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 430);
  blit(ctx, bgOf('pmstreet', g => {
    sky(g, [[0, '#4a4a6a'], [1, '#8a7a8a']], 460);
    for (let i = 0; i < 5; i++) { const x = 70 + i * 240, w = 200, h = 170 + (i % 2) * 30; paint(g, cut(rect(x, 460 - h, w, h), 3 + i), ['#a89a8a', '#9a8a8a', '#a8a090', '#9a9090', '#a89a8a'][i], 4); paint(g, cut([[x - 14, 460 - h], [x + w / 2, 460 - h - 80], [x + w + 14, 460 - h]], 10 + i), '#6a5a5a', 3); for (const wx of [30, 130]) { paint(g, cut(rect(x + wx, 460 - h + 40, 44, 54), 20 + i + wx), i % 2 === 0 ? '#3a3040' : '#e6d2a0', 2); if (i % 2 === 0) { g.strokeStyle = '#8a6a4a'; g.lineWidth = 8; g.beginPath(); g.moveTo(x + wx - 4, 460 - h + 40); g.lineTo(x + wx + 48, 460 - h + 94); g.moveTo(x + wx + 48, 460 - h + 40); g.lineTo(x + wx - 4, 460 - h + 94); g.stroke(); } } }
    paint(g, cut(rect(-10, 460, W + 20, 280), 40), '#5a5a64', 4);
    for (let i = 0; i < 7; i++) paint(g, cut(ell(120 + i * 170, 560 + (i % 2) * 70, 40 - (i % 3) * 8, 12, 18), 50 + i, 3, 10), '#3a3a44', 1);
    g.fillStyle = '#d6cfa0'; for (let i = 0; i < 10; i++) g.fillRect(40 + i * 130, 640, 70, 8);
  }));
  // leaves blow along the street
  for (let i = 0; i < 6; i++) { const q = (S.t * 0.15 + i / 6) % 1; ctx.save(); ctx.translate(q * (W + 100) - 50, 470 + Math.sin(q * 20 + i) * 20 + i * 30); ctx.rotate(q * 12); ctx.fillStyle = '#a8743a'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  person(ctx, W / 2 - 100, 700, 1.25, { look: 'sai', t: S.t, face: 1, eyes: c === 3 ? 'down' : 'open', smile: -0.2, brows: c >= 1 ? 'sad' : undefined, mouth: S.mouth('sai'), blinkSeed: 2 });
  person(ctx, W / 2 + 100, 700, 1.25, { look: 'jenny', t: S.t, face: -1, smile: -0.1, mouth: S.mouth('jenny'), aL: c === 1 ? 1.3 : 0.3, eL: 0.2, blinkSeed: 3 });
  if (c === 2) { const r = 220 + Math.sin(S.t * 2) * 6; ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 0.5, 2)) * 0.6; ctx.strokeStyle = '#f6f4ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2 - 100, 560, r * 0.6, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(200,230,250,0.12)'; ctx.fill(); ctx.restore(); }
};
SC.plan_pm = (ctx, S) => {
  const c = S.cur;
  if (c === 1 || c === 2) {
    // Sai's whole life, as little cut-paper tokens orbiting him
    ctx.fillStyle = '#2a2a44'; ctx.fillRect(0, 0, W, H); mesh(ctx, S.t);
    cam(ctx, S, 1.0, 1.06, W / 2, 420);
    const items = ['♪', '♥', '✉', '★', '☕', '✎', '♫', '⌂'], n = items.length;
    for (let i = 0; i < n; i++) { const a = S.t * 0.4 + i / n * TAU, rx = 380, ry = 150; const x = W / 2 + Math.cos(a) * rx, y = 380 + Math.sin(a) * ry; const fade = c === 2 ? 1 - ease(seg(S.since(2), 2, 6)) * 0.6 : 1; ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); paint(ctx, P('tok', () => rrect(-30, -30, 60, 60, 12)), ['#e7a2a4', '#9fcab0', '#f2d98a', '#b9a6d6'][i % 4], 3); textCard(ctx, items[i], 0, 2, 30, '#3a2a40', 'EBGaramond', 'center', 1, false); ctx.restore(); }
    person(ctx, W / 2, 700, 1.3, { look: 'sai', t: S.t, eyes: c === 2 && S.since(2) > 3 ? 'open' : 'down', smile: c === 2 && S.since(2) > 3 ? 0.4 : -0.1, lookY: -0.5, blinkSeed: 2 });
    if (c === 2) placard(ctx, W / 2, 90, 320, ['Sai', 'not the same as his data'], PAL.lilac, ease(seg(S.since(2), 4, 5)));
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, jennyBg());
  screens(ctx, S.t, W / 2 - 230, 120, 4, 3, 100, 70); mesh(ctx, S.t);
  if (c === 0) { // the jumbler: letters shuffling on the big screen
    const word = 'TILLYS NOTES'; for (let i = 0; i < word.length; i++) { const j = (i * 5 + Math.floor(S.t * 2)) % word.length; textCard(ctx, word[ease(seg(S.since(0), 3, 8)) > 0.5 ? j : i], W / 2 - 160 + i * 30, 225, 26, '#f2d98a', 'Jost', 'center', 1, false, 0, '600'); }
  }
  person(ctx, W / 2 - 300, 700, 1.2, { look: 'sai', t: S.t, sit: true, face: 1, smile: c === 3 ? 0.4 : 0, mouth: S.mouth('sai'), eyes: 'open', lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 300, 700, 1.2, { look: 'jenny', t: S.t, face: -1, smile: 0.5, mouth: S.mouth('jenny'), aL: c === 4 ? 1.1 : 0.3, eL: 0.4, lookX: -1, blinkSeed: 3 });
  if (c >= 4) { ctx.save(); ctx.translate(W / 2, 500); paint(ctx, P('velvet', () => rrect(-60, -20, 120, 40, 10)), '#8a2a3a', 3); paint(ctx, P('drive', () => rrect(-16, -8, 32, 16, 4)), '#d6dcde', 2); ctx.fillStyle = '#c4b49a'; ctx.fillRect(16, -5, 10, 10); ctx.restore(); sparkle(ctx, W / 2, 490, S.t, 6, 30, '#ffffff'); placard(ctx, W / 2, 100, 260, ['Exhibit', 'one very small drive'], PAL.lilac, ease(seg(S.since(4), 2, 3))); }
};
// ---------- Part Four ----------
SC.wake2 = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 2 ? 1.14 : 1.05, W / 2, 380);
  blit(ctx, bedroomBg(false));
  blinds(ctx, ease(seg(S.since(0), 0.5, 4)));
  bedSai(ctx, S, { eyes: c === 0 && S.since(0) < 1 ? 'closed' : c === 2 ? 'wide' : 'open', smile: c === 3 ? 0.4 : -0.1, lookX: 1 });
  const tt = talkT(S);
  tillyEye(ctx, W / 2 + 390, 470, 26, S.t, tt, { lookX: -1 });
  tillyEye(ctx, W / 2, 46, 22, S.t, tt, { lookY: 1 });
  phone(ctx, W / 2 - 390, 490, 0.9, S.t, 1);
  if (c === 2) placard(ctx, W / 2, 110, 340, ['Off switch', 'decorative only'], PAL.yellow, ease(seg(S.since(2), 1.5, 2.5)));
};
SC.roof = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, bgOf('pmroof', g => {
    sky(g, [[0, '#141b3e'], [1, '#3e4c8c']], 560);
    for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(255,250,220,${0.4 + (i % 5) * 0.12})`; g.beginPath(); g.arc((i * 137) % W, (i * 61) % 380, 1 + (i % 3) * 0.6, 0, TAU); g.fill(); }
    paint(g, cut(ell(W / 2, 150, 46, 46, 30), 3), '#f6efd0', 2);
    mirror(g, cc => { for (let i = 0; i < 5; i++) { const h = 120 + ((i * 47) % 90); paint(cc, cut(rect(i * 110, 560 - h, 96, h), 10 + i), '#25305e', 3); for (let k = 0; k < 6; k++) { cc.fillStyle = (i + k) % 3 ? 'rgba(246,224,160,0.7)' : 'rgba(0,0,0,0.2)'; cc.fillRect(i * 110 + 14 + (k % 2) * 40, 560 - h + 16 + Math.floor(k / 2) * 34, 22, 20); } } });
    paint(g, cut(rect(-10, 560, W + 20, 200), 30), '#3a3a5a', 4); paint(g, cut(rect(W / 2 - 220, 580, 440, 26), 31), '#6a5a6a', 3);
  }));
  // two figures on a little bench, the lights of the city in front of them
  const close = c >= 3 ? ease(seg(S.since(3), 0, 2)) : 0;
  person(ctx, W / 2 - lerp(110, 60, close), 700, 1.2, { look: 'sai', t: S.t, sit: true, face: 1, smile: 0.5 + close * 0.3, mouth: S.mouth('sai'), lookX: 1, aR: close * 0.6, eR: close * 0.4, blush: close * 0.4, blinkSeed: 2 });
  person(ctx, W / 2 + lerp(110, 60, close), 700, 1.2, { look: 'jenny', t: S.t, sit: true, face: -1, smile: c === 4 ? 0.9 : 0.4, mouth: S.mouth('jenny'), lookX: -1, aL: close * 0.6, eL: close * 0.4, blush: close * 0.3, blinkSeed: 3 });
  if (close > 0.9) { ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#f6efd0'; ctx.beginPath(); ctx.arc(W / 2, 620, 6, 0, TAU); ctx.fill(); ctx.restore(); }
  if (c === 1) placard(ctx, W / 2, 90, 300, ['Conversation', 'unplanned'], PAL.blue, ease(seg(S.since(1), 2, 3)));
};
function cubicleBg() {
  return bgOf('pmcube', g => {
    room(g, PAL.yellow, { floor: '#c4a46a' });
    for (let i = 0; i < 5; i++) { const x = 90 + i * 230; paint(g, cut(rect(x, 90, 180, 180), 3 + i), '#fbf6ea', 3); g.fillStyle = '#bfe6f6'; g.fillRect(x + 10, 100, 160, 160); }
    for (let i = 0; i < 7; i++) { const x = 40 + i * 180; paint(g, cut(rect(x, 400, 160, 170), 40 + i), '#b9c6b0', 4); }
  });
}
SC.cable = (ctx, S) => {
  const c = S.cur;
  if (c <= 2) {
    cam(ctx, S, 1.0, c === 2 ? 1.16 : 1.06, W / 2, 440);
    blit(ctx, cubicleBg());
    paint(ctx, P('pmcdesk', () => rect(W / 2 - 150, 560, 300, 20)), '#a8743a', 5);
    person(ctx, W / 2, 720, 1.25, { look: 'sai', t: S.t, sit: c !== 1, eyes: c === 2 && S.since(2) > 4 ? 'wide' : 'open', smile: c === 1 ? 0.5 : -0.2, brows: c === 0 ? 'sad' : undefined, lookX: c === 1 ? 1 : 0, lookY: c === 2 && S.since(2) > 4 ? -1 : 0, aR: c === 2 ? 0.9 : 0.4, eR: 1.3, blinkSeed: 2, hold: (cc, B) => { if (c === 2) { cc.strokeStyle = '#f6f4ee'; cc.lineWidth = 5; cc.beginPath(); cc.moveTo(B.shW, B.shY + 110); cc.bezierCurveTo(B.shW + 40, B.shY + 160, B.shW + 80, B.shY + 90, B.shW + 120, B.shY + 140); cc.stroke(); cc.fillStyle = '#f6f4ee'; cc.beginPath(); cc.ellipse(B.shW + 60, B.shY + 125, 10, 6, 0.3, 0, TAU); cc.fill(); } } });
    paint(ctx, P('pmcdeskF', () => rect(W / 2 - 140, 580, 280, 140)), '#c48a3a', 4);
    tillyEye(ctx, W / 2, 300, 16, S.t, 0, { lookY: 1 });
    if (c === 0) ['tech support?', 'deliver lunch?', 'fire alarm?'].forEach((t, i) => { const a = ease(seg(S.since(0), 3 + i * 1.5, 3.5 + i * 1.5)); bubble(ctx, W / 2 + (i - 1) * 300, 300 - (i % 2) * 40, 220, t, PAL.yellow, a); if (a > 0.5) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2 + (i - 1) * 300 - 90, 300 - (i % 2) * 40); ctx.lineTo(W / 2 + (i - 1) * 300 + 90, 300 - (i % 2) * 40); ctx.stroke(); ctx.restore(); } });
    if (c === 1) person(ctx, W / 2 + 330, 720, 1.25, { look: 'lawyer', t: S.t, face: -1, smile: 0.4, aL: 1.7, eL: 0.4, blinkSeed: 5, hold: (cc, B) => phone(cc, -B.shW - 40, B.shY - 50, 0.8, S.t, 1) });
    if (c === 2 && S.since(2) > 4) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 6); ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, 300, 30, 0, TAU); ctx.stroke(); ctx.restore(); }
    return;
  }
  // the meeting room: one long table, the man and his laptop dead centre
  cam(ctx, S, 1.0, 1.06, W / 2, 440);
  blit(ctx, bgOf('pmmeet', g => { room(g, { ...PAL.yellow, bg: '#f2e6c0' }, { floor: '#a8743a' }); arch(g, W / 2, 110, 240, 260, '#bfe6f6', '#fbf6ea', 3); mirror(g, cc => paint(cc, cut(rect(140, 140, 160, 230), 3), '#e8d29a', 3)); }));
  const walkIn = ease(seg(S.since(3), 0, 3));
  paint(ctx, P('mtable', () => rect(W / 2 - 340, 540, 680, 24)), '#8a5a35', 5);
  person(ctx, W / 2, 700, 1.25, { look: 'cman', t: S.t, sit: true, eyes: 'down', smile: 0, aR: 0.6, eR: 1.4, aL: 0.6, eL: 1.4, blinkSeed: 6 });
  for (const sd of [-1, 1]) person(ctx, W / 2 + sd * 220, 700, 1.15, { look: sd < 0 ? 'lawyer' : 'clerkPM', t: S.t, sit: true, face: -sd, eyes: 'down', blinkSeed: 7 + sd });
  paint(ctx, P('mtableF', () => rect(W / 2 - 330, 564, 660, 160)), '#a8743a', 4);
  paint(ctx, P('laptop', () => [[-60, 0], [60, 0], [50, -70], [-50, -70]]), '#c0c4c8', 3); ctx.save(); ctx.translate(W / 2, 540); paint(ctx, P('laptop', () => [[-60, 0], [60, 0], [50, -70], [-50, -70]]), '#c0c4c8', 3); ctx.restore();
  person(ctx, lerp(-100, W / 2 - 110, walkIn), 720, 1.25, { look: 'sai', t: S.t, face: 1, walk: walkIn < 1 ? S.t * 6 : null, smile: -0.1, eyes: 'wide', aR: 0.9, eR: 1.3, blinkSeed: 2 });
  if (walkIn >= 1) { const k = seg(S.since(3), 4, 6); ctx.strokeStyle = '#f6f4ee'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W / 2 - 60, 520); ctx.quadraticCurveTo(W / 2 - 80, 600 - k * 40, lerp(W / 2 - 110, W / 2 - 60, k), 560); ctx.stroke(); }
  if (S.since(3) > 7) tillyEye(ctx, W / 2, 470, 10, S.t, 0, { lookY: 1 });
};
LOOKS.clerkPM = { body: 'adult', skin: '#f4d2bd', hair: '#a5452c', hairStyle: 'bun', top: '#e7a2a4', top2: '#d48a8e', bottom: '#5a4a5a', skirt: true, h: 0.95 };
// ---------- Part Five ----------
SC.visitors = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bedroomBg(false));
  bedSai(ctx, S, { eyes: c === 0 && S.since(0) < 4 ? 'closed' : 'wide', smile: c === 0 && S.since(0) < 4 ? 0.8 : -0.3, lookX: 1 });
  const arrive = ease(seg(S.since(0), 4, 5));
  for (const [dx, k] of [[-520, 0], [-400, 1], [400, 2], [520, 3]]) { ctx.save(); ctx.globalAlpha = arrive; person(ctx, W / 2 + dx, 720, 1.3, { look: 'grey', t: S.t, face: dx < 0 ? 1 : -1, smile: -0.1, eyes: 'open', lookX: dx < 0 ? 1 : -1, blinkSeed: 20 + k }); ctx.restore(); }
  const tt = talkT(S);
  tillyEye(ctx, W / 2, 46, 22, S.t, tt, { lookY: 1 });
  if (c === 0 && S.since(0) < 4) for (let i = 0; i < 5; i++) { const q = (S.t * 0.4 + i / 5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; ctx.translate(W / 2 - q * 200, 300 - q * 80); ctx.fillStyle = PM.deep; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4.5, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(4, -22, 2, 22); ctx.restore(); }
};
SC.tea = (ctx, S) => {
  const c = S.cur, pal = PAL.salmon;
  cam(ctx, S, 1.0, c === 6 ? 1.14 : 1.05, W / 2, 420);
  blit(ctx, bgOf('pmtea', g => {
    g.fillStyle = '#f6f2ec'; g.fillRect(0, 0, W, H);
    // a long white room, every panel identical, a bank of Tilly eyes along the back wall
    for (let i = 0; i < 9; i++) paint(g, cut(rect(40 + i * 136, 80, 116, 360), 3 + i), '#fbfaf6', 2);
    paint(g, cut(rect(-10, 440, W + 20, 300), 20), '#e8e2d8', 3);
    g.strokeStyle = 'rgba(0,0,0,0.06)'; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 50, 440); g.lineTo(W / 2 + i * 140, H); g.stroke(); }
    paint(g, cut(rect(W / 2 - 400, 520, 800, 20), 30), '#fbfaf6', 4);
  }));
  for (let i = 0; i < 9; i++) tillyEye(ctx, 98 + i * 136, 140, 16, S.t + i, c === 5 ? 0.4 : 0.1, { lookX: (i - 4) / -4 * 0.3 });
  const turn = c === 3 || c === 4;
  person(ctx, W / 2 - 260, 700, 1.2, { look: 'sai', t: S.t, sit: true, face: turn ? 1 : 0, lookX: turn ? 1 : 0.5, smile: c === 8 ? 0 : -0.2, eyes: c === 6 ? 'wide' : c === 4 ? 'down' : 'open', mouth: S.mouth('sai'), brows: c === 3 ? 'sad' : undefined, blinkSeed: 2 });
  person(ctx, W / 2, 700, 1.25, { look: 'rinn', t: S.t, sit: true, smile: 0.4, mouth: S.mouth('rinn'), eyes: 'open', aR: c === 7 ? 1.4 : 0.6, eR: c === 7 ? 0.6 : 1.3, aL: 0.6, eL: 1.3, blinkSeed: 4 });
  person(ctx, W / 2 + 260, 700, 1.2, { look: 'jenny', t: S.t, sit: true, face: turn ? -1 : 0, lookX: turn ? -1 : -0.5, smile: c === 4 ? 0.3 : -0.2, eyes: c === 3 ? 'down' : 'open', mouth: S.mouth('jenny'), tear: c === 4 ? 0.4 : 0, blinkSeed: 3 });
  paint(ctx, P('teaF', () => rect(W / 2 - 400, 540, 800, 180)), '#fbfaf6', 4);
  for (const dx of [-260, 0, 260]) { ctx.save(); ctx.translate(W / 2 + dx, 520); paint(ctx, P('cup2', () => rrect(-16, -22, 32, 22, 6)), '#f6f4ee', 2); ctx.strokeStyle = '#c4b49a'; ctx.lineWidth = 1.5; ctx.strokeRect(-16, -22, 32, 22); for (let i = 0; i < 2; i++) { const q = (S.t * 0.5 + i / 2 + dx) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.4; ctx.strokeStyle = '#b9b0a0'; ctx.beginPath(); ctx.moveTo(-4 + i * 8, -26 - q * 40); ctx.quadraticCurveTo(-10 + i * 8, -40 - q * 40, -2 + i * 8, -54 - q * 40); ctx.stroke(); ctx.restore(); } ctx.restore(); }
  if (c === 1) { // the keyboard tremble: little lines radiating from a phone in a pouch
    ctx.save(); ctx.translate(W / 2, 250); paint(ctx, P('pouch', () => rrect(-36, -30, 72, 60, 12)), '#5a6a4a', 3); ctx.strokeStyle = PAL.salmon.deep; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const k = (S.t * 2 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(0, 0, 40 + k * 60, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 40 + k * 60, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); } ctx.restore(); }
  if (c === 2) placard(ctx, W / 2, 280, 320, ['New neighbours', 'six, all in one week'], pal, ease(seg(S.since(2), 3, 4)));
  if (c === 5) ['mother\'s number?', 'last year\'s book?', 'yesterday\'s news?'].forEach((t, i) => bubble(ctx, W / 2 + (i - 1) * 300, 330, 230, t, pal, ease(seg(S.since(5), 2 + i * 1.5, 2.6 + i * 1.5))));
  if (c === 7) placard(ctx, W / 2, 280, 300, ['Job offer', 'two positions'], pal, ease(seg(S.since(7), 4, 5)));
};
// ---------- Epilogue ----------
SC.night_pm = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 5 ? 1.16 : 1.05, W / 2, 360);
  blit(ctx, bedroomBg(true));
  tint(ctx, '#0e1a2e', 0.35);
  // Sai sits up in bed with a paper book, a bedside lamp glowing on the left
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 390, 440, 260, 'rgba(255,210,140,A)', 0.4); ctx.restore();
  paint(ctx, P('lampS', () => [[-40, -60], [40, -60], [26, -10], [-26, -10]]), '#f6e0a0', 2); ctx.save(); ctx.translate(W / 2 - 390, 500); paint(ctx, P('lampS', () => [[-40, -60], [40, -60], [26, -10], [-26, -10]]), '#f6e0a0', 2); ctx.fillStyle = '#8a5a35'; ctx.fillRect(-3, -10, 6, 10); ctx.restore();
  person(ctx, W / 2 - 40, 640, 1.2, { look: 'saiPj', t: S.t, sit: true, smile: c >= 5 ? 0.6 : 0.2, eyes: c === 5 ? 'down' : 'open', mouth: S.mouth('sai'), lookY: c === 5 ? 0 : -1, aR: c === 5 ? 1.0 : 0.3, eR: 1.4, aL: c === 5 ? 1.0 : 0.3, eL: 1.4, shadow: false, blinkSeed: 1, hold: (cc, B) => { if (c === 5) { paint(cc, P('pbook', () => rect(-44, B.shY + 50, 88, 56)), '#b5556a', 2); cc.fillStyle = '#fbf6ea'; cc.fillRect(-40, B.shY + 54, 38, 48); cc.fillRect(2, B.shY + 54, 38, 48); } } });
  paint(ctx, P('pmquilt2', () => [[W / 2 - 200, 520], [W / 2 + 280, 520], [W / 2 + 280, 600], [W / 2 - 200, 600]]), '#9fcab0', 4);
  const off = c === 5 ? ease(seg(S.since(5), 5, 6.5)) : 0;
  const tt = talkT(S);
  tillyEye(ctx, W / 2, 46, 22, S.t, off ? 0 : tt, { lookY: 1, on: off < 0.5, red: off >= 0.5 ? (Math.sin(S.t * 1.6) > 0.3 ? 1 : 0.15) : undefined });
  tillyEye(ctx, W / 2 + 390, 470, 26, S.t, off ? 0 : tt, { lookX: -1, on: off < 0.5, red: off >= 0.5 ? (Math.sin(S.t * 1.6 + 1) > 0.3 ? 1 : 0.15) : undefined });
  if (c === 0) { const k = seg(S.since(0), 2, 4); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k * 2 - 1); couponFly(ctx, S, W / 2 + 390, 470, W / 2 + 100, 420, Math.min(k, 0.999), 'CIDER'); ctx.restore(); }
  if (c === 2) placard(ctx, W / 2, 120, 300, ['Wake-up song', 'My Way'], PAL.ice, ease(seg(S.since(2), 3, 4)));
  if (off >= 0.5) tint(ctx, '#050810', 0.2 * off);
};
