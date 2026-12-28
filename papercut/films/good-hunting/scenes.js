// Good Hunting: Liang the demon hunter's son, and Yan the fox spirit. Symmetrical paper-cut dioramas,
// red jianzhi details, and a chrome fox at the end.
'use strict';
Object.assign(LOOKS, {
  father: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'bun', top: '#3a4a5a', top2: '#2a3a4a', bottom: '#3a4a5a', skirt: true, h: 1.04, mustache: true },
  fatherOld: { body: 'adult', skin: '#dcb08a', hair: '#9a948c', hairStyle: 'bun', top: '#4a5560', top2: '#3a454e', bottom: '#4a5560', skirt: true, h: 1.0, mustache: true },
  liangK: { body: 'teen', skin: '#e9bf94', hair: '#1c1614', hairStyle: 'mop', top: '#a8443e', top2: '#94342e', bottom: '#3a3a44' },
  liangT: { body: 'adult', skin: '#e9bf94', hair: '#1c1614', hairStyle: 'short', top: '#a8443e', top2: '#94342e', bottom: '#3a3a44', h: 0.96 },
  liang: { body: 'adult', skin: '#e2b48a', hair: '#1c1614', hairStyle: 'short', top: '#4a5a6a', top2: '#3a4a5a', bottom: '#2a2a34' },
  yanK: { body: 'teen', skin: '#f6e6da', hair: '#141418', hairStyle: 'long', top: '#f6f4ee', top2: '#e6e2da', bottom: '#f6f4ee', skirt: true },
  yanT: { body: 'adult', skin: '#f6e6da', hair: '#141418', hairStyle: 'bun', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', skirt: true, h: 0.93 },
  yan: { body: 'adult', skin: '#f2dccc', hair: '#141418', hairStyle: 'bun', top: '#b5303a', top2: '#9a2430', bottom: '#b5303a', skirt: true, h: 0.94 },
  yanCoat: { body: 'adult', skin: '#e8d2c4', hair: '#141418', hairStyle: 'long', top: '#4a4048', top2: '#3a3038', bottom: '#4a4048', skirt: true, h: 0.94 },
  yanChrome: { body: 'adult', skin: '#e8d2c4', hair: '#141418', hairStyle: 'long', top: '#c8ccd4', top2: '#aab0ba', bottom: '#c8ccd4', h: 0.94 },
  foxLady: { body: 'adult', skin: '#fbf4f0', hair: '#101014', hairStyle: 'long', top: '#fbfaf6', top2: '#e8e6e0', bottom: '#fbfaf6', skirt: true, h: 0.98 },
  mandarin: { body: 'adult', skin: '#e9c49c', hair: '#1c1614', hairStyle: 'short', top: '#3e4c8c', top2: '#2e3c7c', bottom: '#3e4c8c', skirt: true, hat: 'pillbox', hatColor: '#1c1614' },
  thompson: { body: 'adult', skin: '#f6dcc8', hair: '#e2c46a', hairStyle: 'curly', top: '#c4b088', top2: '#b09c74', bottom: '#8a7a5a', mustache: true, h: 1.06 },
  surveyor: { body: 'adult', skin: '#d9a77c', hair: '#1c1614', hairStyle: 'short', top: '#8aa0a8', top2: '#788e96', bottom: '#5a6a70' },
  toff: { body: 'adult', skin: '#f6dcc8', hair: '#8a5a35', hairStyle: 'dad', top: '#2a2a3a', top2: '#1a1a2a', bottom: '#2a2a3a', h: 1.05 },
  boss: { body: 'adult', skin: '#f6dcc8', hair: '#bdb6ae', hairStyle: 'dad', top: '#3a3a4a', top2: '#2a2a3a', bottom: '#3a3a4a', glasses: true },
});
const NIGHT = PAL.blue, JR = '#c8302a';
// ---------- foxes ----------
function fox(ctx, x, y, s, o = {}) {
  const t = o.t || 0, chrome = o.chrome, col = o.color || '#f6f4ee', run = o.run || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s);
  const fill = k => { if (!chrome) return k ? shade(col, -0.08) : col; const g = ctx.createLinearGradient(0, -90, 0, 10); g.addColorStop(0, '#f6f8fc'); g.addColorStop(0.45, '#a8b0bc'); g.addColorStop(0.55, '#dfe4ea'); g.addColorStop(1, '#7a828e'); return g; };
  // tail
  const sw = Math.sin(t * 3) * 0.15;
  ctx.save(); ctx.translate(-60, -44); ctx.rotate(-0.5 + sw);
  if (chrome) { ctx.strokeStyle = 'rgba(220,235,255,0.9)'; ctx.lineWidth = 1.2; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-50, -30 + i * 3, -110, -20 + i * 4 + Math.sin(t * 4 + i) * 3); ctx.stroke(); } ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, -90, -2, 50, 'rgba(180,220,255,A)', 0.5); ctx.restore(); }
  else { paint(ctx, PP('foxtail', () => { const p = new Path2D(); p.moveTo(0, -10); p.bezierCurveTo(-40, -50, -110, -40, -120, -6); p.bezierCurveTo(-100, 10, -40, 20, 0, 12); p.closePath(); return p; }), fill(1), 3); paint(ctx, P('foxtip', () => ell(-112, -8, 12, 10, 12)), '#fbfaf6', 1); }
  ctx.restore();
  // legs
  for (const [lx, ph] of [[-44, 0], [-30, Math.PI], [30, Math.PI], [44, 0]]) { const a = run ? Math.sin(t * 12 + ph) * 0.6 : 0; ctx.save(); ctx.translate(lx, -30); ctx.rotate(a); paint(ctx, P('foxleg', () => rrect(-5, 0, 10, 34, 4)), fill(1), 2); ctx.restore(); }
  // body
  paint(ctx, P('foxbody', () => ell(0, -46, 64, 24, 30)), fill(0), 4);
  // head
  ctx.save(); ctx.translate(58, -66);
  paint(ctx, P('foxhead', () => [[-20, 12], [-18, -14], [-8, -22], [10, -16], [44, 2], [40, 8], [4, 18]]), fill(0), 3);
  for (const ex of [-14, 0]) paint(ctx, P('foxear' + ex, () => [[ex - 6, -14], [ex, -42], [ex + 8, -16]]), fill(1), 2);
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(44, 4, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = chrome ? '#6ad0f0' : '#1a1a22'; ctx.beginPath(); ctx.ellipse(8, -6, 3.4, 2.2, -0.3, 0, TAU); ctx.fill();
  if (chrome) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 8, -6, 14, 'rgba(120,220,255,A)', 0.8); ctx.restore(); }
  ctx.restore();
  if (chrome) { ctx.strokeStyle = 'rgba(60,70,80,0.45)'; ctx.lineWidth = 1; for (const px of [-40, -20, 0, 20, 40]) { ctx.beginPath(); ctx.moveTo(px, -68); ctx.quadraticCurveTo(px + 6, -46, px, -24); ctx.stroke(); } for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); ctx.fillStyle = '#ffffff'; ctx.beginPath(); star(-30 + i * 30, -60 + (i % 2) * 20, 5, 1.5, 4).forEach(([a, b], j) => j ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.fill(); ctx.restore(); } }
  ctx.restore();
}
function foxFace(ctx, x, hy, s, k) {
  // ears and snout over a lady's head: k = 0 (woman) .. 1 (half-fox)
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k * 1.5);
  for (const sd of [-1, 1]) paint(ctx, P('ladyear' + sd, () => [[sd * 10, -24], [sd * 26, -64], [sd * 34, -16]]), '#fbfaf6', 2);
  paint(ctx, P('ladysnout', () => [[-14, 2], [14, 2], [0, 32]]), '#f6f0ea', 2);
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(0, 28, 4, 0, TAU); ctx.fill();
  ctx.restore();
}
function headY(y, s, look) { return y - 262 * s * ((LOOKS[look] && LOOKS[look].h) || 1); }
function jianzhiFlower(g, x, y, r, color, seed = 1) {
  // a red paper-cut window flower
  const p = new Path2D(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.moveTo(x, y); p.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.45, r * 0.18, a, 0, TAU); }
  p.moveTo(x + r * 0.22, y); p.arc(x, y, r * 0.22, 0, TAU);
  paint(g, p, color, 2, 0.16, 'evenodd');
}
function moonOf(g, x, y, r, half) { paint(g, cut(ell(x, y, r, r, 40), 7), '#f6efd0', 2); if (half) { g.save(); g.fillStyle = NIGHT.bg; g.beginPath(); g.rect(x, y - r - 4, r + 6, r * 2 + 8); g.fill(); g.restore(); } }
// ---------- sets ----------
function courtyardBg() {
  return bgOf('ghcourt', g => {
    sky(g, [[0, '#141b3e'], [1, '#3e4c8c']], 420);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc((i * 137) % W, (i * 71) % 200, 1.2, 0, TAU); g.fill(); }
    moonOf(g, W / 2, 90, 40, false);
    // the merchant's house, a perfectly symmetrical facade, its son's window in the middle
    paint(g, cut([[W / 2 - 520, 200], [W / 2 + 520, 200], [W / 2 + 580, 250], [W / 2 - 580, 250]], 3), '#2a2a3a', 4);
    paint(g, cut(rect(W / 2 - 500, 250, 1000, 250), 4), '#a8443e', 4);
    for (let i = 0; i < 6; i++) paint(g, cut(rect(W / 2 - 480 + i * 186, 250, 18, 250), 10 + i), '#6a2a2a', 2);
    for (const sd of [-1, 1]) { paint(g, cut(rect(W / 2 + sd * 260 - 70, 300, 140, 120), 20 + sd), '#f6e0a0', 3); jianzhiFlower(g, W / 2 + sd * 260, 360, 46, JR, 3); }
    paint(g, cut(rect(W / 2 - 90, 290, 180, 210), 30), '#5a2a2a', 3); paint(g, cut(rect(W / 2 - 76, 304, 152, 196), 31), '#3a1a1a', 2);
    paint(g, cut(rect(-10, 500, W + 20, 260), 40), '#4a5278', 4);
    g.strokeStyle = 'rgba(255,255,255,0.08)'; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 60, 500); g.lineTo(W / 2 + i * 150, H); g.stroke(); }
  });
}
function scholarRock(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = PP('srock', () => { const p = cut([[-110, 0], [-130, -80], [-90, -170], [-40, -200], [20, -230], [80, -190], [120, -110], [100, -30], [120, 0]], 5, 3, 18); const q = new Path2D(p); for (const [hx, hy, r] of [[-50, -120, 18], [30, -160, 14], [40, -80, 22], [-70, -50, 12], [70, -40, 10]]) { q.moveTo(hx + r, hy); q.ellipse(hx, hy, r, r * 0.8, 0.4, 0, TAU); } return q; });
  paint(ctx, p, '#6a7088', 5, 0.16, 'evenodd');
  ctx.restore();
}
function templeBg(day) {
  return bgOf('ghtemple' + (day ? 'd' : ''), g => {
    const pal = day ? PAL.mint : NIGHT;
    g.fillStyle = day ? '#d8cfb4' : '#1e2648'; g.fillRect(0, 0, W, H);
    // roof and beams
    paint(g, cut([[-20, 40], [W + 20, 40], [W + 20, 110], [-20, 110]], 3), day ? '#6a3a2a' : '#141a30', 4);
    paint(g, cut(rect(-10, 104, W + 20, 18), 4), day ? '#a8443e' : '#3a2a40', 2);
    mirror(g, c => { for (let i = 0; i < 2; i++) paint(c, cut(rect(110 + i * 230, 120, 40, 440), 10 + i), day ? '#a8443e' : '#3a2a40', 3); });
    // crumbling walls: holes showing the sky
    mirror(g, c => paint(c, cut([[0, 160], [80, 180], [60, 260], [0, 280]], 20, 4, 14), day ? '#bfe6f6' : '#3e4c8c', 1));
    // the altar, centred
    paint(g, cut(rect(W / 2 - 220, 470, 440, 100), 30), day ? '#8a5a35' : '#2a2a44', 4);
    paint(g, cut(rect(-10, 560, W + 20, 200), 31), day ? '#b9a880' : '#2a3050', 4);
    for (let i = 0; i < 9; i++) paint(g, cut(ell(120 + i * 130, 620 + (i % 2) * 50, 30, 8, 14), 40 + i, 2, 10), day ? '#a8987a' : '#22284a', 1);
  });
}
function buddha(ctx, x, y, s, hands = true, dim = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const gold = dim ? '#8a7a5a' : '#d9b25a';
  paint(ctx, P('bdbase', () => ell(0, 0, 150, 34, 30)), '#a8443e', 4);
  paint(ctx, PP('bdbody', () => { const p = new Path2D(); p.moveTo(-130, -10); p.bezierCurveTo(-130, -120, -80, -200, 0, -210); p.bezierCurveTo(80, -200, 130, -120, 130, -10); p.closePath(); return p; }), gold, 5);
  paint(ctx, P('bdhead', () => ell(0, -250, 52, 58, 30)), gold, 4);
  paint(ctx, P('bdknot', () => ell(0, -312, 20, 16, 16)), shade(gold, -0.2), 2);
  for (const sd of [-1, 1]) paint(ctx, P('bdear' + sd, () => rrect(sd * 52 - 8, -270, 16, 50, 8)), gold, 2);
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, -252, 9, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -226, 10, 0.3, Math.PI - 0.3); ctx.stroke();
  if (hands) paint(ctx, P('bdhands', () => ell(0, -70, 50, 22, 20)), shade(gold, 0.1), 3);
  else { ctx.fillStyle = '#8a6a3a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, -72, 10, 7, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#c8b888'; for (let i = 0; i < 4; i++) ctx.fillRect(-10 + i * 6, -76, 2, 10); }
  ctx.restore();
}
// ---------- Part One ----------
SC.title_gh = (ctx, S) => {
  ctx.fillStyle = NIGHT.bg; ctx.fillRect(0, 0, W, H);
  blit(ctx, bgOf('ghtitle', g => { for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc((i * 137) % W, (i * 71) % H, 1.2, 0, TAU); g.fill(); } mirror(g, c => { jianzhiFlower(c, 160, 160, 70, JR, 2); jianzhiFlower(c, 160, H - 160, 70, JR, 3); }); paint(g, cut(ell(W / 2, 470, 150, 150, 50), 4), '#f6efd0', 2); }));
  const k = ease(seg(S.t, 2.5, 5.5));
  ctx.save(); ctx.globalAlpha = 1 - k; mono(ctx, '#1e2648', c => fox(c, W / 2 - 20, 560, 1.4, { t: S.t })); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; fox(ctx, W / 2 - 20, 560, 1.4, { t: S.t, chrome: true }); ctx.restore();
  textCard(ctx, 'GOOD  HUNTING', W / 2, 160, 72, '#f6efd0', 'Jost', 'center', ease(seg(S.t, 0.4, 1.6)), true, 14, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 236, 26, NIGHT.accent, 'EBGaramondI', 'center', ease(seg(S.t, 1.4, 2.6)));
};
SC.courtyard = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, courtyardBg());
  // the son's cries drift out of the window as faint ripples
  if (c <= 1) for (let i = 0; i < 3; i++) { const q = (S.t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, 400, 60 + q * 160, -2.4, -0.7); ctx.stroke(); ctx.restore(); }
  if (c === 1) { ctx.save(); ctx.translate(W / 2, 420); ctx.globalAlpha = 0.85; person(ctx, 0, 70, 0.6, { look: 'liangT', t: S.t, eyes: 'closed', mouth: 0.2 + 0.2 * Math.sin(S.t * 3), brows: 'sad', shadow: false, blinkSeed: 9 }); ctx.restore(); }
  for (const sd of [-1, 1]) lantern(ctx, W / 2 + sd * 420, 300, 0.9, S.t + sd);
  // father and son crouched behind the scholar's rock, peering through
  person(ctx, W / 2 - 70, 720, 1.2, { look: 'father', t: S.t, face: 1, sit: true, eyes: 'open', lookY: -0.4, smile: -0.1, aR: 0.9, eR: 0.4, mouth: S.mouth('father'), blinkSeed: 1, hold: (cc, B) => { cc.save(); cc.translate(B.shW + 30, B.shY + 80); cc.rotate(-1.1); paint(cc, P('sword', () => rect(-4, -150, 8, 150)), '#c8ccd4', 2); paint(cc, P('swordH', () => rect(-14, 0, 28, 8)), '#c48a3a', 2); paint(cc, P('swordG', () => rect(-4, 8, 8, 30)), '#6a2a2a', 1); cc.restore(); } });
  person(ctx, W / 2 + 80, 720, 1.1, { look: 'liangK', t: S.t, face: -1, sit: true, eyes: c === 2 ? 'wide' : 'open', lookY: -0.4, mouth: S.mouth('liangk'), aL: 0.6, eL: 1.2, blinkSeed: 2, hold: (cc, B) => paint(cc, P('pot', () => ell(-B.shW - 10, B.shY + 110, 22, 20, 16)), '#a8743a', 2) });
  scholarRock(ctx, W / 2, 730, 1.15);
  if (c === 4) { placard(ctx, W / 2 - 330, 100, 260, ['Swallow Tail', 'thirteen generations'], NIGHT, ease(seg(S.since(4), 2, 3))); placard(ctx, W / 2 + 330, 100, 260, ['Clay pot', 'very smelly'], NIGHT, ease(seg(S.since(4), 6, 7))); }
};
SC.lady = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 1 ? 1.18 : 1.05, W / 2, c === 1 ? 360 : 420);
  blit(ctx, courtyardBg());
  for (const sd of [-1, 1]) lantern(ctx, W / 2 + sd * 420, 300, 0.9, S.t + sd);
  const appear = c === 0 ? ease(seg(S.since(0), 2.5, 5)) : 1;
  if (c === 0) { const k = seg(S.since(0), 0, 3); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.fillStyle = '#0a0e1e'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // lady moves: centre (0-1), toward door (2), turns (3), flees right (5)
  let lx = W / 2, ly = 620;
  if (c === 2) lx = W / 2 + ease(seg(S.since(2), 0, 1.5)) * 160;
  if (c >= 3) lx = W / 2 + 160;
  const flee = c === 5 ? ease(seg(S.since(5), 1.5, 4)) : 0;
  lx += flee * 600;
  const half = c === 5 ? ease(seg(S.since(5), 0, 1)) : 0;
  ctx.save(); ctx.globalAlpha = appear;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, lx, ly - 200, 260, 'rgba(220,230,255,A)', 0.25); ctx.restore();
  person(ctx, lx, ly, 1.25, { look: 'foxLady', t: S.t, face: flee > 0 ? 1 : c >= 3 ? -1 : 0, walk: flee > 0 && flee < 1 ? S.t * 7 : null, eyes: half > 0.5 ? 'wide' : c === 1 ? 'down' : 'open', brows: c <= 1 ? 'sad' : undefined, smile: c === 3 ? 0.6 : half > 0 ? -0.6 : -0.1, mouth: S.mouth('foxmother') + half * 0.3, aL: 0.25, aR: 0.25, blinkSeed: 5 });
  foxFace(ctx, lx, headY(ly, 1.25, 'foxLady'), 1.25, half);
  if (c === 3) { for (let i = 0; i < 10; i++) { const q = (S.t * 0.25 + i / 10) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; ctx.translate(lx - 40 - q * 260, 400 + Math.sin(q * 6 + i) * 60); ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; ctx.ellipse(Math.cos(a) * 5, Math.sin(a) * 5, 4, 2.5, a, 0, TAU); } ctx.fill(); ctx.restore(); } }
  ctx.restore();
  // father: behind rock (0-1), lunges and sticks sword in the door (2), pulls (3-4), chases (5)
  if (c >= 2) {
    const fx = c === 2 ? lerp(W / 2 - 70, W / 2 + 30, ease(seg(S.since(2), 0.5, 1.5))) : c === 5 ? W / 2 + 30 + flee * 600 : W / 2 + 30;
    person(ctx, fx, 640, 1.2, { look: 'father', t: S.t, face: 1, walk: c === 5 && flee > 0 ? S.t * 7 : null, eyes: 'open', smile: -0.4, brows: 'sad', aR: 1.6, eR: 0.2, mouth: S.mouth('father'), blinkSeed: 1 });
    if (c >= 2 && c <= 4) { ctx.save(); ctx.translate(W / 2 + 90, 420); ctx.rotate(-0.15); paint(ctx, P('swordStuck', () => rect(-140, -4, 140, 8)), '#c8ccd4', 2); paint(ctx, P('swordStuckH', () => rect(-150, -14, 8, 28)), '#c48a3a', 2); ctx.restore(); }
  }
  // Liang: steps out with the pot (3-4)
  const showL = c >= 3;
  if (showL) { const thr = c === 4 ? ease(seg(S.since(4), 4, 5)) : 0; person(ctx, W / 2 - 160, 690, 1.1, { look: 'liangK', t: S.t, face: 1, eyes: c === 3 ? 'happy' : 'wide', smile: c === 3 ? 0.6 : -0.2, blush: c === 3 ? 0.6 : 0, aR: lerp(0.5, 1.8, thr), eR: lerp(1.2, 0.2, thr), blinkSeed: 2, hold: (cc, B) => paint(cc, P('pot', () => ell(-B.shW - 10, B.shY + 110, 22, 20, 16)), '#a8743a', 2) }); if (thr > 0 && thr < 1) for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(220,200,120,0.7)'; ctx.beginPath(); ctx.arc(lerp(W / 2 - 80, lx - 30, thr) + i * 6, 460 + Math.sin(i) * 20 + thr * 40, 4, 0, TAU); ctx.fill(); } }
  if (c < 3) scholarRock(ctx, W / 2, 730, 1.15);
  if (c === 5 && S.since(5) < 1.2) { ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fbfaf6'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(lx, 360, 40 + i * 25 + S.since(5) * 40, -1, 1); ctx.stroke(); ctx.beginPath(); ctx.arc(lx, 360, 40 + i * 25 + S.since(5) * 40, Math.PI - 1, Math.PI + 1); ctx.stroke(); } ctx.restore(); }
};
SC.temple_girl = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 7 ? 1.12 : 1.05, W / 2, 420);
  blit(ctx, bgOf('ghcell', g => {
    g.fillStyle = '#1e2648'; g.fillRect(0, 0, W, H);
    paint(g, cut(rect(W / 2 - 420, 120, 840, 460), 3), '#2a3258', 4);
    paint(g, cut([[W / 2 - 160, 150], [W / 2 + 160, 150], [W / 2 + 160, 300], [W / 2 - 160, 300]], 4), '#3e4c8c', 2);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc(W / 2 - 150 + (i * 53) % 300, 160 + (i * 37) % 130, 1.2, 0, TAU); g.fill(); }
    mirror(g, c2 => { paint(c2, cut(rect(W / 2 - 170, 150, 14, 150), 10), '#3a2a40', 1); paint(c2, cut([[60, 580], [200, 540], [260, 600], [120, 640]], 11, 3), '#c4b088', 2); });
    paint(g, cut(rect(-10, 560, W + 20, 200), 20), '#2a3050', 4);
  }));
  const ripe = c === 1 ? ease(seg(S.since(1), 1, 5)) : 1;
  if (c === 0) { const k = ease(seg(S.since(0), 3, 7)); fox(ctx, lerp(-100, W / 2 + 160, k), 680, 0.8, { t: S.t, run: k < 1 ? 1 : 0, face: 1 }); person(ctx, lerp(-260, W / 2 - 240, k), 700, 1.1, { look: 'liangK', t: S.t, face: 1, walk: k < 1 ? S.t * 7 : null, eyes: 'wide', blinkSeed: 2 }); return; }
  // Liang (left) and fox-turning-girl (right), facing each other
  person(ctx, W / 2 - 200, 700, 1.1, { look: 'liangK', t: S.t, face: 1, eyes: c === 1 ? 'wide' : c === 7 ? 'down' : 'open', smile: c === 8 ? 0.1 : -0.2, mouth: S.mouth('liangk'), blush: c === 1 ? 0.5 : 0, brows: c >= 5 ? 'sad' : undefined, blinkSeed: 2 });
  if (c === 1) { ctx.save(); ctx.globalAlpha = 1 - ripe; fox(ctx, W / 2 + 160, 690, 0.9 + ripe * 0.4, { t: S.t, face: -1 }); ctx.restore(); ctx.save(); ctx.globalAlpha = ripe; person(ctx, W / 2 + 200, 700, 1.1, { look: 'yanK', t: S.t, face: -1, eyes: 'open', smile: 0, blinkSeed: 3 }); ctx.restore(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + S.t; ctx.save(); ctx.globalAlpha = Math.sin(ripe * Math.PI) * 0.8; ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); ctx.arc(W / 2 + 180 + Math.cos(a) * 90, 560 + Math.sin(a) * 90, 3, 0, TAU); ctx.fill(); ctx.restore(); } }
  else if (c <= 8) person(ctx, W / 2 + 200, 700, 1.1, { look: 'yanK', t: S.t, face: -1, eyes: c >= 7 ? 'open' : 'open', smile: c === 4 ? 0.3 : c >= 5 ? -0.4 : -0.1, brows: c >= 5 ? 'sad' : undefined, tear: c >= 6 ? 0.8 : 0, mouth: S.mouth('yank'), blinkSeed: 3 });
  else { const k = ease(seg(S.since(9), 0.5, 3.5)); fox(ctx, lerp(W / 2 + 200, W / 2 + 120, k), lerp(690, 230, k) - Math.sin(k * Math.PI) * 60, 0.8, { t: S.t, run: 1, face: -1 }); }
  if (c === 5) { tint(ctx, '#000000', 0.2 * Math.sin(seg(S.since(5), 1, 3) * Math.PI)); }
  if (c === 6) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = (S.t * 0.6 + i / 3) % 1; ctx.beginPath(); ctx.arc(-40, 380, 80 + q * 200, -0.5, 0.5); ctx.stroke(); } ctx.restore(); }
};
// ---------- Part Two ----------
SC.temple_meet = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, templeBg(true));
  buddha(ctx, W / 2, 480, 1.0, true);
  for (const sd of [-1, 1]) { paint(ctx, P('incense', () => rect(-3, -40, 6, 40)), '#a8443e', 1); ctx.save(); ctx.translate(W / 2 + sd * 160, 470); paint(ctx, P('incense', () => rect(-3, -40, 6, 40)), '#a8443e', 1); for (let i = 0; i < 3; i++) { const q = (S.t * 0.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.4; ctx.strokeStyle = '#8a8070'; ctx.beginPath(); ctx.moveTo(0, -40 - q * 80); ctx.quadraticCurveTo(10 * Math.sin(S.t + i), -60 - q * 80, 0, -80 - q * 80); ctx.stroke(); ctx.restore(); } ctx.restore(); }
  person(ctx, W / 2 - 260, 700, 1.15, { look: 'liangT', t: S.t, face: 1, smile: 0.3, mouth: S.mouth('liang'), aR: c === 1 ? 1.2 : 0.3, eR: 0.6, blinkSeed: 2, hold: (cc, B) => { if (c <= 1) paint(cc, P('chick', () => ell(B.shW + 70, B.shY + 40, 26, 18, 16)), '#e2b24a', 2); } });
  person(ctx, W / 2 + 260, 700, 1.15, { look: 'yanT', t: S.t, face: -1, smile: c === 2 || c === 4 ? -0.2 : 0.4, brows: c === 4 ? 'sad' : undefined, mouth: S.mouth('yan'), blinkSeed: 3 });
  if (c === 0) ['Qingming', 'Chongyang', 'Yulan', 'New Year'].forEach((t, i) => textCard(ctx, t.toUpperCase(), W / 2 + (i - 1.5) * 240, 610, 15, PAL.mint.ink, 'Jost', 'center', ease(seg(S.since(0), 3 + i * 1.2, 3.8 + i * 1.2)), false, 4, '600'));
  if (c === 2) { const k = (S.t * 0.6) % 1; ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(S.t * 3); ctx.translate(W / 2 + 260, 380); mono(ctx, '#fbfaf6', cc => fox(cc, 0, 0, 0.5, { t: S.t, face: -1 })); ctx.restore(); }
};
SC.surveyors = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, templeBg(true));
  const broken = c >= 4 && S.since(4) > 2.4;
  // the men, arranged in a strict row on the left and right
  if (c >= 1) {
    const enter = c === 1 ? ease(seg(S.since(1), 0, 3)) : 1;
    for (const [dx, lk] of [[-480, 'surveyor'], [-380, 'surveyor'], [380, 'surveyor'], [480, 'surveyor']]) person(ctx, W / 2 + dx + (dx < 0 ? -1 : 1) * (1 - enter) * 400, 720, 1.05, { look: lk, t: S.t, face: dx < 0 ? 1 : -1, walk: enter < 1 ? S.t * 6 : null, smile: 0, blinkSeed: 20 + dx, hold: (cc, B) => { cc.strokeStyle = '#6a4a3a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(B.shW + 20, B.shY + 40); cc.lineTo(B.shW + 40, B.shY + 230); cc.moveTo(B.shW + 20, B.shY + 40); cc.lineTo(B.shW + 0, B.shY + 230); cc.stroke(); paint(cc, P('level', () => rect(B.shW, B.shY + 20, 50, 14)), '#c48a3a', 1); } });
    person(ctx, W / 2 - 220 - (1 - enter) * 500, 720, 1.15, { look: 'mandarin', t: S.t, face: 1, smile: 0.5, mouth: S.mouth('mandarin'), lean: c === 2 ? 0.12 * Math.abs(Math.sin(S.t * 3)) : 0, blinkSeed: 30 });
    const tx = c === 4 ? lerp(W / 2 + 220, W / 2 + 140, ease(seg(S.since(4), 0, 1.5))) : W / 2 + 220 + (1 - enter) * 500;
    person(ctx, tx, 720, 1.2, { look: 'thompson', t: S.t, face: -1, smile: c === 3 ? -0.3 : 0.1, mouth: S.mouth('thompson'), aL: c === 4 ? lerp(0.3, 2.6, Math.sin(seg(S.since(4), 1.6, 2.6) * Math.PI)) : 0.3, eL: 0.2, blinkSeed: 31, hold: (cc, B) => { cc.save(); cc.translate(-B.shW - 8, B.shY + 100); cc.strokeStyle = '#3a2a1a'; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(0, -30); cc.lineTo(0, 80); cc.stroke(); cc.restore(); } });
  }
  buddha(ctx, W / 2, 480, 1.0, !broken);
  if (broken && S.since(4) < 4) for (let i = 0; i < 10; i++) { const q = seg(S.since(4), 2.4, 4); ctx.fillStyle = '#c4a46a'; ctx.beginPath(); ctx.arc(W / 2 + (i - 5) * 12 + (i - 5) * q * 30, 410 + q * q * 160, 4, 0, TAU); ctx.fill(); }
  // two small faces peep out from behind the statue
  const peek = c === 0 ? ease(seg(S.since(0), 1, 3)) : c === 5 ? 1 : 0.5;
  for (const [sd, lk] of [[-1, 'liangT'], [1, 'yanT']]) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 470); ctx.clip(); person(ctx, W / 2 + sd * (90 + peek * 50), 760, 0.9, { look: lk, t: S.t, face: -sd, eyes: c === 4 ? 'wide' : 'open', smile: c === 5 ? -0.2 : 0, mouth: S.mouth(sd < 0 ? 'liang' : 'yan'), shadow: false, blinkSeed: 2 + sd }); ctx.restore(); }
  if (c === 5) { tint(ctx, '#3a3a50', 0.15); placard(ctx, W / 2, 90, 300, ['Survive', 'the only thing left to do'], PAL.mint, ease(seg(S.since(5), 6, 7))); }
};
SC.train = (ctx, S) => {
  const c = S.cur;
  if (c >= 2 && c <= 5) {
    // the front room: a doorway in the exact centre, Father with the sword across his knees
    cam(ctx, S, 1.0, 1.06, W / 2, 420);
    blit(ctx, bgOf('ghhome', g => { room(g, { ...PAL.mint, bg: '#d8cfb4', mid: '#b9a880', accent: '#a8443e' }, { floor: '#8a6a4a' }); paint(g, cut(rect(W / 2 - 150, 140, 300, 410), 3), '#6a3a2a', 4); g.fillStyle = '#bfe0b0'; g.fillRect(W / 2 - 130, 160, 260, 390); hills(g, 420, 30, '#7ab06a', 5, 2, 4); mirror(g, cc => jianzhiFlower(cc, 230, 240, 60, JR, 4)); }));
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 130, 160, 260, 390); ctx.clip(); ctx.fillStyle = '#bfe0b0'; ctx.fillRect(W / 2 - 130, 160, 260, 390); paint(ctx, P('field', () => rect(W / 2 - 140, 420, 280, 140)), '#7ab06a', 2); ctx.restore();
    const fade = c === 5 ? ease(seg(S.since(5), 2, 7)) : 0;
    ctx.save(); ctx.globalAlpha = 1 - fade;
    person(ctx, W / 2, 720, 1.25, { look: 'fatherOld', t: S.t, sit: true, eyes: c === 3 ? 'open' : 'down', smile: -0.2, brows: 'sad', mouth: S.mouth('father'), lookX: 0, aR: 0.6, eR: 1.2, aL: 0.6, eL: 1.2, blinkSeed: 1 });
    paint(ctx, P('kneeSword', () => rect(W / 2 - 120, 560, 240, 8)), '#c8ccd4', 2);
    ctx.restore();
    if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; paint(ctx, P('swordAlone', () => rect(W / 2 - 120, 680, 240, 8)), '#c8ccd4', 2); ctx.restore(); }
    if (c === 4) person(ctx, W / 2 + 330, 720, 1.2, { look: 'liang', t: S.t, face: -1, smile: 0.2, mouth: S.mouth('liang'), brows: 'sad', blinkSeed: 2 });
    if (c === 5) tint(ctx, '#2a2a40', fade * 0.25);
    return;
  }
  cam(ctx, S, 1.0, 1.04, W / 2, 400);
  blit(ctx, bgOf('ghfields', g => { sky(g, [[0, '#cfe6d4'], [1, '#f6efd0']], 420); paint(g, cut([[-20, 380], [200, 220], [400, 330], [640, 200], [880, 330], [1080, 220], [W + 20, 380]], 3, 3, 20), '#9fb8c8', 3); paint(g, cut(rect(-10, 380, W + 20, 380), 4), '#7ab06a', 4); for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) paint(g, cut(rect(i * 132 - 20 + (r % 2) * 66, 460 + r * 56, 110, 40), 10 + r * 10 + i, 0.6), r % 2 ? '#8ac47a' : '#9ad08a', 1); paint(g, cut(rect(-10, 420, W + 20, 16), 90), '#6a5a4a', 2); for (let i = 0; i < 40; i++) g.fillRect(i * 34, 414, 8, 28); }));
  const k = c === 6 ? seg(S.since(6), 0, 8) : (S.t * 0.08) % 1;
  const tx = lerp(-700, W + 200, k);
  // the train: locomotive and carriages along the track, smoke clouds behind
  for (let i = 0; i < 4; i++) { const x = tx - i * 170; paint(ctx, P('carr', () => rrect(-80, -70, 160, 70, 8)), i === 0 ? '#1a1a22' : '#3a2a2a', 3); ctx.save(); ctx.translate(x, 420); if (i === 0) { paint(ctx, P('loco', () => rrect(-80, -70, 160, 70, 8)), '#1a1a22', 3); paint(ctx, P('chim', () => rect(40, -110, 24, 40)), '#1a1a22', 2); paint(ctx, P('cab', () => rect(-80, -110, 60, 40)), '#2a2a32', 2); ctx.fillStyle = JR; ctx.fillRect(-80, -20, 160, 6); } else { paint(ctx, P('carr', () => rrect(-80, -70, 160, 70, 8)), '#5a2a2a', 3); ctx.fillStyle = '#f6e0a0'; for (let w = 0; w < 4; w++) ctx.fillRect(-64 + w * 38, -56, 24, 22); } for (const wx of [-50, 50]) { ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(wx, 4, 14, 0, TAU); ctx.fill(); } ctx.restore(); }
  for (let i = 0; i < 10; i++) { const q = (S.t * 0.6 + i / 10) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.6; ctx.fillStyle = c === 1 ? '#5a5a5a' : '#8a8a8a'; ctx.beginPath(); ctx.arc(tx + 52 - q * 300, 300 - q * 160, 20 + q * 50, 0, TAU); ctx.fill(); ctx.restore(); }
  if (c === 0) for (let i = 0; i < 3; i++) person(ctx, lerp(-200, W, k) - 260 - i * 60, 720, 0.7, { look: ['kidA', 'kidB', 'kidC'][i], t: S.t, face: 1, walk: S.t * 9 + i, smile: 1, eyes: 'happy', aR: 2.4, eR: 0.2, blinkSeed: 40 + i });
  if (c === 1) { tint(ctx, '#3a3a3a', 0.15); for (let i = 0; i < 6; i++) { paint(ctx, P('deadrice' + i, () => rect(i * 220 + 30, 450, 110, 30)), '#8a8a5a', 1); } for (let i = 0; i < 3; i++) person(ctx, W - 200 - i * 70 + (S.since(1) * 30) % 200, 720, 0.9, { look: 'liangT', t: S.t, face: 1, walk: S.t * 6 + i, smile: 0, blinkSeed: 50 + i, hold: (cc, B) => paint(cc, P('bundleS', () => rect(B.shW - 10, B.shY + 20, 30, 40)), '#c4b088', 1) }); }
  if (c === 6) { person(ctx, W / 2, 720, 1.25, { look: 'liang', t: S.t, smile: 0, eyes: 'open', aL: 0.4, aR: 0.6, eR: 1.3, blinkSeed: 2, hold: (cc, B) => { paint(cc, P('bag', () => rrect(B.shW - 10, B.shY + 90, 50, 60, 8)), '#a8743a', 2); } }); placard(ctx, W / 2, 100, 260, ['Ticket', 'one way, to Hong Kong'], PAL.mint, ease(seg(S.since(6), 3, 4))); }
};
// ---------- Part Three ----------
function peakBg() {
  return bgOf('ghpeak', g => {
    sky(g, [[0, '#f6e0a0'], [1, '#f2b8a0']], 560);
    // the mountain rises in the middle, the tram track running straight up its face
    paint(g, cut([[-20, 560], [300, 300], [520, 120], [W / 2, 70], [W - 520, 120], [W - 300, 300], [W + 20, 560]], 3, 3, 20), '#6a9a5a', 4);
    for (let i = 0; i < 4; i++) { const x = W / 2 + (i - 1.5) * 220; paint(g, cut(rect(x - 40, 120 + Math.abs(i - 1.5) * 40, 80, 50), 10 + i), '#fbf6ea', 2); paint(g, cut([[x - 50, 120 + Math.abs(i - 1.5) * 40], [x, 92 + Math.abs(i - 1.5) * 40], [x + 50, 120 + Math.abs(i - 1.5) * 40]], 20 + i), '#a8443e', 2); }
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 5; for (const dx of [-14, 14]) { g.beginPath(); g.moveTo(W / 2 + dx * 3, 560); g.lineTo(W / 2 + dx, 100); g.stroke(); }
    g.lineWidth = 2; for (let y = 120; y < 560; y += 18) { const w = lerp(14, 44, (y - 100) / 460); g.beginPath(); g.moveTo(W / 2 - w, y); g.lineTo(W / 2 + w, y); g.stroke(); }
    // the station: arches, symmetric
    paint(g, cut(rect(W / 2 - 360, 440, 720, 200), 40), '#e8d29a', 4);
    for (let i = 0; i < 5; i++) arch(g, W / 2 + (i - 2) * 140, 470, 90, 160, i === 2 ? '#2a2a32' : '#c4a46a', '#fbf6ea', 50 + i);
    paint(g, cut(rect(-10, 640, W + 20, 120), 60), '#a89878', 3);
  });
}
SC.tram = (ctx, S) => {
  const c = S.cur;
  if (c === 1) {
    // the engine room: a wall of gears, perfectly mirrored
    ctx.fillStyle = '#3a2a2a'; ctx.fillRect(0, 0, W, H);
    cam(ctx, S, 1.0, 1.06, W / 2, 400);
    const gears = [[W / 2, 260, 120, 1], [W / 2 - 240, 200, 80, -1], [W / 2 + 240, 200, 80, -1], [W / 2 - 400, 380, 60, 1], [W / 2 + 400, 380, 60, 1], [W / 2 - 180, 420, 50, 1], [W / 2 + 180, 420, 50, 1]];
    for (const [x, y, r, d] of gears) { ctx.save(); ctx.translate(x, y); ctx.rotate(S.t * d * 60 / r); paint(ctx, P('gear' + r, () => star(0, 0, r, r * 0.84, Math.round(r / 6), 0)), '#c48a3a', 4); paint(ctx, P('gearh' + r, () => ell(0, 0, r * 0.3, r * 0.3, 20)), '#3a2a2a', 1); ctx.restore(); }
    for (let i = 0; i < 8; i++) { const q = (S.t * 0.4 + i / 8) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.4; ctx.fillStyle = '#f6f4ee'; ctx.beginPath(); ctx.arc(W / 2 + (i % 2 ? 1 : -1) * (300 + q * 80), 560 - q * 300, 20 + q * 40, 0, TAU); ctx.fill(); ctx.restore(); }
    person(ctx, W / 2, 720, 1.25, { look: 'liang', t: S.t, smile: 0.3, eyes: 'open', aR: 1.8 + Math.sin(S.t * 3) * 0.2, eR: 0.6, aL: 0.4, blinkSeed: 2, hold: (cc, B) => { cc.save(); cc.translate(B.shW + 40, B.shY - 60); cc.rotate(Math.sin(S.t * 3) * 0.3); paint(cc, P('wrench', () => rect(-4, -40, 8, 50)), '#8a8e96', 1); cc.restore(); } });
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, peakBg());
  const night = c >= 2;
  if (night) { tint(ctx, '#141b3e', 0.55); paint(ctx, P('ghmoon', () => ell(W / 2 + 420, 110, 40, 40, 30)), '#f6efd0', 2); }
  const k = (S.t * 0.05) % 1; const ty = lerp(560, 110, k), sc = lerp(1, 0.4, k);
  ctx.save(); ctx.translate(W / 2, ty); ctx.scale(sc, sc); paint(ctx, P('tramcar', () => [[-60, 0], [60, 0], [50, -60], [-50, -60]]), '#4f8a72', 3); ctx.fillStyle = '#f6e0a0'; for (let w = 0; w < 3; w++) ctx.fillRect(-40 + w * 30, -50, 20, 22); ctx.restore();
  if (c === 0) { person(ctx, W / 2, 720, 1.25, { look: 'liang', t: S.t, smile: 0.1, eyes: 'open', lookY: -1, blinkSeed: 2 }); return; }
  const lx = c >= 3 ? W / 2 - 200 : -100 + Math.min(1, S.since(2) / 4) * (W / 2 - 100);
  person(ctx, lx, 720, 1.25, { look: 'liang', t: S.t, face: 1, walk: c === 2 && S.since(2) < 4 ? S.t * 6 : null, smile: c === 4 ? 0.5 : -0.1, mouth: S.mouth('liang'), eyes: c === 4 ? 'wide' : 'open', blinkSeed: 2 });
  const gone = c === 4 ? ease(seg(S.since(4), 0, 2)) : 0;
  for (const dx of [80, 200]) person(ctx, W / 2 + dx + gone * 500, 720, 1.2, { look: 'toff', t: S.t, face: gone > 0 ? 1 : -1, walk: gone > 0 && gone < 1 ? S.t * 6 : null, smile: c === 2 ? 0.4 : -0.3, blinkSeed: 60 + dx });
  person(ctx, W / 2 + 20, 720, 1.15, { look: 'yan', t: S.t, face: c === 4 ? -1 : 1, eyes: c === 4 ? 'wide' : 'down', smile: c === 4 ? 0.2 : -0.3, brows: 'sad', blinkSeed: 3 });
};
SC.harbour = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 440);
  blit(ctx, bgOf('ghharb', g => {
    sky(g, [[0, '#141b3e'], [1, '#3e4c8c']], 420);
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,250,220,0.6)'; g.beginPath(); g.arc((i * 137) % W, (i * 71) % 260, 1.2, 0, TAU); g.fill(); }
    paint(g, cut(ell(W / 2, 110, 46, 46, 30), 3), '#f6efd0', 2);
    mirror(g, cc => { for (let i = 0; i < 6; i++) { const h = 60 + ((i * 37) % 70); paint(cc, cut(rect(i * 100, 420 - h, 86, h), 10 + i), '#25305e', 2); for (let k = 0; k < 4; k++) { cc.fillStyle = 'rgba(246,224,160,0.8)'; cc.fillRect(i * 100 + 12 + (k % 2) * 36, 420 - h + 12 + Math.floor(k / 2) * 24, 14, 12); } } });
    paint(g, cut(rect(-10, 420, W + 20, 160), 20), '#25305e', 3);
    paint(g, cut(rect(-10, 560, W + 20, 200), 21), '#5a5a6a', 4);
  }));
  for (let i = 0; i < 12; i++) { const y = 440 + (i % 4) * 30; ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#f6e0a0'; ctx.fillRect(((i * 113 + S.t * 10) % W), y, 30 + (i % 3) * 20, 2); ctx.restore(); }
  // food for the ghosts, laid out symmetrically, and a bucket of burning paper in the middle
  for (const [dx, col] of [[-200, '#e2b24a'], [-120, '#f6f4ee'], [120, '#e48c78'], [200, '#f2d98a']]) { paint(ctx, P('dish2', () => ell(0, 0, 30, 8, 16)), '#fbf6ea', 2); ctx.save(); ctx.translate(W / 2 + dx, 600); paint(ctx, P('dish2', () => ell(0, 0, 30, 8, 16)), '#fbf6ea', 2); paint(ctx, P('food' + dx, () => ell(0, -8, 18, 12, 14)), col, 1); ctx.restore(); }
  paint(ctx, P('bucket', () => [[-36, -50], [36, -50], [28, 0], [-28, 0]]), '#6a6a72', 3); ctx.save(); ctx.translate(W / 2, 620); paint(ctx, P('bucket', () => [[-36, -50], [36, -50], [28, 0], [-28, 0]]), '#6a6a72', 3); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, -60, 120, 'rgba(255,170,80,A)', 0.6); ctx.restore(); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f6c45a' : '#e8743a'; ctx.beginPath(); ctx.ellipse(-20 + i * 10, -60 - Math.abs(Math.sin(S.t * 8 + i)) * 14, 7, 18, 0, 0, TAU); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 16; i++) { const q = (S.t * 0.12 + i / 16) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.9; ctx.fillStyle = q < 0.4 ? '#f6c45a' : '#fbf6ea'; ctx.translate(W / 2 + Math.sin(i * 2.3 + q * 4) * (30 + q * 200), 540 - q * 480); ctx.rotate(q * 6 + i); ctx.fillRect(-4, -3, 8, 6); ctx.restore(); }
  person(ctx, W / 2 - 220, 720, 1.2, { look: 'liang', t: S.t, sit: true, face: 1, smile: c === 4 ? 0.1 : 0.2, mouth: S.mouth('liang'), brows: c === 1 ? 'sad' : undefined, lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 220, 720, 1.2, { look: 'yan', t: S.t, sit: true, face: -1, smile: c === 5 ? 0.3 : -0.1, mouth: S.mouth('yan'), brows: c === 0 || c === 3 ? 'sad' : undefined, lookX: -1, lookY: c === 2 || c === 3 ? -1 : 0, blinkSeed: 3 });
  if (c === 5) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(5), 2, 4)) * 0.6; ctx.translate(W / 2 + 360, 260); mono(ctx, '#fbfaf6', cc => fox(cc, 0, 0, 0.6, { t: S.t, run: 1, face: 1 })); ctx.restore(); }
};
// ---------- Part Four ----------
SC.clockwork = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 420);
  blit(ctx, bgOf('ghwork', g => { room(g, PAL.lilac, { floor: '#6e5a9a' }); mirror(g, cc => { for (let r = 0; r < 3; r++) { paint(cc, cut(rect(60, 120 + r * 110, 360, 12), 3 + r), '#8a5a35', 2); for (let b = 0; b < 8; b++) paint(cc, cut(rect(70 + b * 42, 132 + r * 110 - 70, 34, 70), 10 + r * 8 + b, 0.5), ['#c48a3a', '#6e5a9a', '#4f8a72', '#a8443e'][(b + r) % 4], 1); } }); }));
  for (const [x, y, r, d] of [[W / 2, 220, 90, 1], [W / 2 - 150, 300, 50, -1], [W / 2 + 150, 300, 50, -1]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(S.t * d * 40 / r); paint(ctx, P('gear' + r, () => star(0, 0, r, r * 0.84, Math.round(r / 6), 0)), '#d9b25a', 4); paint(ctx, P('gearh' + r, () => ell(0, 0, r * 0.3, r * 0.3, 20)), PAL.lilac.bg, 1); ctx.restore(); }
  if (c <= 1) {
    paint(ctx, P('wbench', () => rect(W / 2 - 200, 540, 400, 20)), '#8a5a35', 4);
    person(ctx, W / 2, 720, 1.2, { look: 'liang', t: S.t, sit: true, eyes: c === 1 ? 'open' : 'down', lookY: c === 1 ? -0.6 : 0, smile: c === 1 ? -0.4 : 0.2, brows: c === 1 ? 'sad' : undefined, aR: 0.6, eR: 1.4, aL: 0.6, eL: 1.4, blinkSeed: 2 });
    paint(ctx, P('wbenchF', () => rect(W / 2 - 190, 560, 380, 160)), '#a8743a', 4);
    const arrive = c === 0 ? ease(seg(S.since(0), 4, 7)) : 1;
    for (const sd of [-1, 1]) person(ctx, W / 2 + sd * lerp(700, 340, arrive), 720, 1.2, { look: sd < 0 ? 'boss' : 'toff', t: S.t, face: -sd, walk: arrive < 1 ? S.t * 6 : null, smile: -0.1, mouth: sd < 0 ? S.mouth('boss') : 0, blinkSeed: 70 + sd });
    return;
  }
  // automata: brass arms serving tea and mops shuffling about, all in mirrored pairs
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(W / 2 + sd * 260, 560); ctx.scale(sd, 1);
    paint(ctx, P('autobase', () => rrect(-40, 0, 80, 140, 10)), '#c48a3a', 4);
    const a = Math.sin(S.t * 2) * 0.5;
    ctx.save(); ctx.rotate(-0.8 + a); paint(ctx, P('autoarm1', () => rrect(-8, -120, 16, 120, 6)), '#d9b25a', 3); ctx.translate(0, -120); ctx.rotate(1.2 - a); paint(ctx, P('autoarm2', () => rrect(-6, -90, 12, 90, 5)), '#d9b25a', 3); ctx.translate(0, -90); paint(ctx, P('autotray', () => rect(-30, -6, 60, 6)), '#c8ccd4', 2); paint(ctx, P('autocup', () => rrect(-10, -24, 20, 18, 4)), '#fbf6ea', 1); ctx.restore();
    for (let i = 0; i < 3; i++) { const q = (S.t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(20, -10 - q * 80, 10 + q * 16, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  for (let i = 0; i < 2; i++) { const x = W / 2 + Math.sin(S.t * 0.6 + i * Math.PI) * 140; ctx.save(); ctx.translate(x, 690); paint(ctx, P('sweeper', () => rrect(-40, -30, 80, 30, 12)), '#a8743a', 3); ctx.fillStyle = '#c4b088'; ctx.fillRect(-36, 0, 72, 8); for (let k = 0; k < 2; k++) { const q = (S.t * 0.7 + k / 2) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(0, -40 - q * 40, 6 + q * 8, 0, TAU); ctx.fill(); ctx.restore(); } ctx.restore(); }
  placard(ctx, W / 2, 120, 300, ['Automata', 'designed by Liang, credited to others'], PAL.lilac, ease(seg(S.since(2), 3, 4)));
};
function flatBg() {
  return bgOf('ghflat', g => {
    room(g, { ...PAL.ice, bg: '#3a4058', mid: '#2e3448', accent: '#c48a3a' }, { floor: '#4a3a3a' });
    paint(g, cut(rect(W / 2 - 150, 100, 300, 260), 3), '#6a5a4a', 4); g.fillStyle = '#141b3e'; g.fillRect(W / 2 - 134, 116, 268, 228);
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,250,220,0.7)'; g.beginPath(); g.arc(W / 2 - 130 + (i * 89) % 260, 120 + (i * 41) % 200, 1.2, 0, TAU); g.fill(); }
    paint(g, cut(ell(W / 2 + 60, 180, 30, 30, 24), 4), '#f6efd0', 2);
    g.fillStyle = '#6a5a4a'; g.fillRect(W / 2 - 4, 116, 8, 228); g.fillRect(W / 2 - 134, 226, 268, 8);
    mirror(g, cc => { paint(cc, cut(rect(80, 160, 260, 12), 10), '#6a4a3a', 2); for (let b = 0; b < 6; b++) paint(cc, cut(rect(96 + b * 40, 100, 30, 60), 11 + b, 0.5), ['#c48a3a', '#a8443e', '#4f8a72'][b % 3], 1); for (let i = 0; i < 3; i++) { cc.save(); cc.translate(150 + i * 70, 330); paint(cc, P('wallgear' + i, () => star(0, 0, 26, 21, 9, 0)), '#8a7a5a', 2); cc.restore(); } });
  });
}
function bulb(ctx, t) { ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, 70); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 80, 300, 'rgba(255,220,150,A)', 0.3 + 0.03 * Math.sin(t * 17)); ctx.restore(); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2, 80, 12, 0, TAU); ctx.fill(); }
SC.chrome = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 2 ? 1.12 : 1.05, W / 2, 440);
  blit(ctx, flatBg()); bulb(ctx, S.t);
  const reveal = c >= 2 ? 1 : c === 1 ? ease(seg(S.since(1), 1, 3)) : 0;
  person(ctx, W / 2 - 240, 720, 1.2, { look: 'liang', t: S.t, face: 1, eyes: c === 2 ? 'wide' : 'open', smile: c === 4 ? -0.2 : 0, mouth: S.mouth('liang'), brows: c >= 3 ? 'sad' : undefined, blinkSeed: 2 });
  ctx.save(); ctx.globalAlpha = 1 - reveal; person(ctx, W / 2 + 120, 720, 1.2, { look: 'yanCoat', t: S.t, face: -1, eyes: 'down', smile: -0.3, brows: 'sad', blinkSeed: 3 }); ctx.restore();
  if (reveal > 0) {
    ctx.save(); ctx.globalAlpha = reveal; person(ctx, W / 2 + 120, 720, 1.2, { look: 'yanChrome', t: S.t, face: -1, eyes: c === 5 ? 'open' : 'open', smile: c === 5 ? 0.3 : -0.1, mouth: S.mouth('yan'), aL: c === 3 ? 0.9 + Math.sin(S.t * 2) * 0.2 : 0.3, eL: 0.4, blinkSeed: 3 }); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = reveal; glow(ctx, W / 2 + 120, 560, 140, 'rgba(200,220,255,A)', 0.3); ctx.restore();
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha = reveal * (0.5 + 0.5 * Math.sin(S.t * 4 + i * 1.7)); ctx.fillStyle = '#ffffff'; ctx.beginPath(); star(W / 2 + 90 + (i % 2) * 60, 480 + i * 50, 6, 1.6, 4).forEach(([a, b], j) => j ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.fill(); ctx.restore(); }
    // a dropped coat on the floor
    paint(ctx, P('coatfloor', () => cut([[W / 2 + 200, 720], [W / 2 + 330, 712], [W / 2 + 340, 730], [W / 2 + 190, 734]], 4)), '#4a4048', 2);
  }
  if (c === 0) { const k = ease(seg(S.since(0), 0, 1.5)); ctx.fillStyle = '#c48a3a'; ctx.fillRect(W / 2 + 330, 380, 80, 340); placard(ctx, W / 2, 100, 320, ['Wanted', 'by the whole colony'], NIGHT, ease(seg(S.since(0), 3, 4))); }
};
// ---------- Part Five ----------
SC.workshop = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c >= 2 ? 1.1 : 1.04, W / 2, 470);
  blit(ctx, flatBg());
  if (c === 0) {
    bulb(ctx, S.t);
    // a year of evenings: the calendar flips, drawings pinned up, parts laid out on the floor in a perfect grid
    paint(ctx, P('wtable', () => rect(W / 2 - 300, 560, 600, 18)), '#8a5a35', 4);
    for (let i = 0; i < 12; i++) { const x = W / 2 - 270 + (i % 6) * 108, y = 600 + Math.floor(i / 6) * 50; ctx.save(); ctx.translate(x, y); if (i % 3 === 0) { ctx.rotate(S.t * (i % 2 ? 1 : -1)); paint(ctx, P('sgear', () => star(0, 0, 16, 13, 8, 0)), '#c8ccd4', 2); } else paint(ctx, P('plate' + (i % 3), () => rrect(-20, -8, 40, 16, 6)), '#c8ccd4', 2); ctx.restore(); }
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + sd * 330, 220); paint(ctx, P('sketch', () => rect(-60, -46, 120, 92)), '#fbf6ea', 2); mono(ctx, '#2a2a3a', cc => fox(cc, 0, 30, 0.35, { t: 0, face: sd })); ctx.restore(); }
    person(ctx, W / 2 - 160, 720, 1.15, { look: 'liang', t: S.t, sit: true, face: 1, eyes: 'down', smile: 0.3, blinkSeed: 2 });
    person(ctx, W / 2 + 160, 720, 1.15, { look: 'yanChrome', t: S.t, sit: true, face: -1, eyes: 'down', smile: 0.3, blinkSeed: 3 });
    const m = Math.floor(seg(S.since(0), 1, 12) * 11); paint(ctx, P('cal2', () => rect(W / 2 - 40, 250, 80, 90)), '#fbf6ea', 3); textCard(ctx, ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m], W / 2, 290, 22, '#a8443e', 'Jost', 'center', 1, false, 3, '600');
    return;
  }
  tint(ctx, '#0a0e1e', 0.4);
  // the moonlight square on the floor
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(200,215,255,0.35)'; ctx.beginPath(); ctx.moveTo(W / 2 - 134, 344); ctx.lineTo(W / 2 + 134, 344); ctx.lineTo(W / 2 + 230, 730); ctx.lineTo(W / 2 - 230, 730); ctx.fill(); ctx.restore();
  const tr = c === 3 ? ease(seg(S.since(3), 0.5, 6)) : 0;
  if (tr < 1) { ctx.save(); ctx.globalAlpha = 1 - tr; person(ctx, W / 2, 700, 1.2, { look: 'yanChrome', t: S.t, eyes: c === 2 && S.since(2) > 3 ? 'closed' : 'open', lookY: c === 2 ? -1 : 0, smile: 0.3, mouth: c === 2 && S.since(2) > 3 ? 0.6 : 0, aR: c === 2 && S.since(2) < 3 ? 1.3 : 0.3, eR: 1.4, blinkSeed: 3, hold: (cc, B) => { if (c === 2 && S.since(2) < 3) paint(cc, P('coalbowl', () => ell(B.shW + 10, B.shY + 30, 26, 10, 16)), '#1a1a22', 2); } }); ctx.restore(); }
  if (c === 2 && S.since(2) > 3) for (let i = 0; i < 6; i++) { const q = (S.t * 0.6 + i / 6) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.6; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2 + Math.sin(i) * 10, 410 - q * 200, 10 + q * 30, 0, TAU); ctx.fill(); ctx.restore(); }
  if (tr > 0) {
    // silver plates flying and folding
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + tr * 6; const r = Math.sin(tr * Math.PI) * 180; ctx.save(); ctx.globalAlpha = Math.sin(tr * Math.PI); ctx.translate(W / 2 + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.6); ctx.rotate(a * 2); paint(ctx, P('fplate', () => [[-14, -8], [14, -8], [10, 8], [-10, 8]]), '#dfe4ea', 2); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = ease(seg(tr, 0.5, 1)); fox(ctx, W / 2 - 20, 610, 1.8, { t: S.t, chrome: true }); ctx.restore();
  }
  person(ctx, W / 2 - 400, 720, 1.15, { look: 'liang', t: S.t, face: 1, eyes: c === 3 ? 'wide' : 'open', smile: c === 3 ? 0.6 : 0.1, blinkSeed: 2 });
};
SC.release = (ctx, S) => {
  const c = S.cur;
  if (c <= 1) {
    cam(ctx, S, 1.0, 1.06, W / 2, 470);
    blit(ctx, flatBg()); tint(ctx, '#0a0e1e', 0.35);
    fox(ctx, W / 2 + 60, 610, 1.8, { t: S.t, chrome: true, face: -1 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 600, 200, 'rgba(180,220,255,A)', 0.25 + S.mouth('yan') * 0.4); ctx.restore();
    person(ctx, W / 2 - 260, 720, 1.15, { look: 'liang', t: S.t, face: 1, eyes: 'open', smile: 0.6, aR: c === 0 ? 1.0 : 0.3, eR: 0.8, blinkSeed: 2 });
    return;
  }
  if (c <= 3) {
    // the street door; the fox bolts out like lightning, Liang watching with the old sword
    cam(ctx, S, 1.0, 1.05, W / 2, 470);
    blit(ctx, bgOf('ghstreet', g => { sky(g, [[0, '#141b3e'], [1, '#3e4c8c']], 520); mirror(g, cc => { for (let i = 0; i < 4; i++) { const h = 260 + (i % 2) * 80; paint(cc, cut(rect(i * 150, 520 - h, 130, h), 3 + i), '#25305e', 3); for (let k = 0; k < 6; k++) { cc.fillStyle = (i + k) % 3 ? 'rgba(246,224,160,0.7)' : 'rgba(0,0,0,0.2)'; cc.fillRect(i * 150 + 20 + (k % 2) * 56, 520 - h + 20 + Math.floor(k / 2) * 60, 30, 30); } } }); paint(g, cut(rect(W / 2 - 110, 220, 220, 300), 20), '#3a3040', 4); paint(g, cut(rect(-10, 520, W + 20, 240), 21), '#3a3a4a', 4); }));
    ctx.fillStyle = '#f6e0a0'; ctx.fillRect(W / 2 - 90, 240, 180, 280);
    const k = c === 2 ? ease(seg(S.since(2), 3.5, 5)) : c === 3 ? 1 : 0;
    if (k < 1) fox(ctx, lerp(W / 2, W + 200, k), 520 + Math.sin(k * Math.PI) * -120 + 160, 1.2, { t: S.t, chrome: true, run: k > 0 ? 1 : 0, face: 1 });
    if (k > 0 && k < 1) for (let i = 0; i < 8; i++) { ctx.save(); ctx.globalAlpha = (1 - i / 8) * 0.6; ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(W / 2, W + 200, k) - 80 - i * 30, 560 + Math.sin(i) * 10); ctx.lineTo(lerp(W / 2, W + 200, k) - 110 - i * 30, 560 + Math.sin(i + 1) * 10); ctx.stroke(); ctx.restore(); }
    person(ctx, W / 2, 720, 1.25, { look: 'liang', t: S.t, smile: c === 3 ? 0.6 : 0.2, mouth: S.mouth('liang'), lookX: k > 0 ? 1 : 0, eyes: 'open', aR: 0.4, blinkSeed: 2, hold: (cc, B) => { cc.save(); cc.translate(B.shW + 20, B.shY + 120); paint(cc, P('swordDown', () => rect(-4, 0, 8, 150)), '#a8a49c', 2); paint(cc, P('swordH', () => rect(-14, 0, 28, 8)), '#c48a3a', 2); cc.restore(); } });
    return;
  }
  // the Peak at night: a tiny chrome fox racing up the tram tracks, a puff of steam at the top
  cam(ctx, S, 1.0, 1.08, W / 2, 300);
  blit(ctx, peakBg()); tint(ctx, '#141b3e', 0.55);
  paint(ctx, P('ghmoon2', () => ell(W / 2, 60, 34, 34, 30)), '#f6efd0', 2);
  const k = ease(seg(S.since(4), 1, 12)); const y = lerp(560, 110, k), s = lerp(0.5, 0.15, k);
  fox(ctx, W / 2, y, s, { t: S.t, chrome: true, run: 1, face: 1 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, y - 20 * s, 60, 'rgba(180,220,255,A)', 0.6); ctx.restore();
  if (k > 0.95) for (let i = 0; i < 3; i++) { const q = (S.t * 0.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.6; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2, 100 - q * 60, 8 + q * 20, 0, TAU); ctx.fill(); ctx.restore(); }
};
