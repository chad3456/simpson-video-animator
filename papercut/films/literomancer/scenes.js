// The Literomancer: Lilly, Mr. Kan and Teddy in a Taiwanese village, 1961. Pastel symmetrical paper sets,
// and Chinese characters brushed in ink, taken apart and put back together.
'use strict';
Object.assign(LOOKS, {
  lilly: { body: 'kid10', skin: '#f8e0cc', hair: '#c4502a', hairStyle: 'curly', top: '#9fcbe6', top2: '#8ab8d6', bottom: '#d6c49a', blush: true },
  lillyMud: { body: 'kid10', skin: '#e2c4a4', hair: '#8a5a3a', hairStyle: 'curly', top: '#8a7a5a', top2: '#7a6a4a', bottom: '#8a7a5a' },
  lillyPj: { body: 'kid10', skin: '#f8e0cc', hair: '#c4502a', hairStyle: 'curly', top: '#f6e0e8', top2: '#e6d0d8', bottom: '#f6e0e8' },
  teddy: { body: 'kid10', skin: '#d9a77c', hair: '#141418', hairStyle: 'mop', top: '#f6f4ee', top2: '#e2ded6', bottom: '#4a5a6a' },
  teddySox: { body: 'adult', skin: '#d9a77c', hair: '#141418', hairStyle: 'short', top: '#f6f4ee', top2: '#e2ded6', bottom: '#f6f4ee', hat: 'pillbox', hatColor: '#1e2a4a' },
  kan: { body: 'adult', skin: '#e2b48a', hair: '#f2f0ea', hairStyle: 'short', top: '#8a8e96', top2: '#787c84', bottom: '#5a5e66', glasses: true, h: 0.96 },
  suzie: { body: 'kid10', skin: '#fbe6d8', hair: '#f2d27a', hairStyle: 'bouffant', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true },
  girlA: { body: 'kid10', skin: '#f6dcc8', hair: '#8a5a35', hairStyle: 'long', top: '#b9a6d6', top2: '#a594c4', bottom: '#b9a6d6', skirt: true },
  girlB: { body: 'kid10', skin: '#f2d3b8', hair: '#3a2a20', hairStyle: 'bun', top: '#9fcab0', top2: '#86b096', bottom: '#9fcab0', skirt: true },
  momL: { body: 'adult', skin: '#f8e0cc', hair: '#a8443e', hairStyle: 'bouffant', top: '#f2d98a', top2: '#e0c470', bottom: '#f2d98a', skirt: true, h: 0.94 },
  dadL: { body: 'adult', skin: '#f2d2b8', hair: '#5a4030', hairStyle: 'dad', top: '#f6f4ee', top2: '#e2ded6', bottom: '#4a4a5a', h: 1.04 },
  amah: { body: 'adult', skin: '#e2b48a', hair: '#141418', hairStyle: 'bun', top: '#4f8a72', top2: '#3f7a62', bottom: '#2a2a34', h: 0.9 },
  vboy: { body: 'kid10', skin: '#d9a77c', hair: '#141418', hairStyle: 'short', top: '#d6c49a', top2: '#c4b088', bottom: '#4a4a5a' },
});
const LP = PAL.mint;
// ---------- ink characters ----------
function hz(ctx, ch, x, y, size, color = '#1e1814', a = 1, reveal = 1, sx = 1, sy = 1) {
  if (a <= 0 || reveal <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  if (reveal < 1) { ctx.beginPath(); ctx.rect(x - size, y - size * 0.6, size * 2, size * 1.2 * reveal); ctx.clip(); }
  ctx.translate(x, y); ctx.scale(sx, sy); ctx.font = `${size}px MaShan, "WenQuanYi Zen Hei"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(ch, 0, size * 0.04);
  ctx.restore();
}
function paper(ctx, x, y, w, h, seed = 1) { paint(ctx, P('lmpaper' + w + 'x' + h, () => rect(x - w / 2, y - h / 2, w, h), 0.6, 30), '#fbf6ea', 3); }
function wbuff(ctx, x, y, s, o = {}) {
  // a dark water buffalo, side view, with horns curving back
  const t = o.t || 0, wk = o.walk;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s); castShadow(ctx, 0, 2, 90, 0.25);
  for (const [lx, ph] of [[-60, 0], [-40, Math.PI], [40, Math.PI], [60, 0]]) { const a = wk != null ? Math.sin(wk + ph) * 0.3 : 0; ctx.save(); ctx.translate(lx, -40); ctx.rotate(a); paint(ctx, P('wbleg', () => rrect(-9, 0, 18, 44, 6)), '#3a3a44', 2); ctx.restore(); }
  paint(ctx, P('wbbody', () => ell(0, -66, 92, 40, 30)), '#4a4a56', 4);
  paint(ctx, P('wbhump', () => ell(30, -96, 40, 16, 20)), '#4a4a56', 2);
  ctx.save(); ctx.translate(86, -80 + (o.nod ? Math.sin(t * 2) * 3 : 0));
  paint(ctx, P('wbhead', () => [[-16, -20], [20, -22], [40, 0], [36, 18], [8, 22], [-14, 10]]), '#545462', 3);
  paint(ctx, P('wbhorn', () => { const p = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.1 + i / 10 * Math.PI * 1.0; p.push([-4 + Math.cos(a) * -40, -22 - Math.sin(a) * 18]); } for (let i = 10; i >= 0; i--) { const a = Math.PI * 0.1 + i / 10 * Math.PI * 1.0; p.push([-4 + Math.cos(a) * -32, -22 - Math.sin(a) * 12]); } return p; }), '#d6c49a', 2);
  const eo = o.eye == null ? 1 : o.eye; ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.ellipse(16, -6, 5, 5 * eo + 0.5, 0, 0, TAU); ctx.fill(); if (eo > 0.2) { ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(17, -6, 2.4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.arc(36, 10, 3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(-92, -76); ctx.rotate(0.4 + Math.sin(t * 3) * 0.2); ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, 40); ctx.stroke(); ctx.restore();
  ctx.restore();
}
function headOf(y, s, look) { const L = LOOKS[look], B = { adult: 262, kid10: 176, teen: 248, kid5: 128 }[L.body]; return y - B * s * (L.h || 1); }
// ---------- sets ----------
function farmhouseBg() {
  return bgOf('lmkitchen', g => {
    room(g, { ...PAL.yellow, bg: '#f6ecc8' }, { floor: '#c49a6a' });
    paint(g, cut(rect(W / 2 - 140, 120, 280, 220), 3), '#fbf6ea', 4); g.fillStyle = '#bfe0b0'; g.fillRect(W / 2 - 124, 136, 248, 188); hills(g, 300, 20, '#8ac47a', 3, 2, 4);
    g.fillStyle = '#fbf6ea'; g.fillRect(W / 2 - 4, 136, 8, 188);
    mirror(g, c => { paint(c, cut(rect(140, 160, 140, 180), 5), '#e8d29a', 3); for (let i = 0; i < 3; i++) paint(c, cut(ell(180 + i * 30, 200, 12, 18, 12), 6 + i), ['#a8443e', '#4f8a72', '#c48a3a'][i], 1); });
    // the kitchen table, centred, empty
    paint(g, cut(rect(W / 2 - 260, 540, 520, 22), 10), '#a8743a', 5); for (const sd of [-1, 1]) paint(g, cut(rect(W / 2 + sd * 230 - 10, 560, 20, 160), 11 + sd), '#8a5a35', 3);
  });
}
SC.title_lm = (ctx, S) => {
  ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
  blit(ctx, bgOf('lmtitle', g => { mirror(g, c => { c.strokeStyle = '#e0d4bc'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(80 + i * 40, 80); c.lineTo(80 + i * 40, H - 80); c.stroke(); } }); }));
  const k = seg(S.t, 0.8, 4.5);
  hz(ctx, '秋', W / 2, 400, 260, '#1e1814', 1, k);
  hz(ctx, '心', W / 2, 400, 0, '#1e1814', 0);
  textCard(ctx, 'THE  LITEROMANCER', W / 2, 140, 60, '#5a2a34', 'Jost', 'center', ease(seg(S.t, 0.3, 1.5)), false, 12, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 620, 26, '#a8443e', 'EBGaramondI', 'center', ease(seg(S.t, 1.5, 2.6)));
  ctx.save(); ctx.globalAlpha = ease(seg(S.t, 4, 5)); paint(ctx, P('seal', () => rect(W / 2 + 150, 470, 56, 56)), JR2, 2); hz(ctx, '华', W / 2 + 178, 498, 40, '#fbf6ea'); ctx.restore();
};
const JR2 = '#c8302a';
SC.mail = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  blit(ctx, farmhouseBg());
  // the table, with exactly nothing on it, under a placard
  if (c === 0) placard(ctx, W / 2, 470, 220, ['Letters', 'none'], PAL.yellow, ease(seg(S.since(0), 3, 4)));
  person(ctx, W / 2 - 330, 720, 1.25, { look: 'lilly', t: S.t, face: 1, eyes: c === 0 ? 'down' : 'open', smile: c === 2 ? -0.4 : 0, brows: c >= 2 ? 'sad' : undefined, mouth: S.mouth('lilly'), blinkSeed: 1, hold: (cc, B) => paint(cc, P('satchel', () => rrect(B.shW - 10, B.shY + 70, 40, 34, 6)), '#a8443e', 2) });
  person(ctx, W / 2 + 330, 720, 1.2, { look: 'momL', t: S.t, face: -1, smile: 0.2, mouth: S.mouth('mom'), blinkSeed: 2 });
  if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 1, 2)); ctx.translate(W / 2, 200); paint(ctx, P('mapcard', () => rect(-170, -50, 340, 100)), '#fbf6ea', 3); textCard(ctx, 'CLEARWELL, TEXAS', -80, -10, 14, '#5a3a1a', 'Jost', 'center', 1, false, 2, '600'); textCard(ctx, 'TAIWAN', 110, -10, 14, '#5a3a1a', 'Jost', 'center', 1, false, 2, '600'); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#a8443e'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(20, -40, 70, 0); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
};
SC.lunch = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.1 : 1.04, W / 2, 440);
  blit(ctx, bgOf('lmschool', g => { room(g, { ...PAL.pink, bg: '#f6e0d8' }, { floor: '#c49a8a' }); mirror(g, cc => { for (let i = 0; i < 2; i++) { paint(cc, cut(rect(80 + i * 220, 130, 160, 200), 3 + i), '#fbf6ea', 3); cc.fillStyle = '#bfe6f6'; cc.fillRect(92 + i * 220, 142, 136, 176); } }); paint(g, cut(rect(W / 2 - 70, 110, 140, 90), 9), '#2a4a3a', 3); textCard(g, 'A B C', W / 2, 155, 22, '#f6f4ee', 'Caveat', 'center', 1, false); }));
  if (c === 3) {
    // home again: a brave face at the kitchen door
    blit(ctx, farmhouseBg());
    person(ctx, W / 2, 720, 1.3, { look: 'lilly', t: S.t, smile: 0.4, eyes: 'open', blinkSeed: 1 });
    person(ctx, W / 2 + 330, 720, 1.2, { look: 'momL', t: S.t, face: -1, smile: 0.5, blinkSeed: 2 });
    return;
  }
  // two tables: Lilly alone on the left, Suzie and friends on the right, perfectly mirrored
  for (const sd of [-1, 1]) paint(ctx, P('ltable', () => rect(-170, 0, 340, 18)), '#c48a3a', 4);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 300, 560); paint(ctx, P('ltable', () => rect(-170, 0, 340, 18)), '#c48a3a', 4); ctx.restore(); }
  person(ctx, W / 2 - 300, 720, 1.15, { look: 'lilly', t: S.t, sit: true, eyes: 'down', smile: -0.3, brows: c === 2 ? 'sad' : undefined, tear: c === 2 ? 0.5 : 0, blinkSeed: 1 });
  paint(ctx, P('lbox', () => rect(W / 2 - 340, 528, 80, 32)), '#a8743a', 2); ctx.fillStyle = '#c48a3a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(W / 2 - 320 + i * 20, 530, 8, 0, TAU); ctx.fill(); }
  const chant = c === 2 ? Math.abs(Math.sin(S.t * 5)) : 0;
  [['girlA', -110], ['suzie', 0], ['girlB', 110]].forEach(([lk, dx], i) => person(ctx, W / 2 + 300 + dx, 720, 1.1, { look: lk, t: S.t, sit: true, face: -1, smile: c >= 1 ? 0.8 : 0.3, eyes: c >= 1 && i !== 1 ? 'happy' : 'open', mouth: lk === 'suzie' ? S.mouth('suzie') + chant * 0.3 : chant * 0.3, lookX: -1, blinkSeed: 3 + i }));
  if (c === 1) for (let i = 0; i < 3; i++) { const q = (S.t * 0.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; ctx.strokeStyle = '#8a8a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - 300 + i * 10, 510 - q * 100); ctx.bezierCurveTo(W / 2 - 280, 480 - q * 100, W / 2 - 320, 460 - q * 100, W / 2 - 300, 440 - q * 100); ctx.stroke(); ctx.restore(); }
  if (c === 2) for (let i = 0; i < 6; i++) { const q = (S.t * 0.5 + i / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; textCard(ctx, '!', lerp(W / 2 + 200, W / 2 - 200, q), 340 + Math.sin(i * 2) * 60, 40, '#a8443e', 'Jost', 'center', 1, false, 0, '600'); ctx.restore(); }
};
function paddyBg() {
  return bgOf('lmpaddy', g => {
    sky(g, [[0, '#bfe6f6'], [1, '#f6efd0']], 360);
    paint(g, cut([[-20, 360], [200, 260], [420, 320], [W / 2, 250], [W - 420, 320], [W - 200, 260], [W + 20, 360]], 3, 3, 20), '#9fb8a8', 3);
    paint(g, cut(rect(-10, 350, W + 20, 410), 4), '#8ac47a', 4);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) paint(g, cut(rect(i * 132 - 20 + (r % 2) * 66, 380 + r * 60, 116, 44), 10 + r * 10 + i, 0.6), r % 2 ? '#9ad08a' : '#a8d896', 1);
    paint(g, cut(ell(W / 2, 650, 260, 60, 30), 80), '#8a6a4a', 3);
    mirror(g, cc => { paint(cc, cut(rect(60, 230, 30, 140), 90), '#6a4a3a', 2); paint(cc, cut(ell(75, 220, 70, 50, 20), 91, 2), '#d9a13a', 2); });
  });
}
SC.buffalo = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    // the rodeo photograph, in a frame
    ctx.fillStyle = PAL.yellow.bg; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.08);
    paint(ctx, P('rodeoF', () => rect(W / 2 - 260, 120, 520, 420)), '#8a5a35', 5); ctx.fillStyle = '#e8d8b4'; ctx.fillRect(W / 2 - 236, 144, 472, 372);
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 236, 144, 472, 372); ctx.clip(); ctx.filter = 'grayscale(1) sepia(0.4)';
    const b = Math.sin(S.t * 6); ctx.save(); ctx.translate(W / 2, 460); ctx.rotate(b * 0.08); paint(ctx, P('sheepb', () => ell(0, -40, 90, 50, 30), 3, 10), '#f6f4ee', 3); paint(ctx, P('sheeph', () => ell(90, -60, 24, 20, 16)), '#3a3a3a', 2); person(ctx, -10, -50, 0.85, { look: 'lilly', t: S.t, sit: true, smile: 1, eyes: 'happy', aR: 2.4, eR: 0.2, aL: 0.5, shadow: false, blinkSeed: 1, hold: (cc, B) => paint(cc, P('cowhat', () => ell(0, B.shY - 120, 50, 12, 20)), '#a8743a', 2) }); ctx.restore();
    ctx.restore(); ctx.filter = 'none';
    textCard(ctx, '28 SECONDS', W / 2, 580, 30, PAL.yellow.ink, 'Jost', 'center', ease(seg(S.since(0), 3, 4)), false, 8, '600');
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  if (c >= 3) {
    blit(ctx, bgOf('lmriver', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efd0']], 330); mirror(g, cc => { for (let i = 0; i < 3; i++) { paint(cc, cut(rect(40 + i * 140, 200, 26, 160), 3 + i), '#6a4a3a', 2); paint(cc, cut(ell(53 + i * 140, 190, 70, 60, 20), 10 + i, 2), ['#7ab06a', '#9ac47a', '#d9a13a'][i], 2); } }); paint(g, cut(rect(-10, 330, W + 20, 120), 20), '#8ac47a', 3); paint(g, cut(rect(-10, 440, W + 20, 120), 21), '#7ab0c8', 3); paint(g, cut(rect(-10, 560, W + 20, 200), 22), '#a8946a', 4); }));
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#f6fbfd'; ctx.fillRect(((i * 211 + S.t * 30) % (W + 100)) - 50, 470 + (i % 3) * 25, 60, 3); ctx.restore(); }
    const muddy = c >= 4 || (c === 3 && S.since(3) > 4);
    const off = c >= 4;
    wbuff(ctx, W / 2, 640, 1.3, { t: S.t, face: -1, eye: 1 });
    if (!off) person(ctx, W / 2 + 10, 560, 1.0, { look: muddy ? 'lillyMud' : 'lilly', t: S.t, sit: true, face: -1, eyes: muddy ? 'closed' : 'wide', smile: -0.3, brows: 'sad', shadow: false, blinkSeed: 1 });
    else person(ctx, W / 2 + 140, 720, 1.1, { look: 'lillyMud', t: S.t, face: -1, eyes: c === 6 ? 'open' : 'closed', smile: -0.4, brows: 'sad', tear: c === 4 ? 0.6 : 0, aL: c === 4 ? 2.0 : 0.4, eL: 0.4, aR: c === 4 ? 2.0 : 0.4, blinkSeed: 1 });
    const flee = c >= 5 ? ease(seg(S.since(5), 0.5, 3)) : 0;
    if (c < 6) for (const [dx, k] of [[-500, 0], [-400, 1], [-300, 2]]) { const x = W / 2 + dx - flee * 400; person(ctx, x, 720, 1.0, { look: 'vboy', t: S.t, face: flee > 0 ? -1 : 1, walk: flee > 0 ? S.t * 8 : null, smile: c >= 5 ? -0.3 : 0.6, aR: c >= 3 && c < 5 ? 1.6 + Math.sin(S.t * 6 + k) * 0.8 : 0.3, eR: 0.3, blinkSeed: 20 + k }); }
    if ((c === 3 && S.since(3) > 3) || c === 4) for (let i = 0; i < 6; i++) { const q = (S.t * 0.9 + i / 6) % 1; ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(lerp(W / 2 - 350, W / 2 + 60, q), 520 - Math.sin(q * Math.PI) * 100 + i * 6, 8, 0, TAU); ctx.fill(); }
    if (c >= 5) { const a = c === 5 ? ease(seg(S.since(5), 0, 1.5)) : 1; ctx.save(); ctx.globalAlpha = a; person(ctx, W / 2 + 420, 720, 1.2, { look: 'kan', t: S.t, face: -1, smile: c === 6 ? 0.6 : -0.1, mouth: S.mouth('kan'), aL: c === 5 ? 1.8 : 0.3, eL: 0.4, blinkSeed: 3 }); person(ctx, W / 2 + 300, 720, 1.0, { look: 'teddy', t: S.t, face: -1, smile: 0.8, aL: c === 6 && S.since(6) < 4 ? 2.4 : 0.3, eL: 0.2, blinkSeed: 4 }); ctx.restore(); }
    return;
  }
  blit(ctx, paddyBg());
  const ride = c === 2;
  const bx = ride ? W / 2 + Math.sin(S.since(2) * 0.25) * 40 : W / 2;
  wbuff(ctx, bx, 680, 1.4, { t: S.t, walk: ride ? S.t * 3 : null, eye: c === 1 ? 0.15 : 1, nod: ride });
  if (c === 1) { const k = ease(seg(S.since(1), 1.5, 4)); person(ctx, lerp(W / 2 - 520, bx - 10, k), lerp(720, 560, k) - Math.sin(k * Math.PI) * 120, 1.1, { look: 'lilly', t: S.t, face: 1, walk: k < 0.6 ? S.t * 9 : null, sit: k >= 1, smile: 1, eyes: 'happy', aR: 2.2, aL: 2.2, shadow: k < 0.2, blinkSeed: 1 }); }
  if (ride) person(ctx, bx - 10, 570, 1.05, { look: 'lilly', t: S.t, sit: true, face: 1, smile: 0.8, eyes: S.since(2) > 3 ? 'happy' : 'open', blush: 0.3, aR: 0.6, eR: 0.4, shadow: false, blinkSeed: 1 });
};
// ---------- Part Two ----------
function bankBg() {
  return bgOf('lmbank', g => {
    sky(g, [[0, '#f6d6c0'], [1, '#f6efd0']], 330);
    mirror(g, cc => { for (let i = 0; i < 3; i++) { paint(cc, cut(rect(40 + i * 140, 190, 26, 170), 3 + i), '#6a4a3a', 2); paint(cc, cut(ell(53 + i * 140, 180, 70, 60, 20), 10 + i, 2), ['#d9a13a', '#c4502a', '#e2b24a'][i], 2); } });
    paint(g, cut(rect(-10, 330, W + 20, 110), 20), '#7ab0c8', 3);
    paint(g, cut(rect(-10, 430, W + 20, 330), 22), '#a8946a', 4);
    for (const sd of [-1, 1]) paint(g, cut(ell(W / 2 + sd * 300, 660, 90, 34, 20), 30 + sd, 2), '#8a8a90', 3);
    // the patch of soft mud where Mr. Kan writes, centred
    paint(g, cut(rect(W / 2 - 230, 480, 460, 210), 40, 2, 20), '#7a5a3a', 3);
  });
}
SC.riverbank = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 3 && c <= 5 ? 1.1 : 1.04, W / 2, c >= 3 && c <= 5 ? 520 : 440);
  blit(ctx, bankBg());
  const mud = '#3a2414';
  // the characters in the mud: grain, fire, autumn, and then heart underneath
  const show = c >= 3 && c <= 5;
  if (show) {
    const s3 = c === 3 ? S.since(3) : 99;
    const left = seg(s3, 2, 4), right = seg(s3, 6, 8), join = c >= 4 ? ease(seg(S.since(4), 0, 2)) : c === 3 ? ease(seg(s3, 10, 12)) : 1;
    hz(ctx, '禾', lerp(W / 2 - 120, W / 2 - 45, join), 560, 120, mud, 1, left, lerp(1, 0.6, join), 1);
    hz(ctx, '火', lerp(W / 2 + 120, W / 2 + 45, join), 560, 120, mud, 1, right, lerp(1, 0.6, join), 1);
    if (c === 3 && s3 < 9) { textCard(ctx, 'grain', W / 2 - 120, 640, 20, '#fbf6ea', 'EBGaramondI', 'center', ease(seg(s3, 3, 4)), false); textCard(ctx, 'fire', W / 2 + 120, 640, 20, '#fbf6ea', 'EBGaramondI', 'center', ease(seg(s3, 7, 8)), false); }
    if (c >= 4 || (c === 3 && s3 > 11)) textCard(ctx, c === 3 ? 'autumn' : c === 5 && S.since(5) > 4 ? 'worry' : 'autumn', W / 2, 650, 22, '#fbf6ea', 'EBGaramondI', 'center', 1, false);
    if (c === 5) { const k = seg(S.since(5), 1.5, 3.5); ctx.save(); ctx.translate(0, -lerp(0, 40, ease(k))); hz(ctx, '心', W / 2, 640, 90, mud, 1, k, 1.1, 0.6); ctx.restore(); }
    // flame and grain illustrations floating above, little paper vignettes
    if (c === 4) { const a = ease(seg(S.since(4), 1, 3)); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 7; i++) { const x = W / 2 - 300 + i * 100; paint(ctx, P('stalk' + i, () => [[x - 6, 420], [x + 6, 420], [x + 2, 330], [x - 2, 330]]), '#e2b24a', 1); ctx.fillStyle = '#f6c45a'; ctx.beginPath(); ctx.ellipse(x, 408 - Math.abs(Math.sin(S.t * 6 + i)) * 20, 10, 24, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
  }
  const hug = c === 6;
  person(ctx, hug ? W / 2 - 40 : W / 2 - 330, 720, 1.1, { look: 'lillyMud', t: S.t, face: 1, eyes: hug ? 'closed' : c === 5 ? 'down' : 'open', smile: c === 2 ? 0.2 : hug ? -0.4 : 0, brows: c >= 5 ? 'sad' : undefined, tear: c >= 5 && c <= 6 ? 0.8 : 0, mouth: S.mouth('lilly'), lookY: show ? 0.6 : 0, blinkSeed: 1 });
  person(ctx, hug ? W / 2 + 40 : W / 2 + 300, 720, 1.2, { look: 'kan', t: S.t, face: -1, sit: !hug, smile: 0.5, mouth: S.mouth('kan'), eyes: show ? 'down' : 'open', aL: hug ? 1.3 : c === 3 ? 1.0 : 0.3, eL: hug ? 1.6 : 0.6, aR: hug ? 1.3 : 0.2, eR: hug ? 1.6 : 0.4, blinkSeed: 3, hold: (cc, B) => { if (c === 3) { cc.strokeStyle = '#6a4a3a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-B.shW - 30, B.shY + 70); cc.lineTo(-B.shW - 80, B.shY + 140); cc.stroke(); } } });
  person(ctx, W / 2 + 470, 720, 1.0, { look: 'teddy', t: S.t, face: -1, smile: c === 7 ? 0.2 : 0.6, mouth: S.mouth('teddy'), aL: c === 7 ? 1.4 : 0.2, eL: 1.8, blinkSeed: 4 });
  wbuff(ctx, W / 2 - 520, 690, 0.9, { t: S.t, face: 1 });
  if (c === 1) placard(ctx, W / 2, 110, 300, ['Literomancer', 'fortunes told in writing'], LP, ease(seg(S.since(1), 2, 3)));
};
SC.mirror_gift = (ctx, S) => {
  const c = S.cur;
  if (c === 1) {
    // an insert of the little mirror on a cloth, edges taped, characters inked on the tape
    ctx.fillStyle = PAL.mint.bg; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.08);
    paint(ctx, P('mcloth', () => rect(W / 2 - 300, 130, 600, 440)), '#4f8a72', 4);
    paint(ctx, P('mtape', () => [[W / 2 - 170, 220], [W / 2 + 150, 190], [W / 2 + 190, 470], [W / 2 - 160, 500]]), '#e8dcb8', 3);
    paint(ctx, P('mglass', () => [[W / 2 - 140, 240], [W / 2 + 130, 216], [W / 2 + 160, 448], [W / 2 - 130, 474]]), '#cfe8f4', 2);
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(W / 2 - 100, 260); ctx.lineTo(W / 2 - 40, 254); ctx.lineTo(W / 2 - 120, 420); ctx.lineTo(W / 2 - 128, 380); ctx.fill(); ctx.restore();
    '己所不欲'.split('').forEach((ch, i) => hz(ctx, ch, W / 2 - 150 + i * 4, 260 + i * 60, 34, '#1e1814', ease(seg(S.since(1), 1 + i * 0.4, 1.6 + i * 0.4))));
    sparkle(ctx, W / 2, 340, S.t, 6, 120, '#ffffff');
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  blit(ctx, bankBg());
  person(ctx, W / 2 - 200, 720, 1.1, { look: 'lillyMud', t: S.t, face: 1, smile: c === 3 ? 0.7 : 0.2, eyes: 'open', aR: c >= 2 ? 1.0 : 0.3, eR: 1.0, blinkSeed: 1, hold: (cc, B) => { if (c >= 2) { paint(cc, P('mirS', () => rect(B.shW + 40, B.shY + 40, 22, 28)), '#cfe8f4', 1); } } });
  person(ctx, W / 2 + 200, 720, 1.2, { look: 'kan', t: S.t, face: -1, smile: 0.5, mouth: S.mouth('kan'), aL: c === 0 ? 0.3 : c === 3 ? 1.1 : 0.5, eL: 0.4, blinkSeed: 3 });
  person(ctx, W / 2 + 380, 720, 1.0, { look: 'teddy', t: S.t, face: -1, smile: 0.6, aL: c === 0 ? 1.0 : 0.2, eL: 0.5, blinkSeed: 4 });
  if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 3, 4)); paper(ctx, W / 2, 230, 360, 120); '忘年交'.split('').forEach((ch, i) => hz(ctx, ch, W / 2 - 110 + i * 110, 222, 80, '#1e1814')); textCard(ctx, 'a friendship that forgets the years', W / 2, 300, 18, '#5a3a1a', 'EBGaramondI', 'center', 1, false); ctx.restore(); }
};
// ---------- Part Three ----------
SC.mirror_lunch = (ctx, S) => {
  const c = S.cur;
  if (c === 2) {
    // inside the mirror: Suzie's meanness, made visible
    ctx.fillStyle = '#2a1e2a'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.1);
    paint(ctx, P('bigmir', () => [[W / 2 - 300, 120], [W / 2 + 280, 90], [W / 2 + 320, 600], [W / 2 - 290, 630]]), '#e8dcb8', 4);
    ctx.save(); ctx.beginPath(); ctx.moveTo(W / 2 - 270, 140); ctx.lineTo(W / 2 + 254, 114); ctx.lineTo(W / 2 + 290, 578); ctx.lineTo(W / 2 - 262, 604); ctx.clip();
    ctx.fillStyle = '#5a2a3a'; ctx.fillRect(0, 0, W, H);
    const k = ease(seg(S.since(2), 0.5, 3));
    for (const sd of [-1, 1]) { ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.ellipse(W / 2 + sd * 110, 270, 70 * (0.6 + k * 0.5), 60 * (0.6 + k * 0.5), 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a7ac8'; ctx.beginPath(); ctx.arc(W / 2 + sd * 110, 270, 26, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(W / 2 + sd * 110, 270, 12, 0, TAU); ctx.fill(); inked(ctx, cc => { cc.moveTo(W / 2 + sd * 40, 190 + sd * 0); cc.lineTo(W / 2 + sd * 180, 170 - 20); }, '#1a1a22', 8); }
    ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.moveTo(W / 2 - 180, 430); ctx.quadraticCurveTo(W / 2, 360 + 40 * (1 - k), W / 2 + 180, 430); ctx.quadraticCurveTo(W / 2, 560, W / 2 - 180, 430); ctx.fill();
    ctx.fillStyle = '#fbf6ea'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 150 + i * 34, 432); ctx.lineTo(W / 2 - 136 + i * 34, 460); ctx.lineTo(W / 2 - 122 + i * 34, 432); ctx.fill(); }
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 230, 560 - k * 60); ctx.scale(sd, 1); paint(ctx, P('paw', () => ell(0, 0, 50, 40, 20)), '#6a4a3a', 3); for (let i = 0; i < 4; i++) paint(ctx, P('claw' + i, () => [[-36 + i * 22, -30], [-30 + i * 22, -30], [-20 + i * 22, -90], [-34 + i * 22, -40]]), '#f6f4ee', 1); ctx.restore(); }
    ctx.restore();
    return;
  }
  cam(ctx, S, 1.0, c === 1 ? 1.1 : 1.04, W / 2, 440);
  blit(ctx, bgOf('lmschool', () => {}));
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 300, 560); paint(ctx, P('ltable', () => rect(-170, 0, 340, 18)), '#c48a3a', 4); ctx.restore(); }
  const turn = c >= 1 ? ease(seg(S.since(1), 1.5, 3)) : 0;
  const run = c === 3 ? 1 : 0;
  person(ctx, W / 2 - 300 + turn * 120, 720, 1.15, { look: 'lilly', t: S.t, sit: turn < 0.5, face: turn > 0.5 ? 1 : 0, eyes: c === 3 ? 'happy' : 'open', smile: c === 3 ? 0.8 : -0.2, aR: turn * 2.2, eR: 0.2, blinkSeed: 1, hold: (cc, B) => { if (turn > 0.5) { paint(cc, P('mirH', () => rect(B.shW + 30, B.shY - 180, 30, 38)), '#cfe8f4', 1); } } });
  if (turn > 0.8 && c === 1) sparkle(ctx, W / 2 - 120, 330, S.t, 8, 60, '#ffffff');
  if (!run) [['girlA', -110], ['suzie', 0], ['girlB', 110]].forEach(([lk, dx], i) => person(ctx, W / 2 + 300 + dx, 720, 1.1, { look: lk, t: S.t, sit: true, face: -1, smile: c === 0 ? 0.8 : 0.4, eyes: c === 0 ? 'happy' : 'open', mouth: c === 0 ? Math.abs(Math.sin(S.t * 5)) * 0.3 : 0, lookX: -1, blinkSeed: 3 + i }));
  else { placard(ctx, W / 2 + 300, 380, 260, ['The mirror', 'perfectly ordinary'], PAL.pink, ease(seg(S.since(3), 2, 3))); }
};
SC.baseball = (ctx, S) => {
  const c = S.cur;
  if (c === 5) {
    // the village lane: slogans on every wall, a small house at the end
    cam(ctx, S, 1.0, 1.05, W / 2, 440);
    blit(ctx, bgOf('lmlane', g => { sky(g, [[0, '#f6d6c0'], [1, '#f6efd0']], 400); mirror(g, cc => { for (let i = 0; i < 2; i++) { paint(cc, cut(rect(40 + i * 240, 220, 220, 340), 3 + i), '#e8dcc4', 4); paint(cc, cut([[30 + i * 240, 220], [150 + i * 240, 160], [270 + i * 240, 220]], 10 + i), '#a8443e', 3); paint(cc, cut(rect(70 + i * 240, 300, 160, 200), 20 + i), '#fbf6ea', 2); } }); paint(g, cut(rect(W / 2 - 100, 330, 200, 230), 30), '#d8cbb0', 3); paint(g, cut([[W / 2 - 120, 330], [W / 2, 270], [W / 2 + 120, 330]], 31), '#6a3a2a', 3); paint(g, cut(rect(-10, 560, W + 20, 200), 32), '#a8946a', 4); }));
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const x = sd < 0 ? 150 + i * 240 : W - 150 - i * 240; for (let r = 0; r < 4; r++) ctx.fillStyle = '#1e1814', ctx.fillRect(x - 60, 320 + r * 44, 120, 10); }
    person(ctx, W / 2 - 80, 720, 1.05, { look: 'lilly', t: S.t, face: 1, smile: -0.1, lookX: 1, eyes: 'open', blinkSeed: 1 });
    person(ctx, W / 2 + 80, 720, 1.05, { look: 'teddy', t: S.t, face: -1, smile: -0.2, eyes: 'down', brows: 'sad', blinkSeed: 4 });
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(5), 6, 8)) * 0.8; for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(W / 2 - 40 + i * 20, 640); paint(ctx, P('wflower', () => ell(0, 0, 8, 8, 10), 1.5, 6), ['#f6e0a0', '#e7a2a4', '#f6f4ee'][i % 3], 1); ctx.restore(); } ctx.restore();
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  blit(ctx, paddyBg());
  // a diamond drawn in the dirt, centred; bases as paper squares
  ctx.save(); ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2, 700); ctx.lineTo(W / 2 + 220, 620); ctx.lineTo(W / 2, 560); ctx.lineTo(W / 2 - 220, 620); ctx.closePath(); ctx.stroke(); ctx.restore();
  for (const [x, y] of [[W / 2, 700], [W / 2 + 220, 620], [W / 2, 560], [W / 2 - 220, 620]]) paint(ctx, P('base', () => rect(-12, -6, 24, 12)), '#fbf6ea', 1), ctx.save(), ctx.translate(x, y), paint(ctx, P('base', () => rect(-12, -6, 24, 12)), '#fbf6ea', 1), ctx.restore();
  const batter = c === 0 ? 'lilly' : 'teddy';
  const sw = Math.max(0, Math.sin(S.t * 1.2)) ;
  if (c === 0) {
    // the boys in the outfield, all looking the wrong way
    for (let i = 0; i < 4; i++) person(ctx, W / 2 - 360 + i * 240, 520, 0.7, { look: 'vboy', t: S.t, face: i < 2 ? -1 : 1, lookX: i < 2 ? -1 : 1, smile: 0.6, eyes: 'happy', blinkSeed: 20 + i });
    const run = ease(seg(S.since(0), 6, 12));
    const path = [[W / 2, 700], [W / 2 + 220, 620], [W / 2, 560], [W / 2 - 220, 620], [W / 2, 700]];
    const q = run * 4, i = Math.min(3, Math.floor(q)), f = q - i; const [x0, y0] = path[i], [x1, y1] = path[i + 1];
    person(ctx, run > 0 ? lerp(x0, x1, f) : W / 2 - 40, run > 0 ? lerp(y0, y1, f) + 20 : 720, 1.0, { look: 'lilly', t: S.t, face: 1, walk: run > 0 && run < 1 ? S.t * 9 : null, smile: 1, eyes: 'happy', aR: run > 0 ? 0.4 : 2.2, eR: 0.3, blinkSeed: 1 });
    return;
  }
  person(ctx, W / 2 - 40, 720, 1.05, { look: 'teddy', t: S.t, face: 1, smile: c === 3 ? 0.4 : 0.6, mouth: S.mouth('teddy'), aR: 2.4 - sw * 1.6, eR: 0.3, aL: 2.2 - sw * 1.6, eL: 0.3, blinkSeed: 4, hold: (cc, B) => { cc.save(); cc.translate(B.shW + 20, B.shY - 80); cc.rotate(-1.2 + sw * 2.4); paint(cc, P('bat', () => rrect(-5, -90, 10, 90, 4)), '#c49a6a', 2); cc.restore(); } });
  if (c >= 1) wbuff(ctx, W / 2 + 420, 700, 0.9, { t: S.t, face: -1 });
  if (c === 3 || c === 4) person(ctx, W / 2 + 410, 650, 0.95, { look: 'lilly', t: S.t, sit: true, face: -1, smile: c === 4 ? 0.7 : 0.4, mouth: S.mouth('lilly'), shadow: false, blinkSeed: 1 });
  if (c === 2) { const k = (S.t * 0.5) % 1; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2 + k * 600, 520 - Math.sin(k * Math.PI) * 400, 8, 0, TAU); ctx.fill(); }
  if (c === 3) placard(ctx, W / 2, 110, 280, ['Ted Williams', 'retired, 1960'], PAL.pink, ease(seg(S.since(3), 3, 4)));
};
// ---------- Part Four ----------
function cottageBg() {
  return bgOf('lmcottage', g => {
    room(g, { ...PAL.salmon, bg: '#f2dcc8', mid: '#e2b8a0', accent: '#a8443e' }, { floor: '#b8946a' });
    paint(g, cut(rect(W / 2 - 120, 110, 240, 200), 3), '#8a5a35', 4); g.fillStyle = '#bfe0b0'; g.fillRect(W / 2 - 104, 126, 208, 168);
    mirror(g, cc => { paint(cc, cut(rect(130, 120, 100, 300), 4), '#fbf6ea', 2); cc.save(); cc.font = '64px MaShan, "WenQuanYi Zen Hei"'; cc.fillStyle = '#1e1814'; cc.textAlign = 'center'; ['春', '风'][0]; cc.restore(); });
    paint(g, cut(rect(W / 2 - 260, 520, 520, 20), 10), '#8a5a35', 5); for (const sd of [-1, 1]) paint(g, cut(rect(W / 2 + sd * 230 - 10, 540, 20, 170), 11 + sd), '#6a4a2a', 3);
  });
}
function scroll(ctx, x, chs) { paint(ctx, P('scrollL' + x, () => rect(x - 50, 120, 100, 300)), '#fbf6ea', 2); chs.split('').forEach((ch, i) => hz(ctx, ch, x, 170 + i * 66, 54, '#1e1814')); }
SC.cottage = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 3 ? 1.08 : 1.04, W / 2, 440);
  blit(ctx, cottageBg());
  scroll(ctx, 180, '春风'); scroll(ctx, W - 180, '华美');
  // the stove on the left with the bubbling pot
  paint(ctx, P('stove', () => rect(W / 2 - 520, 520, 160, 200)), '#6a6a72', 4); ctx.save(); ctx.translate(W / 2 - 440, 520); paint(ctx, P('pot2', () => rrect(-50, -60, 100, 60, 10)), '#3a3a44', 3); for (let i = 0; i < 3; i++) { const q = (S.t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(-20 + i * 20, -70 - q * 100, 12 + q * 18, 0, TAU); ctx.fill(); ctx.restore(); } ctx.restore();
  person(ctx, W / 2 - 160, 720, 1.05, { look: 'lilly', t: S.t, sit: true, face: 1, smile: c === 5 ? 1 : 0.4, eyes: c === 5 ? 'happy' : 'open', mouth: S.mouth('lilly'), lookX: 0.7, blinkSeed: 1 });
  person(ctx, W / 2 + 160, 720, 1.2, { look: 'kan', t: S.t, sit: true, face: -1, smile: 0.6, mouth: S.mouth('kan'), lookX: -0.7, aL: c >= 3 ? 0.8 : 0.3, eL: 1.0, blinkSeed: 3 });
  person(ctx, W / 2 + 420, 720, 1.0, { look: 'teddy', t: S.t, face: -1, smile: 0.7, mouth: S.mouth('teddy'), blinkSeed: 4 });
  // the word on paper, and the pieces found inside it
  paper(ctx, W / 2, 370, 420, 90);
  if (c >= 2) {
    const word = 'thalassocracy';
    const hi = c === 3 ? [2, 3, 4, 5, 6] : c === 4 ? [0, 1, 2, 7, 8, 9, 10, 12] : [];
    for (let i = 0; i < word.length; i++) { const x = W / 2 - 180 + i * 30, on = hi.includes(i) || (c === 3 && i === 6 && S.since(3) > 5); textCard(ctx, word[i], x, 370, 34, on ? '#a8443e' : '#1e1814', 'Caveat', 'center', ease(seg(c === 2 ? S.since(2) : 99, 2 + i * 0.2, 2.3 + i * 0.2)), false); }
    if (c === 3) { const a = ease(seg(S.since(3), 2, 3)); textCard(ctx, 'lass', W / 2 - 60, 300, 22, '#a8443e', 'EBGaramondI', 'center', a, false); const b = ease(seg(S.since(3), 5, 6)); textCard(ctx, 'lasso', W / 2 - 60, 272, 26, '#a8443e', 'EBGaramondI', 'center', b, false); if (b > 0) { ctx.save(); ctx.globalAlpha = b; ctx.strokeStyle = '#a8743a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W / 2 + 100, 230, 40 + Math.sin(S.t * 6) * 4, 14, Math.sin(S.t * 3) * 0.3, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W / 2 + 60, 234); ctx.quadraticCurveTo(W / 2 - 40, 280, W / 2 - 160, 280); ctx.stroke(); ctx.restore(); } }
    if (c === 4) { const s4 = S.since(4); textCard(ctx, 'Cathay', W / 2 - 200, 290, 26, '#a8443e', 'EBGaramondI', 'center', ease(seg(s4, 2, 3)), false); textCard(ctx, 'c  =  sea', W / 2, 290, 26, '#4a7a9a', 'EBGaramondI', 'center', ease(seg(s4, 6, 7)), false); const bk = ease(seg(s4, 10, 14)); if (s4 > 9) { ctx.save(); ctx.translate(lerp(W / 2 + 180, W / 2 + 340, bk), 370 - bk * 200); ctx.fillStyle = '#1e1814'; ctx.beginPath(); const fl = Math.sin(S.t * 10) * 10; ctx.moveTo(-24, -fl); ctx.quadraticCurveTo(-10, 0, 0, 4); ctx.quadraticCurveTo(10, 0, 24, -fl); ctx.lineTo(0, 10); ctx.fill(); ctx.restore(); } }
  } else if (c === 1) { textCard(ctx, 'in English!', W / 2, 370, 26, '#a8443e', 'EBGaramondI', 'center', 0.5, false); }
};
function sheepBoard(ctx, S, items, k0 = 0) {
  // a long paper board on the table, with characters set out like museum specimens
  paint(ctx, P('sboard', () => rect(W / 2 - 420, 160, 840, 300)), '#fbf6ea', 4);
  ctx.strokeStyle = '#c4b49a'; ctx.lineWidth = 1.5; ctx.strokeRect(W / 2 - 404, 176, 808, 268);
  items.forEach((it, i) => { const x = W / 2 + (i - (items.length - 1) / 2) * (760 / items.length), a = it.a; if (a <= 0) return; it.draw(x, 300, a); if (it.label) textCard(ctx, it.label, x, 420, 18, '#5a3a1a', 'EBGaramondI', 'center', a, false); });
}
function stacked(ctx, top, bot, x, y, size, a, reveal = 1) { hz(ctx, top, x, y - size * 0.28, size, '#1e1814', a, reveal, 1, 0.55); hz(ctx, bot, x, y + size * 0.3, size, '#1e1814', a, reveal, 1, 0.62); }
SC.sheep = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.04, W / 2, 360);
  blit(ctx, cottageBg());
  const tA = k => ease(seg(S.t - S.L[0].s, k, k + 1.2));
  const items = [
    { a: c === 0 ? 1 : 1, label: 'sheep', draw: (x, y, a) => hz(ctx, '羊', x, y, 120, '#1e1814', a, c === 0 ? seg(S.since(0), 0.5, 2) : 1) },
    { a: c === 0 ? ease(seg(S.since(0), 4, 5)) : 1, label: 'beautiful', draw: (x, y, a) => hz(ctx, '美', x, y, 120, '#1e1814', a) },
    { a: c >= 1 ? (c === 1 ? ease(seg(S.since(1), 2, 3)) : 1) : 0, label: 'delicious', draw: (x, y, a) => hz(ctx, '鲜', x, y, 120, '#1e1814', a) },
    { a: c >= 3 ? (c === 3 ? ease(seg(S.since(3), 1, 2)) : 1) : 0, label: 'righteousness', draw: (x, y, a) => stacked(ctx, '羊', '我', x, y, 130, a) },
    { a: c >= 4 ? ease(seg(S.since(4), 1, 2)) : 0, label: 'crowd', draw: (x, y, a) => hz(ctx, '群', x, y, 120, '#1e1814', a) },
  ];
  sheepBoard(ctx, S, items);
  if (c === 2) { tint(ctx, '#2a2a40', 0.2); for (let i = 0; i < 5; i++) { const q = (S.t * 0.08 + i / 5) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; ctx.translate(lerp(-100, W + 100, q), 560 + Math.sin(q * 10 + i) * 20); paint(ctx, P('boat', () => [[-50, 0], [50, 0], [36, 20], [-36, 20]]), '#6a4a3a', 2); ctx.restore(); } }
  if (c === 4) { // a row of tiny paper sheep turning into wolves
    for (let i = 0; i < 9; i++) { const x = W / 2 - 400 + i * 100, k = ease(seg(S.since(4), 3 + i * 0.3, 4 + i * 0.3)); ctx.save(); ctx.translate(x, 560); paint(ctx, P('lsheep', () => ell(0, 0, 26, 16, 16), 2, 6), shade('#f6f4ee', -k * 0.6), 2); ctx.fillStyle = k > 0.5 ? '#3a3a44' : '#3a3a3a'; ctx.beginPath(); ctx.ellipse(28, -6, 10, 8, 0, 0, TAU); ctx.fill(); if (k > 0.5) { ctx.beginPath(); ctx.moveTo(24, -12); ctx.lineTo(28, -26); ctx.lineTo(34, -12); ctx.fill(); } ctx.restore(); }
  }
  person(ctx, W / 2 + 500, 720, 1.2, { look: 'kan', t: S.t, face: -1, smile: c >= 2 ? -0.1 : 0.4, brows: c >= 2 ? 'sad' : undefined, mouth: S.mouth('kan'), eyes: c === 2 ? 'down' : 'open', blinkSeed: 3 });
  person(ctx, W / 2 - 500, 720, 1.05, { look: 'lilly', t: S.t, face: 1, smile: c >= 2 ? -0.2 : 0.4, eyes: 'open', blinkSeed: 1 });
};
SC.wildflower = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  blit(ctx, cottageBg());
  paint(ctx, P('wfpaper', () => rect(W / 2 - 220, 120, 440, 380)), '#fbf6ea', 4);
  if (c >= 1) {
    const s1 = c === 1 ? S.since(1) : 99;
    hz(ctx, '华', W / 2, 260, 200, '#1e1814', 1, seg(s1, 1, 3));
    // the oldest shape: wildflowers springing up from the ground, drawn as a pictograph beneath
    const g = ease(seg(s1, 5, 9));
    ctx.save(); ctx.strokeStyle = '#1e1814'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = g;
    ctx.beginPath(); ctx.moveTo(W / 2 - 120, 470); ctx.lineTo(W / 2 + 120, 470); ctx.stroke();
    for (let i = -2; i <= 2; i++) { const x = W / 2 + i * 50, h = 60 - Math.abs(i) * 10; ctx.beginPath(); ctx.moveTo(x, 470); ctx.quadraticCurveTo(x + i * 6, 470 - h / 2, x + i * 10, 470 - h); ctx.stroke(); ctx.beginPath(); ctx.arc(x + i * 10, 470 - h - 8, 8, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  if (c >= 2) {
    // a field: burned, frosted, and then in bloom, along the bottom
    const s2 = c === 2 ? S.since(2) : 99;
    const burn = ease(seg(s2, 0, 2)) * (1 - ease(seg(s2, 4, 5))), frost = ease(seg(s2, 4, 5)) * (1 - ease(seg(s2, 7, 8))), bloom = ease(seg(s2, 8, 12));
    ctx.save(); ctx.globalAlpha = 0.9;
    for (let i = 0; i < 26; i++) { const x = 40 + i * 47, y = 690 + (i % 3) * 10; if (burn > 0) { ctx.fillStyle = `rgba(232,116,58,${burn})`; ctx.beginPath(); ctx.ellipse(x, y - 20 - Math.abs(Math.sin(S.t * 7 + i)) * 10, 8, 20, 0, 0, TAU); ctx.fill(); } if (frost > 0) { ctx.fillStyle = `rgba(240,248,255,${frost})`; ctx.fillRect(x - 16, y - 6, 32, 8); } if (bloom > 0) { const h = bloom * (40 + (i * 13) % 30); ctx.strokeStyle = '#4f8a72'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke(); ctx.save(); ctx.translate(x, y - h); paint(ctx, P('wf' + (i % 4), () => ell(0, 0, 12, 12, 10), 2, 6), ['#f6e0a0', '#e7a2a4', '#f6f4ee', '#b9a6d6'][i % 4], 1); ctx.restore(); } }
    ctx.restore();
  }
  person(ctx, W / 2 - 400, 720, 1.05, { look: 'lilly', t: S.t, face: 1, smile: c >= 2 ? 0.7 : 0.2, mouth: S.mouth('lilly'), eyes: 'open', blinkSeed: 1 });
  person(ctx, W / 2 + 400, 720, 1.2, { look: 'kan', t: S.t, face: -1, smile: 0.7, mouth: S.mouth('kan'), aL: c === 1 ? 1.2 : 0.3, eL: 0.6, blinkSeed: 3 });
  person(ctx, W / 2 + 560, 720, 1.0, { look: 'teddy', t: S.t, face: -1, smile: 0.9, mouth: S.mouth('teddy'), eyes: c === 3 ? 'happy' : 'open', blinkSeed: 4 });
};
// ---------- Part Five ----------
SC.dinner = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 3 ? 1.12 : 1.04, W / 2, 420);
  blit(ctx, farmhouseBg());
  tint(ctx, '#f6c47a', 0.08);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 120, 400, 'rgba(255,220,150,A)', 0.25); ctx.restore();
  // a family dinner in perfect symmetry: Dad at the head, Mom left, Lilly right
  person(ctx, W / 2, 700, 1.25, { look: 'dadL', t: S.t, sit: true, smile: c >= 3 ? -0.2 : 0.3, eyes: c >= 3 ? 'open' : 'open', mouth: S.mouth('dad'), lookX: c >= 2 ? 0.6 : 0, aR: c >= 3 ? 0 : 0.5, eR: 1.4, aL: 0.5, eL: 1.4, blinkSeed: 2 });
  person(ctx, W / 2 - 260, 720, 1.15, { look: 'momL', t: S.t, sit: true, face: 1, smile: 0.3, lookX: c >= 3 ? 1 : 0.5, eyes: c >= 3 ? 'wide' : 'open', blinkSeed: 3 });
  person(ctx, W / 2 + 330, 720, 1.05, { look: 'lilly', t: S.t, face: -1, smile: c === 1 ? 0.5 : c >= 3 ? -0.2 : 0.2, mouth: S.mouth('lilly'), lookX: -0.6, eyes: c === 4 ? 'wide' : 'open', blinkSeed: 1 });
  paint(ctx, P('dcloth', () => rect(W / 2 - 280, 540, 560, 30)), '#fbf6ea', 3);
  for (const dx of [-220, 0, 220]) { ctx.save(); ctx.translate(W / 2 + dx, 538); paint(ctx, P('dplate', () => ell(0, 0, 40, 9, 20)), '#f6f4ee', 2); ctx.restore(); }
  if (c >= 3) { ctx.save(); ctx.translate(W / 2 + 60, 532); ctx.rotate(0.3); ctx.fillStyle = '#c0c4c8'; ctx.fillRect(-2, -40, 4, 40); ctx.restore(); }
  if (c === 0) placard(ctx, W / 2, 120, 300, ['Thalassocracy', 'rule by the sea'], PAL.ice, ease(seg(S.since(0), 2, 3)));
  if (c >= 3) tint(ctx, '#1e2a4a', 0.1 + (c === 4 ? 0.1 : 0));
};
SC.empty = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  if (c === 0 || c === 2) {
    blit(ctx, bgOf('lmcotout', g => { sky(g, [[0, '#d8d4d0'], [1, '#e8e2d8']], 420); paint(g, cut(rect(W / 2 - 220, 250, 440, 320), 3), '#d8cbb0', 4); paint(g, cut([[W / 2 - 260, 250], [W / 2, 160], [W / 2 + 260, 250]], 4), '#6a3a2a', 4); paint(g, cut(rect(W / 2 - 50, 380, 100, 190), 5), '#6a4a3a', 3); mirror(g, cc => { paint(cc, cut(rect(60, 300, 200, 270), 6), '#e8dcc4', 3); paint(cc, cut(rect(100, 360, 120, 200), 7), '#6a4a3a', 2); }); paint(g, cut(rect(-10, 560, W + 20, 200), 8), '#a8946a', 4); }));
    tint(ctx, '#3a3a50', 0.15);
    wbuff(ctx, W / 2 + lerp(-140, 140, (Math.sin(S.t * 0.4) + 1) / 2), 700, 1.1, { t: S.t, walk: S.t * 3, face: Math.cos(S.t * 0.4) > 0 ? 1 : -1 });
    person(ctx, W / 2 - 360 + (c === 2 ? Math.sin(S.t * 0.5) * 60 : 0), 720, 1.05, { look: 'lilly', t: S.t, face: 1, smile: -0.4, brows: 'sad', eyes: 'open', mouth: c === 0 ? 0.2 * Math.abs(Math.sin(S.t * 4)) : 0, blinkSeed: 1 });
    if (c === 2) { for (const sd of [-1, 1]) { const k = (S.since(2) % 4) / 4; ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#4a3a2a'; ctx.fillRect(W / 2 + sd * 450 - 60, 360, 120 * (1 - Math.min(1, k * 3)), 200); ctx.restore(); } }
    return;
  }
  // inside: everything turned upside down, the mirror in a thousand pieces, centred
  blit(ctx, cottageBg()); tint(ctx, '#2a2a40', 0.25);
  for (let i = 0; i < 14; i++) { const r = Math.sin(i * 12.9) * 0.5 + 0.5; ctx.save(); ctx.translate(120 + i * 75, 620 + Math.sin(i * 3.1) * 50); ctx.rotate(r * 3); paint(ctx, P('tornp' + (i % 4), () => rect(-26, -18, 52, 36), 2, 8), '#fbf6ea', 2); ctx.restore(); }
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 320, 640); ctx.rotate(sd * 1.2); paint(ctx, P('bchair', () => rect(-40, -6, 80, 12)), '#8a5a35', 2); ctx.restore(); }
  ctx.save(); ctx.translate(W / 2 - 60, 700); ctx.rotate(-0.1); paint(ctx, P('bat2', () => rrect(-100, -6, 200, 12, 5)), '#c49a6a', 2); ctx.restore();
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 10 + (i * 7) % 90; ctx.save(); ctx.translate(W / 2 + Math.cos(a) * r * 1.6, 600 + Math.sin(a) * r * 0.4); ctx.rotate(a); ctx.fillStyle = i % 3 ? '#cfe8f4' : '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 4); ctx.lineTo(-4, 3); ctx.fill(); ctx.restore(); }
  sparkle(ctx, W / 2, 600, S.t, 5, 100, '#ffffff');
};
SC.window = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 420);
  blit(ctx, bgOf('lmnight', g => { sky(g, [[0, '#141b3e'], [1, '#25305e']], H); for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc((i * 137) % W, (i * 71) % 300, 1.2, 0, TAU); g.fill(); } paint(g, cut(rect(W / 2 - 420, 180, 840, 400), 3), '#3a3a50', 4); paint(g, cut([[W / 2 - 460, 180], [W / 2, 100], [W / 2 + 460, 180]], 4), '#2a2a3a', 4); paint(g, cut(rect(-10, 580, W + 20, 200), 5), '#2a3050', 4); }));
  // the lit kitchen window: two shadows at the table
  ctx.fillStyle = '#f6d48a'; ctx.fillRect(W / 2 - 160, 260, 320, 200);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 160, 260, 320, 200); ctx.clip(); mono(ctx, '#8a6a3a', cc => { person(cc, W / 2 - 80, 560, 0.9, { look: 'momL', t: S.t, sit: true, face: 1, shadow: false }); person(cc, W / 2 + 80, 560, 0.95, { look: 'dadL', t: S.t, sit: true, face: -1, eyes: 'down', shadow: false }); }, 0); ctx.restore();
  ctx.fillStyle = '#3a3a50'; ctx.fillRect(W / 2 - 4, 260, 8, 200); ctx.fillRect(W / 2 - 160, 356, 320, 8);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(246,212,138,0.25)'; ctx.beginPath(); ctx.moveTo(W / 2 - 160, 460); ctx.lineTo(W / 2 + 160, 460); ctx.lineTo(W / 2 + 260, 640); ctx.lineTo(W / 2 - 260, 640); ctx.fill(); ctx.restore();
  for (let i = 0; i < 5; i++) { const a = S.t * 4 + i; ctx.fillStyle = 'rgba(255,250,230,0.8)'; ctx.beginPath(); ctx.ellipse(W / 2 + Math.cos(a) * 120, 300 + Math.sin(a * 1.3) * 60, 4, 2, a, 0, TAU); ctx.fill(); }
  // Lilly crouched just outside the light
  person(ctx, W / 2 - 330, 720, 1.05, { look: 'lillyPj', t: S.t, sit: true, face: 1, eyes: c === 2 ? 'down' : 'open', smile: -0.4, brows: 'sad', tear: c >= 1 ? 0.7 : 0, lookX: 1, lookY: -0.6, blinkSeed: 1 });
};
SC.homerun = (ctx, S) => {
  const c = S.cur;
  if (c === 2) {
    // the imagined stadium, perfectly symmetrical, lights blazing, Teddy rounding the bases
    ctx.fillStyle = '#141b3e'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.06, W / 2, 420);
    blit(ctx, bgOf('lmstadium', g => { sky(g, [[0, '#141b3e'], [1, '#3e4c8c']], 400); mirror(g, cc => { for (let i = 0; i < 2; i++) { paint(cc, cut(rect(100 + i * 220, 80, 20, 220), 3 + i), '#6a6a72', 2); paint(cc, cut(rect(60 + i * 220, 60, 100, 40), 5 + i), '#f6f4ee', 2); } }); paint(g, cut([[-10, 400], [W + 10, 400], [W + 10, 330], [-10, 330]], 9), '#2a3050', 3); for (let i = 0; i < 200; i++) { g.fillStyle = ['#e7a2a4', '#f6e0a0', '#f6f4ee', '#9fcbe6'][i % 4]; g.beginPath(); g.arc((i * 37) % W, 340 + (i * 13) % 56, 3, 0, TAU); g.fill(); } paint(g, cut(rect(-10, 400, W + 20, 360), 10), '#4f8a72', 4); g.strokeStyle = '#fbf6ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, 720); g.lineTo(W / 2 + 260, 600); g.lineTo(W / 2, 500); g.lineTo(W / 2 - 260, 600); g.closePath(); g.stroke(); }));
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, sd < 0 ? 110 + i * 220 : W - 110 - i * 220, 80, 140, 'rgba(255,250,220,A)', 0.4); ctx.restore(); }
    const s2 = S.since(2), swing = seg(s2, 2, 2.4), run = ease(seg(s2, 6, 14));
    const bk = seg(s2, 2.3, 7); if (bk > 0 && bk < 1) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2 + bk * 520, 600 - Math.sin(bk * Math.PI) * 520 - bk * 100, 8 * (1 - bk * 0.6), 0, TAU); ctx.fill(); }
    const path = [[W / 2, 720], [W / 2 + 260, 600], [W / 2, 500], [W / 2 - 260, 600], [W / 2, 720]]; const q = run * 4, i = Math.min(3, Math.floor(q)), f = q - i; const [x0, y0] = path[i], [x1, y1] = path[i + 1];
    person(ctx, run > 0 ? lerp(x0, x1, f) : W / 2 - 40, run > 0 ? lerp(y0, y1, f) : 720, 1.1, { look: 'teddySox', t: S.t, face: run > 0 ? (x1 > x0 ? 1 : -1) : 1, walk: run > 0 && run < 1 ? S.t * 8 : null, smile: run > 0 ? 1 : 0.2, eyes: run > 0 ? 'happy' : 'open', aR: run > 0 ? 0.4 : 2.2 - swing * 2, eR: 0.3, aL: run > 0 ? 0.4 : 2.0 - swing * 2, blinkSeed: 4, hold: (cc, B) => { if (run === 0) { cc.save(); cc.translate(B.shW + 20, B.shY - 80); cc.rotate(-1.2 + swing * 2.6); paint(cc, P('bat', () => rrect(-5, -90, 10, 90, 4)), '#c49a6a', 2); cc.restore(); } } });
    if (s2 > 3) for (let k = 0; k < 20; k++) { const q2 = (S.t * 0.5 + k / 20) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q2 * Math.PI); ctx.fillStyle = ['#e7a2a4', '#f6e0a0', '#9fcbe6', '#f6f4ee'][k % 4]; ctx.translate((k * 67) % W, 340 - q2 * 200 + Math.sin(k) * 20); ctx.rotate(q2 * 8 + k); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  blit(ctx, paddyBg());
  // far off, the village children playing baseball; Lilly and Dad in the foreground, side by side
  for (let i = 0; i < 4; i++) person(ctx, W / 2 - 180 + i * 120, 470, 0.45, { look: 'vboy', t: S.t, face: i % 2 ? -1 : 1, smile: 0.6, aR: i === 1 ? 2.2 : 0.3, shadow: false, blinkSeed: 20 + i });
  person(ctx, W / 2 - 120, 720, 1.25, { look: 'dadL', t: S.t, face: 1, smile: 0.4, mouth: S.mouth('dad'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 120, 720, 1.05, { look: 'lilly', t: S.t, face: c === 4 ? -1 : 0, smile: c === 4 ? -0.1 : 0, eyes: c === 4 ? 'open' : 'down', mouth: S.mouth('lilly'), lookY: c === 4 ? -0.6 : 0, blinkSeed: 1 });
  if (c === 4) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(4), 2, 4)); ctx.translate(W / 2 + 120, 640); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-20 + i * 20, 70); paint(ctx, P('wf' + i, () => ell(0, 0, 12, 12, 10), 2, 6), ['#f6e0a0', '#e7a2a4', '#f6f4ee'][i], 1); ctx.restore(); } ctx.restore(); }
};
