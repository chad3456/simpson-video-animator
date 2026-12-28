// Storybook-cinema look for the paper-cut films: strict symmetry, flat frontal sets, pastel palettes,
// framed title cards with spaced capitals, museum placards, and a deadpan uniformed Curator.
'use strict';
window.SC = window.SC || {};
var SC = window.SC;
const PAL = {
  pink: { bg: '#f3cbc5', mid: '#e7a2a4', deep: '#b5556a', accent: '#f2d98a', ink: '#5a2a34', floor: '#c98a8a' },
  mint: { bg: '#cfe6d4', mid: '#9fcab0', deep: '#4f8a72', accent: '#f2b48a', ink: '#22463a', floor: '#86b096' },
  lilac: { bg: '#ddd0ea', mid: '#b9a6d6', deep: '#6e5a9a', accent: '#f2d98a', ink: '#3a2a5a', floor: '#a594c4' },
  blue: { bg: '#25305e', mid: '#3e4c8c', deep: '#141b3e', accent: '#f6d98a', ink: '#f4efe0', floor: '#1b2450' },
  yellow: { bg: '#f6e3a1', mid: '#eccb6a', deep: '#c48a3a', accent: '#d9665a', ink: '#5a3a1a', floor: '#d9b25a' },
  ice: { bg: '#d6e9f2', mid: '#a9cfe0', deep: '#4a7a9a', accent: '#f6efe0', ink: '#1e3a52', floor: '#8ab4c8' },
  salmon: { bg: '#f2b8a0', mid: '#e48c78', deep: '#a8443e', accent: '#f6e0a0', ink: '#4a1e1a', floor: '#c4705e' },
};
Object.assign(LOOKS, {
  curator: { body: 'adult', skin: '#f2cfb6', hair: '#5a3a26', hairStyle: 'short', top: '#8a2a3a', top2: '#741f30', bottom: '#2c2a3a', hat: 'pillbox', mustache: true, h: 1.0 },
  delegate: { body: 'adult', skin: '#c99a72', hair: '#1c1820', hairStyle: 'short', top: '#d9a13a', top2: '#c08a2a', bottom: '#5a4a3a', glasses: true },
});
function cam(ctx, S, z0 = 1, z1 = 1.04, fx = W / 2, fy = H / 2) { const z = lerp(z0, z1, ease(S.p)); ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); }
function blit(ctx, c, x = 0, y = 0) { ctx.drawImage(c, x, y); }
function tint(ctx, color, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
function textCard(ctx, txt, x, y, size, color, font = 'Jost', align = 'center', alpha = 1, shadow = true, spacing = 0, weight = '') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (spacing) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = 'rgba(40,25,10,0.3)'; ctx.shadowBlur = 3; ctx.shadowOffsetX = 1.2; ctx.shadowOffsetY = 2; }
  ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.restore();
}
function sparkle(ctx, x, y, t, n = 10, r = 60, color = '#ffe9a8') {
  for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.8, rr = r * (0.5 + 0.5 * Math.sin(t * 2 + i)), s = 2 + 2 * Math.sin(t * 5 + i * 2); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.fillStyle = color; ctx.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); ctx.beginPath(); star(0, 0, s * 2, s * 0.7, 4).forEach(([a2, b], k) => k ? ctx.lineTo(a2, b) : ctx.moveTo(a2, b)); ctx.fill(); ctx.restore(); }
}
// draw fn, then its mirror image about the vertical centre line: the whole set is symmetrical
function mirror(ctx, fn) { fn(ctx, 1); ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); fn(ctx, -1); ctx.restore(); }
// placard path is built around the origin; translate before painting
function placard(ctx, x, y, w, lines, pal = PAL.pink, alpha = 1) { placardAt(ctx, x, y, w, lines, pal, alpha); }
function placardAt(ctx, x, y, w, lines, pal, alpha = 1) { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; const h = 26 + lines.length * 24; paint(ctx, P('plc' + w + 'x' + h, () => rect(-w / 2, 0, w, h), 0.5, 30), '#fbf6ea', 3); ctx.strokeStyle = pal.deep; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2 + 6, 6, w - 12, h - 12); ctx.restore(); ctx.save(); ctx.globalAlpha = alpha; lines.forEach((l, i) => textCard(ctx, i === 0 ? l.toUpperCase() : l, x, y + 24 + i * 24, i === 0 ? 16 : 17, pal.ink, i === 0 ? 'Jost' : 'EBGaramondI', 'center', 1, false, i === 0 ? 3 : 0, i === 0 ? '600' : '')); ctx.restore(); }
// symmetrical room: back wall, wainscot, floor in perspective with tiles, optional arch/window in the middle
function room(g, pal, o = {}) {
  g.fillStyle = pal.bg; g.fillRect(0, 0, W, H);
  // ceiling band and cornice
  paint(g, cut(rect(-10, -10, W + 20, 70), 11), shade(pal.bg, -0.08), 3);
  paint(g, cut(rect(-10, 56, W + 20, 12), 12), pal.accent, 2);
  // wainscot
  paint(g, cut(rect(-10, 430, W + 20, 120), 13), pal.mid, 3);
  for (let i = 0; i < 10; i++) { const x = 40 + i * 124; paint(g, cut(rect(x, 448, 96, 84), 20 + i), shade(pal.mid, 0.12), 1); }
  // floor: frontal, with stripes converging slightly to the centre
  paint(g, cut(rect(-10, 550, W + 20, H - 540), 14), o.floor || pal.floor, 4);
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 50, 550); g.lineTo(W / 2 + i * 130, H); g.stroke(); }
  for (const y of [590, 640, 700]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }
function arch(g, cx, top, w, h, fill, frame, seed = 1) {
  const pts = [[cx - w / 2, top + h]]; for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * Math.PI; pts.push([cx + Math.cos(a) * w / 2, top + w / 2 + Math.sin(a) * w / 2]); } pts.push([cx + w / 2, top + h]);
  const fr = pts.map(([x, y]) => [cx + (x - cx) * 1.12, y < top + w / 2 ? top + w / 2 + (y - top - w / 2) * 1.12 : y]);
  paint(g, cut(fr, seed), frame, 4); paint(g, cut(pts, seed + 1), fill, 2);
}
function curtains(ctx, open, pal, seed = 1) {
  // open 0 (closed) .. 1 (open); symmetric velvet curtains on a proscenium
  const w = lerp(W / 2 + 20, 150, ease(open));
  for (const sd of [-1, 1]) {
    ctx.save(); if (sd > 0) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    const pts = [[-20, -10], [w, -10]]; for (let i = 0; i <= 10; i++) pts.push([w - Math.sin(i / 10 * Math.PI) * 30 * (1 - open * 0.5), i / 10 * (H + 20)]); pts.push([-20, H + 10]);
    paint(ctx, cut(pts, seed), pal.deep, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; for (let x = 20; x < w - 10; x += 34) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x * 0.96, H); ctx.stroke(); }
    ctx.restore();
  }
  paint(ctx, P('valance', () => { const p = [[-10, -10], [W + 10, -10], [W + 10, 60]]; for (let i = 16; i >= 0; i--) p.push([i / 16 * W, 60 + (i % 2) * 22]); return p; }), pal.deep, 5);
  paint(ctx, P('valtrim', () => rect(-10, 52, W + 20, 8)), pal.accent, 2);
}
// framed title card used for every exhibit
SC.card = (ctx, S, shot) => {
  const pal = PAL[shot.pal || 'pink'];
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = pal.deep; ctx.lineWidth = 6; ctx.strokeRect(70, 60, W - 140, H - 120); ctx.lineWidth = 2; ctx.strokeRect(86, 76, W - 172, H - 152); ctx.restore();
  for (const [x, y] of [[86, 76], [W - 86, 76], [86, H - 76], [W - 86, H - 76]]) { ctx.fillStyle = pal.deep; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); }
  const a = k => ease(seg(S.t, k, k + 0.6));
  textCard(ctx, shot.kicker.toUpperCase(), W / 2, 250, 24, pal.deep, 'Jost', 'center', a(0.1), false, 10, '500');
  ctx.save(); ctx.fillStyle = pal.deep; ctx.globalAlpha = a(0.2); ctx.fillRect(W / 2 - 60, 282, 120, 3); ctx.restore();
  textCard(ctx, shot.title.toUpperCase(), W / 2, 350, 70, pal.ink, 'Jost', 'center', a(0.3), true, 8, '600');
  textCard(ctx, shot.sub, W / 2, 430, 32, pal.deep, 'EBGaramondI', 'center', a(0.7), false);
  if (window.CARD_ICON && CARD_ICON[shot.id]) { ctx.save(); ctx.globalAlpha = a(0.9); CARD_ICON[shot.id](ctx, W / 2, 540, S.t); ctx.restore(); }
};
SC.end_wes = (ctx, S) => {
  const pal = PAL.salmon, m = FILM.story.meta;
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = pal.deep; ctx.lineWidth = 6; ctx.strokeRect(70, 60, W - 140, H - 120); ctx.lineWidth = 2; ctx.strokeRect(86, 76, W - 172, H - 152); ctx.restore();
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, m.title.toUpperCase(), W / 2, 220, 38, pal.ink, 'Jost', 'center', a(0.3), true, 6, '600');
  textCard(ctx, m.credit + '.', W / 2, 300, 30, pal.deep, 'EBGaramondI', 'center', a(1));
  textCard(ctx, 'A non-commercial retelling in cut paper. New narration, art and music.', W / 2, 370, 22, pal.ink, 'EBGaramond', 'center', a(1.8), false);
  textCard(ctx, 'Voices: Kokoro (open-weight TTS). Fonts: Jost, EB Garamond (SIL OFL).', W / 2, 404, 20, pal.ink, 'EBGaramond', 'center', a(2.2), false);
  person(ctx, W / 2, 640, 0.75, { look: 'curator', t: S.t, eyes: S.t > 5 ? 'closed' : 'open', smile: 0.2, aR: S.t > 5 ? 2.2 : 0.1, eR: S.t > 5 ? 2.0 : 0, blinkSeed: 3 });
};
// cache a ready-made Path2D (P() expects a point list)
function PP(key, fn) { let p = _pc.get('PP:' + key); if (!p) { p = fn(); _pc.set('PP:' + key, p); } return p; }
