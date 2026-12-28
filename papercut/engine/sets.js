// Paper sets: each one is drawn once into an offscreen canvas and reused every frame.
'use strict';
const BG = {};
function bgOf(name, fn) { if (!BG[name]) { const c = mkCanvas(W, H), g = c.getContext('2d'); fn(g); BG[name] = c; } return BG[name]; }
function sky(g, stops, h = H) { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, W, h); }
function hills(g, y, amp, color, seed, depth = 3, n = 7) {
  const r = rng(seed), pts = [[-20, H + 20]];
  for (let i = 0; i <= n; i++) pts.push([-20 + i / n * (W + 40), y - r() * amp]);
  pts.push([W + 20, H + 20]);
  const sm = []; for (let i = 0; i < pts.length - 1; i++) { sm.push(pts[i]); if (i > 0 && i < pts.length - 2) { const [a, b] = pts[i], [c, d] = pts[i + 1]; for (let k = 1; k < 6; k++) { const tt = k / 6, e = (1 - Math.cos(tt * Math.PI)) / 2; sm.push([a + (c - a) * tt, b + (d - b) * e]); } } }
  sm.push(pts[pts.length - 1]);
  paint(g, cut(sm, seed, 1.4, 16), color, depth);
}
function cloud(g, x, y, s, color, seed, depth = 3) {
  const pts = []; const r = rng(seed); const n = 7;
  for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; const rr = (0.75 + r() * 0.35) * 60; pts.push([x + Math.cos(a) * rr * 1.7 * s, y + Math.sin(a) * rr * s]); }
  paint(g, cut(pts, seed, 1.2, 14), color, depth);
}
function windowPane(g, x, y, w, h, inner, frame = '#f4ecdd') {
  paint(g, cut(rect(x - 12, y - 12, w + 24, h + 24), x + y), frame, 4);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); inner(g); g.restore();
  paint(g, cut(rect(x + w / 2 - 4, y, 8, h), x * 3), frame, 2); paint(g, cut(rect(x, y + h / 2 - 4, w, 8), y * 3), frame, 2);
}
function nightSky(g, x, y, w, h) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1d2547'); gr.addColorStop(1, '#3b3f6e'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const r = rng(x + y); g.fillStyle = '#f6e7b4'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(x + r() * w, y + r() * h * 0.8, 1 + r() * 1.5, 0, TAU); g.fill(); }
  paint(g, cut(ell(x + w * 0.7, y + h * 0.3, 18, 18, 24), 4), '#f6e7b4', 2);
}
function daySky(g, x, y, w, h, tint = '#a9d3e8') { g.fillStyle = tint; g.fillRect(x, y, w, h); cloud(g, x + w * 0.3, y + h * 0.45, 0.35, '#f7f3ea', x, 1); }
function floorBoards(g, y, c1, c2) {
  paint(g, cut(rect(-10, y, W + 20, H - y + 10), y), c1, 2);
  g.strokeStyle = c2; g.lineWidth = 2; for (let x = -40; x < W; x += 90) { g.beginPath(); g.moveTo(x + (y % 30), y); g.lineTo(x - 60, H); g.stroke(); }
}
function wallpaper(g, base, dot, y1 = H) {
  g.fillStyle = base; g.fillRect(0, 0, W, y1);
  g.fillStyle = dot; const r = rng(3);
  for (let yy = 20; yy < y1; yy += 46) for (let xx = (yy / 46 % 2) * 23; xx < W; xx += 46) { g.beginPath(); g.ellipse(xx, yy, 3.5, 6, r() * 0.4, 0, TAU); g.fill(); }
}

// ---- kitchen (night or day) ----
function setKitchen(night = true) {
  return bgOf('kitchen' + night, g => {
    wallpaper(g, night ? '#d9c6a4' : '#efdcb6', night ? 'rgba(150,110,70,0.25)' : 'rgba(180,130,80,0.25)', 520);
    // tiles
    g.fillStyle = night ? '#c7d0c4' : '#d8e2d3'; g.fillRect(0, 330, W, 110);
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; for (let x = 0; x < W; x += 36) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, 440); g.stroke(); } for (let y = 330; y < 440; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // upper cabinets
    for (let i = 0; i < 4; i++) paint(g, cut(rect(420 + i * 150, 70, 138, 170), 30 + i), '#b8794b', 4);
    for (let i = 0; i < 4; i++) { paint(g, cut(rect(432 + i * 150, 82, 114, 146), 40 + i), '#c98a59', 2); paint(g, cut(ell(530 + i * 150, 160, 5, 5, 10), 50 + i), '#e8cf8a', 1); }
    // window
    windowPane(g, 980, 90, 220, 190, gg => night ? nightSky(gg, 980, 90, 220, 190) : daySky(gg, 980, 90, 220, 190));
    paint(g, cut([[960, 74], [1220, 74], [1240, 130], [940, 130]], 9), '#c85a4a', 3);
    // counter
    paint(g, cut(rect(380, 440, 900, 30), 60), '#efe6d6', 4);
    paint(g, cut(rect(400, 470, 860, 60), 61), '#a86a40', 4);
    // fridge
    paint(g, cut(rrect(90, 120, 210, 420, 18), 70), '#eae7df', 6);
    paint(g, cut(rect(98, 270, 194, 6), 71), '#cfcac0', 1);
    paint(g, cut(rect(270, 170, 10, 70), 72), '#bdb7ad', 1); paint(g, cut(rect(270, 300, 10, 90), 73), '#bdb7ad', 1);
    // the stack of saved wrapping paper on the fridge
    const cols = [TEX.wrap, '#3c6fa3', '#d8a63a', TEX.stars, '#c84a3c', TEX.dots, '#4f8a5a', TEX.wrap, '#e8d9b5'];
    cols.forEach((c, i) => paint(g, cut(rect(104 - (i % 2) * 6, 112 - i * 7, 186 + (i % 3) * 8, 8), 80 + i, 0.8), c, 2));
    // magnets & a child's drawing
    paint(g, cut(rect(150, 300, 70, 56), 90), '#fbf8ef', 2); g.strokeStyle = '#d0342c'; g.lineWidth = 3; g.beginPath(); g.arc(185, 330, 14, 0, TAU); g.stroke();
    // floor
    floorBoards(g, 530, night ? '#8a6648' : '#9c7553', night ? 'rgba(60,40,25,0.3)' : 'rgba(80,55,35,0.25)');
    // hanging lamp
    g.strokeStyle = '#3a2d28'; g.lineWidth = 2; g.beginPath(); g.moveTo(700, 0); g.lineTo(700, 250); g.stroke();
    paint(g, cut([[640, 290], [760, 290], [730, 250], [670, 250]], 99), '#d05a3c', 4);
  });
}
function lampGlow(ctx, x = 700, y = 300, r = 520, a = 0.35) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y, r, 'rgba(255,200,120,A)', a); ctx.restore(); }
function table(ctx, y = 540, color = '#9b6236', x0 = -20, x1 = W + 20) {
  paint(ctx, P('tableTop' + y + x0, () => rect(x0, y, x1 - x0, 26)), '#b67a45', 5);
  paint(ctx, P('tableFront' + y + x0, () => rect(x0 + 10, y + 26, x1 - x0 - 20, H - y)), color, 4);
}
// ---- living room ----
function setLiving(variant = 'old') {
  return bgOf('living' + variant, g => {
    const newH = variant === 'new';
    wallpaper(g, newH ? '#cfd7d0' : '#e3d3b2', newH ? 'rgba(90,120,110,0.25)' : 'rgba(170,120,80,0.22)', 560);
    windowPane(g, 160, 110, 240, 220, gg => daySky(gg, 160, 110, 240, 220, newH ? '#b9d6e6' : '#a9d3e8'));
    paint(g, cut([[130, 95], [190, 95], [175, 380], [120, 390]], 1), '#b64a3c', 3); paint(g, cut([[370, 95], [430, 95], [440, 390], [385, 380]], 2), '#b64a3c', 3);
    // bookshelf
    paint(g, cut(rect(930, 150, 230, 400), 3), '#7d5233', 5);
    for (let s = 0; s < 4; s++) { paint(g, cut(rect(945, 170 + s * 95, 200, 80), 4 + s), '#5e3d26', 1); const r = rng(s + 9); let x = 950; while (x < 1130) { const w = 10 + r() * 16, h = 50 + r() * 26; paint(g, cut(rect(x, 248 + s * 95 - h, w, h), 20 + s * 30 + x), ['#c84a3c', '#3c6fa3', '#d8a63a', '#4f8a5a', '#e8d9b5'][Math.floor(r() * 5)], 1); x += w + 2; } }
    // picture
    paint(g, cut(rect(560, 130, 170, 120), 8), '#c9a066', 3); paint(g, cut(rect(572, 142, 146, 96), 9), '#9cc3b2', 1); hills(g, 0, 0, 'rgba(0,0,0,0)', 1, 0, 1);
    paint(g, cut([[572, 238], [620, 180], [660, 220], [690, 190], [718, 238]], 10), '#5f8f6a', 1);
    floorBoards(g, 560, '#9c7553', 'rgba(80,55,35,0.25)');
    paint(g, cut(ell(640, 640, 420, 60, 40), 11), newH ? '#7f9bb5' : '#c45d4a', 2);
    paint(g, cut(ell(640, 640, 360, 44, 40), 12), newH ? '#9db4c9' : '#d9876e', 1);
    if (newH) { paint(g, cut(rect(1040, 560, 150, 110), 13), '#c8a273', 4); paint(g, cut(rect(1080, 500, 120, 70), 14), '#bb9466', 4); g.fillStyle = '#7a5a3a'; g.font = '20px EBGaramond'; g.fillText('KITCHEN', 1090, 540); }
  });
}
function sofa(ctx, x, y, w = 420, color = '#d6a447') {
  paint(ctx, P('sofaBack' + w, () => rrect(x - w / 2, y - 150, w, 110, 26)), color, 5);
  paint(ctx, P('sofaSeat' + w, () => rrect(x - w / 2 - 10, y - 60, w + 20, 70, 18)), shade(color, -0.08), 4);
  paint(ctx, P('sofaArmL' + w, () => rrect(x - w / 2 - 40, y - 100, 60, 110, 20)), shade(color, -0.04), 4);
  paint(ctx, P('sofaArmR' + w, () => rrect(x + w / 2 - 20, y - 100, 60, 110, 20)), shade(color, -0.04), 4);
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }
function coffeeTable(ctx, x, y, w = 360) { paint(ctx, P('ctTop' + w, () => rect(x - w / 2, y, w, 22)), '#8d5a35', 5); paint(ctx, P('ctLegs' + w, () => [...rect(x - w / 2 + 14, y + 20, 16, 70)]), '#6e4428', 3); paint(ctx, P('ctLegs2' + w, () => rect(x + w / 2 - 30, y + 20, 16, 70)), '#6e4428', 3); }

// ---- exterior night ----
function setNightHouse() {
  return bgOf('nighthouse', g => {
    sky(g, [[0, '#141b3a'], [0.6, '#2c3567'], [1, '#4a4f80']]);
    const r = rng(2); g.fillStyle = '#f6e7b4'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * W, r() * 380, 0.8 + r() * 1.8, 0, TAU); g.fill(); } g.globalAlpha = 1;
    paint(g, cut(ell(1020, 130, 58, 58, 40), 3), '#f6e7b4', 4);
    paint(g, cut(ell(1040, 118, 46, 50, 40), 4), '#2c3567', 0, 0);
    hills(g, 470, 90, '#28305a', 5, 3); hills(g, 540, 60, '#1f2649', 6, 4);
    // house
    paint(g, cut(rect(470, 360, 340, 230), 7), '#e6b84f', 6);
    paint(g, cut([[440, 370], [640, 230], [840, 370]], 8), '#8c3a32', 6);
    paint(g, cut(rect(720, 250, 40, 80), 9), '#7a3029', 3);
    paint(g, cut(rect(510, 420, 90, 80), 10), '#ffe7a0', 2); paint(g, cut(rect(680, 420, 90, 80), 11), '#ffe7a0', 2);
    paint(g, cut(rect(610, 470, 60, 120), 12), '#7a4a2b', 3);
    for (const [x, s] of [[260, 1], [1080, 1.2], [140, 0.8]]) { paint(g, cut([[x, 380 - 200 * s], [x + 70 * s, 560], [x - 70 * s, 560]], x), '#1a3a3a', 4); paint(g, cut(rect(x - 8, 560, 16, 40), x + 1), '#2a1e18', 2); }
    hills(g, 640, 30, '#141a36', 13, 5, 5);
  });
}

// ---- bathroom mirror ----
function setBath() {
  return bgOf('bath', g => {
    g.fillStyle = '#cfe0e0'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2; for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    paint(g, cut(ell(640, 310, 250, 290, 50), 2), '#c9a66b', 6);
    paint(g, cut(ell(640, 310, 226, 266, 50), 3), '#dfeaee', 2);
    paint(g, cut(rect(300, 600, 680, 140), 4), '#f2f0ea', 6);
    // doorway (left)
    paint(g, cut(rect(40, 120, 200, 600), 5), '#f0dfbf', 3); paint(g, cut(rect(60, 140, 160, 600), 6), '#e8c992', 1);
  });
}
// ---- attic ----
function setAttic(day = false) {
  return bgOf('attic' + day, g => {
    g.fillStyle = day ? '#6e5340' : '#3e2f28'; g.fillRect(0, 0, W, H);
    paint(g, cut([[0, 0], [640, -40], [W, 0], [W, 120], [640, 40], [0, 120]], 2), day ? '#5a4232' : '#2f241f', 4);
    for (let i = 0; i < 6; i++) { const x = 80 + i * 230; paint(g, cut([[x, 0], [x + 26, 0], [x + 26 - (x - 640) * 0.05, H], [x - (x - 640) * 0.05, H]], 10 + i), day ? '#8a6a4f' : '#4e3b30', 5); }
    paint(g, cut(ell(640, 160, 60, 60, 30), 3), day ? '#fbe8b8' : '#8b97b8', 3);
    paint(g, cut(rect(636, 100, 8, 120), 4), day ? '#8a6a4f' : '#4e3b30', 1); paint(g, cut(rect(580, 156, 120, 8), 5), day ? '#8a6a4f' : '#4e3b30', 1);
    floorBoards(g, 560, day ? '#7d5d45' : '#4a382d', 'rgba(0,0,0,0.25)');
    for (const [x, y, w, h, c] of [[120, 460, 170, 110, '#a57c52'], [180, 380, 120, 90, '#b58a5c'], [1000, 470, 200, 100, '#9b7350'], [1060, 400, 110, 80, '#ad8358']]) paint(g, cut(rect(x, y, w, h), x + y), day ? c : shade(c, -0.45), 4);
  });
}
function lightBeam(ctx, x0, y0, x1, y1, w0, w1, a = 0.25, color = '255,236,190') {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1 - w1, y1); ctx.fill(); ctx.restore();
}
function shoebox(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('sbBody', () => rect(-70, -60, 140, 60)), o.old ? '#b4946f' : '#d6a45a', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-60, -40, 50, 6);
  if (!o.open) { paint(ctx, P('sbLid', () => rect(-76, -74, 152, 18)), o.old ? '#a3825e' : '#c48f45', 3); if (o.taped) { ctx.fillStyle = 'rgba(240,225,170,0.75)'; ctx.fillRect(-8, -76, 16, 40); } }
  ctx.restore();
}
// ---- bedroom (night) ----
function setBedroom() {
  return bgOf('bedroom', g => {
    wallpaper(g, '#3f4a6e', 'rgba(255,255,255,0.08)', 560);
    windowPane(g, 760, 90, 260, 230, gg => nightSky(gg, 760, 90, 260, 230), '#c9c2b0');
    paint(g, cut(rect(60, 140, 140, 180), 2), '#33405f', 3); g.fillStyle = 'rgba(255,255,255,0.3)'; g.font = '18px EBGaramond'; g.fillText('SPACE', 92, 240);
    floorBoards(g, 560, '#3a3a52', 'rgba(0,0,0,0.25)');
    paint(g, cut(rrect(80, 380, 560, 200, 14), 3), '#5a6a9a', 5); paint(g, cut(rrect(100, 350, 160, 60, 20), 4), '#e9e4d6', 3);
    paint(g, cut([[230, 400], [640, 390], [650, 580], [230, 580]], 5), '#7a8cc0', 4);
    paint(g, cut(rect(680, 420, 150, 150), 6), '#7d5233', 5); paint(g, cut(rect(690, 470, 130, 8), 7), '#5e3d26', 1);
    paint(g, cut([[720, 340], [790, 340], [775, 300], [735, 300]], 8), '#e2c27a', 3); paint(g, cut(rect(751, 340, 8, 80), 9), '#3a2d28', 1);
  });
}
// ---- school hallway ----
function setSchool() {
  return bgOf('school', g => {
    g.fillStyle = '#c8cbb8'; g.fillRect(0, 0, W, 520);
    for (let i = 0; i < 16; i++) { paint(g, cut(rect(10 + i * 80, 170, 74, 330), 5 + i), i % 2 ? '#6b8aa0' : '#5f7f96', 3); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 4; k++) g.fillRect(28 + i * 80, 190 + k * 8, 36, 3); }
    paint(g, cut(rect(0, 60, W, 70), 3), '#dcd6c2', 2);
    g.fillStyle = '#7a6a50'; g.font = '30px EBGaramond'; g.fillText('A  B  C  D  E  F  G  H  I  J  K  L  M', 200, 108);
    floorBoards(g, 500, '#b9a88a', 'rgba(80,60,40,0.18)');
  });
}
// ---- hospital ----
function setHospital() {
  return bgOf('hospital', g => {
    g.fillStyle = '#d5e2d8'; g.fillRect(0, 0, W, 560);
    windowPane(g, 860, 100, 280, 230, gg => { gg.fillStyle = '#9aa7b2'; gg.fillRect(860, 100, 280, 230); cloud(gg, 960, 200, 0.5, '#b8c3cc', 2, 1); cloud(gg, 1080, 260, 0.4, '#c5ced6', 3, 1); }, '#eef0ea');
    paint(g, cut([[60, 0], [260, 0], [240, 560], [80, 560]], 4), '#b9cfc6', 3);
    floorBoards(g, 560, '#c4c7bd', 'rgba(0,0,0,0.08)');
    paint(g, cut(rrect(610, 160, 140, 110, 10), 5), '#4a5560', 4); paint(g, cut(rect(622, 172, 116, 76), 6), '#1f2a2e', 1);
    paint(g, cut(rect(676, 270, 8, 120), 7), '#8a9298', 1);
  });
}
function hospitalBed(ctx, front) {
  if (!front) { paint(ctx, P('hbHead', () => rrect(380, 300, 40, 300, 10)), '#9aa6b0', 4); paint(ctx, P('hbPillow', () => rrect(410, 330, 170, 80, 26)), '#f6f4ee', 3); }
  else { paint(ctx, P('hbBlanket', () => [[400, 470], [900, 470], [920, 640], [380, 640]]), '#e8eef0', 5); paint(ctx, P('hbFold', () => rect(400, 470, 500, 24)), '#f8f8f4', 2); paint(ctx, P('hbFrame', () => rect(370, 630, 560, 30)), '#9aa6b0', 4); }
}
// ---- sky above clouds ----
function setSky() {
  return bgOf('sky', g => {
    sky(g, [[0, '#3a3f6e'], [0.55, '#c47a7a'], [1, '#f2c28a']]);
    paint(g, cut(ell(300, 470, 70, 70, 40), 2), '#f8dca0', 2);
  });
}
// ---- apartment at night ----
function setApartment() {
  return bgOf('apartment', g => {
    g.fillStyle = '#4b5873'; g.fillRect(0, 0, W, 560);
    windowPane(g, 90, 90, 380, 300, gg => { gg.fillStyle = '#1e2440'; gg.fillRect(90, 90, 380, 300); const r = rng(4); for (let i = 0; i < 9; i++) { const x = 90 + i * 44, h = 80 + r() * 160; gg.fillStyle = '#2c3456'; gg.fillRect(x, 390 - h, 40, h); gg.fillStyle = '#f2d27a'; for (let k = 0; k < 8; k++) if (r() < 0.4) gg.fillRect(x + 6 + (k % 3) * 11, 390 - h + 10 + Math.floor(k / 3) * 22, 6, 9); } }, '#c9c2b0');
    paint(g, cut(rect(1010, 120, 200, 440), 3), '#6e4a32', 5);
    for (let s = 0; s < 4; s++) { const r = rng(s + 30); let x = 1022; while (x < 1195) { const w = 10 + r() * 14, h = 50 + r() * 30; paint(g, cut(rect(x, 222 + s * 100 - h, w, h), x * 7 + s), ['#b84a3c', '#3c6fa3', '#c8a63a', '#4f8a5a', '#e8d9b5'][Math.floor(r() * 5)], 1); x += w + 2; } paint(g, cut(rect(1015, 222 + s * 100, 190, 8), 40 + s), '#4e3423', 1); }
    floorBoards(g, 560, '#6b5a4a', 'rgba(0,0,0,0.2)');
    paint(g, cut(ell(640, 650, 380, 50, 40), 5), '#8a5a5a', 2);
  });
}
// ---- downtown in spring ----
function setDowntown() {
  return bgOf('downtown', g => {
    sky(g, [[0, '#8fc1de'], [1, '#e8f0ea']], 520);
    cloud(g, 300, 140, 0.6, '#fbf8f0', 1, 2); cloud(g, 950, 100, 0.5, '#fbf8f0', 2, 2);
    const r = rng(9); for (let i = 0; i < 9; i++) { const x = -20 + i * 150, h = 160 + r() * 200, w = 130; paint(g, cut(rect(x, 460 - h, w, h + 40), 10 + i), ['#c99a7a', '#b8b0a2', '#9fb1b8', '#d8c29a', '#a99484'][i % 5], 3); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let yy = 480 - h; yy < 440; yy += 34) for (let xx = x + 14; xx < x + w - 20; xx += 30) g.fillRect(xx, yy, 16, 20); }
    paint(g, cut(rect(-10, 490, W + 20, 240), 3), '#b7b2a5', 3);
    paint(g, cut(rect(-10, 490, W + 20, 20), 4), '#d6d0c2', 2);
    // blossom tree
    paint(g, cut([[1000, 520], [1020, 330], [1036, 330], [1050, 520]], 5), '#6a4a36', 4);
    for (const [x, y, rr] of [[1030, 280, 110], [940, 320, 70], [1120, 320, 80], [1030, 210, 70]]) paint(g, cut(ell(x, y, rr, rr * 0.75, 30), x + y, 2.2, 12), '#f2b9c6', 4);
    for (const [x, y, rr] of [[1000, 260, 50], [1080, 300, 40]]) paint(g, cut(ell(x, y, rr, rr * 0.7, 26), x * y, 2, 12), '#f7d0d8', 2);
  });
}
function bench(ctx, x, y) {
  paint(ctx, P('benchBack', () => rect(x - 170, y - 110, 340, 18)), '#6e8a5a', 4); paint(ctx, P('benchBack2', () => rect(x - 170, y - 80, 340, 18)), '#6e8a5a', 4);
  paint(ctx, P('benchSeat', () => rect(x - 180, y - 40, 360, 20)), '#7e9a68', 5);
  paint(ctx, P('benchLegs', () => rect(x - 160, y - 20, 14, 60)), '#3a3a3a', 3); paint(ctx, P('benchLegs2', () => rect(x + 146, y - 20, 14, 60)), '#3a3a3a', 3);
}
// ---- jianzhi (red paper-cut on cream) for the letter's memories ----
function setVillage() {
  return bgOf('village', g => {
    g.fillStyle = '#f1e4c8'; g.fillRect(0, 0, W, H);
    paint(g, cut(ell(1040, 140, 70, 70, 40), 1), '#d9472f', 3);
    for (let k = 0; k < 4; k++) hills(g, 330 + k * 80, 70, ['#e7a38a', '#d9704f', '#c4452e', '#a8321f'][k], 20 + k, 3 + k);
    // terraced field lines
    g.strokeStyle = 'rgba(241,228,200,0.6)'; g.lineWidth = 3; for (let y = 520; y < H; y += 26) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x / 120 + y) * 8); g.stroke(); }
    // houses with curved roofs
    for (const [x, y, s] of [[260, 470, 1], [420, 440, 0.8], [900, 460, 0.9]]) {
      paint(g, cut(rect(x - 60 * s, y - 70 * s, 120 * s, 70 * s), x), '#f1e4c8', 3);
      paint(g, cut([[x - 90 * s, y - 64 * s], [x - 70 * s, y - 80 * s], [x, y - 110 * s], [x + 70 * s, y - 80 * s], [x + 90 * s, y - 64 * s], [x, y - 84 * s]], x + 1), '#8c2a1c', 3);
      paint(g, cut(rect(x - 14 * s, y - 40 * s, 28 * s, 40 * s), x + 2), '#a8321f', 1);
      for (const sd of [-1, 1]) paint(g, cut(ell(x + sd * 38 * s, y - 40 * s, 10 * s, 10 * s, 12), x + 3 + sd), '#a8321f', 1);
    }
  });
}
function setJianNight() {
  return bgOf('jiannight', g => {
    sky(g, [[0, '#231a2e'], [1, '#4a2430']]);
    const r = rng(7); g.fillStyle = '#f4d48a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, r() * 360, 0.8 + r() * 1.4, 0, TAU); g.fill(); }
    for (const [x, y, s] of [[160, 600, 1.2], [460, 620, 1], [760, 600, 1.3], [1100, 610, 1.1]]) {
      paint(g, cut(rect(x - 80 * s, y - 90 * s, 160 * s, 200 * s), x), '#2b1a22', 4);
      paint(g, cut([[x - 110 * s, y - 84 * s], [x - 86 * s, y - 104 * s], [x, y - 140 * s], [x + 86 * s, y - 104 * s], [x + 110 * s, y - 84 * s], [x, y - 108 * s]], x + 1), '#1d1118', 4);
      paint(g, cut(rect(x - 20 * s, y - 50 * s, 40 * s, 36 * s), x + 2), '#f4b45a', 1);
    }
  });
}
function lantern(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.3 + x) * 0.06);
  ctx.strokeStyle = '#2a1a1a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -22); ctx.stroke();
  glow(ctx, 0, 0, 60, 'rgba(255,120,60,A)', 0.4);
  paint(ctx, P('lant', () => ell(0, 0, 24, 20, 24)), '#d9342a', 3); ctx.fillStyle = '#f4c64e'; ctx.fillRect(-8, 18, 16, 4); ctx.fillRect(-1, 22, 2, 14);
  ctx.restore();
}
