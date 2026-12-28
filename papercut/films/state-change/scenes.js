// State Change: Rina, whose soul is an ice cube. Symmetrical pastel paper dioramas.
'use strict';
Object.assign(LOOKS, {
  rina: { body: 'adult', skin: '#f7e6da', hair: '#efe2b8', hairStyle: 'long', top: '#cfe2ec', top2: '#b9d2e0', bottom: '#7a8aa0', skirt: true, h: 0.95 },
  rinaDress: { body: 'adult', skin: '#f7e6da', hair: '#efe2b8', hairStyle: 'long', top: '#8cc8e6', top2: '#7ab8d8', bottom: '#8cc8e6', skirt: true, h: 0.95 },
  rinaYoung: { body: 'teen', skin: '#f7e6da', hair: '#efe2b8', hairStyle: 'long', top: '#cfe2ec', top2: '#b9d2e0', bottom: '#7a8aa0' },
  jimmy: { body: 'adult', skin: '#f0cfae', hair: '#7a5236', hairStyle: 'dad', top: '#f2ecd8', top2: '#e2dcc6', bottom: '#5a6070' },
  amy: { body: 'teen', skin: '#f2d3b8', hair: '#2a1a20', hairStyle: 'bouffant', top: '#d0342c', top2: '#b42a24', bottom: '#d0342c', skirt: true },
  amyOld: { body: 'adult', skin: '#f2d3b8', hair: '#2a1a20', hairStyle: 'bouffant', top: '#e48c78', top2: '#d0705e', bottom: '#e48c78', skirt: true, h: 0.95 },
  cowork: { body: 'adult', skin: '#f4d2bd', hair: '#a5452c', hairStyle: 'bouffant', top: '#e7a2a4', top2: '#d48a8e', bottom: '#5a4a5a', skirt: true, h: 0.95 },
  clerk: { body: 'adult', skin: '#f2cfb6', hair: '#3a2a20', hairStyle: 'short', top: '#a9cfe0', top2: '#94bcd0', bottom: '#4a4a5a', glasses: true },
  doctor: { body: 'adult', skin: '#e9c7a0', hair: '#bdb6ae', hairStyle: 'dad', top: '#f6f6f2', top2: '#e6e6e0', bottom: '#f6f6f2', glasses: true },
  nurse: { body: 'adult', skin: '#f4d6c3', hair: '#5a3a2a', hairStyle: 'bun', top: '#9fcab0', top2: '#86b096', bottom: '#9fcab0', skirt: true, hat: 'pillbox', hatColor: '#f6f6f2', h: 0.95 },
  partyBoy: { body: 'teen', skin: '#f6d8c2', hair: '#e2b24a', hairStyle: 'spiky', top: '#4f8a72', top2: '#3f7a62', bottom: '#2f3a4e' },
  millay: { body: 'adult', skin: '#f6e0d0', hair: '#c4502a', hairStyle: 'bouffant', top: '#2a6a5a', top2: '#1f5a4a', bottom: '#2a6a5a', skirt: true, h: 0.92 },
  eliot: { body: 'adult', skin: '#f2d6c0', hair: '#4a3a30', hairStyle: 'dad', top: '#3a3a4a', top2: '#2a2a3a', bottom: '#3a3a4a', h: 1.05 },
  joan: { body: 'teen', skin: '#f2d3b8', hair: '#5a3a26', hairStyle: 'short', top: '#a8b0b8', top2: '#909aa4', bottom: '#6a7a8a' },
  clerk2: { body: 'adult', skin: '#e9c7a0', hair: '#2a1a14', hairStyle: 'short', top: '#d6c49a', top2: '#c4b088', bottom: '#4a4a5a' },
  soldier: { body: 'adult', skin: '#f0cfae', hair: '#5a3a26', hairStyle: 'short', top: '#9aa4ae', top2: '#86909a', bottom: '#6a5a4a' },
  cicero: { body: 'adult', skin: '#e9c7a0', hair: '#bdb6ae', hairStyle: 'dad', top: '#f2ecf6', top2: '#ddd2ea', bottom: '#f2ecf6', skirt: true },
});
const P2 = PAL.ice;
// ---------- props ----------
function fridge(ctx, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y);
  paint(ctx, P('fr' + w + 'x' + h, () => rrect(-w / 2, -h, w, h, 10)), o.color || '#f2f0ea', 5);
  const open = o.open || 0;
  if (open > 0) { paint(ctx, P('frin' + w + 'x' + h, () => rect(-w / 2 + 8, -h + 8, w - 16, h * 0.4)), '#cfe8f4', 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, -h * 0.8, w, 'rgba(200,235,255,A)', 0.4 * open); ctx.restore(); }
  ctx.save(); ctx.translate(-w / 2, 0); ctx.scale(1 - open * 0.85, 1);
  paint(ctx, P('frdoor' + w + 'x' + h, () => rect(0, -h + 4, w, h * 0.42)), shade(o.color || '#f2f0ea', -0.04), 2);
  ctx.restore();
  paint(ctx, P('frline' + w, () => rect(-w / 2 + 4, -h * 0.56, w - 8, 4)), '#cfcac0', 1);
  if (!open) paint(ctx, P('frh' + h, () => rect(w / 2 - 16, -h + 20, 6, h * 0.25)), '#bdb7ad', 1);
  paint(ctx, P('frh2' + h, () => rect(w / 2 - 16, -h * 0.5, 6, h * 0.25)), '#bdb7ad', 1);
  if (o.hum) for (let k = 0; k < 3; k++) { const q = (o.t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.4; ctx.strokeStyle = P2.deep; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -h / 2, w * 0.6 + q * 40, -0.5, 0.5); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -h / 2, w * 0.6 + q * 40, Math.PI - 0.5, Math.PI + 0.5); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function iceCube(ctx, x, y, s, melt = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (melt > 0) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#bfe3f2'; ctx.beginPath(); ctx.ellipse(0, 2, 30 + melt * 30, 7 + melt * 4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const k = 1 - melt * 0.9, r = 4 + melt * 10;
  if (k > 0.08) {
    ctx.save(); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(220,242,252,0.88)'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-20, -38, 40, 38, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(150,200,225,0.5)'; ctx.beginPath(); ctx.moveTo(-20, -38 + r); ctx.lineTo(-10, -46); ctx.lineTo(28, -46); ctx.lineTo(20, -38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-13, -32, 5, 14);
    ctx.restore();
  }
  ctx.restore();
}
function shotGlass(ctx, x, y, s, melt, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(200,230,245,0.35)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(20, 0); ctx.lineTo(-20, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(160,210,235,0.6)'; ctx.beginPath(); ctx.moveTo(-23 + 0, -10 - melt * 30); ctx.lineTo(23 - 0, -10 - melt * 30); ctx.lineTo(20, 0); ctx.lineTo(-20, 0); ctx.fill();
  if (melt < 1) iceCube(ctx, 0, -10 - melt * 30 + Math.sin(t * 2) * 1.5 * melt, 0.75, melt, t);
  ctx.restore();
}
function glacierPic(g, x, y, w, h, seed) { paint(g, cut(rect(x - 8, y - 8, w + 16, h + 16), seed), '#c9b89a', 3); g.fillStyle = '#bfe0ee'; g.fillRect(x, y, w, h); paint(g, cut([[x, y + h], [x + w * 0.2, y + h * 0.35], [x + w * 0.45, y + h * 0.55], [x + w * 0.7, y + h * 0.2], [x + w, y + h * 0.6], [x + w, y + h]], seed + 1, 0.8, 8), '#f6fbfd', 1); g.fillStyle = '#7ab0d0'; g.fillRect(x, y + h * 0.85, w, h * 0.15); }

// ---------- title ----------
SC.title_sc = (ctx, S) => {
  blit(ctx, bgOf('sctitle', g => { g.fillStyle = P2.bg; g.fillRect(0, 0, W, H); mirror(g, c => { for (let i = 0; i < 3; i++) paint(c, cut([[120 + i * 120, H + 10], [180 + i * 120, 470 - i * 60], [240 + i * 120, H + 10]], 3 + i), shade('#f6fbfd', -0.04 * i), 4); }); paint(g, cut(rect(-10, 600, W + 20, 140), 9), '#9fd0e8', 4); }));
  const a = ease(seg(S.t, 0.5, 1.8));
  textCard(ctx, 'STATE  CHANGE', W / 2, 250, 76, P2.ink, 'Jost', 'center', a, true, 14, '600');
  textCard(ctx, 'after a story by Ken Liu', W / 2, 330, 26, P2.deep, 'EBGaramondI', 'center', ease(seg(S.t, 1.4, 2.6)));
  const melt = ease(seg(S.t, 2.5, 7)) * 0.3;
  iceCube(ctx, W / 2, 520, 2.2, melt, S.t);
};

// ---------- Part One ----------
function aptBg() {
  return bgOf('apt', g => { room(g, P2, { floor: '#9ab8c8' }); mirror(g, c => glacierPic(c, 150, 150, 200, 140, 31)); glacierPic(g, W / 2 - 110, 110, 220, 160, 41); });
}
SC.fridges = (ctx, S) => {
  cam(ctx, S, 1.0, 1.04);
  blit(ctx, aptBg());
  const c = S.cur;
  if (c <= 1) {
    // the inventory: every refrigerator in the apartment, lined up for inspection like soldiers
    const items = [['kitchen', 120, 230], ['kitchen', 120, 230], ['living room', 150, 160], ['bedroom', 100, 130], ['hallway', 90, 110], ['bathroom', 110, 70]];
    const n = c === 0 ? 0 : Math.min(6, Math.floor(S.since(1) / 1.6) + 1);
    items.forEach(([lbl, w, h], i) => {
      if (c === 1 && i >= n) return;
      const x = 140 + i * 200;
      if (c === 0) return;
      fridge(ctx, x, 620, w * 0.9, h * 1.2, { t: S.t, hum: true, color: i === 5 ? '#8ab4c8' : '#f2f0ea' });
      if (i === 2) (() => { ctx.save(); ctx.translate(x, 620 - h * 1.2 - 90); paint(ctx, P('tvset', () => rect(-70, 0, 140, 90)), '#2a2a3a', 3); ctx.fillStyle = '#8ab4c8'; ctx.fillRect(-60, 10, 120, 70); ctx.restore(); })();
      textCard(ctx, lbl.toUpperCase(), x, 655, 14, P2.ink, 'Jost', 'center', 1, false, 3, '600');
    });
    if (c === 0) { fridge(ctx, W / 2, 620, 180, 330, { t: S.t }); person(ctx, W / 2 + 190, 680, 1.25, { look: 'rina', t: S.t, face: -1, eyes: 'down', smile: 0, aL: 0.4, blinkSeed: 1, hold: (cc, B) => paint(cc, P('torch', () => rect(-60, B.shY + 90, 20, 12)), '#e8c45a', 1) }); }
  } else {
    // Rina at the open freezer, the cold mist on her face
    const open = c === 2 ? ease(seg(S.since(2), 1.5, 3)) * (1 - ease(seg(S.since(2), 8, 9.5))) : 0;
    for (const sd of [-1, 1]) fridge(ctx, W / 2 + sd * 360, 620, 140, 280, { t: S.t, hum: c === 3 });
    fridge(ctx, W / 2, 620, 200, 360, { t: S.t, open, hum: c === 3 || S.since(2) > 9 });
    person(ctx, W / 2, 700, 1.3, { look: 'rina', t: S.t, eyes: open > 0.5 ? 'closed' : 'open', smile: open > 0.5 ? 0.4 : 0, blush: open * 0.2, aR: open * 0.8, eR: 0.4, blinkSeed: 1 });
    if (open > 0) for (let i = 0; i < 8; i++) { const q = (S.t * 0.4 + i / 8) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5 * open; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2 - 60 + i * 16, 330 + q * 120, 10 + q * 20, 0, TAU); ctx.fill(); ctx.restore(); }
    if (c === 3) textCard(ctx, 'hmmmmmmmmmmmm', W / 2, 150, 26, P2.deep, 'EBGaramondI', 'center', 0.6 + 0.2 * Math.sin(S.t * 4), false, 4);
  }
};
SC.bedroom_ice = (ctx, S) => {
  cam(ctx, S, 1.0, S.cur >= 1 ? 1.25 : 1.04, W / 2, 470);
  blit(ctx, bgOf('scbed', g => { room(g, { ...P2, bg: '#c9dfeb' }, { floor: '#8aa8b8' }); mirror(g, c => glacierPic(c, 120, 120, 160, 120, 51)); glacierPic(g, W / 2 - 90, 100, 180, 130, 61); paint(g, cut(rrect(W / 2 - 330, 420, 520, 170, 14), 3), '#e9f2f6', 5); paint(g, cut(rrect(W / 2 - 320, 390, 130, 60, 22), 4), '#f6fbfd', 3); }));
  // Rina in bed, the nightstand fridge beside her with Amy's photo on top
  ctx.save(); ctx.translate(W / 2 + 40, 420); ctx.rotate(-Math.PI / 2 + 0.05); person(ctx, 0, 0, 1.2, { look: 'rina', t: S.t, eyes: S.cur >= 2 ? 'down' : 'open', lookX: 1, smile: 0, shadow: false, blinkSeed: 2 }); ctx.restore();
  paint(ctx, P('quilt2', () => [[W / 2 - 220, 430], [W / 2 + 190, 430], [W / 2 + 190, 590], [W / 2 - 220, 590]]), '#a9cfe0', 4);
  const open = ease(seg(S.since(1), 0.5, 2));
  fridge(ctx, W / 2 + 300, 600, 130, 200, { t: S.t, open });
  paint(ctx, P('amyframe', () => rect(W / 2 + 264, 352, 46, 46)), '#c9b89a', 2); ctx.save(); ctx.translate(W / 2 + 287, 404); ctx.beginPath(); ctx.rect(-19, -48, 38, 40); ctx.clip(); ctx.fillStyle = '#f2b8a0'; ctx.fillRect(-20, -50, 40, 44); person(ctx, 0, 30, 0.22, { look: 'amy', t: 0, smile: 0.8, shadow: false }); ctx.restore();
  if (open > 0) { paint(ctx, P('dish', () => ell(0, 0, 34, 9, 20)), 'rgba(230,245,252,0.8)', 1); ctx.save(); ctx.translate(W / 2 + 300, 470); paint(ctx, P('dish', () => ell(0, 0, 34, 9, 20)), 'rgba(230,245,252,0.8)', 1); ctx.restore(); iceCube(ctx, W / 2 + 300, 470, 0.9 - S.p * 0.08, 0.1 + S.p * 0.1, S.t); if (S.cur >= 2) sparkle(ctx, W / 2 + 300, 440, S.t, 6, 30, '#ffffff'); }
};

// ---------- Part Two ----------
SC.birth = (ctx, S) => {
  const pal = PAL.mint;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('scward', g => { room(g, { ...pal, bg: '#dcefe2' }); mirror(g, c => { arch(c, 260, 130, 150, 220, '#bfe0ee', '#f6fbf8', 3); }); paint(g, cut(ell(W / 2, 160, 50, 50, 30), 7), '#f6fbf8', 3); }));
  const c = S.cur;
  // a steel table in the exact centre
  paint(ctx, P('steel', () => rect(W / 2 - 160, 520, 320, 22)), '#b8c2c6', 5); paint(ctx, P('steelleg', () => rect(W / 2 - 10, 542, 20, 160)), '#98a2a6', 3);
  paint(ctx, P('pan', () => [[W / 2 - 90, 500], [W / 2 + 90, 500], [W / 2 + 76, 522], [W / 2 - 76, 522]]), '#d6dcde', 3);
  const rushed = c >= 2 ? ease(seg(S.since(2), 0, 2.5)) : 0;
  if (c >= 1 && rushed < 0.9) iceCube(ctx, W / 2, 506, 0.9, c >= 1 ? 0.05 + seg(S.since(1), 0, 5) * 0.12 : 0, S.t);
  // the emergency freezer, wheeled in from the left at top speed
  if (c >= 2) { const x = lerp(-200, W / 2 - 330, ease(seg(S.since(2), 0, 1.6))); fridge(ctx, x, 690, 140, 200, { t: S.t, color: '#f6fbf8', hum: S.since(2) > 2 }); for (const wx of [-50, 50]) { ctx.fillStyle = '#4a4a4a'; ctx.beginPath(); ctx.arc(x + wx, 700, 10, 0, TAU); ctx.fill(); } }
  person(ctx, W / 2 + 300, 700, 1.2, { look: 'nurse', t: S.t, face: -1, eyes: c >= 1 ? 'wide' : 'open', smile: 0, aL: c >= 1 && c < 3 ? 1.2 : 0.2, blinkSeed: 3 });
  if (c >= 3) {
    person(ctx, W / 2 - 120, 700, 1.25, { look: 'doctor', t: S.t, face: 1, smile: -0.3, brows: 'sad', mouth: S.mouth('doctor'), eyes: 'down', blinkSeed: 4 });
    // the mother, holding a calm baby
    person(ctx, W / 2 + 120, 700, 1.15, { look: 'nb1', t: S.t, face: -1, eyes: 'down', smile: 0.5, aR: 1.0, eR: 1.4, aL: 1.0, eL: 1.4, blinkSeed: 5, hold: (cc, B) => { paint(cc, P('bundle2', () => ell(0, B.shY + 70, 40, 26, 24)), '#f6fbfd', 3); paint(cc, P('bface2', () => ell(18, B.shY + 64, 13, 12, 14)), '#f7e6da', 1); } });
  }
  if (c === 0) placard(ctx, W / 2, 140, 380, ['Souls, a few examples', 'pebble · spoon · feather · ice cube'], pal, ease(seg(S.t, 2, 3)));
};

// ---------- Part Three: an open book with a little stage inside ----------
function bookStage(ctx, S, pal, drawLeft, drawRight) {
  ctx.fillStyle = pal.mid; ctx.fillRect(0, 0, W, H);
  paint(ctx, P('bkcover', () => rrect(110, 70, W - 220, 560, 14)), pal.deep, 6);
  paint(ctx, P('bkpL', () => [[130, 90], [W / 2, 100], [W / 2, 620], [130, 610]]), '#fbf6ea', 2);
  paint(ctx, P('bkpR', () => [[W / 2, 100], [W - 130, 90], [W - 130, 610], [W / 2, 620]]), '#fbf6ea', 2);
  ctx.save(); const g = ctx.createLinearGradient(W / 2 - 40, 0, W / 2 + 40, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(60,40,20,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(W / 2 - 40, 100, 80, 520); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(150, 110, W / 2 - 180, 490); ctx.clip(); drawLeft(ctx); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 + 30, 110, W / 2 - 180, 490); ctx.clip(); drawRight(ctx); ctx.restore();
}
function pageText(ctx, title, x, lines) { textCard(ctx, title.toUpperCase(), x, 160, 18, '#5a3a2a', 'Jost', 'center', 1, false, 4, '600'); ctx.fillStyle = 'rgba(90,60,40,0.35)'; for (let i = 0; i < lines; i++) ctx.fillRect(x - 170 + (i % 3) * 4, 200 + i * 22, 340 - (i % 4) * 30, 3); }
function candle(ctx, x, y, s, t, ends = 2, left = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const L = 100 * left; paint(ctx, P('cnd' + Math.round(L), () => rect(-L / 2, -6, L, 12)), '#fbf3e6', 2);
  for (const sd of (ends === 2 ? [-1, 1] : [1])) { const fx = sd * L / 2 + sd * 6; ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, fx, -4, 50, 'rgba(255,190,90,A)', 0.6); ctx.restore(); ctx.fillStyle = '#f6c45a'; ctx.beginPath(); ctx.ellipse(fx, -6 + Math.sin(t * 9 + sd) * 1, 6, 12, sd * 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(fx, -4, 2.5, 6, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
SC.book_millay = (ctx, S) => {
  const pal = PAL.pink;
  cam(ctx, S, 1.0, 1.05);
  if (S.cur === 0) {
    blit(ctx, bgOf('scread', g => { room(g, { ...P2, bg: '#c9dfeb' }); glacierPic(g, W / 2 - 90, 100, 180, 130, 61); }));
    paint(ctx, P('chair', () => rrect(W / 2 - 130, 330, 260, 330, 40)), '#4a7a9a', 5);
    person(ctx, W / 2, 740, 1.3, { look: 'rina', t: S.t, sit: true, eyes: 'down', smile: 0.2, aR: 0.6, eR: 1.6, aL: 0.6, eL: 1.6, blinkSeed: 6, hold: (cc, B) => paint(cc, P('rbook', () => rect(-36, B.shY + 60, 72, 50)), '#b5556a', 2) });
    fridge(ctx, W / 2 + 260, 640, 110, 160, { t: S.t, hum: true });
    return;
  }
  const left = S.cur === 2 ? 1 - ease(seg(S.since(2), 0, 6)) * 0.85 : 1;
  bookStage(ctx, S, pal, c => pageText(c, 'Edna St. Vincent Millay', W / 4 + 30, 18), c => {
    c.fillStyle = '#2a2236'; c.fillRect(W / 2 + 30, 110, W / 2, 490);
    person(c, W * 0.75 - 20, 560, 0.9, { look: 'millay', t: S.t, eyes: 'open', smile: 0.6, aR: 1.5, eR: 0.2, blinkSeed: 7 });
    candle(c, W * 0.75 + 70, 300, 1.2, S.t, 2, left);
    for (let i = 0; i < 6; i++) { const a = S.t * 2 + i, rr = 70 + (i % 3) * 20; c.fillStyle = '#e8dcc8'; c.save(); c.translate(W * 0.75 + 70 + Math.cos(a) * rr, 300 + Math.sin(a * 1.3) * rr * 0.6); c.rotate(a); c.beginPath(); c.ellipse(-4, 0, 6, 3, 0.5, 0, TAU); c.ellipse(4, 0, 6, 3, -0.5, 0, TAU); c.fill(); c.restore(); }
    if (S.cur === 2) textCard(c, 'Shall I be brilliant today?', W * 0.75, 170, 24, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(2), 3, 4)), false);
  });
};
SC.book_eliot = (ctx, S) => {
  const pal = { ...PAL.mint, mid: '#9fb8a8' };
  cam(ctx, S, 1.0, 1.05);
  const brew = S.cur === 1;
  bookStage(ctx, S, pal, c => pageText(c, 'T. S. Eliot', W / 4 + 30, 18), c => {
    c.fillStyle = brew ? '#f2e2c4' : '#d8d2c4'; c.fillRect(W / 2 + 30, 110, W / 2, 490);
    paint(c, P('etable', () => rect(W / 2 + 60, 440, W / 2 - 120, 18)), '#6a4a3a', 3);
    person(c, W * 0.75 - 80, 600, 0.95, { look: 'eliot', t: S.t, eyes: brew ? 'open' : 'down', smile: brew ? 0.2 : -0.1, mouth: brew ? 0.2 * Math.abs(Math.sin(S.t * 5)) : 0, aR: 1.0, eR: 1.2, blinkSeed: 8 });
    paint(c, P('tin', () => rect(W * 0.75 + 60, 380, 60, 60)), '#a8743a', 3); textCard(c, 'COFFEE', W * 0.75 + 90, 410, 11, '#fbf3e6', 'Jost', 'center', 1, false, 2, '600');
    if (!brew) { c.save(); c.translate(W * 0.75 + 40, 430); c.rotate(-0.4 + Math.sin(S.t * 2) * 0.1); c.fillStyle = '#c0c4c8'; c.fillRect(-2, -40, 4, 40); c.beginPath(); c.ellipse(0, -42, 6, 4, 0, 0, TAU); c.fill(); c.restore(); }
    else { paint(c, P('cup', () => rrect(W * 0.75 - 10, 410, 40, 30, 6)), '#fbf3e6', 2); for (let i = 0; i < 3; i++) { const q = (S.t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = (1 - q) * 0.5; c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.75 + i * 10, 400 - q * 60); c.quadraticCurveTo(W * 0.75 - 10 + i * 10, 380 - q * 60, W * 0.75 + 4 + i * 10, 360 - q * 60); c.stroke(); c.restore(); } for (const sd of [-1, 1]) person(c, W * 0.75 + sd * 150, 610, 0.7, { look: 'clerk', t: S.t, face: -sd, eyes: 'wide', smile: 0.2, blinkSeed: 9 + sd }); }
  });
};
SC.book_joan = (ctx, S) => {
  const pal = { ...PAL.lilac };
  cam(ctx, S, 1.0, 1.05);
  if (S.cur === 2) {
    blit(ctx, bgOf('scread', () => {}));
    paint(ctx, P('chair', () => rrect(W / 2 - 130, 330, 260, 330, 40)), '#4a7a9a', 5);
    const lamp = 1 - ease(seg(S.since(2), 6, 7));
    person(ctx, W / 2, 740, 1.3, { look: 'rina', t: S.t, sit: true, eyes: S.since(2) > 3 ? 'down' : 'open', smile: -0.1, aR: 0.3, aL: 0.3, blinkSeed: 6 });
    fridge(ctx, W / 2 + 260, 640, 110, 160, { t: S.t, hum: true });
    tint(ctx, '#0e1a2a', (1 - lamp) * 0.6);
    return;
  }
  bookStage(ctx, S, pal, c => pageText(c, S.cur === 0 ? 'The Trial of Joan of Arc' : 'Legends of the Romans', W / 4 + 30, 18), c => {
    c.fillStyle = S.cur === 0 ? '#e6efd8' : '#f2ecf6'; c.fillRect(W / 2 + 30, 110, W / 2, 490);
    if (S.cur === 0) {
      paint(c, P('beech', () => [[W * 0.75 - 6, 600], [W * 0.75 + 6, 600], [W * 0.75 + 4, 330], [W * 0.75 - 4, 330]]), '#8a6a4a', 3);
      for (let i = 0; i < 6; i++) paint(c, P('bleaf' + i, () => ell(W * 0.75 + (i % 2 ? 40 : -40), 250 + i * 18, 70, 30, 20), 1.5, 10), ['#7ab06a', '#9ac47a'][i % 2], 2);
      person(c, W * 0.75, 600, 0.95, { look: 'joan', t: S.t, smile: 0.3, aR: 1.6, eR: 0.2, blinkSeed: 10, hold: (cc, B) => { cc.save(); cc.translate(B.shW + 60, B.shY - 30); cc.rotate(-0.5); cc.fillStyle = '#8a6a4a'; cc.fillRect(-2, -40, 4, 60); cc.fillStyle = '#7ab06a'; cc.beginPath(); cc.ellipse(0, -44, 10, 6, 0.5, 0, TAU); cc.fill(); cc.restore(); } });
      for (const sd of [-1, 1]) person(c, W * 0.75 + sd * 170, 610, 0.75, { look: 'soldier', t: S.t, face: -sd, smile: 0.5, eyes: 'happy', blinkSeed: 11 + sd });
    } else {
      paint(c, P('rostrum', () => rect(W * 0.75 - 70, 470, 140, 130)), '#ddd2ea', 4);
      person(c, W * 0.75, 560, 0.95, { look: 'cicero', t: S.t, smile: 0, mouth: 0.15 + 0.15 * Math.abs(Math.sin(S.t * 6)), aR: 1.7 + Math.sin(S.t * 2) * 0.2, eR: 0.3, blinkSeed: 12 });
      c.fillStyle = '#8a8270'; c.beginPath(); c.arc(W * 0.75 + 180, 200, 14, 0, TAU); c.fill(); textCard(c, 'the pebble', W * 0.75 + 180, 236, 18, '#3a2a5a', 'EBGaramondI', 'center', 1, false);
    }
  });
};

// ---------- Part Four: the office ----------
function officeBg() {
  return bgOf('scoffice', g => {
    const pal = PAL.yellow; g.fillStyle = '#efe0b0'; g.fillRect(0, 0, W, H);
    // the harbour windows along the back
    for (let i = 0; i < 5; i++) { const x = 90 + i * 230; paint(g, cut(rect(x, 80, 180, 200), 3 + i), '#fbf6ea', 3); g.fillStyle = '#a9d3e8'; g.fillRect(x + 10, 90, 160, 180); g.fillStyle = '#6aa0c4'; g.fillRect(x + 10, 210, 160, 60); paint(g, cut([[x + 50, 210], [x + 120, 210], [x + 110, 226], [x + 60, 226]], 13 + i), '#fbf6ea', 1); paint(g, cut([[x + 84, 210], [x + 84, 150], [x + 120, 205]], 23 + i), '#f6efe0', 1); }
    paint(g, cut(rect(-10, 300, W + 20, 260), 30), '#e8d29a', 3);
    paint(g, cut(rect(-10, 560, W + 20, 180), 31), '#c4a46a', 4);
    // a row of cubicle walls, perfectly regular
    for (let i = 0; i < 7; i++) { const x = 40 + i * 180; paint(g, cut(rect(x, 400, 160, 170), 40 + i), '#b9c6b0', 4); paint(g, cut(rect(x, 396, 160, 10), 50 + i), '#8a9a80', 2); }
  });
}
function printer(ctx, x, y, t, on) { paint(ctx, P('prn', () => rrect(-50, -60, 100, 60, 6)), '#e6e2d6', 4); ctx.save(); ctx.translate(x, y); paint(ctx, P('prn', () => rrect(-50, -60, 100, 60, 6)), '#e6e2d6', 4); paint(ctx, P('prnt', () => rect(-36, -70, 72, 12)), '#d6d2c6', 2); if (on) { const k = (t * 0.7) % 1; ctx.fillStyle = '#fbfbf6'; ctx.fillRect(-30, -70 - k * 30, 60, k * 30); } ctx.fillStyle = on ? '#7ab06a' : '#aaa'; ctx.beginPath(); ctx.arc(36, -30, 3, 0, TAU); ctx.fill(); ctx.restore(); }
function rinaDesk(ctx, S, o = {}) {
  // Rina's cubicle in the exact centre, a printer on each side
  paint(ctx, P('rdesk', () => rect(W / 2 - 150, 560, 300, 20)), '#a8743a', 5);
  person(ctx, W / 2, 720, 1.25, { look: o.look || 'rina', t: S.t, sit: true, eyes: o.eyes || 'down', smile: o.smile || 0, mouth: S.mouth('rina'), blush: o.blush || 0, lookX: o.lookX || 0, aR: 0.5, eR: 1.4, aL: 0.5, eL: 1.4, blinkSeed: 13 });
  paint(ctx, P('rdeskf', () => rect(W / 2 - 140, 580, 280, 140)), '#c48a3a', 4);
  fridge(ctx, W / 2 + 80, 700, 90, 100, { t: S.t, color: '#f2f0ea', hum: true });
  for (const sd of [-1, 1]) printer(ctx, W / 2 + sd * 250, 580, S.t + sd, Math.sin(S.t * 0.7 + sd) > 0.5);
  for (const sd of [-1, 1]) paint(ctx, P('prstand' + sd, () => rect(W / 2 + sd * 250 - 46, 580, 92, 140)), '#b9c6b0', 3);
  if (o.books) for (let i = 0; i < 4; i++) paint(ctx, P('dbook' + i, () => rect(W / 2 - 130, 548 - i * 10, 70 - i * 4, 10)), ['#b5556a', '#4f8a72', '#6e5a9a', '#c48a3a'][i], 1);
}
SC.office = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, W / 2, 470);
  blit(ctx, officeBg());
  const c = S.cur;
  if (c === 1) {
    // the morning ritual: thermos, sandwich bag, freezer
    const k = seg(S.since(1), 0, 6);
    rinaDesk(ctx, S, { eyes: 'down' });
    paint(ctx, P('thermos', () => rrect(W / 2 - 80, 490, 34, 70, 8)), '#4a7a9a', 3);
    if (k < 1) iceCube(ctx, lerp(W / 2 - 60, W / 2 + 80, ease(k)), lerp(480, 640, ease(k)) - Math.sin(k * Math.PI) * 60, 0.5, 0, S.t);
    return;
  }
  rinaDesk(ctx, S, { books: true });
  // colleagues pass by without stopping
  for (let i = 0; i < 3; i++) { const x = ((S.t * 50 + i * 480) % (W + 300)) - 150; person(ctx, i % 2 ? W - x : x, 700, 1.15, { look: ['clerk', 'cowork', 'clerk2'][i], t: S.t, face: i % 2 ? -1 : 1, walk: S.t * 5 + i, smile: 0, blinkSeed: 20 + i }); }
  if (c === 2) { ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 12; i++) { const q = (S.t * 0.2 + i / 12) % 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); star(W / 2 - 200 + (i % 6) * 80, 380 + q * 200, 6, 2.5, 6).forEach(([a, b], j) => j ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.fill(); } ctx.restore(); placard(ctx, W / 2, 130, 300, ['Name', 'unknown to most'], PAL.yellow, ease(seg(S.since(2), 3, 4))); }
};
SC.jimmy_arrives = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 470);
  blit(ctx, officeBg());
  if (c <= 1) {
    // Jimmy in the middle of a small, delighted crowd
    const ppl = [['clerk', -260], ['cowork', -130], ['clerk2', 130], ['nb2', 260]];
    ppl.forEach(([lk, dx], i) => person(ctx, W / 2 + dx, 700, 1.15, { look: lk, t: S.t, face: dx < 0 ? 1 : -1, eyes: c === 1 && Math.sin(S.t * 2 + i) > 0 ? 'happy' : 'open', smile: c === 1 ? 0.9 : 0.4, mouth: c === 1 ? 0.2 + 0.2 * Math.abs(Math.sin(S.t * 7 + i)) : 0, blinkSeed: 30 + i }));
    person(ctx, W / 2, 700, 1.25, { look: 'jimmy', t: S.t, smile: 0.6, aR: 0.4, eR: 0.6, eyes: 'open', blinkSeed: 31 });
    if (c === 0) placard(ctx, W / 2, 120, 320, ['Jimmy Kesnow', 'office 9, one window'], PAL.yellow, ease(seg(S.t, 3, 4)));
    return;
  }
  rinaDesk(ctx, S, { books: true, eyes: c >= 3 && c < 6 ? 'open' : 'down', smile: c >= 4 ? 0.4 : 0.1, blush: c >= 4 ? 0.5 : 0, lookX: 0.6 });
  const leave = c === 6 ? ease(seg(S.since(6), 1, 3)) : 0;
  person(ctx, lerp(W / 2 + 200, W / 2 + 420, leave), 700, 1.25, { look: 'jimmy', t: S.t, face: leave > 0 ? 1 : -1, walk: leave > 0 && leave < 1 ? S.t * 6 : null, smile: 0.6, mouth: S.mouth('jimmy'), aL: 0.4, eL: 0.6, blinkSeed: 31 });
  if (c === 6) person(ctx, W - 120, 700, 1.15, { look: 'cowork', t: S.t, face: -1, mouth: S.mouth('cowork'), smile: 0.8, aR: 1.8, eR: 0.3, blinkSeed: 32 });
  if (c === 5) textCard(ctx, 'THERMOSTAT  ·  19°  ·  20°  ·  21°', W / 2, 140, 18, PAL.yellow.ink, 'Jost', 'center', ease(seg(S.since(5), 1, 2)), false, 4, '600');
};
SC.jimmy_eyes = (ctx, S) => {
  const c = S.cur;
  if (c <= 1) {
    // an extreme close-up of Rina's eyes, dead centre: the sea under ice
    ctx.fillStyle = '#f7e6da'; ctx.fillRect(0, 0, W, H);
    cam(ctx, S, 1.0, 1.08);
    for (const sd of [-1, 1]) {
      const x = W / 2 + sd * 220, y = 360;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, 150, 80, 0, 0, TAU); ctx.fill();
      const g = ctx.createRadialGradient(x, y, 10, x, y, 70); g.addColorStop(0, '#1e5a7a'); g.addColorStop(0.6, '#4aa0c8'); g.addColorStop(1, '#bfe6f6'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 70, 0, TAU); ctx.fill();
      ctx.fillStyle = '#10202a'; ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x + 20, y - 22, 10, 0, TAU); ctx.fill();
      // thin sheet of ice across the iris
      ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 60 + k * 30, y - 50); ctx.lineTo(x - 40 + k * 30, y + 50); ctx.stroke(); } ctx.restore();
      const bl = ((S.t % 4.3) < 0.15); ctx.fillStyle = '#f7e6da'; if (bl) ctx.fillRect(x - 160, y - 90, 320, 180);
      inked(ctx, cc => { cc.moveTo(x - 150, y); cc.quadraticCurveTo(x, y - 110, x + 150, y); }, '#cdb88a', 6);
    }
    return;
  }
  cam(ctx, S, 1.02, 1.08, W / 2, 470);
  blit(ctx, officeBg());
  const stuck = c === 3, leave = c === 4 ? ease(seg(S.since(4), 1.5, 3.5)) : 0;
  rinaDesk(ctx, S, { books: true, eyes: stuck ? 'wide' : 'open', smile: stuck ? -0.3 : 0.4, blush: 0.6, lookX: 0.6 });
  if (stuck) { ctx.save(); ctx.translate(W / 2, 440); ctx.fillStyle = 'rgba(220,242,252,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.restore(); }
  person(ctx, lerp(W / 2 + 200, W + 150, leave), 700, 1.25, { look: 'jimmy', t: S.t, face: leave > 0 ? 1 : -1, walk: leave > 0 && leave < 1 ? S.t * 6 : null, smile: 0.6, mouth: S.mouth('jimmy'), aL: c === 2 ? 1.0 : 0.4, eL: 0.6, blinkSeed: 31, hold: (cc, B) => { if (c === 2) paint(cc, P('catbook', () => rect(-B.shW - 50, B.shY + 50, 36, 46)), '#6e5a9a', 2); } });
};

// ---------- Part Five: Amy ----------
function matchbox(ctx, x, y, s, n, t, open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('mbtray', () => rect(-40, -26, 80, 26)), '#f6efe0', 3);
  for (let i = 0; i < n; i++) { ctx.fillStyle = '#e8d6b0'; ctx.fillRect(-34 + i * 7, -34, 4, 30); ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.ellipse(-32 + i * 7, -36, 3.4, 4.2, 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(-40 - open * 60, 0); paint(ctx, P('mbsleeve', () => rect(0, -28, 80, 30)), '#d0342c', 3); textCard(ctx, 'AMY', 40, -13, 12, '#fbf3e6', 'Jost', 'center', 1, false, 3, '600'); ctx.restore();
  ctx.restore();
}
SC.amy_dorm = (ctx, S) => {
  const pal = PAL.salmon;
  cam(ctx, S, 1.0, 1.05, W / 2, 440);
  blit(ctx, bgOf('dorm', g => { room(g, pal, { floor: '#b8665a' }); arch(g, W / 2, 110, 220, 260, '#a9d3e8', '#fbf3e6', 3); mirror(g, c => { paint(c, cut(rrect(80, 430, 330, 140, 12), 3), '#f6e0a0', 4); paint(c, cut(rrect(90, 400, 120, 50, 18), 4), '#fbf3e6', 3); }); }));
  // twin beds, mirrored; Rina on the left, Amy on the right
  person(ctx, 280, 700, 1.15, { look: 'rinaYoung', t: S.t, sit: true, face: 1, eyes: S.cur === 1 ? 'wide' : 'open', smile: -0.1, mouth: S.mouth('rina'), aR: 0.4, aL: 0.4, blinkSeed: 40, hold: (cc, B) => paint(cc, P('rthermos', () => rrect(-16, B.shY + 70, 30, 56, 8)), '#4a7a9a', 2) });
  person(ctx, W - 280, 700, 1.15, { look: 'amy', t: S.t, sit: true, face: -1, smile: 0.9, eyes: S.cur === 2 ? 'happy' : 'open', mouth: S.mouth('amy'), aL: S.cur === 2 ? 2.2 : 0.8, eL: 0.4, blinkSeed: 41 });
  matchbox(ctx, W / 2, 560, 1.8, 5, S.t);
  placard(ctx, W / 2, 600, 260, ['Matches remaining', 'about half'], pal, ease(seg(S.t, 2.5, 3.5)));
};
SC.amy_party = (ctx, S) => {
  const pal = PAL.salmon, c = S.cur;
  if (c === 5) { blit(ctx, bgOf('dorm', () => {})); tint(ctx, '#3a2a2a', 0.15); person(ctx, W / 2 - 200, 700, 1.15, { look: 'rinaYoung', t: S.t, face: 1, smile: 0.2, aR: 0.9, eR: 0.3, blinkSeed: 40 }); person(ctx, W / 2 + 200 + ease(seg(S.since(5), 1, 6)) * 500, 700, 1.15, { look: 'amy', t: S.t, face: 1, walk: S.since(5) > 1 ? S.t * 6 : null, smile: 0.8, blinkSeed: 41 }); return; }
  cam(ctx, S, 1.0, 1.06, W / 2, 440);
  blit(ctx, bgOf('party', g => { g.fillStyle = '#3a2440'; g.fillRect(0, 0, W, H); mirror(g, cc => { for (let i = 0; i < 4; i++) paint(cc, cut(ell(120 + i * 130, 120, 30, 30, 20), 3 + i), ['#f6c4d8', '#c4e8f6', '#f6e0a0', '#c4f6d8'][i], 2); }); paint(g, cut(rect(W / 2 - 420, 430, 840, 40), 9), '#8a4a3a', 5); paint(g, cut(rect(W / 2 - 400, 470, 800, 260), 10), '#6a3428', 4); paint(g, cut(rect(-10, 600, W + 20, 140), 11), '#2a1a2a', 3); }));
  // the little freezer behind the counter, which Rina watches the whole time
  fridge(ctx, W / 2 - 420, 690, 120, 150, { t: S.t, hum: true });
  const lit = c >= 1 ? seg(S.since(1), 1.5, 1.6) : 0;
  person(ctx, W / 2 - 230, 690, 1.15, { look: 'rinaYoung', t: S.t, face: 1, eyes: c === 3 && S.since(3) > 3 ? 'happy' : 'open', lookX: c < 3 ? 1 : 0, smile: c >= 3 && S.since(3) > 3 ? 1 : -0.1, mouth: c === 3 && S.since(3) > 3 ? 0.5 + 0.3 * Math.sin(S.t * 10) : 0, blinkSeed: 40 });
  person(ctx, W / 2, 690, 1.15, { look: 'amy', t: S.t, face: -1, smile: 0.9, mouth: S.mouth('amy'), aR: lit > 0 ? 1.6 : 0.4, eR: 0.3, blinkSeed: 41 });
  if (lit > 0) { const left = 1 - clamp((S.t - (S.L[1].s + 1.6)) / 26); const hx = W / 2 + 64, hy = 440; ctx.fillStyle = '#e8d6b0'; ctx.fillRect(hx - 2, hy - 40 * left, 4, 40 * left); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, hx, hy - 40 * left - 8, 60, 'rgba(255,190,90,A)', 0.6); ctx.restore(); ctx.fillStyle = '#f6c45a'; ctx.beginPath(); ctx.ellipse(hx, hy - 40 * left - 8 + Math.sin(S.t * 9), 5, 10, 0, 0, TAU); ctx.fill(); }
  if (c >= 1) person(ctx, W / 2 + 230, 690, 1.15, { look: 'partyBoy', t: S.t, face: -1, smile: 0.7, mouth: 0.15 * Math.abs(Math.sin(S.t * 8)), aL: 1.4 + 0.4 * Math.sin(S.t * 3), aR: 1.4 - 0.4 * Math.sin(S.t * 3), blinkSeed: 42 });
  if (c === 3 && S.since(3) > 3) textCard(ctx, 'ha!', W / 2 - 230, 330, 34, '#f6e0a0', 'EBGaramondI', 'center', 1, false);
};

// ---------- Part Six: Wednesday ----------
SC.plan = (ctx, S) => {
  const c = S.cur;
  if (c === 0) { cam(ctx, S, 1.0, 1.08, W / 2, 470); blit(ctx, officeBg()); rinaDesk(ctx, S, { books: true, eyes: 'open', lookX: 1 }); ctx.save(); ctx.translate(W / 2 + 250, 500); paint(ctx, P('memo', () => rect(-60, -40, 120, 80)), '#fbfbf6', 3); textCard(ctx, 'RE: J. KESNOW', 0, -18, 12, '#3a2a20', 'Jost', 'center', 1, false, 2, '600'); textCard(ctx, 'move to floor 12', 0, 6, 13, '#3a2a20', 'EBGaramondI', 'center', 1, false); ctx.restore(); return; }
  // three items laid out exactly, top-down, like a heist plan: dress, nail varnish, calendar
  ctx.fillStyle = P2.bg; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.03);
  const s1 = S.since(1);
  const show = i => ease(seg(s1, 0.5 + i * 2.4, 1.2 + i * 2.4));
  ctx.save(); ctx.globalAlpha = show(0); ctx.translate(W / 2 - 360, 380); paint(ctx, P('dress', () => [[-50, -150], [50, -150], [44, -100], [90, 120], [-90, 120], [-44, -100]]), '#8cc8e6', 4); ctx.restore();
  ctx.save(); ctx.globalAlpha = show(1); ctx.translate(W / 2, 380); paint(ctx, P('nail', () => rrect(-26, -30, 52, 70, 10)), '#8cc8e6', 3); paint(ctx, P('nailcap', () => rect(-12, -80, 24, 52)), '#2a2a3a', 3); ctx.restore();
  ctx.save(); ctx.globalAlpha = show(2); ctx.translate(W / 2 + 360, 380); paint(ctx, P('cal', () => rect(-90, -110, 180, 220)), '#fbfbf6', 4); paint(ctx, P('calh', () => rect(-90, -110, 180, 40)), PAL.ice.deep, 2); textCard(ctx, 'WEDNESDAY', 0, -90, 16, '#fbfbf6', 'Jost', 'center', 1, false, 3, '600'); ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 10, 40, 34, 0, 0, TAU); ctx.stroke(); textCard(ctx, '14', 0, 10, 40, '#3a2a20', 'Jost', 'center', 1, false, 0, '600'); ctx.restore();
  ['ice blue', 'to match her eyes', 'nothing to talk about'].forEach((t, i) => textCard(ctx, t, W / 2 + (i - 1) * 360, 560, 22, P2.ink, 'EBGaramondI', 'center', show(i), false));
};
SC.walk = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.03, W / 2, 470);
  blit(ctx, bgOf('corridor', g => { room(g, PAL.yellow, { floor: '#c4a46a' }); for (let i = 0; i < 5; i++) { const x = 110 + i * 265; paint(g, cut(rect(x - 70, 200, 140, 350), 3 + i), '#e8d29a', 3); textCard(g, String(i + 7), x, 230, 18, PAL.yellow.ink, 'Jost', 'center', 1, false, 2, '600'); } }));
  // five office doors; as Rina passes, each one closes, except Jimmy's in the middle
  const s1 = S.since(1);
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 265, jim = i === 2;
    const shut = jim ? 0 : (c >= 1 ? ease(seg(s1, 1.5 + [0, 1, 0, 2, 3][i] * 1.2, 2.1 + [0, 1, 0, 2, 3][i] * 1.2)) : 0);
    if (!shut || shut < 1) { ctx.fillStyle = '#fbf3d6'; ctx.fillRect(x - 60, 255, 120, 290); if (jim) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, 400, 120, 'rgba(255,230,160,A)', 0.4); ctx.restore(); } }
    ctx.save(); ctx.translate(x - 60, 0); ctx.scale(lerp(0.12, 1, shut), 1); paint(ctx, P('odoor', () => rect(0, 255, 120, 290)), '#a8743a', 3); ctx.restore();
  }
  const x = c === 0 ? W / 2 - 300 : c === 1 ? lerp(120, W - 140, seg(s1, 0, 11)) : lerp(W - 140, 110 + 2 * 265 + 60, ease(seg(S.since(2), 0, 3)));
  person(ctx, x, 700, 1.25, { look: 'rinaDress', t: S.t, face: c === 2 ? -1 : 1, walk: c >= 1 ? S.t * 4 : null, eyes: 'open', smile: 0.1, aR: 0.9, eR: 1.3, blinkSeed: 50, hold: (cc, B) => { if (c < 2 || S.since(2) < 4) shotGlass(cc, B.shW - 20, B.shY + 120, 0.5, 0.05 + S.p * 0.2, S.t); } });
  if (c === 2 && S.since(2) > 4) shotGlass(ctx, 110 + 2 * 265 + 90, 560, 0.7, 0.3, S.t);
  if (c >= 1) for (let i = 0; i < 10; i++) { const q = (S.t * 0.3 + i / 10) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.fillStyle = '#ffffff'; ctx.beginPath(); star(x - 80 + (i % 5) * 40, 380 + q * 200, 5, 2, 6).forEach(([a, b], j) => j ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.fill(); ctx.restore(); }
};
SC.jimmy_office = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.06, W / 2, 440);
  const late = c >= 4 ? ease(seg(S.since(4), 0, S.L[4].e - S.L[4].s + 1)) : 0;
  blit(ctx, bgOf('jimoffice', g => { room(g, { ...PAL.yellow, bg: '#f2dca0' }); arch(g, W / 2, 120, 200, 240, '#a9c6d8', '#fbf6ea', 3); mirror(g, cc => { paint(cc, cut(rect(140, 160, 160, 220), 3), '#8a6a4a', 4); for (let i = 0; i < 3; i++) paint(cc, cut(rect(154, 180 + i * 66, 132, 50), 4 + i), '#6e5236', 1); }); }));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${Math.round(220 - late * 60)},${Math.round(200 - late * 110)},${0.15 + late * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  paint(ctx, P('jdesk', () => rect(W / 2 - 220, 540, 440, 24)), '#8a5a35', 5);
  const laugh = c >= 4;
  person(ctx, W / 2 - 150, 700, 1.25, { look: 'rinaDress', t: S.t, face: 1, smile: laugh ? 1 : 0.4, eyes: laugh && Math.sin(S.t * 1.5) > 0 ? 'happy' : 'open', mouth: S.mouth('rina') + (laugh ? 0.3 * Math.max(0, Math.sin(S.t * 3)) : 0), blush: 0.6, blinkSeed: 50 });
  person(ctx, W / 2 + 150, 700, 1.25, { look: 'jimmy', t: S.t, face: -1, smile: laugh ? 1 : 0.6, eyes: laugh && Math.sin(S.t * 1.5 + 1) > 0 ? 'happy' : 'open', mouth: S.mouth('jimmy') + (laugh ? 0.3 * Math.max(0, Math.sin(S.t * 3 + 1)) : 0), blinkSeed: 31 });
  paint(ctx, P('jdeskf', () => rect(W / 2 - 210, 564, 420, 160)), '#a8743a', 4);
  // the salt shaker, dead centre on the desk
  ctx.save(); ctx.translate(W / 2, 540); paint(ctx, P('salt', () => [[-14, 0], [14, 0], [10, -46], [-10, -46]]), 'rgba(240,246,250,0.95)', 3); paint(ctx, P('saltcap', () => rrect(-11, -58, 22, 14, 5)), '#c0c4c8', 2); ctx.fillStyle = '#555'; for (const dx of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(dx, -54, 1.2, 0, TAU); ctx.fill(); } ctx.restore();
  if (c === 2) { sparkle(ctx, W / 2, 470, S.t, 8, 50, '#ffffff'); placard(ctx, W / 2, 110, 280, ['Salt', 'the soul of Jimmy Kesnow'], PAL.yellow, ease(seg(S.since(2), 5, 6))); }
  if (c === 3) { for (let i = 0; i < 6; i++) { const q = (S.t * 0.5 + i / 6) % 1; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(W / 2 - 10 + i * 4, 470 + q * 60, 1.6, 0, TAU); ctx.fill(); } }
  if (laugh) { const clock = (S.t * 0.6) % TAU; ctx.save(); ctx.translate(W / 2, 80); paint(ctx, P('jclock', () => ell(0, 0, 30, 30, 24)), '#fbf6ea', 3); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(clock) * 22, -Math.cos(clock) * 22); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(clock / 12) * 14, -Math.cos(clock / 12) * 14); ctx.stroke(); ctx.restore(); }
};
SC.melted = (ctx, S) => {
  const c = S.cur;
  if (c === 1) {
    // overhead insert: the glass, only water
    ctx.fillStyle = '#c4a46a'; ctx.fillRect(0, 0, W, H);
    cam(ctx, S, 1.0, 1.1);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#e6f2f8'; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 20, 170, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 20, 170, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(160,210,235,0.5)'; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 20, 150, 0, TAU); ctx.fill();
    for (let k = 0; k < 3; k++) { const q = (S.t * 0.3 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 20, q * 140, 0, TAU); ctx.stroke(); ctx.restore(); }
    return;
  }
  cam(ctx, S, 1.0, 1.06, W / 2, 470);
  blit(ctx, bgOf('corridor', () => {}));
  tint(ctx, '#c4603a', 0.25);
  const x = 110 + 2 * 265;
  for (let i = 0; i < 5; i++) { if (i === 2) continue; ctx.save(); paint(ctx, P('odoorc', () => rect(110 + i * 265 - 60, 255, 120, 290)), '#a8743a', 3); ctx.restore(); }
  ctx.fillStyle = '#fbf3d6'; ctx.fillRect(x - 60, 255, 120, 290);
  person(ctx, x + (c === 2 ? -ease(seg(S.since(2), 4, 7)) * 60 : 70), 700, 1.25, { look: 'rinaDress', t: S.t, face: c === 2 ? -1 : 1, eyes: c === 2 ? 'down' : 'open', smile: c === 2 ? -0.2 : 0.2, tear: c === 2 ? 0.6 : 0, aR: c === 0 ? 0.9 : 0.3, eR: 1.3, blinkSeed: 50, hold: (cc, B) => { if (c === 0 && S.since(0) > 2) shotGlass(cc, B.shW - 20, B.shY + 120, 0.5, 1, S.t); } });
  if (c === 0 && S.since(0) < 2) shotGlass(ctx, x + 90, 560, 0.7, 1, S.t);
};
SC.waves = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, W / 2, 380);
  blit(ctx, bgOf('scsea', g => { sky(g, [[0, '#f2b8a0'], [0.6, '#f6d6c0'], [1, '#d6e9f2']], 420); paint(g, cut(ell(W / 2, 400, 80, 80, 40), 3), '#fbe7c0', 2); }));
  for (let L = 0; L < 5; L++) { const y = 400 + L * 64; const pts = [[-60, H + 10]]; for (let x = -60; x <= W + 60; x += 40) pts.push([x + Math.sin(S.t * 0.5 + L) * 20, y + Math.sin(x / 80 + S.t * (0.8 + L * 0.25) + L) * (6 + L * 2)]); pts.push([W + 60, H + 10]); const p = new Path2D(); pts.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); paint(ctx, p, ['#a9cfe0', '#8ab8d0', '#6aa0c4', '#4a88b0', '#3a709a'][L], 3); }
  // Rina and Jimmy, small, side by side, dead centre on the shore of the sea in her heart
  ctx.save(); ctx.globalAlpha = ease(seg(S.t, 2, 5));
  person(ctx, W / 2 - 50, 470, 0.6, { look: 'rinaDress', t: S.t, face: 1, smile: 1, eyes: 'happy', aR: 0.6, shadow: false, blinkSeed: 50 });
  person(ctx, W / 2 + 50, 470, 0.6, { look: 'jimmy', t: S.t, face: -1, smile: 1, eyes: 'happy', aL: 0.6, shadow: false, blinkSeed: 31 });
  ctx.restore();
  if (S.cur >= 2) for (let i = 0; i < 6; i++) { const q = (S.t * 0.25 + i / 6) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; ctx.translate(W / 2 + Math.sin(i * 2) * 200, 300 - q * 200); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-14, -10, 28, 20); ctx.strokeStyle = PAL.salmon.deep; ctx.strokeRect(-14, -10, 28, 20); ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(0, 2); ctx.lineTo(14, -10); ctx.stroke(); ctx.restore(); }
};
SC.amy_letter = (ctx, S) => {
  const pal = PAL.salmon, c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('beach', g => { sky(g, [[0, '#f6d6c0'], [1, '#f2b8a0']], 380); for (let L = 0; L < 3; L++) paint(g, cut(rect(-10, 380 + L * 30, W + 20, 40), 3 + L, 2, 20), ['#a9cfe0', '#8ab8d0', '#6aa0c4'][L], 3); paint(g, cut(rect(-10, 470, W + 20, 260), 9, 2, 20), '#f2dca0', 4); mirror(g, cc => { paint(cc, cut([[120, 470], [140, 280], [150, 470]], 10), '#8a6a4a', 3); for (let i = 0; i < 5; i++) paint(cc, cut([[140, 280], [60 + i * 40, 240 + (i % 2) * 30], [140, 300]], 11 + i), '#6a9a5a', 2); }); }));
  if (c === 0) { person(ctx, W / 2, 700, 1.25, { look: 'amyOld', t: S.t, smile: 0.8, eyes: 'happy', aR: 2.2, eR: 0.2, blinkSeed: 60 }); matchbox(ctx, W / 2 + 200, 650, 1.5, 0, S.t, 1); }
  else if (c === 1) {
    const s1 = S.since(1);
    if (s1 < 6) { tint(ctx, '#2a2440', 0.5); paint(ctx, P('cake', () => rrect(W / 2 - 80, 520, 160, 80, 10)), '#f6c4d8', 4); for (let i = 0; i < 5; i++) { const x = W / 2 - 50 + i * 25; ctx.fillStyle = '#fbf3e6'; ctx.fillRect(x - 2, 494, 4, 26); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, 486, 30, 'rgba(255,190,90,A)', 0.6); ctx.restore(); ctx.fillStyle = '#f6c45a'; ctx.beginPath(); ctx.ellipse(x, 486, 4, 8, 0, 0, TAU); ctx.fill(); } for (const sd of [-1, 1]) person(ctx, W / 2 + sd * 220, 700, 1.1, { look: sd < 0 ? 'partyBoy' : 'cowork', t: S.t, face: -sd, smile: 1, eyes: 'happy', mouth: 0.3, blinkSeed: 61 + sd }); }
    else { matchbox(ctx, W / 2, 560, 2.4, 0, S.t, 0.6); const k = ease(seg(s1, 7, 10)); ctx.save(); ctx.translate(lerp(W / 2 + 300, W / 2 - 10, k), 530); ctx.fillStyle = '#e0645a'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 14, 0, 0, TAU); ctx.fill(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 26, -12, 8, 6, sd * 0.5, 0, TAU); ctx.fill(); } ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(-6, -10, 2, 0, TAU); ctx.arc(6, -10, 2, 0, TAU); ctx.fill(); ctx.restore(); }
  } else if (c === 2) {
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
    paint(ctx, P('bigbox', () => rect(W / 2 - 260, 260, 520, 260)), '#f6efe0', 6); paint(ctx, P('bigboxin', () => rect(W / 2 - 240, 280, 480, 220)), '#e8dcc4', 1);
    const s2 = S.since(2); const shows = [2, 3.5, 5, 6.5];
    ['buttons', 'needle & thread', 'a spider, to be carried out'].forEach((t, i) => { const a = ease(seg(s2, shows[i], shows[i] + 0.8)); if (!a) return; ctx.save(); ctx.globalAlpha = a; const x = W / 2 - 160 + i * 160; if (i === 0) for (let k = 0; k < 4; k++) { ctx.fillStyle = ['#d0342c', '#4f8a72', '#f2d98a', '#4a7a9a'][k]; ctx.beginPath(); ctx.arc(x - 20 + (k % 2) * 30, 380 + Math.floor(k / 2) * 30, 12, 0, TAU); ctx.fill(); } if (i === 1) { ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 40, 420); ctx.lineTo(x + 40, 360); ctx.stroke(); ctx.strokeStyle = '#c84a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 40, 360); ctx.bezierCurveTo(x + 80, 400, x - 20, 440, x + 20, 470); ctx.stroke(); } if (i === 2) { ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.arc(x, 400, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a1a1a'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const a2 = k / 8 * TAU; ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x + Math.cos(a2) * 22, 400 + Math.sin(a2) * 18); ctx.stroke(); } } ctx.restore(); textCard(ctx, t, x, 560, 20, pal.ink, 'EBGaramondI', 'center', a, false); });
  } else {
    // Rina reads the letter by the sea, and smiles
    person(ctx, W / 2, 700, 1.25, { look: 'rinaDress', t: S.t, smile: 0.9, eyes: S.since(3) > 6 ? 'happy' : 'down', aR: 0.9, eR: 1.4, aL: 0.9, eL: 1.4, blinkSeed: 50, hold: (cc, B) => paint(cc, P('aletter', () => rect(-40, B.shY + 50, 80, 56)), '#fbf6ea', 2) });
    if (S.since(3) > 5) sparkle(ctx, W / 2, 420, S.t, 10, 120, '#ffffff');
  }
};
