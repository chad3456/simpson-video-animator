// An Advanced Readers' Picture Book of Comparative Cognition: a bedtime book of alien minds,
// framed as numbered plates in a natural-history museum, between scenes of one family.
'use strict';
Object.assign(LOOKS, {
  ccDad: { body: 'adult', skin: '#f0cfb0', hair: '#5a4030', hairStyle: 'short', top: '#7a9ab0', top2: '#6a8aa0', bottom: '#3a3a44', glasses: true },
  ccMom: { body: 'adult', skin: '#f2d6bc', hair: '#c47a3a', hairStyle: 'long', top: '#e2b24a', top2: '#d0a03a', bottom: '#3a4a6a', h: 0.96 },
  ccMomSuit: { body: 'adult', skin: '#f2d6bc', hair: '#c47a3a', hairStyle: 'bun', top: '#f6f6f2', top2: '#e2e2de', bottom: '#f6f6f2', h: 0.96 },
  ccGirl: { body: 'kid5', skin: '#f2d6bc', hair: '#8a5a3a', hairStyle: 'long', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4' },
  ccGirl3: { body: 'kid5', skin: '#f2d6bc', hair: '#c47a3a', hairStyle: 'long', top: '#f2903a', top2: '#e07a2a', bottom: '#f2903a', h: 0.8 },
  ccGramps: { body: 'adult', skin: '#e9c7a0', hair: '#c4b49a', hairStyle: 'short', top: '#2f6a8a', top2: '#1f5a7a', bottom: '#f2ecdc' },
  ccGran: { body: 'adult', skin: '#f2d6bc', hair: '#e6e0d6', hairStyle: 'bun', top: '#f2d98a', top2: '#e0c470', bottom: '#2f6a8a', skirt: true },
});
function starsBg(key, top = '#1e2648', bot = '#3a3a6a', n = 120) { return bgOf(key, g => { sky(g, [[0, top], [1, bot]]); const r = rng(hashStr(key)); for (let i = 0; i < n; i++) { const s = r() * 2.4 + 0.6; g.fillStyle = ['#f6e0a0', '#fbf6ea', '#bfe6f6', '#f3cbc5'][i % 4]; g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(r() * W, r() * H * 0.8, s, s); } g.globalAlpha = 1; }); }
function frameBorder(ctx, pal, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = pal.deep; ctx.lineWidth = 5; ctx.strokeRect(40, 30, W - 80, H - 60); ctx.lineWidth = 1.5; ctx.strokeRect(52, 42, W - 104, H - 84); ctx.restore(); }
function plateLabel(ctx, txt, pal, a = 1) { textCard(ctx, txt.toUpperCase(), W / 2, 70, 16, pal.deep, 'Jost', 'center', a, false, 8, '600'); }
// ---------- title ----------
SC.title_cc = (ctx, S) => {
  blit(ctx, starsBg('ccstars'));
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'AN  ADVANCED  READERS\u2019', W / 2, 170, 26, '#f6e0a0', 'Jost', 'center', a(0.3), true, 10, '500');
  textCard(ctx, 'Picture Book of', W / 2, 230, 34, '#fbf6ea', 'EBGaramondI', 'center', a(0.8));
  textCard(ctx, 'COMPARATIVE  COGNITION', W / 2, 300, 50, '#f6e0a0', 'Jost', 'center', a(1.3), true, 10, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 360, 24, '#cfdce2', 'EBGaramondI', 'center', a(2.2));
  // a little open book, with a planet rising out of it
  ctx.save(); ctx.globalAlpha = a(2.8); ctx.translate(W / 2, 540);
  paint(ctx, P('bookL', () => [[-200, 0], [0, 20], [0, -90], [-200, -110]]), '#fbf6ea', 3); paint(ctx, P('bookR', () => [[200, 0], [0, 20], [0, -90], [200, -110]]), '#f2ecdc', 3);
  ctx.fillStyle = '#e7a2a4'; ctx.beginPath(); ctx.arc(0, -150 - Math.sin(S.t) * 6, 44, 0, TAU); ctx.fill(); ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -150 - Math.sin(S.t) * 6, 76, 16, -0.2, 0, TAU); ctx.stroke();
  ctx.restore();
};
// ---------- the bedroom frame ----------
function bedroomCC() {
  return bgOf('ccbed', g => {
    room(g, PAL.lilac, { floor: '#a594c4' });
    paint(g, cut(rect(W / 2 - 120, 100, 240, 200), 3), '#fbf6ea', 4); g.fillStyle = '#1e2648'; g.fillRect(W / 2 - 104, 116, 208, 168); const r = rng(5); g.fillStyle = '#f6e0a0'; for (let i = 0; i < 26; i++) g.fillRect(W / 2 - 100 + r() * 200, 120 + r() * 160, 2, 2);
    g.fillStyle = '#f6e0a0'; g.beginPath(); g.arc(W / 2 + 50, 160, 18, 0, TAU); g.fill(); g.fillStyle = '#1e2648'; g.beginPath(); g.arc(W / 2 + 58, 154, 16, 0, TAU); g.fill();
    // star chart on the left, a framed planet on the right
    paint(g, cut(rect(170, 120, 200, 240), 4), '#c48a3a', 3); g.fillStyle = '#25305e'; g.fillRect(182, 132, 176, 216); g.strokeStyle = '#f6e0a0'; g.lineWidth = 1.5; g.beginPath(); for (const [x, y] of [[200, 160], [250, 200], [300, 180], [330, 260], [270, 300], [220, 280]]) g.lineTo(x, y); g.stroke();
    paint(g, cut(rect(W - 370, 120, 200, 240), 5), '#c48a3a', 3); g.fillStyle = '#f6efe0'; g.fillRect(W - 358, 132, 176, 216); g.fillStyle = '#e7a2a4'; g.beginPath(); g.arc(W - 270, 240, 50, 0, TAU); g.fill();
    paint(g, cut(rrect(W / 2 - 250, 390, 500, 40, 12), 10), '#fbf6ea', 4); paint(g, cut(rect(W / 2 - 240, 430, 480, 140), 11), '#b9a6d6', 4);
  });
}
function mermaidLamp(ctx, x, y, t) {
  paint(ctx, P('mlstand', () => rect(x - 50, y, 100, 120)), '#8a5a35', 3);
  paint(ctx, P('mlbody', () => [[x - 10, y], [x + 10, y], [x + 16, y - 50], [x + 4, y - 90], [x - 4, y - 90], [x - 16, y - 50]]), '#4f8a72', 2);
  paint(ctx, P('mltail', () => [[x - 10, y], [x - 30, y - 10], [x - 10, y - 16]]), '#4f8a72', 1);
  ctx.save(); ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(x, y - 110, 16, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y - 110, 200, 'rgba(255,230,170,A)', 0.45 + 0.03 * Math.sin(t * 2)); ctx.restore();
}
SC.bedside = (ctx, S, shot) => {
  const c = S.cur, end = shot.id === 'b2';
  cam(ctx, S, 1.0, end ? 1.12 : 1.05, W / 2, 420);
  blit(ctx, bedroomCC());
  ctx.save(); ctx.translate(W / 2 + 40, 376); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.8, { look: 'ccGirl', t: S.t, eyes: end && c === 2 ? 'closed' : 'open', smile: 0.5, mouth: S.mouth('girl'), shadow: false, blinkSeed: 3 }); ctx.restore();
  paint(ctx, P('ccquilt', () => [[W / 2 - 200, 400], [W / 2 + 240, 400], [W / 2 + 240, 570], [W / 2 - 200, 570]]), '#f2d98a', 4);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = '#e7a2a4'; ctx.beginPath(); ctx.arc(W / 2 - 160 + i * 52, 480 + (i % 2) * 30, 6, 0, TAU); ctx.fill(); }
  mermaidLamp(ctx, W / 2 + 330, 450, S.t);
  person(ctx, W / 2 - 340, 640, 1.25, { look: 'ccDad', t: S.t, sit: true, face: 1, smile: 0.4, mouth: S.mouth('dad'), eyes: 'down', aR: 1.4, eR: 1.6, aL: 1.4, eL: 1.6, blinkSeed: 1, hold: (cc, B) => { cc.save(); cc.translate(0, B.shY + 100); paint(cc, P('dbookL', () => [[-50, 0], [0, 6], [0, -50], [-50, -56]]), '#a8443e', 2); paint(cc, P('dbookR', () => [[50, 0], [0, 6], [0, -50], [50, -56]]), '#a8443e', 2); cc.restore(); } });
  if (!end && c === 1) placard(ctx, W / 2, 330, 300, ['A picture book', 'by her mother'], PAL.lilac, ease(seg(S.since(1), 2, 3)));
  if (end && c === 2) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 0.5, 3)); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2 - 60 + 120, 150, 3, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 + 60, 150, 30, 'rgba(255,240,180,A)', 0.8); ctx.restore(); }
};
// ---------- Plate One ----------
SC.telos = (ctx, S) => {
  const c = S.cur, pal = PAL.yellow;
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); frameBorder(ctx, pal); plateLabel(ctx, 'Plate I · Telosian, adult, life-size', pal);
  cam(ctx, S, 1.0, 1.04, W / 2, 380);
  // the potato planet behind, and the long segmented creature walking across it
  paint(ctx, P('potato', () => { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.push([W / 2 + Math.cos(a) * (520 + Math.sin(a * 3) * 30), 900 + Math.sin(a) * (420 + Math.cos(a * 2) * 20)]); } return p; }), '#c4a46a', 4);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(120,90,50,0.3)'; ctx.beginPath(); ctx.ellipse(W / 2 - 400 + i * 100, 560 + (i % 3) * 20, 26, 8, 0, 0, TAU); ctx.fill(); }
  const n = 9, grow = c === 2 ? seg(S.since(2), 2, 6) : c > 2 ? 1 : 0;
  const x0 = W / 2 - 340 + (c >= 2 ? grow * 70 : 0);
  for (let i = 0; i < n + 1; i++) {
    let a = 1, x = x0 + i * 70; if (i === n) a = grow; if (i === 0) a = 1 - grow;
    if (a <= 0) continue;
    const y = 430 + Math.sin(S.t * 3 + i * 0.6) * 6;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + (i === 0 ? grow * 60 : 0)); ctx.rotate(i === 0 ? grow * 0.6 : 0);
    paint(ctx, P('tseg', () => ell(0, 0, 38, 46, 24)), i % 2 ? '#7a9a5a' : '#8aaa6a', 3);
    ctx.strokeStyle = '#3a4a2a'; ctx.lineWidth = 1.5; for (let h = -2; h <= 2; h++) { ctx.beginPath(); ctx.moveTo(h * 8, -44); ctx.lineTo(h * 10, -60 - Math.sin(S.t * 4 + i + h) * 3); ctx.stroke(); }
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 14, 40); ctx.lineTo(sd * 18, 80 + Math.sin(S.t * 8 + i + sd) * 6); ctx.stroke(); ctx.fillStyle = '#a8443e'; ctx.beginPath(); ctx.arc(sd * 18, 82 + Math.sin(S.t * 8 + i + sd) * 6, 4, 0, TAU); ctx.fill(); }
    // each segment carries a year of memories, drawn as a tiny picture
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-16, -14, 32, 24); ctx.fillStyle = ['#e7a2a4', '#bfe6f6', '#f6e0a0', '#9fcab0'][i % 4]; ctx.fillRect(-12, -10, 24, 16);
    ctx.restore();
  }
  // the head, at the front, with its many-faceted eye
  const hx = x0 + (n - 1 + grow) * 70 + 76;
  ctx.save(); ctx.translate(hx, 420 + Math.sin(S.t * 3) * 6); paint(ctx, P('thead', () => ell(0, 0, 44, 50, 24)), '#6a8a4a', 3); ctx.fillStyle = '#bfe6f6'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(10 + (i % 3) * 10, -12 + Math.floor(i / 3) * 12, 5, 0, TAU); ctx.fill(); } ctx.restore();
  if (c === 1) { const k = ease(seg(S.since(1), 2, 4)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 200); paint(ctx, P('tzoom', () => ell(0, 0, 110, 110, 30)), '#fbf6ea', 3); ctx.fillStyle = '#e7a2a4'; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.fill(); textCard(ctx, 'every word, forever', 0, 6, 18, '#5a2a34', 'EBGaramondI', 'center', 1); ctx.restore(); }
  if (c === 2) { placard(ctx, x0 + (n) * 70, 300, 160, ['new year'], pal, ease(seg(S.since(2), 5, 6))); placard(ctx, x0, 300, 160, ['old year'], pal, ease(seg(S.since(2), 5, 6))); }
};
SC.chocolate = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  blit(ctx, bgOf('cckitchen', g => { room(g, PAL.salmon, { floor: '#c98a7a' }); paint(g, cut(rect(W / 2 - 150, 90, 300, 220), 3), '#fbf6ea', 4); g.fillStyle = '#f6e8c0'; g.fillRect(W / 2 - 134, 106, 268, 188); mirror(g, cc => paint(cc, cut(rect(160, 120, 200, 260), 4), '#9fcab0', 3)); paint(g, cut(rect(W / 2 - 300, 470, 600, 22), 5), '#8a5a35', 3); }));
  // a shaft of afternoon sun from the window
  ctx.save(); ctx.globalCompositeOperation = 'screen'; lightBeam(ctx, W / 2, 200, W / 2 - 160, 520, 240, 300, 0.25); ctx.restore();
  // the high chair dead centre, the baby in it, the parents either side
  paint(ctx, P('hchair', () => rect(W / 2 - 60, 420, 120, 30)), '#fbf6ea', 3); for (const sd of [-1, 1]) paint(ctx, P('hcl' + sd, () => rect(W / 2 + sd * 50 - 5, 450, 10, 190)), '#fbf6ea', 2);
  const k = c === 2 ? S.since(2) : 0;
  person(ctx, W / 2, 450, 0.75, { look: 'ccGirl', t: S.t, smile: c === 2 ? (k < 2 ? -0.2 : 1) : 0.3, eyes: c === 2 && k < 1.5 ? 'wide' : c === 2 && k > 2.5 ? 'closed' : 'open', shadow: false, h: 0.7, blinkSeed: 3 });
  person(ctx, W / 2 - 180, 640, 1.2, { look: 'ccMom', t: S.t, face: 1, smile: 0.8, mouth: S.mouth('mom'), lookX: 1, aR: c <= 1 ? 1.8 : 0.4, eR: 0.3, blinkSeed: 2, hold: (cc, B) => { if (c <= 1) { cc.fillStyle = '#5a3020'; cc.fillRect(B.shW + 30, B.shY - 60, 20, 12); } } });
  person(ctx, W / 2 + 200, 640, 1.25, { look: 'ccDad', t: S.t, face: -1, smile: c >= 2 ? 1 : 0.5, eyes: c === 2 ? 'closed' : 'open', lookX: -1, blinkSeed: 1 });
  if (c === 3) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const a = 0.6 + 0.3 * Math.sin(S.t * 3); glow(ctx, W / 2 - 120, 400, 60, 'rgba(255,240,180,A)', a); ctx.restore(); sparkle(ctx, W / 2 - 120, 400, S.t, 8, 50); tint(ctx, '#f6e0c4', 0.25 * ease(seg(S.since(3), 3, 6))); }
  if (c === 1) placard(ctx, W / 2, 140, 320, ['Theobroma', 'food of the gods'], PAL.salmon, ease(seg(S.since(1), 2, 3)));
};
// ---------- Plate Two ----------
function esop(ctx, x, y, r, col, t, seed) {
  ctx.save(); ctx.translate(x, y);
  ctx.globalAlpha = 0.55; ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; const rr = r * (1 + 0.06 * Math.sin(a * 5 + t * 2 + seed)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(rr, 0); } ctx.fill();
  ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; ctx.stroke();
  // coiled memory-proteins inside, like little springs
  ctx.globalAlpha = 0.8; ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let i = 0; i < 30; i++) { const q = i / 30; const px = Math.cos(k * 1.6 + seed) * r * 0.4 + Math.cos(q * 20 + t) * 8, py = Math.sin(k * 1.6 + seed) * r * 0.4 + (q - 0.5) * r * 0.5; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  ctx.restore();
}
SC.esoptron = (ctx, S) => {
  const c = S.cur, pal = PAL.mint;
  ctx.fillStyle = '#1e4a52'; ctx.fillRect(0, 0, W, H);
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(120,220,200,0.3)'); gr.addColorStop(1, 'rgba(20,40,60,0.2)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  frameBorder(ctx, { deep: '#9fcab0' }); plateLabel(ctx, 'Plate II · Esoptrons, a pair', { deep: '#cfe6d4' });
  for (let i = 0; i < 30; i++) { const y = (H - ((S.t * 20 + i * 47) % H)); ctx.fillStyle = 'rgba(220,255,240,0.4)'; ctx.beginPath(); ctx.arc((i * 131) % W, y, 2 + (i % 3), 0, TAU); ctx.fill(); }
  const join = c === 0 ? 0 : c === 1 ? ease(seg(S.since(1), 0, 4)) : 1 - ease(seg(S.since(2), 4, 9)) * 1;
  const gap = lerp(380, 150, join);
  const colA = c === 2 && S.since(2) > 3 ? '#b9a6d6' : '#f2b48a', colB = c === 2 && S.since(2) > 3 ? '#b9a6d6' : '#6ad0b8';
  esop(ctx, W / 2 - gap, 360 + Math.sin(S.t) * 20, 140, colA, S.t, 1);
  esop(ctx, W / 2 + gap, 360 + Math.sin(S.t + 1) * 20, 140, colB, S.t, 2);
  if (join > 0.6 && (c === 1 || (c === 2 && S.since(2) < 5))) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(W / 2 - gap + 100, 340, (gap - 100) * 2, 40); ctx.restore(); for (let i = 0; i < 5; i++) { const q = (S.t * 0.6 + i / 5) % 1; ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, lerp(W / 2 - gap + 100, W / 2 + gap - 100, i % 2 ? q : 1 - q), 360, 14, i % 2 ? 'rgba(255,200,150,A)' : 'rgba(150,255,220,A)', 0.8); ctx.restore(); } }
  if (c === 1) { textCard(ctx, 'joy × 2', W / 2, 200, 26, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(1), 5, 6))); textCard(ctx, 'sorrow ÷ 2', W / 2, 540, 26, '#cfe6d4', 'EBGaramondI', 'center', ease(seg(S.since(1), 7, 8))); }
  if (c === 0) placard(ctx, W / 2, 580, 260, ['Esoptron', 'about the size of a whale'], pal, ease(seg(S.since(0), 2, 3)));
};
SC.campfire = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('cccamp', g => { sky(g, [[0, '#141a3a'], [1, '#3a3a6a']]); const r = rng(11); for (let i = 0; i < 260; i++) { const s = r() * 2.4 + 0.5; g.fillStyle = ['#f6e0a0', '#fbf6ea', '#bfe6f6', '#f3cbc5'][i % 4]; g.fillRect(r() * W, r() * 420, s, s); } g.save(); g.globalAlpha = 0.18; g.fillStyle = '#cfdce2'; g.beginPath(); g.ellipse(W / 2, 200, 700, 60, -0.15, 0, TAU); g.fill(); g.restore(); mirror(g, cc => { paint(cc, cut([[0, 520], [260, 300], [460, 520]], 3), '#2a3048', 4); for (let i = 0; i < 4; i++) paint(cc, cut([[60 + i * 70, 560], [90 + i * 70, 440], [120 + i * 70, 560]], 10 + i), '#1e3a2a', 3); }); paint(g, cut(rect(-10, 540, W + 20, 200), 4), '#2f4a3a', 4); }));
  // the campfire dead centre, flickering, two campers either side
  const fl = Math.sin(S.t * 9) * 0.15 + Math.sin(S.t * 13) * 0.1;
  paint(ctx, P('logs', () => [[W / 2 - 50, 600], [W / 2 + 50, 590], [W / 2 + 54, 604], [W / 2 - 46, 614]]), '#5a3a2a', 2);
  ctx.save(); ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.moveTo(W / 2 - 34, 600); ctx.quadraticCurveTo(W / 2, 520 - fl * 60, W / 2 + 34, 600); ctx.fill(); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.moveTo(W / 2 - 16, 600); ctx.quadraticCurveTo(W / 2, 555 - fl * 40, W / 2 + 16, 600); ctx.fill(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 570, 260, 'rgba(255,170,90,A)', 0.4 + fl * 0.2); ctx.restore();
  person(ctx, W / 2 - 200, 650, 1.2, { look: 'ccDad', t: S.t, sit: true, face: 1, smile: 0.5, mouth: S.mouth('dad'), lookX: c >= 2 ? 1 : 0, blinkSeed: 1, hold: (cc, B) => { if (c === 0) { cc.strokeStyle = '#6a3a2a'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(B.shW, B.shY + 60); cc.lineTo(B.shW + 90, B.shY + 20); cc.stroke(); cc.fillStyle = '#a8443e'; cc.fillRect(B.shW + 80, B.shY + 12, 20, 8); } } });
  person(ctx, W / 2 + 200, 650, 1.15, { look: 'ccMom', t: S.t, sit: true, face: -1, smile: 0.6, mouth: S.mouth('mom'), aL: c === 2 ? 2.6 : 0.4, eL: 0.2, lookX: c === 2 ? 0 : -1, blinkSeed: 2 });
  if (c === 2) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(2), 2, 3)); ctx.strokeStyle = '#f6e0a0'; ctx.setLineDash([4, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 + 230, 330); ctx.lineTo(W / 2 + 420, 90); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); textCard(ctx, 'out there', W / 2 + 440, 80, 22, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(2), 3, 4))); }
  if (c === 1) placard(ctx, W / 2, 110, 320, ['The Rocky Mountains', 'a summer night'], PAL.ice, ease(seg(S.since(1), 1, 2)));
};
SC.boat = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#bfe6f6'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  ctx.save(); ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(W / 2, 140, 46, 0, TAU); ctx.fill(); ctx.restore();
  const sink = c === 0 ? seg(S.since(0), 3, 9) : 1;
  // the sailboat, perfectly side-on, slowly settling into the paper waves
  if (c <= 1) { ctx.save(); ctx.translate(W / 2, 400 + sink * 120); ctx.rotate(sink * 0.25); paint(ctx, P('bhull', () => [[-200, 0], [200, 0], [160, 60], [-160, 60]]), '#fbf6ea', 4); paint(ctx, P('bstripe', () => rect(-180, 14, 360, 10)), '#a8443e', 1); paint(ctx, P('bmast', () => rect(-4, -240, 8, 240)), '#8a5a35', 2); paint(ctx, P('bsail', () => [[8, -230], [8, -10], [150, -14]]), '#f2ecdc', 3); paint(ctx, P('bsail2', () => [[-8, -200], [-8, -10], [-110, -14]]), '#e7a2a4', 3); ctx.restore(); }
  // the family in life jackets, bobbing in a row
  const bob = i => Math.sin(S.t * 1.8 + i) * 6;
  if (c >= 0 && sink > 0.4) { const fam = [['ccGramps', -140, 1.0], ['ccGran', 0, 0.95], ['ccGirl3', 120, 0.7]]; fam.forEach(([lk, dx, s], i) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 470 + bob(i)); ctx.clip(); person(ctx, W / 2 + dx + (c === 0 ? 0 : -100), 600 + bob(i), s, { look: lk, t: S.t, smile: lk === 'ccGirl3' ? (c === 2 ? 0.6 : 0) : 0.2, eyes: 'open', shadow: false, aR: lk === 'ccGran' && c === 1 ? 1.4 : 0.3, eR: 1.6, blinkSeed: 80 + i }); ctx.restore(); ctx.fillStyle = '#f2903a'; ctx.fillRect(W / 2 + dx + (c === 0 ? 0 : -100) - 30 * s, 600 + bob(i) - 220 * s, 60 * s, 60 * s); }); }
  for (let i = 0; i < 5; i++) { ctx.fillStyle = shade('#4a7a9a', i * 0.08); ctx.beginPath(); ctx.moveTo(0, 470 + i * 50); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 470 + i * 50 + Math.sin(x * 0.02 + S.t * 1.5 + i) * 10); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
  if (c === 1) { const k = seg(S.since(1), 4, 9); ctx.save(); ctx.translate(lerp(W + 100, W / 2 + 200, k), 160); paint(ctx, P('plane', () => [[-60, 0], [60, -6], [70, 4], [-50, 12]]), '#fbf6ea', 2); paint(ctx, P('pwing', () => [[-10, 0], [20, -40], [30, 0]]), '#a8443e', 2); ctx.restore(); }
  if (c === 0) placard(ctx, W / 2, 100, 300, ['The Pacific', 'her very first memory'], PAL.ice, ease(seg(S.since(0), 1, 2)));
  if (c >= 2) { const a = c === 3 ? 1 - ease(seg(S.since(3), 0, 3)) : 1; ctx.save(); ctx.globalAlpha = 1 - a; blit(ctx, starsBg('ccearth', '#141a3a', '#25305e', 160)); ctx.fillStyle = '#5a7ac8'; ctx.beginPath(); ctx.arc(W / 2, 380, 120, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fb090'; ctx.beginPath(); ctx.ellipse(W / 2 - 30, 350, 50, 30, 0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(W / 2 + 50, 420, 34, 24, -0.4, 0, TAU); ctx.fill(); ctx.save(); ctx.translate(W / 2, 255); paint(ctx, P('ebsail', () => [[0, -60], [0, 0], [40, -6]]), '#fbf6ea', 2); ctx.restore(); ctx.restore(); }
  if (c === 2 && S.since(2) > 6) { ctx.save(); ctx.globalAlpha = 1; blit(ctx, starsBg('ccearth', '#141a3a', '#25305e', 160)); ctx.fillStyle = '#5a7ac8'; ctx.beginPath(); ctx.arc(W / 2, 380, 120, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fb090'; ctx.beginPath(); ctx.ellipse(W / 2 - 30, 350, 50, 30, 0.4, 0, TAU); ctx.fill(); ctx.translate(W / 2, 260); paint(ctx, P('ebsail', () => [[0, -60], [0, 0], [40, -6]]), '#fbf6ea', 2); ctx.restore(); textCard(ctx, 'a boat in space', W / 2, 560, 26, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(2), 6.5, 7.5))); }
  if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 0, 3)); blit(ctx, starsBg('cccamp2', '#141a3a', '#3a3a6a', 260)); person(ctx, W / 2 - 80, 640, 1.2, { look: 'ccDad', t: S.t, face: 1, smile: 0.6, lookX: 1, blinkSeed: 1 }); person(ctx, W / 2 + 80, 640, 1.15, { look: 'ccMom', t: S.t, face: -1, smile: 0.7, eyes: 'closed', blinkSeed: 2 }); ctx.restore(); }
};
// ---------- Plate Three ----------
SC.ticktock = (ctx, S) => {
  const c = S.cur, pal = PAL.salmon;
  if (c === 0 || c === 3) {
    // the surface: bare rock covered in giant coloured spirals, seen from above, and a steam plume
    ctx.fillStyle = '#8a7a6a'; ctx.fillRect(0, 0, W, H); frameBorder(ctx, { deep: '#f6e0a0' }); plateLabel(ctx, c === 0 ? 'Plate III · the surface of the Tick-Tock world' : 'Plate III · what the last generation left', { deep: '#f6e0a0' });
    cam(ctx, S, 1.0, 1.06, W / 2, 380);
    const cols = ['#e7a2a4', '#f2d98a', '#6ad0b8', '#b9a6d6', '#f2903a'];
    for (let k = 0; k < 6; k++) { const cx = W / 2 - 420 + (k % 3) * 420, cy = 220 + Math.floor(k / 3) * 280; ctx.strokeStyle = cols[k % 5]; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i < 120; i++) { const a = i * 0.18, r = i * 1.2; const px = cx + Math.cos(a + k) * r, py = cy + Math.sin(a + k) * r * 0.7; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    if (c === 3) { const a = ease(seg(S.since(3), 4, 7)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e7a2a4'; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 80; i++) { const aa = i * 0.2, r = i * 1.1; ctx.lineTo(W / 2 + Math.cos(aa) * r, 380 + Math.sin(aa) * r * 0.7); } ctx.stroke(); ctx.restore(); textCard(ctx, 'new', W / 2, 300, 22, '#fbf6ea', 'EBGaramondI', 'center', a); }
    const pl = c === 0 ? seg(S.since(0), 6, 9) : 0; if (pl > 0) { ctx.save(); for (let i = 0; i < 14; i++) { const q = (pl * 1.4 + i / 14) % 1; ctx.globalAlpha = (1 - q) * 0.7 * Math.min(1, pl * 3); ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2 + Math.sin(i * 2) * 30 * q, 380 - q * 320, 20 + q * 50, 0, TAU); ctx.fill(); } ctx.restore(); }
    return;
  }
  // underground: a cave of water, and atoms sparking and sending little neutron ships to each other
  ctx.fillStyle = '#1e1626'; ctx.fillRect(0, 0, W, H); frameBorder(ctx, { deep: '#f2903a' }); plateLabel(ctx, 'Plate III · a Tick-Tock, thinking', { deep: '#f2b48a' });
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  paint(ctx, P('cave', () => ell(W / 2, 380, 500, 240, 40)), '#2a4a6a', 4);
  const boil = c === 2 ? seg(S.since(2), 0, 6) : 0;
  ctx.save(); ctx.globalAlpha = 1 - boil * 0.9; ctx.fillStyle = 'rgba(80,150,200,0.5)'; ctx.beginPath(); ctx.ellipse(W / 2, 380 + boil * 100, 480, 220 * (1 - boil * 0.5), 0, 0, TAU); ctx.fill(); ctx.restore();
  const atoms = []; const r = rng(31); for (let i = 0; i < 22; i++) atoms.push([W / 2 + (r() - 0.5) * 860, 380 + (r() - 0.5) * 380]);
  const act = (1 - boil) * (c === 2 ? 1.6 : 1);
  atoms.forEach(([x, y], i) => { const fl = 0.5 + 0.5 * Math.sin(S.t * (2 + i % 5) + i); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y, 26, i % 3 ? 'rgba(120,255,160,A)' : 'rgba(255,200,120,A)', fl * act * 0.9); ctx.restore(); ctx.fillStyle = '#f6e0a0'; ctx.globalAlpha = 0.3 + 0.7 * act; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; });
  for (let i = 0; i < 12; i++) { const a = atoms[i], b = atoms[(i * 7 + 3) % atoms.length]; const q = (S.t * 0.5 + i / 12) % 1; ctx.save(); ctx.globalAlpha = act; ctx.translate(lerp(a[0], b[0], q), lerp(a[1], b[1], q)); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.fill(); ctx.restore(); }
  if (c === 1) placard(ctx, W / 2, 620, 300, ['a thought', 'one atom, splitting'], pal, ease(seg(S.since(1), 3, 4)));
  if (boil > 0) for (let i = 0; i < 10; i++) { const q = (S.t * 0.8 + i / 10) % 1; ctx.fillStyle = 'rgba(240,250,255,0.6)'; ctx.beginPath(); ctx.arc(W / 2 - 300 + i * 60, 520 - q * 380, 6 + q * 8, 0, TAU); ctx.fill(); }
};
function livingCC() { return bgOf('ccliving', g => { room(g, PAL.ice, { floor: '#8ab4c8' }); paint(g, cut(rect(W / 2 - 140, 100, 280, 200), 3), '#fbf6ea', 4); g.fillStyle = '#bfe6f6'; g.fillRect(W / 2 - 124, 116, 248, 168); mirror(g, cc => { paint(cc, cut(rect(180, 120, 160, 300), 4), '#8a5a35', 3); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { cc.fillStyle = ['#a8443e', '#4f8a72', '#f2d98a', '#5a7ac8'][(i + j) % 4]; cc.fillRect(190 + j * 28, 135 + i * 95, 22, 80); } }); }); }
SC.lens = (ctx, S) => {
  const c = S.cur;
  if (c === 1 || c === 2) {
    // a blackboard diagram: the Sun as a magnifying glass, with rays bent to a point
    ctx.fillStyle = '#2f4a3a'; ctx.fillRect(0, 0, W, H); frameBorder(ctx, { deep: '#f6efe0' }); plateLabel(ctx, c === 1 ? 'a magnifying glass, and the Sun' : 'the Focal Point, 550 times as far as the Earth', { deep: '#f6efe0' });
    cam(ctx, S, 1.0, 1.04);
    const k = ease(seg(S.since(c), 0.5, 3));
    ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(360, 360, 70, 0, TAU); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 360, 360, 140, 'rgba(255,230,150,A)', 0.4); ctx.restore();
    ctx.strokeStyle = 'rgba(246,239,224,0.85)'; ctx.lineWidth = 2;
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const yy = 360 + sd * (80 + j * 30); ctx.beginPath(); ctx.moveTo(60, yy); ctx.lineTo(360, yy); ctx.lineTo(lerp(360, W - 220, k), lerp(yy, 360, k)); ctx.stroke(); }
    if (c === 1) { textCard(ctx, 'a whisper from far away', 140, 200, 18, '#f6efe0', 'EBGaramondI', 'center', 1); }
    if (c === 2) { const a = ease(seg(S.since(2), 2, 3)); ctx.save(); ctx.globalAlpha = a; ctx.translate(W - 210, 360); paint(ctx, P('dish', () => [[-30, -60], [10, 0], [-30, 60], [-10, 0]]), '#fbf6ea', 2); ctx.restore(); textCard(ctx, 'FOCAL  POINT', W - 210, 460, 20, '#f6e0a0', 'Jost', 'center', a, false, 6, '600'); }
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, livingCC());
  person(ctx, W / 2 - 160, 640, 1.2, { look: 'ccMom', t: S.t, face: 1, smile: c === 4 ? 0.4 : 0.9, mouth: S.mouth('mom'), aR: 1.8, eR: 0.4, lookX: 1, blinkSeed: 2, hold: (cc, B) => paint(cc, P('lenspack', () => rect(B.shW + 10, B.shY - 30, 50, 66)), '#fbf6ea', 2) });
  person(ctx, W / 2 + 160, 640, 1.25, { look: 'ccDad', t: S.t, face: -1, smile: c === 3 ? -0.4 : 0.2, brows: c >= 3 ? 'sad' : null, mouth: S.mouth('dad'), lookX: -1, blinkSeed: 1 });
  person(ctx, W / 2 + 20, 640, 0.75, { look: 'ccGirl', t: S.t, face: 0, smile: 0.4, lookX: c === 4 ? -1 : 1, blinkSeed: 3 });
  if (c === 0) placard(ctx, W / 2, 360, 280, ['LENS Program', 'orientation packet'], PAL.ice, ease(seg(S.since(0), 1, 2)));
  if (c === 3) placard(ctx, W / 2, 360, 280, ['one hundred years', 'one way'], PAL.ice, ease(seg(S.since(3), 1, 2)));
};
// ---------- Plate Four ----------
SC.thereal = (ctx, S) => {
  const c = S.cur;
  blit(ctx, starsBg('ccthereal', '#0e1226', '#1e2648', 200));
  frameBorder(ctx, { deep: '#a9cfe0' }); plateLabel(ctx, 'Plate IV · a Thereal ark, cut away', { deep: '#d6e9f2' });
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  if (c === 0) { const k = seg(S.since(0), 0, 5); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 160, 380, 120 + k * 260, 'rgba(255,150,90,A)', 0.5 * Math.sin(k * Math.PI) + 0.2); ctx.restore(); ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.arc(160, 380, 60, 0, TAU); ctx.fill(); }
  // the ark: a long, cut-away ship, with little rooms full of children, in a row
  const dx = c === 0 ? lerp(-300, 0, ease(seg(S.since(0), 2, 7))) : 0;
  ctx.save(); ctx.translate(W / 2 + dx, 380);
  if (c >= 1) { ctx.strokeStyle = 'rgba(200,230,255,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const y = -150 + i * 44; ctx.beginPath(); ctx.moveTo(-W, y); ctx.lineTo(-460 - ((S.t * 600 + i * 90) % 400), y); ctx.stroke(); } }
  paint(ctx, P('ark', () => [[-440, -110], [380, -110], [480, 0], [380, 110], [-440, 110]]), '#cfdce2', 4);
  for (let i = 0; i < 5; i++) { const x = -390 + i * 150; paint(ctx, P('arkroom' + i, () => rect(x, -80, 130, 160)), ['#f3cbc5', '#cfe6d4', '#f6e8c0', '#ddd0ea', '#d6e9f2'][i], 2); ctx.save(); ctx.beginPath(); ctx.rect(x, -80, 130, 160); ctx.clip(); person(ctx, x + 65, 80, 0.55, { look: ['kidA', 'kidB', 'kidC', 'ccGirl', 'kidA'][i], t: c === 1 ? S.t * 0.15 : S.t, smile: 0.4, shadow: false, blinkSeed: 90 + i }); ctx.restore(); }
  paint(ctx, P('arkflame', () => [[-440, -50], [-520, 0], [-440, 50]]), '#f2903a', 2);
  ctx.restore();
  if (c === 1) { const sl = Math.sin(S.t * 0.2); textCard(ctx, '— time, nearly stopped —', W / 2, 560, 22, '#d6e9f2', 'EBGaramondI', 'center', ease(seg(S.since(1), 4, 5))); }
  if (c === 2) placard(ctx, W / 2, 600, 300, ['All parents make choices', 'for their children'], PAL.ice, ease(seg(S.since(2), 6, 7)));
};
SC.deck = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c <= 1) {
    blit(ctx, livingCC());
    person(ctx, W / 2 - 200, 640, 1.2, { look: 'ccMom', t: S.t, face: 1, smile: 0.3, mouth: S.mouth('mom'), lookX: 1, aR: c === 1 ? 1.6 : 0.3, eR: c === 1 ? 2.2 : 0.3, blinkSeed: 2 });
    person(ctx, W / 2 + 200, 640, 1.25, { look: 'ccDad', t: S.t, face: -1, smile: -0.3, brows: 'sad', mouth: S.mouth('dad'), lookX: -1, blinkSeed: 1 });
    return;
  }
  // the back deck under the stars, the family in a row, the cake on a little table
  blit(ctx, bgOf('ccdeck', g => { sky(g, [[0, '#141a3a'], [1, '#3a3a6a']]); const r = rng(14); for (let i = 0; i < 200; i++) { g.fillStyle = ['#f6e0a0', '#fbf6ea', '#bfe6f6'][i % 3]; g.fillRect(r() * W, r() * 420, r() * 2 + 0.6, r() * 2 + 0.6); } paint(g, cut(rect(-10, 520, W + 20, 40), 2), '#8a5a35', 3); for (let i = 0; i < 16; i++) paint(g, cut(rect(i * 84, 440, 10, 80), 3 + i), '#a8703a', 2); paint(g, cut(rect(-10, 440, W + 20, 10), 30), '#a8703a', 2); paint(g, cut(rect(-10, 560, W + 20, 200), 31), '#6a4a32', 3); }));
  paint(ctx, P('cakeT', () => rect(W / 2 - 60, 540, 120, 12)), '#fbf6ea', 2); paint(ctx, P('cake', () => rect(W / 2 - 40, 500, 80, 40)), '#5a3020', 3); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#fbf6ea'; ctx.fillRect(W / 2 - 30 + i * 14, 484, 4, 16); ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.arc(W / 2 - 28 + i * 14, 480 + Math.sin(S.t * 9 + i) * 1, 3, 0, TAU); ctx.fill(); }
  const sad = c >= 5;
  person(ctx, W / 2 - 260, 660, 1.15, { look: 'ccMom', t: S.t, face: 1, smile: sad ? -0.2 : 0.4, mouth: S.mouth('mom'), tear: sad ? 0.7 : 0, lookX: 1, aR: c === 7 ? 1.4 : 0.3, eR: 1.2, blinkSeed: 2 });
  person(ctx, W / 2 + 260, 660, 1.2, { look: 'ccDad', t: S.t, face: -1, smile: sad ? -0.3 : 0.3, mouth: S.mouth('dad'), tear: c === 6 ? 0.6 : 0, lookX: -1, blinkSeed: 1 });
  person(ctx, W / 2 - 120, 660, 1.0, { look: 'ccGirl', t: S.t, face: 1, smile: c === 5 ? -0.5 : 0.4, mouth: S.mouth('girl'), brows: c === 5 ? 'sad' : null, tear: c >= 5 ? 0.6 : 0, lookX: c === 3 ? -1 : 0, blinkSeed: 3 });
  if (c === 2) placard(ctx, W / 2, 380, 220, ['teo-broom'], PAL.yellow, ease(seg(S.since(2), 6, 7)));
  if (c === 4) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(4), 1, 2)) * 0.6; ctx.translate(W / 2, 180); paint(ctx, P('raft', () => [[-60, 0], [60, 0], [50, 16], [-50, 16]]), '#c48a5a', 2); paint(ctx, P('raftsail', () => [[0, -60], [0, 0], [40, -6]]), '#fbf6ea', 2); ctx.restore(); }
  if (c === 7) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 180, 480, 90, 'rgba(255,200,200,A)', 0.4 * ease(seg(S.since(7), 0, 1.5))); ctx.restore(); }
};
SC.focal = (ctx, S) => {
  const c = S.cur;
  blit(ctx, starsBg('ccfocal', '#0e1226', '#1e2648', 220));
  frameBorder(ctx, { deep: '#f6e0a0' }); plateLabel(ctx, c === 0 ? 'Focal Point, far past Pluto' : 'the last part of the message', { deep: '#f6e0a0' });
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  ctx.fillStyle = '#f6e0a0'; ctx.beginPath(); ctx.arc(80, 380, 6, 0, TAU); ctx.fill(); textCard(ctx, 'the Sun', 80, 410, 14, '#f6e0a0', 'EBGaramondI', 'center', 0.8);
  // the ship, with a cut-away window onto one sleeping pod
  ctx.save(); ctx.translate(W / 2 + 80, 360);
  paint(ctx, P('fship', () => [[-260, -60], [200, -60], [260, 0], [200, 60], [-260, 60]]), '#cfdce2', 4);
  ctx.save(); ctx.translate(320, 0); ctx.rotate(Math.sin(S.t * 0.3) * 0.05); paint(ctx, P('fdish', () => [[-20, -120], [40, 0], [-20, 120], [10, 0]]), '#fbf6ea', 3); ctx.restore();
  paint(ctx, P('fpod', () => rrect(-200, -40, 260, 80, 36)), '#a9cfe0', 2); ctx.save(); ctx.beginPath(); ctx.roundRect(-196, -36, 252, 72, 32); ctx.clip(); ctx.translate(-160, 0); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.6, { look: 'ccMomSuit', t: S.t, eyes: 'closed', smile: 0.2, shadow: false, blinkSeed: 2 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#e6f6ff'; ctx.fillRect(-196, -36, 252, 20); ctx.restore();
  ctx.restore();
  if (c === 1) {
    // the message flies outward as a string of tiny cut-paper pictures
    const items = ['whale', 'fire', 'dog', 'girl']; const n = Math.min(items.length, Math.floor(seg(S.since(1), 4, 12) * 5));
    for (let i = 0; i < n; i++) { const q = ((S.t * 0.08 + i * 0.22) % 1); const x = lerp(W / 2 + 360, W - 80, q), y = 160 + i * 70; ctx.save(); ctx.translate(W / 2 - 390 + i * 260, 520); paint(ctx, P('mcard' + i, () => rect(-80, -50, 160, 100)), '#fbf6ea', 2); 
      if (i === 0) { ctx.fillStyle = '#5a7ac8'; ctx.beginPath(); ctx.ellipse(0, 6, 46, 18, -0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(40, -10); ctx.lineTo(60, -30); ctx.lineTo(62, -4); ctx.fill(); }
      if (i === 1) { ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.moveTo(-24, 30); ctx.quadraticCurveTo(0, -40 + Math.sin(S.t * 9) * 6, 24, 30); ctx.fill(); }
      if (i === 2) { ctx.fillStyle = '#a8443e'; ctx.fillRect(-40, -6, 80, 14); ctx.fillStyle = '#6a3a2a'; ctx.fillRect(-46, 6, 92, 4); }
      if (i === 3) { ctx.beginPath(); ctx.rect(-78, -48, 156, 96); ctx.clip(); person(ctx, 0, 140, 0.7, { look: 'ccGirl', t: S.t, smile: 1, eyes: 'closed', shadow: false }); }
      ctx.restore(); }
  }
};
