// The Regular: Ruth Law, private detective, and the little brass dial that keeps her calm.
// Cool, orderly frames while the Regulator is on; warm, unsteady ones when it is off.
'use strict';
Object.assign(LOOKS, {
  ruth: { body: 'adult', skin: '#f0cfb0', hair: '#7a6a62', hairStyle: 'short', top: '#c4a46a', top2: '#b0905a', bottom: '#3a3a44', h: 0.96 },
  ruthPj: { body: 'adult', skin: '#f0cfb0', hair: '#7a6a62', hairStyle: 'short', top: '#cfdce2', top2: '#b9c8d0', bottom: '#cfdce2', h: 0.96 },
  ruthCop: { body: 'adult', skin: '#f0cfb0', hair: '#5a4a42', hairStyle: 'short', top: '#2a3a5a', top2: '#1e2e4e', bottom: '#2a3a5a', hat: 'pillbox', hatColor: '#1e2e4e', h: 0.96 },
  sarah: { body: 'adult', skin: '#ecc8a1', hair: '#1c1820', hairStyle: 'bun', top: '#6e5a9a', top2: '#5e4a8a', bottom: '#3a3a44', skirt: true, h: 0.92 },
  luo: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#2a2a32', top2: '#1e1e26', bottom: '#2a2a32', glasses: true },
  daniel: { body: 'adult', skin: '#8a5a3a', hair: '#141014', hairStyle: 'short', top: '#e2b24a', top2: '#d0a03a', bottom: '#3a4a6a', h: 1.06 },
  gail: { body: 'adult', skin: '#f6dcc8', hair: '#c4b49a', hairStyle: 'bouffant', top: '#f6f6f2', top2: '#e6e6e0', bottom: '#f6f6f2', glasses: true, h: 0.94 },
  carrie: { body: 'adult', skin: '#f6dcc8', hair: '#3a2a20', hairStyle: 'long', top: '#e7a2a4', top2: '#d48a8e', bottom: '#4a4a5a', h: 0.92 },
  watcher: { body: 'adult', skin: '#e9c7a0', hair: '#2a2420', hairStyle: 'short', top: '#5a5e66', top2: '#4a4e56', bottom: '#3a3a44', h: 1.12, hat: 'pillbox', hatColor: '#a8443e' },
  jess: { body: 'kid10', skin: '#f6dcc8', hair: '#7a5a3a', hairStyle: 'long', top: '#f2d98a', top2: '#e0c470', bottom: '#4a7a9a' },
  cop: { body: 'adult', skin: '#d9a77c', hair: '#1c1614', hairStyle: 'short', top: '#2a3a5a', top2: '#1e2e4e', bottom: '#2a3a5a', hat: 'pillbox', hatColor: '#1e2e4e' },
});
// ---------- the dial ----------
function gauge(ctx, x, y, r, v, label = true, a = 1) {
  // a brass gauge; v = 1 (on, needle at CALM) .. 0 (off)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  paint(ctx, P('gaugeR' + r, () => ell(0, 0, r, r, 30)), '#c48a3a', 3); paint(ctx, P('gaugeF' + r, () => ell(0, 0, r * 0.82, r * 0.82, 30)), '#fbf6ea', 1);
  ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { const a2 = Math.PI * (0.85 + i / 8 * 1.3); ctx.beginPath(); ctx.moveTo(Math.cos(a2) * r * 0.6, Math.sin(a2) * r * 0.6); ctx.lineTo(Math.cos(a2) * r * 0.72, Math.sin(a2) * r * 0.72); ctx.stroke(); }
  const na = Math.PI * (0.85 + lerp(1.3, 0.05, v)); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(na) * r * 0.66, Math.sin(na) * r * 0.66); ctx.stroke();
  ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
  if (label && r > 24) { textCard(ctx, 'FEEL', -r * 0.5, r * 0.4, Math.max(8, r * 0.16), '#3a2a20', 'Jost', 'center', 1, false, 2, '600'); textCard(ctx, 'CALM', r * 0.5, r * 0.4, Math.max(8, r * 0.16), '#3a2a20', 'Jost', 'center', 1, false, 2, '600'); }
  ctx.restore();
}
function ruthDial(ctx, x, y, s, v, t) { // the little dial behind Ruth's ear, glowing softly when on
  const hy = y - 262 * s * 0.96; ctx.save(); if (v > 0) { ctx.globalCompositeOperation = 'screen'; glow(ctx, x - 26 * s, hy + 4 * s, 18 * s, 'rgba(255,200,120,A)', 0.5 * v); } ctx.restore();
  ctx.save(); ctx.translate(x - 26 * s, hy + 4 * s); ctx.fillStyle = '#c48a3a'; ctx.beginPath(); ctx.arc(0, 0, 4 * s, 0, TAU); ctx.fill(); ctx.restore();
}
function rain(ctx, t, a = 0.4, x0 = 0, x1 = W, y0 = 0, y1 = H) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#cfe6f6'; ctx.lineWidth = 1.2; for (let i = 0; i < 80; i++) { const x = x0 + ((i * 97) % (x1 - x0)), y = y0 + ((i * 53 + t * 600) % (y1 - y0)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18); ctx.stroke(); } ctx.restore(); }
function clockFace(ctx, x, y, s, txt, mirrored, on = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('rclockB', () => rrect(-50, -26, 100, 52, 8)), '#2a2a32', 3);
  if (on) { ctx.save(); if (mirrored) ctx.scale(-1, 1); textCard(ctx, txt, 0, 2, 30, '#e8403a', 'Jost', 'center', 1, false, 3, '600'); ctx.restore(); }
  ctx.restore();
}
// ---------- sets ----------
function officeBg() {
  return bgOf('rgoffice', g => {
    // a dollhouse cross-section: Ruth's office upstairs, the butcher's shop below
    g.fillStyle = '#25305e'; g.fillRect(0, 0, W, H);
    paint(g, cut(rect(W / 2 - 520, 60, 1040, 640), 3), '#a8443e', 5);
    paint(g, cut(rect(W / 2 - 490, 90, 980, 300), 4), '#e6d8b8', 3);
    paint(g, cut(rect(W / 2 - 490, 404, 980, 280), 5), '#f2e2c4', 3);
    paint(g, cut(rect(W / 2 - 490, 380, 980, 24), 6), '#6a3a2a', 3);
    // office window with the street lights outside
    paint(g, cut(rect(W / 2 - 110, 120, 220, 160), 7), '#6a3a2a', 3); g.fillStyle = '#1e2648'; g.fillRect(W / 2 - 96, 134, 192, 132);
    for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(246,224,160,0.7)'; g.fillRect(W / 2 - 90 + (i * 47) % 180, 150 + (i * 29) % 100, 6, 8); }
    mirror(g, c => { paint(c, cut(rect(W / 2 - 440, 130, 110, 200), 8), '#8a8e96', 3); for (let d = 0; d < 3; d++) paint(c, cut(rect(W / 2 - 432, 140 + d * 64, 94, 56), 9 + d), '#9aa0a8', 1); });
    // the shop downstairs: a counter and a window of hanging roast ducks, perfectly in a row
    paint(g, cut(rect(W / 2 - 420, 560, 840, 120), 20), '#fbf6ea', 3);
    g.strokeStyle = '#6a3a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 400, 430); g.lineTo(W / 2 + 400, 430); g.stroke();
    for (let i = 0; i < 9; i++) { const x = W / 2 - 360 + i * 90; g.beginPath(); g.moveTo(x, 430); g.lineTo(x, 450); g.stroke(); paint(g, cut([[x - 18, 450], [x + 18, 450], [x + 24, 500], [x, 530], [x - 24, 500]], 30 + i), '#c4703a', 2); }
    textCard(g, '燒臘', W / 2, 610, 40, '#a8443e', 'MaShan', 'center', 1, false);
    paint(g, cut(rect(-10, 700, W + 20, 60), 40), '#3a3a50', 3);
  });
}
SC.title_rg = (ctx, S) => {
  ctx.fillStyle = '#1e2648'; ctx.fillRect(0, 0, W, H);
  rain(ctx, S.t, 0.3);
  const v = 1 - ease(seg(S.t, 4, 6)) * 0.0;
  gauge(ctx, W / 2, 440, 120, 0.5 + 0.5 * Math.sin(S.t * 0.8), true);
  textCard(ctx, 'THE  REGULAR', W / 2, 180, 72, '#f6e0a0', 'Jost', 'center', ease(seg(S.t, 0.4, 1.6)), true, 14, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 256, 26, '#cfdce2', 'EBGaramondI', 'center', ease(seg(S.t, 1.4, 2.6)));
};
SC.office_rg = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 1 ? 1.25 : 1.04, c === 1 ? W / 2 - 20 : W / 2, c === 1 ? 210 : 400);
  blit(ctx, officeBg());
  rain(ctx, S.t, 0.25, W / 2 - 96, W / 2 + 96, 134, 266);
  paint(ctx, P('rdesk', () => rect(W / 2 - 160, 330, 320, 14)), '#6a3a2a', 3);
  person(ctx, W / 2, 380, 0.75, { look: 'ruth', t: S.t, sit: true, eyes: c === 2 ? 'down' : 'open', smile: 0, aR: 0.5, eR: 1.4, aL: 0.5, eL: 1.4, blinkSeed: 1 });
  paint(ctx, P('rdeskF', () => rect(W / 2 - 150, 344, 300, 36)), '#8a5a35', 2);
  ruthDial(ctx, W / 2, 380, 0.75, 1, S.t);
  // the butcher downstairs, chopping in time
  person(ctx, W / 2, 680, 0.9, { look: 'luo', t: S.t, aR: 1.4 + Math.abs(Math.sin(S.t * 3)) * 0.6, eR: 0.4, smile: 0.2, blinkSeed: 9 });
  if (c === 1) gauge(ctx, W / 2 + 200, 220, 60, 1, true, ease(seg(S.since(1), 2, 3)));
  if (c === 2) { // the old photograph of Jess, on the desk
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 1, 2)); ctx.translate(W / 2 + 330, 250); paint(ctx, P('jessframe', () => rect(-50, -60, 100, 120)), '#c48a3a', 3); ctx.fillStyle = '#f6e0a0'; ctx.fillRect(-40, -50, 80, 100); ctx.beginPath(); ctx.rect(-40, -50, 80, 100); ctx.clip(); person(ctx, 0, 90, 0.5, { look: 'jess', t: 0, smile: 0.9, shadow: false }); ctx.restore();
    placard(ctx, W / 2 - 330, 200, 220, ['Jess', 'always eleven'], PAL.ice, ease(seg(S.since(2), 3, 4)));
  }
  if (c === 3) { const k = ease(seg(S.since(3), 0, 2)); gauge(ctx, W / 2 + 330, 230, 50, k, true); }
};
function clientBg() { return bgOf('rgoffin', g => { room(g, { ...PAL.blue, bg: '#e6d8b8', mid: '#cdbc98', accent: '#a8443e' }, { floor: '#8a6a4a' }); paint(g, cut(rect(W / 2 - 140, 100, 280, 220), 3), '#6a3a2a', 4); g.fillStyle = '#1e2648'; g.fillRect(W / 2 - 124, 116, 248, 188); mirror(g, cc => { paint(cc, cut(rect(80, 140, 160, 300), 4), '#8a8e96', 3); for (let d = 0; d < 4; d++) paint(cc, cut(rect(90, 150 + d * 72, 140, 62), 5 + d), '#9aa0a8', 1); }); paint(g, cut(rect(W / 2 - 300, 520, 600, 24), 10), '#6a3a2a', 5); paint(g, cut(rect(W / 2 - 290, 544, 580, 170), 11), '#8a5a35', 4); }); }
SC.client = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  blit(ctx, clientBg());
  rain(ctx, S.t, 0.3, W / 2 - 124, W / 2 + 124, 116, 304);
  person(ctx, W / 2 - 220, 720, 1.2, { look: 'sarah', t: S.t, sit: true, face: 1, smile: -0.4, brows: 'sad', tear: c <= 1 ? 0.6 : 0.3, mouth: S.mouth('sarah'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 220, 720, 1.2, { look: 'ruth', t: S.t, sit: true, face: -1, smile: c === 3 ? 0.2 : 0, mouth: S.mouth('ruth'), lookX: -1, eyes: c === 2 ? 'down' : 'open', blinkSeed: 1 });
  ruthDial(ctx, W / 2 + 220, 720 - 50, 1.2, 1, S.t);
  paint(ctx, P('cdeskF', () => rect(W / 2 - 290, 560, 580, 160)), '#8a5a35', 4);
  if (c >= 2) { const photos = 4; for (let i = 0; i < photos; i++) { const a = ease(seg(c === 2 ? S.since(2) : 99, 3 + i * 0.6, 3.6 + i * 0.6)); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 - 150 + i * 100, 532); ctx.rotate((i - 1.5) * 0.08); paint(ctx, P('cphoto', () => rect(-36, -26, 72, 52)), '#fbf6ea', 2); ctx.fillStyle = ['#bfe6f6', '#9fcab0', '#f6e0a0', '#e7a2a4'][i]; ctx.fillRect(-30, -20, 60, 40); ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.arc(0, -4, 7, 0, TAU); ctx.fill(); ctx.fillRect(-7, 3, 14, 14); ctx.restore(); } }
  if (c === 2) { const v = 1 - Math.sin(seg(S.since(2), 0, 2.5) * Math.PI) * 0.6; gauge(ctx, W / 2, 160, 56, v, true); }
  if (c === 0) placard(ctx, W / 2, 360, 260, ['Mona Ding', 'aged twenty-four'], PAL.blue, ease(seg(S.since(0), 3, 4)));
};
// ---------- Part Two ----------
SC.tunnels = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#2a1e1e'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.12, W / 2, 400);
  // a long corridor of doorways, nested one inside another, each a little smaller and darker
  for (let i = 0; i < 7; i++) { const k = 1 - i * 0.12, w = 700 * k, h = 560 * k, y = 400 - h / 2 + i * 6; paint(ctx, P('tun' + i, () => rect(W / 2 - w / 2, y, w, h)), shade('#8a5a3a', -i * 0.1), 3); ctx.fillStyle = shade('#3a2a2a', -i * 0.08); ctx.fillRect(W / 2 - w / 2 + 20 * k, y + 20 * k, w - 40 * k, h - 20 * k); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2, y + 30 * k, 5 * k, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 330, 160, 'rgba(255,200,120,A)', 0.35); ctx.restore();
  const walk = ease(seg(S.since(0), 0, 6));
  if (c === 0) person(ctx, W / 2, lerp(720, 600, walk), lerp(1.3, 0.8, walk), { look: 'ruth', t: S.t, face: 0, walk: walk < 1 ? S.t * 5 : null, smile: 0, blinkSeed: 1 });
  else { person(ctx, W / 2 - 130, 640, 0.9, { look: 'ruth', t: S.t, face: 1, smile: 0, lookX: 1, blinkSeed: 1, hold: (cc, B) => paint(cc, P('monaPhoto', () => rect(B.shW + 20, B.shY + 40, 30, 40)), '#fbf6ea', 1) }); person(ctx, W / 2 + 130, 640, 0.95, { look: 'luo', t: S.t, face: -1, smile: -0.1, mouth: S.mouth('luo'), aL: 0.8, eL: 0.5, blinkSeed: 9 }); }
};
function monaRoomBg() {
  return bgOf('rgmona', g => {
    room(g, { ...PAL.lilac, bg: '#e2d6ea' }, { floor: '#a594c4' });
    // mirrored closet doors on the back wall, a bed in front
    for (let i = 0; i < 3; i++) { paint(g, cut(rect(W / 2 - 330 + i * 220, 110, 200, 380), 3 + i), '#c4b49a', 3); g.fillStyle = '#cfe0ea'; g.fillRect(W / 2 - 316 + i * 220, 124, 172, 352); g.save(); g.globalAlpha = 0.4; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W / 2 - 300 + i * 220, 140); g.lineTo(W / 2 - 260 + i * 220, 140); g.lineTo(W / 2 - 300 + i * 220, 260); g.fill(); g.restore(); }
    paint(g, cut(rrect(W / 2 - 240, 470, 480, 40, 12), 10), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 230, 510, 460, 110), 11), '#b9a6d6', 4);
    paint(g, cut(rect(W / 2 + 270, 520, 100, 100), 12), '#8a5a35', 3);
  });
}
SC.apartment_rg = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, monaRoomBg());
  clockFace(ctx, W / 2 + 320, 500, 0.8, '6:05', false);
  // Ruth reflected in the mirrors: a twin Ruth, faint
  ctx.save(); ctx.globalAlpha = 0.25; person(ctx, W / 2 - 320 + 200, 470, 0.7, { look: 'ruth', t: S.t, face: -1, shadow: false, blinkSeed: 1 }); ctx.restore();
  person(ctx, W / 2 - 360, 720, 1.25, { look: 'ruth', t: S.t, face: 1, smile: 0, mouth: S.mouth('ruth'), lookX: c === 1 ? -1 : 1, eyes: 'open', blinkSeed: 1 });
  ruthDial(ctx, W / 2 - 360, 720 - 0, 1.25, 1, S.t);
  if (c >= 1) { // the wireless box on the wall, with ripples moving out into the air
    ctx.save(); ctx.translate(W / 2 - 520, 240); paint(ctx, P('echobox', () => rrect(-30, -20, 60, 40, 6)), '#fbf6ea', 2); ctx.fillStyle = '#6ad0b8'; ctx.beginPath(); ctx.arc(18, -8, 4, 0, TAU); ctx.fill(); for (let i = 0; i < 4; i++) { const q = (S.t * 0.5 + i / 4) % 1; ctx.globalAlpha = (1 - q) * 0.6; ctx.strokeStyle = '#4f8a72'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 40 + q * 300, -0.6, 0.8); ctx.stroke(); } ctx.restore();
    if (c === 1) placard(ctx, W / 2, 100, 300, ['EchoSense', 'feels the air move'], PAL.lilac, ease(seg(S.since(1), 3, 4)));
  }
};
SC.echo = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.05, W / 2, 420);
    blit(ctx, clientBg());
    person(ctx, W / 2 - 220, 720, 1.2, { look: 'ruth', t: S.t, sit: true, face: 1, lookX: 1, blinkSeed: 1 });
    person(ctx, W / 2 + 220, 720, 1.25, { look: 'daniel', t: S.t, sit: true, face: -1, eyes: 'down', smile: 0.2, blinkSeed: 5, hold: (cc, B) => paint(cc, P('laptopD', () => rect(-B.shW - 50, B.shY + 70, 60, 40)), '#c0c4c8', 2) });
    paint(ctx, P('cdeskF', () => rect(W / 2 - 290, 560, 580, 160)), '#8a5a35', 4);
    return;
  }
  // the laptop film: two figures made of dots, moving through Mona's room
  ctx.fillStyle = '#0e1626'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.04);
  ctx.strokeStyle = 'rgba(106,208,184,0.15)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const fig = (x, y, h, ph, col, limp) => { for (let i = 0; i < 260; i++) { const u = (i * 0.618) % 1, v = (i * 0.377) % 1; const yy = y - u * h; const w = (u > 0.82 ? 0.09 : u > 0.5 ? 0.16 : 0.12) * h; const xx = x + (v - 0.5) * w * 2 + Math.sin(S.t * 3 + i) * 2 + (limp && u < 0.4 ? Math.sin(S.t * 4) * 6 : 0); ctx.fillStyle = col; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 5 + i); ctx.fillRect(xx, yy, 5, 5); } ctx.globalAlpha = 1; };
  const k = (S.t * 0.08) % 1;
  fig(W / 2 - 200 + Math.sin(S.t * 0.4) * 30, 620, 280, 0, '#e7a2a4', false);
  fig(W / 2 + 150 + Math.sin(S.t * 0.3) * 80, 620, 340, 1, '#6ad0b8', c === 3);
  if (c === 3) { ctx.strokeStyle = '#f6e0a0'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(W / 2 + 320, 280); ctx.lineTo(W / 2 + 320, 620); ctx.stroke(); ctx.setLineDash([]); textCard(ctx, '6 ft 1', W / 2 + 380, 450, 22, '#f6e0a0', 'Jost', 'center', 1, false, 3, '600'); textCard(ctx, 'LIMP · LEFT', W / 2 + 150, 660, 18, '#f6e0a0', 'Jost', 'center', ease(seg(S.since(3), 3, 4)), false, 4, '600'); }
};
// ---------- Part Three ----------
SC.nightmare = (ctx, S) => {
  const c = S.cur;
  if (c === 1) {
    // the dream: Jess, small, far away, at the end of a red corridor, reaching
    ctx.fillStyle = '#2a0e14'; ctx.fillRect(0, 0, W, H);
    const sh = Math.sin(S.t * 30) * 3; ctx.translate(sh, 0);
    for (let i = 0; i < 6; i++) { const k = 1 - i * 0.14; ctx.strokeStyle = `rgba(232,64,58,${0.6 - i * 0.08})`; ctx.lineWidth = 4; ctx.strokeRect(W / 2 - 500 * k, 380 - 300 * k, 1000 * k, 600 * k); }
    mono(ctx, '#e8403a', cc => person(cc, W / 2, 560, 0.9, { look: 'jess', t: S.t, aR: 2.2, aL: 2.2, eR: 0.2, eL: 0.2, shadow: false }), 0);
    ctx.save(); ctx.globalAlpha = 0.3; mono(ctx, '#000000', cc => person(cc, W / 2 + 90, 600, 1.1, { look: 'watcher', t: S.t, shadow: false }), 0); ctx.restore();
    return;
  }
  const off = c <= 2 || c === 3;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, bgOf('rgbed', g => { room(g, { ...PAL.ice, bg: '#c8d6de' }, { floor: '#8ab4c8' }); paint(g, cut(rect(W / 2 - 120, 100, 240, 200), 3), '#fbf6ea', 3); g.fillStyle = '#1e2648'; g.fillRect(W / 2 - 104, 116, 208, 168); paint(g, cut(rrect(W / 2 - 280, 430, 560, 40, 12), 10), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 270, 470, 540, 140), 11), '#a9cfe0', 4); paint(g, cut(rect(W / 2 + 300, 500, 110, 120), 12), '#8a5a35', 3); }));
  const shake = c === 2 ? Math.sin(S.t * 20) * 4 * (1 - seg(S.since(2), 2, 6)) : 0;
  ctx.translate(shake, 0);
  if (c === 0) { ctx.save(); ctx.translate(W / 2 + 80, 440); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 1.0, { look: 'ruthPj', t: S.t, eyes: 'closed', smile: -0.2, brows: 'sad', shadow: false, blinkSeed: 1 }); ctx.restore(); paint(ctx, P('rquilt', () => [[W / 2 - 180, 440], [W / 2 + 260, 440], [W / 2 + 260, 600], [W / 2 - 180, 600]]), '#9fcab0', 4); gauge(ctx, W / 2 + 355, 440, 34, 0, false); }
  else { person(ctx, W / 2, 700, 1.25, { look: 'ruthPj', t: S.t, sit: true, eyes: c === 2 ? 'wide' : 'open', smile: -0.4, brows: 'sad', tear: c === 2 ? 0.7 : 0, aR: c >= 3 ? 1.0 : 0.3, eR: 1.4, aL: c >= 3 ? 1.0 : 0.3, eL: 1.4, blinkSeed: 1, hold: (cc, B) => { if (c >= 3) paint(cc, P('npaper', () => rect(-60, B.shY + 50, 120, 80)), '#f2ecdc', 2); } }); gauge(ctx, W / 2 + 355, 440, 34, 0, false); }
  if (c === 2) tint(ctx, '#e8743a', 0.18);
  if (c >= 3) {
    // the newspaper photo, enlarged; the clock in it reads backwards
    const a = ease(seg(S.since(c), 1, 2));
    ctx.save(); ctx.globalAlpha = a; paint(ctx, P('npic', () => rect(W / 2 - 220, 120, 440, 260)), '#fbf6ea', 4); ctx.fillStyle = '#d6cfe0'; ctx.fillRect(W / 2 - 204, 136, 408, 228);
    for (let i = 0; i < 2; i++) { ctx.fillStyle = '#b9b0c8'; ctx.fillRect(W / 2 - 190 + i * 210, 150, 180, 140); }
    ctx.restore();
    clockFace(ctx, W / 2 - 120, 320, 0.8, '6:05', true);
    if (c === 4) { const k = ease(seg(S.since(4), 2, 4)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + 120, 250); paint(ctx, P('bigeye', () => ell(0, 0, 70, 40, 30)), '#fbf6ea', 3); ctx.fillStyle = '#4a7ac8'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.arc(8, -8, 5, 0, TAU); ctx.fill(); ctx.restore(); }
    if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 4, 5)); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W / 2 - 120, 320, 60, 34, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
};
SC.eyes = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('rglab', g => { room(g, { ...PAL.mint, bg: '#e2efe6' }, { floor: '#a8c8b4' }); paint(g, cut(rect(W / 2 - 300, 100, 600, 300), 3), '#fbfaf6', 4); }));
  // the specimen board: three photographs, each with a tiny blue glint in one eye
  for (let i = 0; i < 3; i++) { const x = W / 2 - 190 + i * 190, a = c === 2 ? 1 : ease(seg(S.since(c), 0.5 + i * 0.5, 1 + i * 0.5)); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, 250); paint(ctx, P('ephoto', () => rect(-70, -90, 140, 180)), '#f2ecdc', 2); ctx.fillStyle = ['#f6e0a0', '#e7a2a4', '#bfe6f6'][i]; ctx.fillRect(-60, -80, 120, 160); ctx.beginPath(); ctx.rect(-60, -80, 120, 160); ctx.clip(); person(ctx, 0, 200, 0.95, { look: i === 2 ? 'carrie' : i === 1 ? 'sarah' : 'carrie', t: 0, smile: 0.6, shadow: false }); ctx.restore(); const gx = x + 10, gy = 250 - 20; ctx.save(); ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(S.t * 4 + i)); ctx.globalCompositeOperation = 'screen'; glow(ctx, gx, gy - 4, 16, 'rgba(120,220,255,A)', 0.9); ctx.restore(); }
  if (c === 2) { placard(ctx, W / 2 + 190, 360, 200, ['Carrie', 'next'], PAL.mint, ease(seg(S.since(2), 3, 4))); }
  person(ctx, W / 2 - 400, 720, 1.2, { look: 'gail', t: S.t, face: 1, smile: 0, mouth: S.mouth('gail'), aR: c === 0 ? 1.6 : 0.3, eR: 0.3, blinkSeed: 3 });
  person(ctx, W / 2 + 400, 720, 1.2, { look: 'ruth', t: S.t, face: -1, smile: 0, mouth: S.mouth('ruth'), eyes: 'open', blinkSeed: 1 });
  ruthDial(ctx, W / 2 + 400, 720, 1.2, 1, S.t);
  if (c === 1) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(1), 3, 5)); mono(ctx, '#2a2a32', cc => person(cc, W / 2, 720, 1.3, { look: 'watcher', t: S.t, shadow: false }), 2); ctx.restore(); textCard(ctx, 'THE  WATCHER', W / 2, 460, 22, '#a8443e', 'Jost', 'center', ease(seg(S.since(1), 5, 6)), false, 6, '600'); }
};
// ---------- Part Four ----------
function carrieBg() {
  return bgOf('rgcarrie', g => {
    room(g, { ...PAL.pink, bg: '#f6dce0' }, { floor: '#c98a8a' });
    paint(g, cut(rect(W / 2 - 90, 160, 180, 390), 3), '#8a5a35', 4); paint(g, cut(rect(W / 2 - 76, 174, 152, 376), 4), '#a8743a', 2); g.fillStyle = '#f2d98a'; g.beginPath(); g.arc(W / 2 + 50, 370, 7, 0, TAU); g.fill();
    mirror(g, cc => { paint(cc, cut(rect(140, 150, 160, 120), 5), '#c48a3a', 3); cc.fillStyle = '#bfe6f6'; cc.fillRect(152, 162, 136, 96); });
    for (const sd of [-1, 1]) paint(g, cut(rect(W / 2 + sd * 360 - 55, 520, 110, 100), 10 + sd), '#8a5a35', 3);
  });
}
SC.trap = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 4 ? 1.1 : 1.05, W / 2, 420);
  blit(ctx, carrieBg());
  const zap = c === 4 ? seg(S.since(4), 2, 2.6) : c > 4 ? 1 : 0;
  clockFace(ctx, W / 2 - 360, 500, 0.7, '11:00', false, zap < 0.5);
  const enter = c === 2 ? ease(seg(S.since(2), 0, 2)) : c > 2 ? 1 : 0;
  const pinned = c === 2 && S.since(2) > 3.2 || c >= 3;
  if (c >= 2) {
    if (!pinned) person(ctx, W / 2, lerp(600, 720, enter), lerp(1.0, 1.3, enter), { look: 'watcher', t: S.t, face: 0, walk: enter < 1 ? S.t * 5 : null, smile: 0, blinkSeed: 7 });
    else { ctx.save(); ctx.translate(W / 2 - 60, 600); ctx.rotate(Math.PI / 2 - 0.1); person(ctx, 0, 0, 1.2, { look: 'watcher', t: S.t, smile: c === 3 ? 0.3 : -0.2, mouth: S.mouth('watcher'), eyes: 'open', shadow: false, aR: c === 4 && S.since(4) > 1 ? 1.4 : 0.2, eR: 0.4, blinkSeed: 7 }); ctx.restore(); }
  }
  const rx = pinned ? W / 2 + 40 : W / 2 + 300;
  person(ctx, rx, pinned ? 660 : 720, 1.2, { look: 'ruth', t: S.t, face: pinned ? 1 : -1, sit: pinned, smile: 0, mouth: S.mouth('ruth'), eyes: c === 4 && zap > 0 ? 'wide' : 'open', aR: pinned ? 1.6 : 0.3, eR: 0.6, aL: pinned ? 1.6 : 0.3, eL: 0.6, blinkSeed: 1 });
  ruthDial(ctx, rx, pinned ? 660 - 50 : 720, 1.2, 1 - zap, S.t);
  person(ctx, W / 2 - 300, 720, 1.15, { look: 'carrie', t: S.t, face: 1, smile: -0.2, mouth: S.mouth('carrie'), eyes: c >= 2 ? 'wide' : 'open', aL: c >= 2 ? 1.6 : 0.3, eL: 1.6, blinkSeed: 4, hold: (cc, B) => { if (c >= 2) paint(cc, P('cphone', () => rrect(-B.shW - 20, B.shY - 30, 18, 30, 3)), '#2a2a32', 1); } });
  if (c >= 1) gauge(ctx, W - 110, 110, 44, 1 - zap, false);
  if (c === 4 && zap > 0 && zap < 1) { ctx.save(); ctx.globalAlpha = Math.sin(zap * Math.PI); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (c === 4 && zap >= 1) tint(ctx, '#1e1626', 0.35);
};
SC.no_dial = (ctx, S) => {
  const c = S.cur;
  const shake = Math.sin(S.t * 17) * 3 + Math.sin(S.t * 29) * 2;
  ctx.translate(shake, Math.sin(S.t * 13) * 2);
  cam(ctx, S, 1.0, c === 4 ? 1.1 : 1.05, W / 2, 420);
  blit(ctx, carrieBg());
  tint(ctx, '#e8743a', c === 6 ? 0.12 : 0.2);
  clockFace(ctx, W / 2 - 360, 500, 0.7, '', false, false);
  if (c === 0) { person(ctx, W / 2, 720, 1.3, { look: 'ruth', t: S.t, sit: true, smile: -0.5, brows: 'sad', eyes: 'wide', tear: 0.6, aR: 0.4, aL: 0.4, blinkSeed: 1 }); gauge(ctx, W - 110, 110, 44, 0, false); for (let i = 0; i < 6; i++) { const q = (S.t * 0.3 + i / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.4; ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, 470, 80 + q * 300, 0, TAU); ctx.stroke(); ctx.restore(); } return; }
  const thrown = c === 5 ? seg(S.since(5), 1, 2.2) : c > 5 ? 1 : 0;
  const free = thrown >= 1;
  // the Watcher at the door, holding Carrie in front of him
  const wx = c === 1 ? lerp(W / 2 + 60, W / 2 + 10, ease(seg(S.since(1), 0, 3))) : W / 2 + 10;
  if (!free) {
    person(ctx, wx + 20, 640, 1.25, { look: 'watcher', t: S.t, face: 0, smile: -0.2, eyes: 'open', aL: 1.2, eL: 0.8, blinkSeed: 7 });
    person(ctx, wx - 10, 700, 1.1, { look: 'carrie', t: S.t, smile: -0.6, brows: 'sad', eyes: 'wide', tear: 0.7, mouth: S.mouth('carrie'), aR: 0.8, aL: 0.8, blinkSeed: 4 });
  } else if (c === 5) {
    const k = ease(seg(S.since(5), 2.2, 4));
    person(ctx, wx + 30, 720, 1.25, { look: 'watcher', t: S.t, sit: true, face: -1, smile: -0.6, eyes: 'closed', blinkSeed: 7 });
    person(ctx, lerp(wx - 10, W / 2 - 300, k), 720, 1.1, { look: 'carrie', t: S.t, face: -1, walk: k < 1 ? S.t * 8 : null, smile: -0.2, eyes: 'wide', tear: 0.5, blinkSeed: 4 });
  } else {
    person(ctx, W / 2 + 40, 720, 1.25, { look: 'watcher', t: S.t, sit: true, face: -1, smile: -0.6, eyes: 'down', blinkSeed: 7 });
    for (const sd of [-1, 1]) person(ctx, W / 2 + 40 + sd * 120, 720, 1.25, { look: 'cop', t: S.t, face: -sd, smile: 0, aR: sd > 0 ? 0.3 : 1.2, eR: 0.6, blinkSeed: 30 + sd });
    person(ctx, W / 2 - 300, 720, 1.1, { look: 'carrie', t: S.t, face: 1, smile: -0.2, tear: 0.5, blinkSeed: 4 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 360, 240, (Math.sin(S.t * 8) > 0 ? 'rgba(232,64,58,A)' : 'rgba(64,120,232,A)'), 0.35); ctx.restore();
  }
  // Ruth on the floor on the left, shaking, then throwing the clock
  const rArm = c === 5 ? lerp(0.6, 2.6, Math.sin(seg(S.since(5), 0, 1.2) * Math.PI / 2)) : 0.6;
  person(ctx, W / 2 - 420, 720, 1.2, { look: 'ruth', t: S.t, sit: true, face: 1, smile: -0.4, brows: 'sad', eyes: c === 3 ? 'closed' : 'wide', tear: c >= 2 ? 0.6 : 0.3, aR: rArm, eR: 0.3, lookX: 1, blinkSeed: 1, hold: (cc, B) => { if (c === 5 && thrown <= 0) paint(cc, P('heldclock', () => rrect(B.shW - 10, B.shY - 120, 40, 22, 4)), '#2a2a32', 2); } });
  if (thrown > 0 && thrown < 1) { const x = lerp(W / 2 - 360, wx + 20, thrown), y = lerp(480, 640, thrown) - Math.sin(thrown * Math.PI) * 140; ctx.save(); ctx.translate(x, y); ctx.rotate(thrown * 12); paint(ctx, P('flyclock', () => rrect(-24, -12, 48, 24, 4)), '#2a2a32', 2); ctx.restore(); }
  if (c === 3) { ctx.save(); ctx.globalAlpha = 0.45; mono(ctx, '#e8403a', cc => person(cc, W / 2 - 200, 560, 0.7, { look: 'jess', t: S.t, aR: 2.2, aL: 2.2, shadow: false }), 0); ctx.restore(); }
  gauge(ctx, W - 110, 110, 44, 0, false);
};
SC.rain = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.08, W / 2, 470);
  blit(ctx, carrieBg());
  tint(ctx, '#2a3050', 0.3);
  // rain at the windows, and a soft blue-red flicker from the street
  rain(ctx, S.t, 0.6, 152, 288, 162, 258); rain(ctx, S.t + 1, 0.6, W - 288, W - 152, 162, 258);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 200, 400, (Math.sin(S.t * 3) > 0 ? 'rgba(200,80,80,A)' : 'rgba(80,120,220,A)'), 0.12); ctx.restore();
  // Ruth sits on the floor in the very centre, holding Carrie
  person(ctx, W / 2 - 60, 720, 1.25, { look: 'ruth', t: S.t, face: 1, smile: c === 2 ? 0.2 : -0.2, eyes: c === 2 ? 'closed' : 'down', tear: 0.9, mouth: S.mouth('ruth'), aR: 1.2, eR: 1.6, aL: 1.0, eL: 1.7, blinkSeed: 1 });
  person(ctx, W / 2 + 70, 720, 1.1, { look: 'carrie', t: S.t, face: -1, eyes: 'closed', smile: -0.2, tear: 0.5, aR: 1.3, eR: 1.6, blinkSeed: 4 });
  // the gauge on the wall, still at zero; and rain falling on the scene itself, very lightly
  gauge(ctx, W - 110, 110, 44, 0, false);
  rain(ctx, S.t, 0.12);
  if (c === 2) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 4, 7)); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 500, 320, 'rgba(255,220,160,A)', 0.3); ctx.restore(); }
};
