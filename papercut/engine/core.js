// Paper-cut film engine: core helpers, paper textures, puppets and origami animals.
// Everything is drawn on a 2D canvas as layers of hand-cut paper: jittered edges, soft drop shadows, paper grain.
'use strict';
const W = 1280, H = 720;
const TAU = Math.PI * 2;

// ---------- math ----------
function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => Math.pow(clamp(t), 2.2);
const seg = (t, a, b) => clamp((t - a) / (b - a));
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------- point shapes ----------
function ell(cx, cy, rx, ry, n = 40, a0 = 0) { const p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
function rrect(x, y, w, h, r, n = 5) {
  const p = []; const c = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return p;
}
function star(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) { const p = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = a0 + i / (n * 2) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }

// Hand-cut path: subdivide edges and nudge points along the normal, deterministic per seed.
function cut(pts, seed = 1, amp = 1.1, step = 13, closed = true) {
  const r = rng(seed), out = [];
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const k = Math.max(1, Math.round(L / step)), nx = -dy / L, ny = dx / L;
    for (let j = 0; j < k; j++) {
      const t = j / k, d = (j === 0 ? 0.4 : 1) * (r() - 0.5) * 2 * amp;
      out.push([x0 + dx * t + nx * d, y0 + dy * t + ny * d]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  const p = new Path2D(); out.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (closed) p.closePath();
  return p;
}
const _pc = new Map();
function P(key, fn, amp, step) { let p = _pc.get(key); if (!p) { p = cut(fn(), hashStr(key), amp, step); _pc.set(key, p); } return p; }
function multiPath(list) { const p = new Path2D(); for (const q of list) p.addPath(q); return p; }

// Paint one layer of paper: drop shadow (light from upper left), fill, faint cut-edge highlight.
let MONO = false;
function paint(ctx, path, fill, depth = 3, edge = 0.16, rule = 'nonzero') {
  if (MONO) { depth = 0; edge = 0; }
  ctx.save();
  if (depth > 0) { ctx.shadowColor = `rgba(35,22,10,${Math.min(0.42, 0.18 + depth * 0.035)})`; ctx.shadowBlur = depth * 2.4; ctx.shadowOffsetX = depth * 0.55; ctx.shadowOffsetY = depth * 1.0; }
  ctx.fillStyle = fill; ctx.fill(path, rule);
  ctx.restore();
  if (edge > 0) { ctx.save(); ctx.strokeStyle = `rgba(255,250,240,${edge})`; ctx.lineWidth = 0.9; ctx.stroke(path); ctx.restore(); }
}
function sh(ctx, pts, key, fill, depth = 3, amp = 1.1) { paint(ctx, P(key, () => pts, amp), fill, depth); }
function inked(ctx, f, color = '#2a1f1a', w = 2) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); f(ctx); ctx.stroke(); ctx.restore(); }

// ---------- textures ----------
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const TEX = {};
function buildTextures() {
  // paper grain overlay for the whole frame: mid-grey noise + fibres, used with soft-light
  const g = mkCanvas(W, H), gc = g.getContext('2d'), id = gc.createImageData(W, H), r = rng(11);
  for (let i = 0; i < W * H; i++) { const v = 128 + (r() - 0.5) * 34 + (r() < 0.004 ? -40 : 0); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  gc.putImageData(id, 0, 0);
  gc.globalAlpha = 0.18; gc.strokeStyle = '#fff';
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, a = r() * TAU, l = 6 + r() * 22; gc.lineWidth = 0.4 + r() * 0.6; gc.strokeStyle = r() < 0.5 ? '#fff' : '#555'; gc.beginPath(); gc.moveTo(x, y); gc.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); gc.stroke(); }
  TEX.grain = g;
  // vignette
  const v = mkCanvas(W, H), vc = v.getContext('2d'), rg = vc.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  rg.addColorStop(0, 'rgba(40,25,10,0)'); rg.addColorStop(1, 'rgba(40,25,10,0.38)'); vc.fillStyle = rg; vc.fillRect(0, 0, W, H); TEX.vig = v;
  TEX.wrap = wrapPattern(false); TEX.wrapFaded = wrapPattern(true);
  TEX.stars = patStars(); TEX.dots = patDots(); TEX.plaid = patPlaid(); TEX.waves = patWaves(); TEX.stripes = patStripes('#f2c14e', '#e9a93a', 10);
  TEX.letter = patLetter();
}
function patternOf(c) { return c.getContext('2d').createPattern(c, 'repeat'); }
// Christmas wrapping paper: white with red candy canes and little green trees.
function wrapPattern(faded) {
  const c = mkCanvas(96, 96), g = c.getContext('2d');
  g.fillStyle = faded ? '#efe6d4' : '#fbf8f1'; g.fillRect(0, 0, 96, 96);
  const red = faded ? '#c99a8e' : '#d0342c', grn = faded ? '#9fb39a' : '#2f8a4a';
  const cane = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; g.lineWidth = 4.5; g.strokeStyle = faded ? '#e6d9cf' : '#fff'; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -6); g.arc(5, -6, 5, Math.PI, 0); g.stroke(); g.strokeStyle = red; g.setLineDash([3, 3]); g.stroke(); g.restore(); };
  const tree = (x, y) => { g.fillStyle = grn; g.beginPath(); g.moveTo(x, y - 11); g.lineTo(x + 8, y + 6); g.lineTo(x - 8, y + 6); g.fill(); g.fillStyle = faded ? '#b09a86' : '#8a5a2b'; g.fillRect(x - 1.5, y + 6, 3, 4); };
  cane(20, 26, 0.3); cane(68, 72, -0.4); tree(70, 22); tree(24, 72); tree(48, 50);
  g.fillStyle = red; for (const [x, y] of [[46, 12], [8, 48], [88, 46], [50, 88]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); }
  return patternOf(c);
}
function patStars() { const c = mkCanvas(60, 60), g = c.getContext('2d'); g.fillStyle = '#2c3e6b'; g.fillRect(0, 0, 60, 60); g.fillStyle = '#f0c24a'; for (const [x, y, r] of [[14, 14, 6], [44, 40, 5], [40, 10, 3], [12, 46, 3]]) { g.beginPath(); star(x, y, r, r * 0.45).forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.fill(); } return patternOf(c); }
function patDots() { const c = mkCanvas(40, 40), g = c.getContext('2d'); g.fillStyle = '#e48a8f'; g.fillRect(0, 0, 40, 40); g.fillStyle = '#fff3ef'; for (const [x, y] of [[10, 10], [30, 30]]) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } return patternOf(c); }
function patPlaid() { const c = mkCanvas(48, 48), g = c.getContext('2d'); g.fillStyle = '#a6784c'; g.fillRect(0, 0, 48, 48); g.fillStyle = 'rgba(40,90,60,0.55)'; g.fillRect(0, 18, 48, 10); g.fillRect(18, 0, 10, 48); g.fillStyle = 'rgba(230,200,120,0.5)'; g.fillRect(0, 40, 48, 3); g.fillRect(40, 0, 3, 48); return patternOf(c); }
function patWaves() { const c = mkCanvas(50, 30), g = c.getContext('2d'); g.fillStyle = '#4f8fb5'; g.fillRect(0, 0, 50, 30); g.strokeStyle = '#d8eef6'; g.lineWidth = 2; for (const y of [8, 23]) { g.beginPath(); for (let x = 0; x <= 50; x += 2) g.lineTo(x, y + Math.sin(x / 50 * TAU * 2) * 3); g.stroke(); } return patternOf(c); }
function patStripes(a, b, w) { const c = mkCanvas(w * 2, w * 2), g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, w * 2, w * 2); g.fillStyle = b; g.fillRect(0, 0, w * 2, w); return patternOf(c); }
// ink "handwriting" texture for paper with letters on it
function patLetter() {
  const c = mkCanvas(220, 160), g = c.getContext('2d'); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 220, 160);
  g.fillStyle = 'rgba(40,30,25,0.78)'; g.font = '17px "MaShan", "WenQuanYi Zen Hei"';
  const chars = '儿子我们很久没有说话了你小时候最喜欢的纸动物妈妈的心爱写信清明节回家老虎故事村子折纸龙飞'; const r = rng(5);
  for (let row = 0; row < 7; row++) for (let col = 0; col < 10; col++) g.fillText(chars[Math.floor(r() * chars.length)], 6 + col * 21, 20 + row * 22);
  return patternOf(c);
}

// ---------- shadows and light ----------
function glow(ctx, x, y, r, color, a = 0.5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color.replace('A', a)); g.addColorStop(1, color.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function castShadow(ctx, x, y, w, a = 0.22) {
  if (MONO) return; ctx.save(); ctx.fillStyle = `rgba(30,18,8,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.14, 0, 0, TAU); ctx.filter = 'blur(4px)'; ctx.fill(); ctx.restore(); }

// ================= PUPPETS =================
const BODY = {
  adult: { headR: 30, headY: -262, shY: -222, hipY: -125, shW: 34, hipW: 30, arm: 96, leg: 125, legW: 13 },
  kid5: { headR: 27, headY: -128, shY: -98, hipY: -54, shW: 20, hipW: 19, arm: 46, leg: 54, legW: 9 },
  kid10: { headR: 27, headY: -176, shY: -143, hipY: -82, shW: 25, hipW: 22, arm: 62, leg: 82, legW: 10 },
  teen: { headR: 29, headY: -248, shY: -210, hipY: -120, shW: 31, hipW: 27, arm: 90, leg: 120, legW: 12 },
};
const LOOKS = {
  mom: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'bun', top: '#c5544a', top2: '#a8433b', bottom: '#3d4a5c', skirt: true, h: 0.92 },
  momSick: { body: 'adult', skin: '#e6c9ad', hair: '#2a2630', hairStyle: 'bunloose', top: '#d9dfe0', top2: '#c4cdd0', bottom: '#c4cdd0', skirt: true, h: 0.92 },
  jack5: { body: 'kid5', skin: '#f2d3b1', hair: '#1c1820', hairStyle: 'mop', top: '#f2c14e', stripes: true, bottom: '#3b6ea5' },
  jack10: { body: 'kid10', skin: '#f2d3b1', hair: '#1c1820', hairStyle: 'mop', top: '#5a8fc2', top2: '#477aad', bottom: '#4a4f5c' },
  jackTeen: { body: 'teen', skin: '#f2d3b1', hair: '#1c1820', hairStyle: 'short', top: '#3e4d6b', top2: '#2f3c57', bottom: '#5b5550' },
  jack: { body: 'adult', skin: '#f0d0ae', hair: '#1c1820', hairStyle: 'short', top: '#2f4a63', top2: '#243b50', bottom: '#4b4740', coat: true },
  dad: { body: 'adult', skin: '#f2cfb6', hair: '#7a5536', hairStyle: 'dad', top: '#8a6a4e', top2: '#755a41', bottom: '#5d6066', glasses: true, h: 1.04 },
  dadOld: { body: 'adult', skin: '#efcdb6', hair: '#b9b2aa', hairStyle: 'dad', top: '#6e6a62', top2: '#5d5951', bottom: '#4d5056', glasses: true, h: 1.0 },
  mark: { body: 'kid10', skin: '#f6d8c2', hair: '#e2b24a', hairStyle: 'spiky', top: '#cf3d33', top2: '#b0322a', bottom: '#2f3a4e' },
  woman: { body: 'adult', skin: '#ecc8a1', hair: '#15121a', hairStyle: 'long', top: '#d9a13a', top2: '#c08a2a', bottom: '#3c3a46', h: 0.94 },
  nb1: { body: 'adult', skin: '#f4d6c3', hair: '#bdb6ae', hairStyle: 'curly', top: '#8fa7c9', top2: '#7c93b5', bottom: '#8fa7c9', skirt: true, h: 0.95 },
  nb2: { body: 'adult', skin: '#f4d2bd', hair: '#a5452c', hairStyle: 'bouffant', top: '#9bb57a', top2: '#86a066', bottom: '#9bb57a', skirt: true, h: 0.97 },
  kidA: { body: 'kid10', skin: '#f3d6c1', hair: '#8a5a33', hairStyle: 'short', top: '#7fae6a', bottom: '#3e4a5a' },
  kidB: { body: 'kid10', skin: '#e9c19c', hair: '#3a2a20', hairStyle: 'long', top: '#e07b9a', bottom: '#4a4a6a' },
  kidC: { body: 'kid10', skin: '#f6dcc6', hair: '#d8a94c', hairStyle: 'mop', top: '#9b7fc6', bottom: '#3e4a5a' },
};

// o: {look, face:±1, mouth 0..1, eyes:'open'|'closed'|'happy'|'down'|'wide', brows:'sad'|'angry'|'up', smile -1..1,
//     aL, aR (shoulder angles, 0 = down, + = outward/up), eL, eR (elbow bend), tilt, walk (phase), sit, tear 0..1, blush, lean, blinkSeed, t}
function person(ctx, x, y, s, o) {
  const L = LOOKS[o.look], B = BODY[L.body], k = o.look; s *= (L.h || 1);
  const f = o.face == null ? 1 : o.face, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shadow !== false && !o.sit) castShadow(ctx, 0, 2, B.hipW * 2.2, 0.2);
  const breathe = 1 + 0.006 * Math.sin(t * 2.1 + (o.blinkSeed || 0));
  ctx.rotate(o.lean || 0);
  let drop = 0;
  ctx.translate(0, drop);
  // legs
  const legLen = o.sit ? B.leg * 0.55 : B.leg;
  const sw = o.walk != null ? Math.sin(o.walk) * 0.38 : 0;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * B.hipW * 0.45, B.hipY - drop * 0 + 2); ctx.rotate(side * sw * -1 * (o.walk != null ? 1 : 0));
    const lift = o.walk != null ? Math.max(0, Math.sin(o.walk * side)) * 6 : 0;
    paint(ctx, P(`${k}leg${o.sit ? 's' : ''}`, () => rrect(-B.legW / 2, 0, B.legW, legLen - lift * 0 + 2, B.legW * 0.4)), L.bottom, 2);
    paint(ctx, P(`${k}shoe`, () => ell(f * 4, legLen + 1, B.legW * 0.85, B.legW * 0.45, 16)), '#3a2d28', 2);
    ctx.restore();
  }
  ctx.scale(1, breathe);
  const arm = (side) => {
    const a = side < 0 ? (o.aL || 0) : (o.aR || 0), e = side < 0 ? (o.eL || 0) : (o.eR || 0);
    ctx.save(); ctx.translate(side * (B.shW - 3), B.shY + 6); ctx.rotate(-side * a);
    const up = B.arm * 0.52, lo = B.arm * 0.5, w = B.legW * 0.95;
    paint(ctx, P(`${k}ua`, () => rrect(-w / 2, -4, w, up + 6, w * 0.45)), L.top2 || L.top, 2);
    ctx.translate(0, up); ctx.rotate(side * e);
    paint(ctx, P(`${k}la`, () => rrect(-w * 0.45, -3, w * 0.9, lo, w * 0.42)), L.coat ? (L.top2 || L.top) : L.skin, 2);
    paint(ctx, P(`${k}hand`, () => ell(0, lo, w * 0.62, w * 0.7, 14)), L.skin, 2);
    ctx.restore();
  };
  // back arm first (the arm on the far side from the face direction)
  arm(-f);
  // torso
  const torso = () => {
    const pts = L.skirt ? [[-B.shW, B.shY], [B.shW, B.shY], [B.hipW + 4, B.hipY], [B.hipW + 18, B.hipY + 78], [-B.hipW - 18, B.hipY + 78], [-B.hipW - 4, B.hipY]]
      : [[-B.shW, B.shY], [B.shW, B.shY], [B.hipW + 2, B.hipY + 8], [-B.hipW - 2, B.hipY + 8]];
    return pts;
  };
  if (L.skirt) paint(ctx, P(`${k}skirt`, () => [[-B.hipW - 2, B.hipY - 4], [B.hipW + 2, B.hipY - 4], [B.hipW + 20, B.hipY + 82], [-B.hipW - 20, B.hipY + 82]]), L.bottom, 3);
  paint(ctx, P(`${k}torso`, () => L.skirt ? [[-B.shW, B.shY], [B.shW, B.shY], [B.hipW + 4, B.hipY + 6], [-B.hipW - 4, B.hipY + 6]] : torso()), L.top, 3);
  if (L.stripes) { ctx.save(); ctx.clip(P(`${k}torso`, torso)); ctx.fillStyle = 'rgba(214,120,50,0.55)'; for (let yy = B.shY + 8; yy < B.hipY + 8; yy += 12) ctx.fillRect(-60, yy, 120, 5); ctx.restore(); }
  if (L.coat) { paint(ctx, P(`${k}lapel`, () => [[-8, B.shY], [8, B.shY], [0, B.shY + 40]]), '#e9e2d6', 1); }
  if (k === 'mom' || k === 'momSick') paint(ctx, P(`${k}collar`, () => [[-12, B.shY - 2], [12, B.shY - 2], [9, B.shY + 9], [-9, B.shY + 9]]), L.top2, 1);
  // neck + head
  const tilt = o.tilt || 0;
  ctx.save(); ctx.translate(0, B.headY + B.headR * 0.95); ctx.rotate(tilt); ctx.translate(0, -(B.headY + B.headR * 0.95));
  paint(ctx, P(`${k}neck`, () => rect(-B.headR * 0.3, B.headY + B.headR * 0.6, B.headR * 0.6, B.shY - B.headY - B.headR * 0.5)), L.skin, 1);
  drawHead(ctx, B, L, o, f, t);
  ctx.restore();
  arm(f);
  if (o.hold) o.hold(ctx, B, f);
  ctx.restore();
}

function hairBack(ctx, B, L, key, f) {
  const r = B.headR, cy = B.headY;
  switch (L.hairStyle) {
    case 'bun': case 'bunloose':
      paint(ctx, P(key + 'hb', () => ell(0, cy - 2, r * 1.12, r * 1.12, 30)), L.hair, 2);
      paint(ctx, P(key + 'bun', () => ell(-f * r * 0.2, cy - r * 1.15, r * 0.55, r * 0.48, 20)), L.hair, 2);
      if (L.hairStyle === 'bunloose') paint(ctx, P(key + 'loose', () => [[-r * 1.1, cy], [-r * 0.8, cy + r * 1.6], [-r * 0.4, cy + r * 1.2]]), L.hair, 1);
      break;
    case 'long': paint(ctx, P(key + 'hb', () => [...ell(0, cy - 2, r * 1.15, r * 1.12, 30).filter(p => p[1] < cy + 4), [r * 1.2, cy + r * 2.1], [-r * 1.2, cy + r * 2.1]]), L.hair, 2); break;
    case 'curly': paint(ctx, P(key + 'hb', () => star(0, cy - 2, r * 1.32, r * 1.15, 14, 0)), L.hair, 2); break;
    case 'bouffant': paint(ctx, P(key + 'hb', () => ell(0, cy - r * 0.35, r * 1.4, r * 1.25, 30)), L.hair, 2); break;
    default: paint(ctx, P(key + 'hb', () => ell(0, cy - 3, r * 1.08, r * 1.08, 28)), L.hair, 2);
  }
}
function hairFront(ctx, B, L, key, f) {
  const r = B.headR, cy = B.headY;
  switch (L.hairStyle) {
    case 'bun': case 'bunloose': paint(ctx, P(key + 'hf' + f, () => [[-r * 1.05, cy - r * 0.1], [-r * 0.9, cy - r * 0.85], [0, cy - r * 1.1], [r * 0.9, cy - r * 0.8], [r * 1.06, cy - r * 0.05], [r * 0.7 * f, cy - r * 0.55], [-r * 0.3 * f, cy - r * 0.42]]), L.hair, 1); break;
    case 'mop': { const p = [[-r * 1.08, cy + r * 0.1], [-r, cy - r * 0.8], [0, cy - r * 1.15], [r, cy - r * 0.8], [r * 1.08, cy + r * 0.1]]; for (let i = 0; i <= 6; i++) p.push([r * 0.95 - i * r * 0.32, cy - r * (i % 2 ? 0.25 : 0.48)]); paint(ctx, P(key + 'hf', () => p), L.hair, 1); break; }
    case 'short': paint(ctx, P(key + 'hf' + f, () => [[-r * 1.04, cy - r * 0.05], [-r * 0.95, cy - r * 0.8], [0, cy - r * 1.12], [r * 0.95, cy - r * 0.8], [r * 1.04, cy - r * 0.05], [r * 0.8, cy - r * 0.5], [f * r * 0.1, cy - r * 0.62], [-r * 0.8, cy - r * 0.45]]), L.hair, 1); break;
    case 'dad': paint(ctx, P(key + 'hf', () => [[-r * 1.04, cy], [-r * 0.98, cy - r * 0.75], [-r * 0.4, cy - r * 1.05], [r * 0.4, cy - r * 1.05], [r * 0.98, cy - r * 0.75], [r * 1.04, cy], [r * 0.85, cy - r * 0.6], [-r * 0.85, cy - r * 0.6]]), L.hair, 1); break;
    case 'spiky': { const p = [[-r * 1.05, cy - r * 0.1]]; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; const rr = i % 2 ? r * 1.0 : r * 1.38; p.push([Math.cos(a) * rr, cy - r * 0.15 + Math.sin(a) * rr]); } p.push([r * 1.05, cy - r * 0.1], [0, cy - r * 0.55]); paint(ctx, P(key + 'hf', () => p), L.hair, 1); break; }
    case 'long': paint(ctx, P(key + 'hf', () => [[-r * 1.1, cy + r * 0.4], [-r, cy - r * 0.8], [0, cy - r * 1.12], [r, cy - r * 0.8], [r * 1.1, cy + r * 0.4], [r * 0.75, cy - r * 0.4], [0, cy - r * 0.78], [-r * 0.75, cy - r * 0.4]]), L.hair, 1); break;
    case 'curly': paint(ctx, P(key + 'hf', () => [...star(0, cy - r * 0.75, r * 0.95, r * 0.75, 9, Math.PI).filter(p => p[1] < cy - r * 0.35)]), L.hair, 1); break;
    case 'bouffant': paint(ctx, P(key + 'hf', () => [[-r * 1.05, cy], [-r * 0.9, cy - r * 0.9], [0, cy - r * 1.3], [r * 0.9, cy - r * 0.9], [r * 1.05, cy], [r * 0.4, cy - r * 0.6], [-r * 0.5, cy - r * 0.5]]), L.hair, 1); break;
  }
}
function drawHead(ctx, B, L, o, f, t) {
  const r = B.headR, cy = B.headY, key = o.look;
  hairBack(ctx, B, L, key, f);
  paint(ctx, P(key + 'head', () => ell(0, cy, r, r * 1.08, 32)), L.skin, 3);
  // ears
  paint(ctx, P(key + 'earL', () => ell(-r * 0.98, cy + 3, r * 0.17, r * 0.24, 10)), L.skin, 1);
  paint(ctx, P(key + 'earR', () => ell(r * 0.98, cy + 3, r * 0.17, r * 0.24, 10)), L.skin, 1);
  hairFront(ctx, B, L, key, f);
  if (L.hat === 'pillbox') { paint(ctx, P(key + 'hat', () => rrect(-r * 0.62, cy - r * 1.42, r * 1.24, r * 0.5, 4)), L.hatColor || '#8a2a3a', 2); paint(ctx, P(key + 'hatb', () => rect(-r * 0.66, cy - r * 1.0, r * 1.32, r * 0.1)), '#e8c45a', 1); }
  if (L.hat === 'laurel') for (let i = 0; i < 7; i++) { const a = Math.PI + 0.25 + i / 6 * (Math.PI - 0.5); ctx.save(); ctx.translate(Math.cos(a) * r * 1.02, cy - r * 0.2 + Math.sin(a) * r * 1.0); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#c9a43a'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.1, r * 0.22, 0.4, 0, TAU); ctx.fill(); ctx.restore(); }
  const lx = f * r * 0.16 + (o.lookX || 0) * r * 0.12, ly = cy + r * 0.05 + (o.lookY || 0) * r * 0.08;
  // blush
  ctx.fillStyle = 'rgba(232,120,110,0.28)';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lx + sd * r * 0.5, ly + r * 0.35, r * 0.17, r * 0.11, 0, 0, TAU); ctx.fill(); }
  if (o.blush) { ctx.fillStyle = `rgba(225,90,90,${0.3 * o.blush})`; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lx + sd * r * 0.5, ly + r * 0.33, r * 0.25, r * 0.15, 0, 0, TAU); ctx.fill(); } }
  // eyes
  const seed = o.blinkSeed || 0; const bp = (t + seed * 1.7) % 4.1; const blink = bp < 0.13;
  let mode = o.eyes || 'open'; if (blink && (mode === 'open' || mode === 'wide' || mode === 'down')) mode = 'closed';
  const ex = r * 0.36, ink = '#2a1f1d';
  for (const sd of [-1, 1]) {
    const X = lx + sd * ex, Y = ly - r * 0.02;
    if (mode === 'open' || mode === 'wide' || mode === 'down') {
      const dy = mode === 'down' ? r * 0.1 : 0, er = mode === 'wide' ? 1.3 : 1;
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(X, Y + dy, r * 0.085 * er, r * 0.12 * er * (mode === 'down' ? 0.6 : 1), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(X + r * 0.03, Y + dy - r * 0.04, r * 0.03, 0, TAU); ctx.fill();
    } else if (mode === 'closed') inked(ctx, c => { c.moveTo(X - r * 0.1, Y + 1); c.quadraticCurveTo(X, Y + r * 0.08, X + r * 0.1, Y + 1); }, ink, 2);
    else if (mode === 'happy') inked(ctx, c => { c.moveTo(X - r * 0.11, Y + 2); c.quadraticCurveTo(X, Y - r * 0.12, X + r * 0.11, Y + 2); }, ink, 2.2);
    // brows
    const br = o.brows; if (br) {
      const by = Y - r * 0.24;
      if (br === 'sad') inked(ctx, c => { c.moveTo(X - sd * r * 0.12, by - r * 0.06 * 1); c.lineTo(X + sd * r * 0.12, by + r * 0.04); }, L.hair === '#bdb6ae' ? '#7a736c' : '#2a1f1d', 2);
      else if (br === 'angry') inked(ctx, c => { c.moveTo(X - sd * r * 0.12, by + r * 0.06); c.lineTo(X + sd * r * 0.12, by - r * 0.04); }, '#2a1f1d', 2.4);
      else inked(ctx, c => { c.moveTo(X - r * 0.12, by); c.quadraticCurveTo(X, by - r * 0.08, X + r * 0.12, by); }, '#2a1f1d', 1.8);
    }
  }
  if (L.glasses) inked(ctx, c => { for (const sd of [-1, 1]) { c.moveTo(lx + sd * ex + r * 0.17, ly); c.arc(lx + sd * ex, ly, r * 0.17, 0, TAU); } c.moveTo(lx - ex + r * 0.17, ly); c.lineTo(lx + ex - r * 0.17, ly); }, '#4a3a30', 1.6);
  if (L.mustache) { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.ellipse(-r * 0.13 + f * r * 0.16, cy + r * 0.42, r * 0.16, r * 0.06, 0.2, 0, TAU); ctx.ellipse(r * 0.13 + f * r * 0.16, cy + r * 0.42, r * 0.16, r * 0.06, -0.2, 0, TAU); ctx.fill(); }
  // nose
  inked(ctx, c => { c.moveTo(lx + f * r * 0.02, ly + r * 0.1); c.quadraticCurveTo(lx + f * r * 0.12, ly + r * 0.26, lx, ly + r * 0.3); }, 'rgba(120,70,50,0.55)', 1.5);
  // mouth
  const m = clamp(o.mouth || 0), my = ly + r * 0.52, sm = o.smile == null ? 0.4 : o.smile;
  if (m > 0.08) {
    ctx.fillStyle = '#7a2e2a'; ctx.beginPath(); ctx.ellipse(lx, my, r * (0.13 + m * 0.05), r * (0.04 + m * 0.15), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d9776f'; ctx.beginPath(); ctx.ellipse(lx, my + r * m * 0.08, r * 0.08, r * 0.04 * m, 0, 0, TAU); ctx.fill();
  } else inked(ctx, c => { c.moveTo(lx - r * 0.15, my - sm * r * 0.05); c.quadraticCurveTo(lx, my + sm * r * 0.12, lx + r * 0.15, my - sm * r * 0.05); }, '#7a2e2a', 2);
  // tears
  if (o.tear > 0) {
    for (const sd of [-1, 1]) {
      const ph = ((t * 0.5 + (sd > 0 ? 0.5 : 0)) % 1), X = lx + sd * ex + sd * 2, Y = ly + r * 0.1 + ph * r * 0.7;
      ctx.save(); ctx.globalAlpha = o.tear * (1 - ph * 0.6); ctx.fillStyle = '#9fd0ee'; ctx.beginPath(); ctx.moveTo(X, Y - 6); ctx.quadraticCurveTo(X + 4, Y + 1, X, Y + 4); ctx.quadraticCurveTo(X - 4, Y + 1, X, Y - 6); ctx.fill(); ctx.restore();
    }
  }
}
// local hand position (for props), in the puppet's unscaled coordinates
function handPos(o, side) {
  const L = LOOKS[o.look], B = BODY[L.body];
  const a = side < 0 ? (o.aL || 0) : (o.aR || 0), e = side < 0 ? (o.eL || 0) : (o.eR || 0);
  const up = B.arm * 0.52, lo = B.arm * 0.5;
  const rot = (x, y, ang) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)];
  let [x1, y1] = rot(0, up, -side * a); let [x2, y2] = rot(0, lo, -side * (a - e));
  return [side * (B.shW - 3) + x1 + x2, B.shY + 6 + y1 + y2];
}

// ================= ORIGAMI ANIMALS =================
// Faceted shapes filled with wrapping paper; shading overlays give the folds.
function facets(ctx, polys, fill, depth, key, shade = true) {
  const all = multiPath(polys.map((p, i) => P(key + i, () => p, 0.5, 30)));
  paint(ctx, all, fill, depth, 0);
  if (shade) polys.forEach((p, i) => { ctx.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,0.13)' : i % 3 === 1 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.04)'; ctx.fill(P(key + i, () => p, 0.5, 30)); });
  ctx.save(); ctx.strokeStyle = 'rgba(90,60,40,0.35)'; ctx.lineWidth = 0.8; polys.forEach((p, i) => ctx.stroke(P(key + i, () => p, 0.5, 30))); ctx.restore();
}
// Laohu. o: {face, walk, crouch, tail, faded, patched, mouth, eyesClosed, squash, t}
function tiger(ctx, x, y, s, o = {}) {
  const f = o.face == null ? 1 : o.face, t = o.t || 0, fill = o.faded ? TEX.wrapFaded : TEX.wrap;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  if (o.shadow !== false) castShadow(ctx, 10, 1, 52, 0.25);
  const cr = o.crouch || 0, sq = o.squash || 0;
  ctx.scale(1 + sq * 0.25, 1 - sq * 0.75);
  if (o.purr) ctx.translate(Math.sin(t * 90) * 0.6, 0);
  const wk = o.walk;
  const legSw = (ph) => wk == null ? 0 : Math.sin(wk + ph) * 9;
  // tail
  ctx.save(); ctx.translate(-42, -30 + cr * 6); ctx.rotate(-0.4 + Math.sin(t * 3.1) * 0.25 * (o.tail == null ? 1 : o.tail));
  facets(ctx, [[[0, 0], [-14, -10], [-22, -34], [-14, -48], [-18, -32], [-6, -14], [4, -4]]], fill, 2, 'tgtail');
  ctx.restore();
  // back legs
  facets(ctx, [[[-38, -18], [-24, -18], [-26 + legSw(0), 0], [-38 + legSw(0), 0]], [[16, -16], [30, -16], [32 + legSw(Math.PI), 0], [20 + legSw(Math.PI), 0]]], fill, 2, 'tglegb');
  // body
  ctx.save(); ctx.translate(0, cr * 8);
  facets(ctx, [[[-46, -30], [-12, -46], [-4, -14], [-40, -12]], [[-12, -46], [30, -42], [26, -12], [-4, -14]], [[30, -42], [44, -26], [26, -12]]], fill, 3, 'tgbody');
  ctx.restore();
  // front legs
  facets(ctx, [[[-30, -16], [-18, -16], [-14 + legSw(Math.PI), 0], [-28 + legSw(Math.PI), 0]], [[26, -18], [38, -18], [42 + legSw(0), 0], [30 + legSw(0), 0]]], fill, 2, 'tglegf');
  // head
  ctx.save(); ctx.translate(46, -46 + cr * 14); ctx.rotate((o.headTilt || 0) + (wk != null ? Math.sin(wk * 2) * 0.03 : 0));
  facets(ctx, [[[-12, 8], [-14, -12], [-8, -30], [2, -16]], [[2, -16], [12, -18], [22, -32], [24, -10]], [[-12, 8], [2, -16], [24, -10], [32, 2], [20, 14], [0, 16]]], fill, 3, 'tghead');
  facets(ctx, [[[24, -2], [38, 4], [24, 12]]], fill, 2, 'tgsnout');
  // eyes
  ctx.fillStyle = '#1f1613';
  if (o.eyesClosed) inked(ctx, c => { c.moveTo(6, -4); c.quadraticCurveTo(9, -1, 12, -4); c.moveTo(18, -6); c.quadraticCurveTo(21, -3, 24, -6); }, '#1f1613', 1.6);
  else { ctx.beginPath(); ctx.ellipse(9, -4, 2.6, 3.2, 0, 0, TAU); ctx.ellipse(21, -6, 2.6, 3.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -5, 0.9, 0, TAU); ctx.arc(22, -7, 0.9, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.moveTo(34, 2); ctx.lineTo(38, 4); ctx.lineTo(34, 6); ctx.fill();
  if (o.mouth) { ctx.fillStyle = '#7a2e2a'; ctx.beginPath(); ctx.moveTo(24, 10); ctx.lineTo(36, 8); ctx.lineTo(28, 10 + o.mouth * 8); ctx.fill(); }
  if (o.patched) { ctx.fillStyle = 'rgba(240,225,170,0.55)'; ctx.save(); ctx.rotate(0.5); ctx.fillRect(4, -26, 14, 6); ctx.restore(); }
  ctx.restore();
  if (o.patched) { ctx.fillStyle = 'rgba(240,225,170,0.6)'; ctx.save(); ctx.rotate(-0.3); ctx.fillRect(-30, -38, 26, 7); ctx.rotate(0.8); ctx.fillRect(-4, -30, 20, 6); ctx.restore(); ctx.fillStyle = 'rgba(240,225,170,0.5)'; ctx.fillRect(18, -24, 8, 18); }
  ctx.restore();
}
function goat(ctx, x, y, s, o = {}) {
  const f = o.face == null ? 1 : o.face, wk = o.walk, sw = ph => wk == null ? 0 : Math.sin(wk + ph) * 7, fill = o.faded ? '#9aa3b8' : TEX.stars;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s * (1 - (o.squash || 0) * 0.75)); castShadow(ctx, 0, 1, 40, 0.22);
  facets(ctx, [[[-28, -14], [-20, -14], [-20 + sw(0), 0], [-28 + sw(0), 0]], [[14, -14], [22, -14], [22 + sw(3), 0], [14 + sw(3), 0]]], fill, 2, 'gtleg');
  facets(ctx, [[[-34, -36], [0, -44], [-2, -12], [-30, -14]], [[0, -44], [28, -38], [24, -12], [-2, -12]]], fill, 3, 'gtbody');
  ctx.save(); ctx.translate(30, -48);
  facets(ctx, [[[-8, 8], [0, -10], [14, -8], [20, 6], [8, 14]], [[12, 12], [18, 24], [8, 16]]], fill, 3, 'gthead');
  inked(ctx, c => { c.moveTo(2, -8); c.quadraticCurveTo(-8, -26, -18, -18); c.moveTo(8, -9); c.quadraticCurveTo(2, -28, -8, -24); }, '#d9c39a', 3.5);
  ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(10, -1, 2.2, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
function deer(ctx, x, y, s, o = {}) {
  const f = o.face == null ? 1 : o.face, wk = o.walk, sw = ph => wk == null ? 0 : Math.sin(wk + ph) * 9, fill = o.faded ? '#c9aeb0' : TEX.dots;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s * (1 - (o.squash || 0) * 0.75)); castShadow(ctx, 0, 1, 40, 0.22);
  facets(ctx, [[[-26, -26], [-20, -26], [-20 + sw(0), 0], [-26 + sw(0), 0]], [[16, -26], [22, -26], [22 + sw(3), 0], [16 + sw(3), 0]]], fill, 2, 'drleg');
  facets(ctx, [[[-32, -50], [2, -56], [0, -26], [-28, -24]], [[2, -56], [28, -50], [24, -26], [0, -26]]], fill, 3, 'drbody');
  ctx.save(); ctx.translate(28, -62);
  facets(ctx, [[[-4, 10], [-2, -16], [10, -18], [14, 0]], [[10, -18], [26, -12], [14, 0]]], fill, 3, 'drhead');
  inked(ctx, c => { c.moveTo(0, -16); c.lineTo(-8, -38); c.moveTo(-4, -26); c.lineTo(-16, -32); c.moveTo(-6, -32); c.lineTo(2, -42); c.moveTo(8, -18); c.lineTo(10, -40); c.moveTo(10, -30); c.lineTo(20, -36); }, '#e8d6b5', 3);
  ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(12, -10, 2.2, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
function buffalo(ctx, x, y, s, o = {}) {
  const f = o.face == null ? 1 : o.face, wk = o.walk, sw = ph => wk == null ? 0 : Math.sin(wk + ph) * 6, fill = o.faded ? '#b8a48e' : TEX.plaid;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s * (1 - (o.squash || 0) * 0.75)); castShadow(ctx, 0, 1, 50, 0.25);
  const soak = o.soak || 0, limp = o.limp ? 4 : 0;
  ctx.save(); if (soak) { ctx.translate(0, -2); }
  facets(ctx, [[[-36, -20], [-24, -20], [-24 + sw(0), 0], [-36 + sw(0), 0]], [[18, -20], [30, -20], [30 + sw(3) + limp, 0], [18 + sw(3) - limp, 0]]], fill, 2, 'bfleg');
  if (soak) { ctx.fillStyle = `rgba(60,30,15,${0.75 * soak})`; ctx.fillRect(-38, -20 - 14 * soak, 72, 20 + 14 * soak); }
  if (o.wrap) { ctx.fillStyle = 'rgba(230,245,255,0.45)'; ctx.fillRect(-38, -18, 16, 18); ctx.fillRect(16, -18, 16, 18); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.strokeRect(-38, -18, 16, 18); ctx.strokeRect(16, -18, 16, 18); }
  ctx.restore();
  facets(ctx, [[[-44, -44], [-4, -54], [-2, -18], [-42, -18]], [[-4, -54], [34, -46], [32, -18], [-2, -18]]], fill, 3, 'bfbody');
  ctx.save(); ctx.translate(38, -40); ctx.rotate(o.droop ? 0.3 : 0);
  facets(ctx, [[[-6, -12], [16, -14], [22, 6], [4, 12], [-6, 4]]], fill, 3, 'bfhead');
  inked(ctx, c => { c.moveTo(-2, -12); c.quadraticCurveTo(-20, -18, -16, -32); c.moveTo(14, -14); c.quadraticCurveTo(30, -22, 28, -34); }, '#efe4cf', 4);
  if (o.sad) inked(ctx, c => { c.moveTo(6, -2); c.lineTo(10, -1); }, '#1f1613', 1.6); else { ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(8, -3, 2.2, 0, TAU); ctx.fill(); }
  inked(ctx, c => { c.moveTo(2, -8); c.lineTo(12, -6); }, '#1f1613', 1.6); // the serious brow
  ctx.restore();
  ctx.restore();
}
// shark: paper (soggy 0..1) or tinfoil
function shark(ctx, x, y, s, o = {}) {
  const t = o.t || 0, f = o.face == null ? 1 : o.face;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); ctx.rotate(o.rot || Math.sin(t * 2) * 0.06);
  let fill;
  if (o.foil) { const g = ctx.createLinearGradient(-40, -20, 40, 20); g.addColorStop(0, '#e9eef2'); g.addColorStop(0.35, '#9aa6b0'); g.addColorStop(0.55, '#f8fbfd'); g.addColorStop(1, '#8590a0'); fill = g; }
  else fill = TEX.waves;
  const wag = Math.sin(t * 6) * 6;
  const soggy = o.soggy || 0;
  ctx.globalAlpha = 1 - soggy * 0.5;
  const polys = [[[-40, 0], [-10, -16], [30, -8], [44, 0], [28, 8], [-10, 12]], [[-10, -16], [2, -34 + soggy * 20], [12, -12]], [[-40, 0], [-56, -16 + wag], [-50, 2], [-58, 16 + wag]], [[0, 10], [10, 22 - soggy * 10], [16, 8]]];
  facets(ctx, polys, fill, o.inWater ? 1 : 3, 'shk' + (o.foil ? 'f' : 'p'));
  ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(28, -3, 2.2, 0, TAU); ctx.fill();
  inked(ctx, c => { c.moveTo(30, 4); c.lineTo(40, 2); }, '#1f1613', 1.3);
  ctx.restore();
}
// paper crane, flapping. o: {flap phase, fill, letter}
function crane(ctx, x, y, s, o = {}) {
  const ph = o.flap || 0, up = Math.cos(ph), fill = o.fill || (o.letter ? TEX.letter : '#f3ece0');
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s); ctx.rotate(o.rot || 0);
  const wy = -44 * up;
  facets(ctx, [[[-6, -4], [4, wy], [20, -2]]], fill, 2, 'crwB' + Math.round(up * 8), true);
  facets(ctx, [[[-24, 0], [-8, -6], [14, -6], [24, 0], [6, 8], [-10, 8]], [[14, -6], [30, -24], [34, -28], [26, -14], [24, 0]], [[-24, 0], [-40, -18], [-14, -2]]], fill, 3, 'crb');
  facets(ctx, [[[-10, -4], [-2, wy * 1.1 - 4], [16, -4]]], fill, 2, 'crwF' + Math.round(up * 8), true);
  ctx.restore();
}
// red paper dragon (body follows a sine path)
function dragon(ctx, x, y, s, t, color = '#c8302a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const n = 9;
  for (let i = n - 1; i >= 0; i--) {
    const px = -i * 20, py = Math.sin(t * 3 - i * 0.7) * 14, sz = 15 - i * 0.9;
    ctx.save(); ctx.translate(px, py);
    ctx.fillStyle = '#f4c64e'; ctx.beginPath(); ctx.moveTo(-sz * 0.4, -sz * 0.6); ctx.lineTo(0, -sz - 9); ctx.lineTo(sz * 0.4, -sz * 0.6); ctx.fill();
    paint(ctx, P('drg' + i, () => [[-sz, 0], [0, -sz], [sz, 0], [0, sz]], 0.5, 40), i % 2 ? color : '#de4a34', 2);
    ctx.restore();
  }
  // head
  ctx.save(); ctx.translate(16, Math.sin(t * 3 + 0.7) * 14);
  paint(ctx, P('drgh', () => [[-12, -12], [10, -14], [26, -4], [30, 4], [12, 8], [-10, 12]], 0.6, 40), color, 3);
  ctx.strokeStyle = '#f4c64e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(-10, -30, -22, -30); ctx.moveTo(4, -13); ctx.quadraticCurveTo(4, -32, -6, -38); ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(12, -4, 3.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(13, -4, 1.6, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// Draw fn as one flat silhouette of a single colour (red jianzhi paper-cut), with one shadow for the whole cut.
let _scr = null;
function mono(ctx, color, fn, depth = 3) {
  if (!_scr) _scr = mkCanvas(W, H);
  const g = _scr.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(ctx.getTransform()); MONO = true; try { fn(g); } finally { MONO = false; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (depth) { ctx.shadowColor = 'rgba(40,20,10,0.35)'; ctx.shadowBlur = depth * 2.4; ctx.shadowOffsetX = depth * 0.55; ctx.shadowOffsetY = depth; }
  ctx.drawImage(_scr, 0, 0); ctx.restore();
}
