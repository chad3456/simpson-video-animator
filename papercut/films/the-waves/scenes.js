// The Waves: a generation ship, a choice about growing up, and the stories a mother tells.
// The myths are staged as a flat paper theatre; the ship as a cut-away dollhouse of decks.
'use strict';
Object.assign(LOOKS, {
  maggie: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'long', top: '#5a8ab0', top2: '#4a7aa0', bottom: '#2f3a52', h: 0.95 },
  joao: { body: 'adult', skin: '#c89268', hair: '#2a1e18', hairStyle: 'short', top: '#5a8ab0', top2: '#4a7aa0', bottom: '#2f3a52' },
  joaoOld: { body: 'adult', skin: '#c89268', hair: '#e6e0d6', hairStyle: 'short', top: '#8aa0b0', top2: '#7a90a0', bottom: '#2f3a52', glasses: true },
  bobby: { body: 'kid10', skin: '#e2b48a', hair: '#1c1820', hairStyle: 'mop', top: '#f2b48a', top2: '#e09a70', bottom: '#2f3a52' },
  bobby5: { body: 'kid5', skin: '#e2b48a', hair: '#1c1820', hairStyle: 'mop', top: '#f2b48a', top2: '#e09a70', bottom: '#2f3a52' },
  lydia: { body: 'kid5', skin: '#e2b48a', hair: '#1c1820', hairStyle: 'long', top: '#9fcab0', top2: '#86b096', bottom: '#2f3a52', h: 1.06 },
  lydiaW: { body: 'adult', skin: '#e2b48a', hair: '#1c1820', hairStyle: 'long', top: '#9fcab0', top2: '#86b096', bottom: '#2f3a52', h: 0.95 },
  catherine: { body: 'adult', skin: '#f2d6bc', hair: '#c4903a', hairStyle: 'bun', top: '#fbf6ea', top2: '#e6e2da', bottom: '#2f3a52', h: 0.93 },
  sara: { body: 'kid5', skin: '#e9c49c', hair: '#3a2a20', hairStyle: 'long', top: '#e7a2a4', top2: '#d48a8e', bottom: '#e7a2a4', h: 1.06 },
  nuwa: { body: 'adult', skin: '#f2d6bc', hair: '#1c1820', hairStyle: 'bun', top: '#c8302a', top2: '#a8201a', bottom: '#2f7a4a', skirt: true },
  prom: { body: 'adult', skin: '#e2b48a', hair: '#8a8078', hairStyle: 'short', top: '#f2ecdc', top2: '#e2dccc', bottom: '#f2ecdc' },
});
// a metal centaur: barrel body on four stick legs, two long arms with soft mesh hands, a pin-head face
function robo(ctx, x, y, s, o = {}) {
  const t = o.t || 0, f = o.face || 1, col = o.col || '#c0c8d4';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  if (o.shadow !== false) castShadow(ctx, 0, 0, 60, 0.2);
  ctx.strokeStyle = '#6a7688'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [dx, ph] of [[-34, 0], [-14, 1.5], [14, 3], [34, 4.5]]) { const k = o.walk != null ? Math.sin(o.walk + ph) * 6 : 0; ctx.beginPath(); ctx.moveTo(dx * 0.6, -70); ctx.lineTo(dx + k, -36); ctx.lineTo(dx * 1.1 - k, 0); ctx.stroke(); }
  paint(ctx, P('rbody', () => rrect(-36, -150, 72, 84, 30)), col, 3);
  ctx.strokeStyle = 'rgba(60,70,90,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-34, -150 + i * 21); ctx.lineTo(34, -150 + i * 21); ctx.stroke(); }
  ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 4;
  const aw = o.wave ? Math.sin(t * 4) * 0.4 : 0;
  ctx.beginPath(); ctx.moveTo(30, -130); ctx.bezierCurveTo(60, -120, 70 + aw * 20, -90 - aw * 40, 64, -70 - (o.reach || 0) * 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30, -130); ctx.bezierCurveTo(-60, -120, -64, -90, -56, -72); ctx.stroke();
  ctx.fillStyle = '#e6ecf2'; ctx.beginPath(); ctx.arc(64, -70 - (o.reach || 0) * 30, 7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-56, -72, 7, 0, TAU); ctx.fill();
  // head of pins, with a rippling face
  ctx.fillStyle = shade(col, -0.15); ctx.beginPath(); ctx.arc(0, -176, 26, 0, TAU); ctx.fill();
  const face = o.faceAmt == null ? 1 : o.faceAmt;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i * i + j * j > 10) continue; const w = Math.sin(t * 3 + i * 0.8 + j * 0.6) * (1 - face) * 2; ctx.fillStyle = '#e6ecf2'; ctx.fillRect(i * 6 - 1, -176 + j * 6 - 1 + w, 2, 2); }
  if (face > 0.2) { ctx.save(); ctx.globalAlpha = face; ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.arc(-8, -182, 3, 0, TAU); ctx.arc(8, -182, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a3040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -172, 8, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#9ff0ff'; ctx.beginPath(); ctx.arc(-10 + i * 10, -196, 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function teardrop(ctx, x, y, s, rot, col = '#d6e0ea') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(14, -6, 12, 14, 0, 16); ctx.bezierCurveTo(-12, 14, -14, -6, 0, -24); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-3, 2, 3, 0, TAU); ctx.fill(); ctx.restore(); }
function spaceBg(key, n = 180) { return bgOf(key, g => { sky(g, [[0, '#0e1226'], [1, '#1e2648']]); const r = rng(hashStr(key)); for (let i = 0; i < n; i++) { g.fillStyle = ['#f6e0a0', '#fbf6ea', '#bfe6f6', '#f3cbc5'][i % 4]; g.globalAlpha = 0.4 + r() * 0.6; const s = r() * 2.2 + 0.5; g.fillRect(r() * W, r() * H, s, s); } g.globalAlpha = 1; }); }
function theatre(ctx, pal, a = 1) {
  // a little proscenium of paper, framing every myth, with a curtain pelmet
  ctx.save(); ctx.globalAlpha = a;
  paint(ctx, P('thL', () => rect(-10, -10, 90, H + 20)), pal.deep, 4); paint(ctx, P('thR', () => rect(W - 80, -10, 90, H + 20)), pal.deep, 4);
  paint(ctx, P('thT', () => { const p = [[-10, -10], [W + 10, -10], [W + 10, 70]]; for (let i = 12; i >= 0; i--) p.push([i * W / 12, 70 + (i % 2 ? 0 : 20)]); p.push([-10, 70]); return p; }), pal.deep, 4);
  ctx.restore();
}
// ---------- title ----------
SC.title_wv = (ctx, S) => {
  ctx.fillStyle = '#d6e9f2'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = shade('#4a7a9a', i * 0.1); ctx.beginPath(); ctx.moveTo(0, 440 + i * 46); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 440 + i * 46 + Math.sin(x * 0.015 + S.t * 1.2 + i) * 12); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, 'THE  WAVES', W / 2, 200, 76, '#1e3a52', 'Jost', 'center', a(0.4), false, 18, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 272, 26, '#4a7a9a', 'EBGaramondI', 'center', a(1.2));
  for (let i = 0; i < 12; i++) { const q = (S.t * 0.1 + i / 12) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2 - 300 + i * 55, 440 - q * 140, 4 + (i % 3), 0, TAU); ctx.fill(); ctx.restore(); }
};
// ---------- myths ----------
SC.nuwa = (ctx, S) => {
  const c = S.cur;
  if (c >= 2) { SC.ship(ctx, S, { id: 'bed' }); return; }
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  ctx.fillStyle = '#f2b48a'; ctx.beginPath(); ctx.arc(W / 2, 220, 70, 0, TAU); ctx.fill();
  hills(ctx, 380, 50, '#9fcab0', 3, 3);
  paint(ctx, P('yriver', () => { const p = []; for (let x = 0; x <= W; x += 40) p.push([x, 520 + Math.sin(x * 0.01) * 20]); for (let x = W; x >= 0; x -= 40) p.push([x, 600 + Math.sin(x * 0.01) * 20]); return p; }), '#e0b45a', 3);
  paint(ctx, P('ybank', () => rect(-10, 600, W + 20, 140)), '#a8703a', 3);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = ['#e7a2a4', '#f2d98a', '#b9a6d6', '#f2903a'][i % 4]; ctx.beginPath(); ctx.arc(140 + i * 140, 470 + (i % 2) * 20, 10, 0, TAU); ctx.fill(); }
  person(ctx, W / 2 - 60, 650, 1.3, { look: 'nuwa', t: S.t, face: 1, sit: c === 1, smile: c === 1 ? 0.9 : -0.1, brows: c === 0 ? 'sad' : null, eyes: c === 1 && S.since(1) > 6 ? 'closed' : 'open', aR: c === 1 ? 1.4 : 0.3, eR: 1.8, aL: c === 1 ? 1.4 : 0.3, eL: 1.8, blinkSeed: 70 });
  if (c === 1) { const k = ease(seg(S.since(1), 2, 6)); const wig = S.since(1) > 6 ? Math.sin(S.t * 12) * 0.2 : 0; ctx.save(); ctx.translate(W / 2 + 80, 560); ctx.rotate(wig); mono(ctx, '#8a5a35', cc => person(cc, 0, 0, 0.22 * k + 0.02, { look: 'bobby5', t: S.t, shadow: false, aR: wig ? 2 : 0.3, aL: wig ? 2 : 0.3 }), 1); ctx.restore(); }
  theatre(ctx, PAL.salmon);
  textCard(ctx, '女娲', W / 2, 120, 40, '#a8443e', 'MaShan', 'center', 0.9);
};
SC.prometheus = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  // a Greek frieze: figures in profile on a terracotta band
  paint(ctx, P('frieze', () => rect(80, 150, W - 160, 380)), '#c4703a', 4);
  ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 3; for (let i = 0; i < 30; i++) { const x = 100 + i * 37; ctx.beginPath(); ctx.moveTo(x, 170); ctx.lineTo(x, 185); ctx.lineTo(x + 20, 185); ctx.lineTo(x + 20, 175); ctx.lineTo(x + 10, 175); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, 510); ctx.lineTo(x, 495); ctx.lineTo(x + 20, 495); ctx.lineTo(x + 20, 505); ctx.lineTo(x + 10, 505); ctx.stroke(); }
  if (c === 0) { const k = ease(seg(S.since(0), 0, 6)); mono(ctx, '#2a1e18', cc => { person(cc, lerp(W / 2 - 100, W / 2 - 300, k), 480, 1.1, { look: 'joao', t: S.t, face: -1, walk: S.t * 4, shadow: false }); person(cc, lerp(W / 2 + 40, W / 2 - 100, k), 480, 1.15, { look: 'joao', t: S.t, face: -1, walk: S.t * 5, aR: 2, eR: 0.3, shadow: false }); }, 0); if (S.since(0) > 7) mono(ctx, '#2a1e18', cc => person(cc, W / 2 + 280, 480, 1.05, { look: 'prom', t: S.t, face: -1, sit: true, aL: 1.4, eL: 1.6, shadow: false }), 0); }
  else { mono(ctx, '#2a1e18', cc => person(cc, W / 2 - 120, 480, 1.15, { look: 'prom', t: S.t, face: 1, aR: 1.0, eR: 1.4, shadow: false }), 0); const k = ease(seg(S.since(1), 1, 3)); mono(ctx, '#2a1e18', cc => { for (let i = 0; i < 3; i++) person(cc, W / 2 + 60 + i * 90, 480, 0.6 + i * 0.05, { look: 'bobby5', t: S.t, face: -1, shadow: false, aR: i === 1 && S.since(1) > 5 ? 2.4 : 0.3 }); }, 0); if (S.since(1) > 6) textCard(ctx, 'change', W / 2 + 150, 260, 36, '#f6efe0', 'EBGaramondI', 'center', ease(seg(S.since(1), 6, 7))); }
  theatre(ctx, PAL.blue);
};
SC.woodmen = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#cfe6d4'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  for (let i = 0; i < 7; i++) paint(ctx, P('jtree' + i, () => ell(120 + i * 170, 220 + (i % 2) * 30, 110, 140, 20)), shade('#2f7a4a', (i % 3) * 0.08), 3);
  paint(ctx, P('jground', () => rect(-10, 560, W + 20, 180)), '#8a6a3a', 3);
  if (c === 0) {
    const t = S.since(0);
    // three attempts, left to right: animals, mud people, wooden people
    const a1 = ease(seg(t, 0.5, 2)), a2 = ease(seg(t, 4, 5)), a3 = ease(seg(t, 8, 9));
    ctx.save(); ctx.globalAlpha = a1; for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#f2d98a', '#c8302a', '#4a7ac8'][i]; ctx.beginPath(); ctx.ellipse(W / 2 - 420 + i * 50, 540, 22, 14, 0, 0, TAU); ctx.fill(); } textCard(ctx, 'squawk', W / 2 - 370, 470, 18, '#2f5a3a', 'EBGaramondI', 'center', a1); ctx.restore();
    ctx.save(); ctx.globalAlpha = a2; const melt = seg(t, 6, 8); ctx.translate(W / 2, 560); ctx.scale(1 + melt * 0.4, 1 - melt * 0.5); mono(ctx, '#8a5a35', cc => person(cc, 0, 0, 0.8, { look: 'bobby5', t: S.t, shadow: false }), 1); ctx.restore();
    ctx.save(); ctx.globalAlpha = a3; for (let i = 0; i < 2; i++) mono(ctx, '#c48a5a', cc => person(cc, W / 2 + 320 + i * 80, 600, 0.9, { look: 'joao', t: S.t, walk: S.t * 6 + i, face: -1, shadow: false }), 2); ctx.restore();
  } else { for (let i = 0; i < 5; i++) { ctx.fillStyle = '#f2d98a'; ctx.beginPath(); ctx.ellipse(W / 2 - 240 + i * 120, 430, 22, 60, 0, 0, TAU); ctx.fill(); paint(ctx, P('husk' + i, () => [[W / 2 - 260 + i * 120, 480], [W / 2 - 240 + i * 120, 380], [W / 2 - 220 + i * 120, 480]]), '#7fb090', 2); } ctx.save(); ctx.globalAlpha = 0.35 * ease(seg(S.since(1), 3, 5)); mono(ctx, '#3a2a20', cc => person(cc, 140, 600, 0.9, { look: 'joao', t: S.t, face: 1, shadow: false }), 0); ctx.restore(); }
  theatre(ctx, PAL.mint);
};
// ---------- the ship ----------
function deckBg(key, pal, extra) { return bgOf(key, g => { g.fillStyle = '#2a3048'; g.fillRect(0, 0, W, H); paint(g, cut(rrect(60, 60, W - 120, H - 120, 40), 2), '#c0c8d4', 5); paint(g, cut(rrect(80, 80, W - 160, H - 160, 30), 3), pal.bg, 3); paint(g, cut(rect(80, 520, W - 160, 120), 4), pal.floor, 3); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(60,70,90,0.25)'; g.fillRect(100 + i * 124, 96, 4, 420); } if (extra) extra(g); }); }
function porthole(ctx, x, y, r, t, sunA = 0.6) { paint(ctx, P('port' + r, () => ell(x, y, r + 14, r + 14, 30)), '#8a96a8', 3); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#0e1226'; ctx.fillRect(x - r, y - r, r * 2, r * 2); const rr = rng(r); for (let i = 0; i < 30; i++) { ctx.fillStyle = '#fbf6ea'; ctx.fillRect(x - r + ((rr() * r * 2 + t * 8) % (r * 2)), y - r + rr() * r * 2, 1.5, 1.5); } ctx.fillStyle = `rgba(232,120,90,${sunA})`; ctx.beginPath(); ctx.arc(x - r * 0.4, y + r * 0.3, r * 0.25, 0, TAU); ctx.fill(); ctx.restore(); }
SC.ship = (ctx, S, shot) => {
  const c = shot && shot.id === 'bed' ? -1 : S.cur;
  if (c === 0 || c === -1) {
    cam(ctx, S, 1.0, 1.05, W / 2, 400);
    blit(ctx, deckBg('wvkids', PAL.ice));
    porthole(ctx, W / 2, 230, 80, S.t);
    for (const sd of [-1, 1]) { paint(ctx, P('kbed' + sd, () => rrect(W / 2 + sd * 260 - 140, 440, 280, 30, 10)), '#fbf6ea', 3); paint(ctx, P('kbedf' + sd, () => rect(W / 2 + sd * 260 - 130, 470, 260, 90)), sd < 0 ? '#9fcab0' : '#f2b48a', 3); }
    ctx.save(); ctx.translate(W / 2 - 360, 440); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.7, { look: 'lydia', t: S.t, eyes: c === -1 && S.cur === 3 ? 'closed' : 'open', mouth: S.mouth('lydia'), smile: 0.4, shadow: false, blinkSeed: 4 }); ctx.restore();
    ctx.save(); ctx.translate(W / 2 + 160, 440); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.66, { look: 'bobby5', t: S.t, eyes: 'closed', smile: 0.3, shadow: false, blinkSeed: 5 }); ctx.restore();
    person(ctx, W / 2, 640, 1.2, { look: 'maggie', t: S.t, smile: 0.5, mouth: S.mouth('maggie'), eyes: 'down', blinkSeed: 2 });
    if (c === -1) return;
    placard(ctx, W / 2, 380, 220, ['Lydia, 6 · Bobby, 5'], PAL.ice, ease(seg(S.since(0), 2, 3)));
    return;
  }
  if (c === 1) {
    // the whole ship, side-on, a spinning drum under a great silver sail
    blit(ctx, spaceBg('wvspace'));
    cam(ctx, S, 1.0, 1.06, W / 2, 380);
    ctx.fillStyle = '#e8743a'; ctx.beginPath(); ctx.arc(140, 380, 40, 0, TAU); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 140, 380, 160, 'rgba(232,116,58,A)', 0.4); ctx.restore();
    ctx.save(); ctx.translate(W / 2 + 60, 380);
    paint(ctx, P('sail', () => [[60, -280], [380, -200], [380, 200], [60, 280]]), '#d6e0ea', 3);
    ctx.strokeStyle = 'rgba(120,140,170,0.6)'; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60 + i * 64, -280 + i * 16); ctx.moveTo(-60, 0); ctx.lineTo(60 + i * 64, 280 - i * 16); ctx.stroke(); }
    paint(ctx, P('drum', () => rrect(-300, -60, 300, 120, 50)), '#c0c8d4', 4); for (let i = 0; i < 8; i++) { const x = -280 + ((i * 38 + S.t * 30) % 300); ctx.fillStyle = '#f6c87a'; ctx.fillRect(x, -10, 12, 8); }
    ctx.restore();
    placard(ctx, W / 2, 640, 300, ['Sea Foam', 'three hundred explorers'], PAL.ice, ease(seg(S.since(1), 1, 2)));
    textCard(ctx, '400 years', W - 180, 120, 22, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(1), 6, 7)));
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 400); blit(ctx, deckBg('wvhall', PAL.lilac));
  person(ctx, W / 2 - 200, 640, 1.2, { look: 'maggie', t: S.t, face: 1, smile: 0, lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 200, 640, 1.25, { look: 'joao', t: S.t, face: -1, smile: 0, mouth: S.mouth('joao'), lookX: -1, blinkSeed: 1 });
};
SC.lab = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, deckBg('wvlab', PAL.mint, g => { paint(g, cut(rect(W / 2 - 220, 120, 440, 240), 10), '#1e2648', 4); mirror(g, cc => { for (let i = 0; i < 3; i++) paint(cc, cut(rect(140, 140 + i * 110, 160, 90), 20 + i), '#fbf6ea', 2); }); }));
  // the message on the big screen
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 210, 130, 420, 220); ctx.clip();
  if (c === 0) { textCard(ctx, 'MESSAGE  FROM  EARTH', W / 2, 170, 18, '#9ff0ff', 'Jost', 'center', 1, false, 6, '600'); const k = ease(seg(S.since(0), 2, 5)); ctx.strokeStyle = '#9ff0ff'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 80 * k; i++) { const q = i / 80; ctx.lineTo(W / 2 - 160 + q * 320, 260 + Math.sin(q * 30) * 30); } ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 80 * k; i++) { const q = i / 80; ctx.lineTo(W / 2 - 160 + q * 320, 260 - Math.sin(q * 30) * 30); } ctx.stroke(); textCard(ctx, 'never grow old', W / 2, 330, 20, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(0), 6, 7))); }
  else { // the ship's ledger: a pie of food, cut into a fixed number of slices
    const slices = 12; for (let i = 0; i < slices; i++) { ctx.fillStyle = i < 9 ? '#9fcab0' : '#f2b48a'; ctx.beginPath(); ctx.moveTo(W / 2, 240); ctx.arc(W / 2, 240, 90, i / slices * TAU, (i + 1) / slices * TAU - 0.03); ctx.fill(); }
    textCard(ctx, 'grown-ups', W / 2 - 160, 200, 16, '#9fcab0', 'Jost', 'center', 1, false, 3, '600'); textCard(ctx, 'children', W / 2 + 160, 300, 16, '#f2b48a', 'Jost', 'center', 1, false, 3, '600');
  }
  ctx.restore();
  person(ctx, W / 2 - 300, 640, 1.2, { look: 'maggie', t: S.t, face: 1, smile: c === 1 ? 0.6 : 0, mouth: S.mouth('maggie'), lookX: c === 2 ? 1 : 0, eyes: c === 3 ? 'down' : 'open', blinkSeed: 2, hold: (cc, B) => paint(cc, P('pad', () => rect(B.shW + 10, B.shY + 30, 40, 54)), '#2a3048', 2) });
  person(ctx, W / 2 + 300, 640, 1.25, { look: 'joao', t: S.t, face: -1, smile: c === 2 ? -0.3 : 0, brows: c >= 2 ? 'sad' : null, mouth: S.mouth('joao'), lookX: -1, blinkSeed: 1 });
};
SC.argue = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  // a cross-section of five little cabins, Maggie and João in the middle one, every neighbour listening
  ctx.fillStyle = '#2a3048'; ctx.fillRect(0, 0, W, H);
  const cabins = [[W / 2 - 520, 140, 240, 200], [W / 2 + 280, 140, 240, 200], [W / 2 - 520, 360, 240, 200], [W / 2 + 280, 360, 240, 200]];
  cabins.forEach(([x, y, w, h], i) => { paint(ctx, P('cab' + i, () => rect(x, y, w, h)), ['#f3cbc5', '#cfe6d4', '#f6e8c0', '#ddd0ea'][i], 3); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const lean = c === 4 ? ease(seg(S.since(4), 0, 2)) : 0.5; const sd = x < W / 2 ? 1 : -1; for (let j = 0; j < 2; j++) person(ctx, x + w / 2 - 40 + j * 80 + sd * lean * 30, y + h - 6, 0.55, { look: ['kidA', 'nb1', 'nb2', 'dad'][(i + j) % 4], t: S.t, face: sd, lookX: sd, smile: 0, eyes: 'wide', shadow: false, blinkSeed: 100 + i * 2 + j }); ctx.restore(); });
  paint(ctx, P('mcab', () => rect(W / 2 - 260, 140, 520, 420)), '#d6e9f2', 4); paint(ctx, P('mcabf', () => rect(W / 2 - 260, 500, 520, 60)), '#8ab4c8', 2);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 260, 140, 520, 420); ctx.clip();
  person(ctx, W / 2 - 130, 560, 1.0, { look: 'maggie', t: S.t, face: 1, smile: -0.3, brows: 'sad', mouth: S.mouth('maggie'), lookX: 1, aR: c === 1 ? 1.4 : 0.3, eR: 1.0, blinkSeed: 2 });
  person(ctx, W / 2 + 130, 560, 1.05, { look: 'joao', t: S.t, face: -1, smile: -0.3, mouth: S.mouth('joao'), lookX: -1, aL: c === 2 ? 1.4 : 0.3, eL: 1.0, blinkSeed: 1 });
  if (c === 4) { const k = ease(seg(S.since(4), 3, 6)); ctx.strokeStyle = '#a8443e'; ctx.setLineDash([6, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, 220); ctx.lineTo(W / 2, 220 + k * 280); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
  // sound lines through the thin walls
  for (let i = 0; i < 4; i++) { const q = (S.t * 0.6 + i / 4) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 2; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(W / 2 + sd * 260, 340, 20 + q * 60, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); } ctx.restore(); }
};
SC.family = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, deckBg('wvfam', PAL.salmon, g => { paint(g, cut(rect(W / 2 - 180, 130, 360, 200), 10), '#fbf6ea', 3); g.fillStyle = '#25305e'; g.fillRect(W / 2 - 166, 144, 332, 172); }));
  porthole(ctx, W / 2, 230, 60, S.t, 0.4);
  if (c === 0) { const opts = [['grow old', '#9fcab0', -300], ['stay young', '#f2b48a', 300]]; opts.forEach(([t, col, dx]) => placard(ctx, W / 2 + dx, 380, 200, [t], PAL.salmon, ease(seg(S.since(0), 2, 3)))); }
  const hug = c === 2 ? ease(seg(S.since(2), 2, 4)) : c === 3 ? 1 : 0;
  const swap = c === 4 ? ease(seg(S.since(4), 0, 3)) : 0;
  const jx = W / 2 - 300, mx = W / 2 + 300;
  person(ctx, jx, 640, 1.25, { look: 'joao', t: S.t, face: 1, smile: 0.2, mouth: S.mouth('joao'), aR: hug > 0.5 ? 1.6 : 0.3, eR: 1.8, blinkSeed: 1 });
  person(ctx, mx, 640, 1.2, { look: 'maggie', t: S.t, face: -1, smile: 0.2, tear: hug > 0.5 ? 0.4 : 0, aL: hug > 0.5 ? 1.6 : 0.3, eL: 1.8, blinkSeed: 2 });
  const lx = lerp(lerp(W / 2 - 60, jx + 80, hug), mx - 80, swap), bx = lerp(lerp(W / 2 + 60, mx - 80, hug), jx + 80, swap);
  person(ctx, lx, 640, 1.0, { look: 'lydia', t: S.t, face: lx < W / 2 ? -1 : 1, smile: 0.2, mouth: S.mouth('lydia'), walk: (hug > 0 && hug < 1) || (swap > 0 && swap < 1) ? S.t * 6 : null, blinkSeed: 4 });
  person(ctx, bx, 640, 0.95, { look: 'bobby5', t: S.t, face: bx < W / 2 ? -1 : 1, smile: 0.2, walk: (hug > 0 && hug < 1) || (swap > 0 && swap < 1) ? S.t * 6 : null, blinkSeed: 5 });
};
SC.years = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, deckBg('wvyears', PAL.yellow));
  porthole(ctx, W / 2, 230, 70, S.t, 0.25);
  if (c === 0) {
    // a growth chart on the wall: Lydia's height marks climb, Bobby's stay where they are
    const k = seg(S.since(0), 0, 9);
    for (let i = 0; i < 8; i++) { const a = clamp(k * 8 - i, 0, 1); ctx.fillStyle = `rgba(90,60,40,${a})`; ctx.fillRect(W / 2 - 440, 520 - i * 40, 60, 4); ctx.fillStyle = `rgba(90,60,40,${a})`; ctx.fillRect(W / 2 + 380, 440, 60, 4); }
    textCard(ctx, 'LYDIA', W / 2 - 410, 540, 14, '#5a3a20', 'Jost', 'center', 1, false, 3, '600'); textCard(ctx, 'BOBBY', W / 2 + 410, 540, 14, '#5a3a20', 'Jost', 'center', 1, false, 3, '600');
    const grown = k > 0.5;
    person(ctx, W / 2 - 200, 640, 1.25, { look: grown ? 'joaoOld' : 'joao', t: S.t, face: 1, smile: 0.4, blinkSeed: 1 });
    person(ctx, W / 2 - 40, 640, grown ? 1.15 : 0.95, { look: grown ? 'lydiaW' : 'lydia', t: S.t, smile: 0.6, blinkSeed: 4 });
    if (k > 0.75) { person(ctx, W / 2 + 100, 640, 1.12, { look: 'catherine', t: S.t, face: -1, smile: 0.7, blinkSeed: 6 }); person(ctx, W / 2 + 200, 640, 0.6, { look: 'sara', t: S.t, smile: 0.6, blinkSeed: 7 }); person(ctx, W / 2 + 250, 640, 0.55, { look: 'lydia', t: S.t, smile: 0.6, blinkSeed: 8 }); }
    person(ctx, W / 2 + 380, 640, 0.95, { look: 'bobby5', t: S.t, face: -1, smile: 0, blinkSeed: 5 });
    return;
  }
  // João's bed in the centre, Lydia holding his hand
  paint(ctx, P('jbed', () => rrect(W / 2 - 240, 440, 480, 30, 10)), '#fbf6ea', 3); paint(ctx, P('jbedf', () => rect(W / 2 - 230, 470, 460, 90)), '#cfdce2', 3);
  ctx.save(); ctx.translate(W / 2 - 200, 446); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.8, { look: 'joaoOld', t: S.t, eyes: c === 3 && S.since(3) > 4 ? 'closed' : 'open', smile: 0.4, mouth: S.mouth('joao'), shadow: false, blinkSeed: 1 }); ctx.restore();
  person(ctx, W / 2 + 320, 640, 1.15, { look: 'lydiaW', t: S.t, face: -1, sit: true, smile: c === 3 ? -0.2 : 0.4, tear: c === 3 ? 0.6 : 0, mouth: S.mouth('lydia'), aL: 1.4, eL: 1.4, lookX: -1, blinkSeed: 4 });
  if (c === 3) { const a = ease(seg(S.since(3), 5, 7)); ctx.save(); ctx.globalAlpha = a; person(ctx, W / 2 + 480, 640, 0.95, { look: 'bobby', t: S.t, face: -1, smile: 0, blinkSeed: 5 }); ctx.restore(); placard(ctx, W / 2 + 480, 380, 160, ['Bobby', 'ten, for centuries'], PAL.yellow, a); }
};
SC.sara = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c <= 2) {
    blit(ctx, deckBg('wvkids', PAL.ice)); porthole(ctx, W / 2, 230, 80, S.t, 0.15);
    for (const sd of [-1, 1]) { paint(ctx, P('kbed' + sd, () => rrect(W / 2 + sd * 260 - 140, 440, 280, 30, 10)), '#fbf6ea', 3); paint(ctx, P('kbedf' + sd, () => rect(W / 2 + sd * 260 - 130, 470, 260, 90)), sd < 0 ? '#9fcab0' : '#f2b48a', 3); }
    ctx.save(); ctx.translate(W / 2 - 360, 440); ctx.rotate(-Math.PI / 2); person(ctx, 0, 0, 0.7, { look: 'sara', t: S.t, smile: 0.3, mouth: S.mouth('sara'), shadow: false, blinkSeed: 7 }); ctx.restore();
    person(ctx, W / 2, 640, 1.2, { look: 'maggie', t: S.t, smile: 0.4, mouth: S.mouth('maggie'), eyes: 'down', blinkSeed: 2 });
    if (c === 2) { placard(ctx, W / 2 + 260, 360, 240, ['Maggie Chao', 'aged nearly 400'], PAL.ice, ease(seg(S.since(2), 3, 4))); }
    return;
  }
  blit(ctx, deckBg('wvhall', PAL.lilac));
  ctx.save(); paint(ctx, P('mdoor', () => rect(W / 2 - 80, 220, 160, 300)), '#8a96a8', 3); ctx.restore();
  person(ctx, W / 2 - 260, 640, 1.2, { look: 'maggie', t: S.t, face: 1, smile: c === 4 ? 0.4 : 0, eyes: c === 3 ? 'wide' : 'open', lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 60, 640, 0.95, { look: 'bobby', t: S.t, face: -1, smile: c === 4 ? 0.6 : 0, mouth: S.mouth('bobby'), lookX: -1, aR: c === 4 && S.since(4) > 10 ? 1.6 : 0.3, eR: 0.6, blinkSeed: 5, hold: (cc, B) => { if (c === 4 && S.since(4) > 10) paint(cc, P('bpad', () => rect(-B.shW - 70, B.shY - 20, 50, 40)), '#2a3048', 2); } });
  if (c === 4 && S.since(4) > 10) { ctx.save(); ctx.translate(W / 2 + 330, 280); ctx.fillStyle = '#c4a46a'; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a2a32'; for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = a + k * TAU / 6; ctx.lineTo(Math.cos(a) * 46 + Math.cos(aa) * 20, Math.sin(a) * 46 + Math.sin(aa) * 20); } ctx.fill(); } ctx.restore(); }
};
SC.envoys = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    blit(ctx, spaceBg('wvplanet')); cam(ctx, S, 1.0, 1.08, W / 2, 380);
    ctx.save(); ctx.translate(W / 2, 400); ctx.fillStyle = '#c4a46a'; ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.clip(); ctx.fillStyle = '#2a2a32'; for (let i = 0; i < 9; i++) { const a = i * 1.1 + S.t * 0.05, r = 60 + (i % 3) * 60; const cx = Math.cos(a) * r, cy = Math.sin(a) * r; ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; ctx.lineTo(cx + Math.cos(aa) * 50, cy + Math.sin(aa) * 50); } ctx.fill(); } ctx.restore();
    const k = seg(S.since(0), 4, 10); for (let i = 0; i < 3; i++) teardrop(ctx, W / 2 + (i - 1) * 80 * k, lerp(300, 100, k) - i * 10, 1.2, 0);
    return;
  }
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, deckBg('wvbay', PAL.ice, g => { paint(g, cut(rrect(W / 2 - 300, 120, 600, 340, 40), 10), '#1e2648', 4); }));
  ctx.save(); ctx.beginPath(); ctx.roundRect(W / 2 - 290, 130, 580, 320, 36); ctx.clip(); blit(ctx, spaceBg('wvspace')); ctx.restore();
  const face = c === 1 ? ease(seg(S.since(1), 2, 6)) : 1;
  for (let i = -1; i <= 1; i++) robo(ctx, W / 2 + i * 170, 560, i === 0 ? 1.3 : 1.15, { t: S.t, face: i > 0 ? -1 : 1, faceAmt: face, wave: c === 2 && i === 0 });
  person(ctx, W / 2 - 440, 640, 1.2, { look: 'maggie', t: S.t, face: 1, smile: 0, eyes: 'wide', lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + 430, 640, 0.95, { look: 'bobby', t: S.t, face: -1, smile: c === 3 ? 0.9 : 0.5, mouth: S.mouth('bobby'), lookX: -1, aR: c === 3 ? 1.6 : 0.3, eR: 0.4, blinkSeed: 5 });
  if (c === 2) placard(ctx, W / 2, 100, 220, ['Atax', 'an envoy'], PAL.ice, ease(seg(S.since(2), 1, 2)));
};
SC.metal = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  if (c === 0) {
    blit(ctx, bgOf('wvcity', g => { sky(g, [[0, '#a8443e'], [1, '#e8743a']]); for (let i = 0; i < 8; i++) { const x = i * 170; paint(g, cut(rect(x, 300 - (i % 3) * 40, 150, 440), 3 + i), i % 2 ? '#2a2a32' : '#c4a46a', 3); } }));
    for (let i = 0; i < 30; i++) { const q = (S.t * 0.3 + i / 30) % 1; ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, (i * 97) % W, 300 + (i * 53) % 300, 10, 'rgba(160,240,255,A)', Math.sin(q * Math.PI)); ctx.restore(); }
    robo(ctx, W / 2, 600, 1.5, { t: S.t, wave: true });
    return;
  }
  blit(ctx, deckBg('wvbay', PAL.ice, () => {}));
  ctx.save(); ctx.beginPath(); ctx.roundRect(W / 2 - 290, 130, 580, 320, 36); ctx.clip(); blit(ctx, spaceBg('wvspace')); ctx.restore();
  if (c <= 2) {
    person(ctx, W / 2 - 180, 640, 1.2, { look: 'maggie', t: S.t, face: 1, sit: false, smile: 0.3, mouth: S.mouth('maggie'), lookX: 1, aR: 1.4, eR: 1.4, blinkSeed: 2 });
    person(ctx, W / 2 + 40, 640, 0.95, { look: 'sara', t: S.t, face: -1, smile: 0.4, mouth: S.mouth('sara'), lookX: -1, blinkSeed: 7 });
    if (c === 2) { const k = ease(seg(S.since(2), 4, 7)); robo(ctx, lerp(W + 100, W / 2 + 260, k), 600, 1.0, { t: S.t, face: -1, walk: k < 1 ? S.t * 6 : null, reach: 1 }); }
    return;
  }
  // Bobby, now a machine, reaching for his mother; she flinches
  const fl = c === 3 ? seg(S.since(3), 6, 7) : 1;
  person(ctx, W / 2 - 200 - fl * 30, 640, 1.2, { look: 'maggie', t: S.t, face: 1, smile: c === 5 ? -0.5 : -0.2, brows: 'sad', eyes: fl > 0 ? 'wide' : 'open', tear: c === 5 ? 0.8 : 0, lookX: 1, blinkSeed: 2 });
  const asm = c === 3 ? ease(seg(S.since(3), 0, 5)) : 1;
  if (asm < 1) { ctx.save(); ctx.globalAlpha = 1 - asm; person(ctx, W / 2 + 150, 640, 0.95, { look: 'bobby', t: S.t, face: -1, smile: 0.4, blinkSeed: 5 }); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = asm; robo(ctx, W / 2 + 150, 640, 1.4, { t: S.t, face: -1, reach: c === 3 ? 1 - fl : 0, faceAmt: c === 4 ? 0.3 : 1 }); ctx.restore();
  if (c === 5) { const a = ease(seg(S.since(5), 4, 7)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(20,24,40,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore(); placard(ctx, W / 2, 360, 300, ['the last person', 'made of flesh and blood'], PAL.ice, a); }
};
SC.athena = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('wvhouse', g => { room(g, PAL.salmon, { floor: '#c98a7a' }); paint(g, cut(rect(W / 2 - 140, 100, 280, 200), 3), '#fbf6ea', 3); g.fillStyle = '#a8443e'; g.fillRect(W / 2 - 124, 116, 248, 168); mirror(g, cc => { paint(cc, cut(rect(170, 110, 180, 330), 4), '#8a5a35', 3); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { cc.fillStyle = ['#a8443e', '#4f8a72', '#f2d98a', '#5a7ac8'][(i + j) % 4]; cc.fillRect(180 + j * 32, 125 + i * 105, 24, 90); } }); paint(g, cut(rrect(W / 2 - 160, 420, 320, 100, 24), 5), '#4f8a72', 3); }));
  const enter = c === 0 ? ease(seg(S.since(0), 1, 5)) : 1;
  person(ctx, W / 2 - 120, 620, 1.2, { look: 'maggie', t: S.t, sit: true, face: 1, smile: c >= 3 ? 0.7 : 0.1, mouth: S.mouth('maggie'), lookX: 1, blinkSeed: 2 });
  robo(ctx, lerp(W + 80, W / 2 + 140, enter), 620, 0.6, { t: S.t, face: -1, walk: enter < 1 ? S.t * 8 : null, col: '#e6d8f0', wave: c === 1 });
  if (c === 1) placard(ctx, W / 2 + 140, 360, 220, ['Athena', 'no. 5,032,322'], PAL.salmon, ease(seg(S.since(1), 3, 4)));
  if (c === 4) { const a = ease(seg(S.since(4), 3, 6)); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2 - 120, 420, 200, 'rgba(160,240,255,A)', a * 0.6); ctx.restore(); }
};
SC.swarm = (ctx, S) => {
  const c = S.cur;
  blit(ctx, spaceBg('wvdeep', 240));
  cam(ctx, S, 1.0, 1.06, W / 2, 380);
  if (c === 0) { ctx.save(); const k = seg(S.since(0), 0, 4); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#a8443e'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // a flock of teardrops, in neat formation, drifting across the frame
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = W / 2 - 400 + i * 100 + (j % 2) * 50 + Math.sin(S.t + i) * 4, y = 200 + j * 70 + Math.cos(S.t * 0.8 + j + i) * 4; teardrop(ctx, x, y, 0.9, Math.PI / 2, (i === 4 && j === 2) ? '#f2d98a' : (i === 5 && j === 2) ? '#e6d8f0' : '#c0c8d4'); }
  if (c === 0 && S.since(0) > 8) { for (let k = 0; k < 6; k++) { const q = (S.t * 0.3 + k / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.5; ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, 340, 20 + q * 300, 0, TAU); ctx.stroke(); ctx.restore(); } }
  if (c >= 1) { const a = ease(seg(S.since(c), 0, 3)); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 5; k++) { ctx.globalAlpha = a * 0.3; ctx.strokeStyle = ['#f3cbc5', '#9ff0ff', '#f6e0a0', '#b9a6d6', '#9fcab0'][k]; ctx.lineWidth = 30; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 100 + k * 120 + Math.sin(x * 0.01 + S.t * 1.5 + k) * 40); ctx.stroke(); } ctx.restore(); }
  if (c === 0) placard(ctx, W / 2, 620, 300, ['a million travellers', 'and one storyteller'], PAL.lilac, ease(seg(S.since(0), 4, 5)));
};
SC.lightform = (ctx, S) => {
  const c = S.cur;
  blit(ctx, spaceBg('wvdeep', 240));
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  const ribbon = (x, y, col, ph, len = 240) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.3 + k * 0.2; ctx.lineWidth = 18 - k * 6; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20; ctx.lineTo(x - len / 2 + q * len, y + Math.sin(q * 6 + S.t * 2 + ph) * 26); } ctx.stroke(); } ctx.restore(); };
  if (c <= 1) {
    if (c === 0) { ctx.fillStyle = '#c4703a'; ctx.beginPath(); ctx.arc(260, 360, 140, 0, TAU); ctx.fill(); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(260, 300 + i * 30, 120 - Math.abs(i - 2) * 20, 4, 0, 0, TAU); ctx.stroke(); } ctx.fillStyle = '#f6c87a'; ctx.beginPath(); ctx.arc(W - 220, 300, 110, 0, TAU); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W - 220, 300, 220, 'rgba(255,200,120,A)', 0.5); ctx.restore(); }
    const k = (S.t * 0.12) % 1; ribbon(lerp(-100, W + 100, k), 420, '#f2d98a', 0);
    if (c === 1) ribbon(lerp(W + 100, -100, (S.t * 0.15) % 1), 430, '#e6d8f0', 2, 180);
    return;
  }
  // beside the black hole: two ribbons, side by side, very still
  ctx.save(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(W / 2, 330, 90, 0, TAU); ctx.fill(); ctx.strokeStyle = '#f2903a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, 330, 200, 34, -0.15, 0, TAU); ctx.stroke(); ctx.restore();
  ribbon(W / 2 - 40, 520, '#f2d98a', 0, 220); ribbon(W / 2 + 40, 540, '#9ff0ff', 1, 220);
  if (c === 5) { const a = Math.sin(seg(S.since(5), 1, 4) * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 520, 500, 'rgba(255,240,200,A)', a * 0.7); ctx.restore(); }
};
SC.shore = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  ctx.fillStyle = '#f6d8c4'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f2b48a'; ctx.beginPath(); ctx.arc(W / 2, 160, 60, 0, TAU); ctx.fill();
  // triangular trees with pentagon leaves, black flowers, a muddy river and the sea
  for (let i = 0; i < 7; i++) { const x = 120 + i * 170; paint(ctx, P('ttree' + i, () => [[x - 14, 420], [x, 250], [x + 14, 420]]), '#6a4a3a', 2); ctx.fillStyle = '#7fb090'; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - Math.PI / 2; ctx.lineTo(x + (k - 1) * 26 + Math.cos(a) * 20, 260 + (k % 2) * 20 + Math.sin(a) * 20); } ctx.fill(); } }
  paint(ctx, P('shoreland', () => rect(-10, 400, W + 20, 140)), '#a8865a', 3);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = shade('#4a7a9a', i * 0.08); ctx.beginPath(); ctx.moveTo(0, 540 + i * 40); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 540 + i * 40 + Math.sin(x * 0.02 + S.t * 1.5 + i) * 8); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
  const wave = (S.t * 0.25) % 1; ctx.save(); ctx.globalAlpha = 1 - wave; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 534 - wave * 20, W, 6); ctx.restore();
  // Maggie, a ribbon of light, hovering; the mud figure on the bank
  const lx = W / 2 + 160, ly = 360 + Math.sin(S.t) * 8;
  if (c >= 1) { const k = ease(seg(S.since(1), 1, 5)); ctx.save(); ctx.globalAlpha = c === 1 ? k : 1; mono(ctx, '#6a4a3a', cc => { cc.save(); cc.translate(W / 2 - 60, 470); cc.rotate(-Math.PI / 2); person(cc, 0, 0, 0.5, { look: 'joao', t: 0, shadow: false }); cc.restore(); }, 1); ctx.restore(); }
  if (c === 2) { for (let i = 0; i < 4; i++) { const x = 200 + i * 90, y = 400; ctx.fillStyle = '#5a7a5a'; ctx.beginPath(); ctx.arc(x, y, 18, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#9ff0ff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 8 + k * 8, y - 8, 2.5, 0, TAU); ctx.fill(); } } const a = ease(seg(S.since(2), 8, 11)); ctx.save(); ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.moveTo(320, 440); ctx.quadraticCurveTo(330, 410, 340, 440); ctx.fill(); ctx.restore(); }
  const rise = c === 3 ? ease(seg(S.since(3), 0, 6)) : 0;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = '#f2d98a'; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.3 + k * 0.2; ctx.lineWidth = 16 - k * 5; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20; ctx.lineTo(lx - 80 + q * 160, ly - rise * 300 + Math.sin(q * 6 + S.t * 2) * 18); } ctx.stroke(); } ctx.restore();
  if (c === 3) for (let i = 0; i < 14; i++) { const q = (S.t * 0.12 + i / 14) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(80 + i * 85 + Math.sin(S.t + i) * 10, 540 - q * 400, 3 + (i % 3), 0, TAU); ctx.fill(); ctx.restore(); }
};
