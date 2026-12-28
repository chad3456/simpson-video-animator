// The Paper Menagerie: one function per scene. Each gets (ctx, S) where S.t is local time in the shot,
// S.dur its length, S.p progress 0..1, S.L[i] = {s, e} local line times, S.cur the line now playing,
// S.since(i) seconds since line i began, S.mouth(who) a lip value, S.act(name) seconds since a gesture cue.
'use strict';
Object.assign(LOOKS, {
  girl: { body: 'kid10', skin: '#efcca5', hair: '#1c1820', hairStyle: 'bun', top: '#c5544a', bottom: '#3d4a5c' },
  grandma: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'bun', top: '#7a5a8a', bottom: '#3d4a5c', skirt: true, h: 0.9 },
  grandpa: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'short', top: '#4a5a6a', bottom: '#3d4a5c' },
  passer1: { body: 'adult', skin: '#f2cfb6', hair: '#6b4a2f', hairStyle: 'short', top: '#7a8a5a', bottom: '#4a4a4a' },
  passer2: { body: 'adult', skin: '#e9c7a0', hair: '#2a2020', hairStyle: 'bouffant', top: '#b56a8a', bottom: '#3c3a46', skirt: true, h: 0.95 },
});
const SC = {};
function letterBg() { return bgOf('letterclose', g => { g.fillStyle = '#7e9a68'; g.fillRect(0, 0, W, H); paint(g, cut(rect(300, 80, 680, 560), 2, 1.6, 10), TEX.letter, 6); g.strokeStyle = 'rgba(120,90,60,0.25)'; g.lineWidth = 1.2; for (const x of [470, 640, 810]) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x, 640); g.stroke(); } for (const y of [220, 360, 500]) { g.beginPath(); g.moveTo(300, y); g.lineTo(980, y); g.stroke(); } }); }
function cam(ctx, S, z0 = 1, z1 = 1.06, fx = W / 2, fy = H / 2) { const z = lerp(z0, z1, ease(S.p)); ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); }
function blit(ctx, c) { ctx.drawImage(c, 0, 0); }
function tint(ctx, color, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
function talk(S, who) { return S.mouth(who); }
function sparkle(ctx, x, y, t, n = 10, r = 60, color = '#ffe9a8') {
  for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.8, rr = r * (0.5 + 0.5 * Math.sin(t * 2 + i)), s = 2 + 2 * Math.sin(t * 5 + i * 2); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.fillStyle = color; ctx.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); ctx.beginPath(); star(0, 0, s * 2, s * 0.7, 4).forEach(([a2, b], k) => k ? ctx.lineTo(a2, b) : ctx.moveTo(a2, b)); ctx.fill(); ctx.restore(); }
}
function petals(ctx, t, n = 26, color = '#f4c3cf', seed = 3) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x0 = r() * W * 1.2, sp = 30 + r() * 40, ph = r() * 10; const y = ((t * sp + r() * H) % (H + 40)) - 20, x = (x0 - t * 25 + Math.sin(t + ph) * 30) % (W + 40); ctx.save(); ctx.translate(x < 0 ? x + W : x, y); ctx.rotate(t * 2 + ph); ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, TAU); ctx.fill(); ctx.restore(); }
}
function breathPuffs(ctx, x, y, t, a) { if (a <= 0) return; for (let i = 0; i < 5; i++) { const k = (t * 0.9 + i / 5) % 1; ctx.save(); ctx.globalAlpha = a * (1 - k) * 0.7; ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + k * 40, y + k * 30 + Math.sin(i) * 6, 4 + k * 10, 0, Math.PI * 1.3); ctx.stroke(); ctx.restore(); } }
function textCard(ctx, txt, x, y, size, color, font = 'EBGaramond', align = 'center', alpha = 1, shadow = true) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (shadow) { ctx.shadowColor = 'rgba(40,25,10,0.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetX = 1.5; ctx.shadowOffsetY = 2.5; }
  ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.restore();
}
function paperSquare(ctx, x, y, s, rot, side = 'plain', key = 'sq') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  paint(ctx, P(key, () => rect(-50, -50, 100, 100), 0.5, 30), side === 'plain' ? '#f6efe0' : side === 'letter' ? TEX.letter : TEX.wrap, 3);
  ctx.restore();
}
// mouth helper names
const M = (S, who) => S.mouth(who);

// ================= TITLE / CARDS =================
SC.title = (ctx, S) => {
  ctx.fillStyle = '#c9a476'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.02, 1.0);
  blit(ctx, bgOf('titlebg', g => {
    g.fillStyle = '#c9a476'; g.fillRect(0, 0, W, H);
    hills(g, 470, 60, '#e9dcc0', 31, 3); hills(g, 540, 50, '#d65a44', 32, 4); hills(g, 610, 40, '#2f6b52', 33, 4); hills(g, 680, 20, '#f3ead6', 34, 5, 5);
    paint(g, cut(ell(1060, 150, 60, 60, 40), 35), '#f3ead6', 3);
  }));
  const a = ease(seg(S.t, 0.6, 2.2));
  textCard(ctx, 'The Paper Menagerie', W / 2, 220, 92, `rgba(246,239,224,${a})`, 'EBGaramond');
  textCard(ctx, 'a paper-cut story', W / 2, 300, 34, `rgba(70,40,25,${ease(seg(S.t, 1.6, 3))})`, 'EBGaramondI');
  textCard(ctx, 'retold from the short story by Ken Liu', W / 2, 345, 24, `rgba(70,40,25,${ease(seg(S.t, 2.2, 3.6))})`, 'EBGaramond');
  const x = lerp(-120, 640, easeOut(seg(S.t, 0.3, 5.5)));
  const walking = S.t < 5.5;
  goat(ctx, x - 260, 650, 1.1, { walk: walking ? S.t * 9 : null }); deer(ctx, x - 160, 650, 1.0, { walk: walking ? S.t * 9 + 1 : null });
  buffalo(ctx, x - 380, 655, 1.05, { walk: walking ? S.t * 8 + 2 : null });
  tiger(ctx, x, 655, 1.5, { walk: walking ? S.t * 9 : null, t: S.t, crouch: walking ? 0 : 0.3 * Math.max(0, Math.sin((S.t - 5.5) * 2)) });
};
SC.chapter = (ctx, S, shot) => {
  blit(ctx, bgOf('chapterbg', g => { g.fillStyle = '#efe4cc'; g.fillRect(0, 0, W, H); paint(g, cut([[-10, 470], [W + 10, 440], [W + 10, 560], [-10, 590]], 3, 3, 18), '#c8473a', 4); paint(g, cut([[-10, 520], [W + 10, 500], [W + 10, H + 10], [-10, H + 10]], 4, 3, 18), '#2f6b52', 5); }));
  const a = ease(seg(S.t, 0.2, 1.2));
  textCard(ctx, 'Chapter ' + shot.text, W / 2, 230, 34, `rgba(140,60,40,${a})`, 'EBGaramondI');
  textCard(ctx, shot.title, W / 2, 310, 62, `rgba(50,32,22,${ease(seg(S.t, 0.6, 1.8))})`, 'EBGaramond');
  crane(ctx, lerp(1200, 900, easeOut(S.p)), lerp(420, 380, S.p), 1.1, { flap: S.t * 5, face: -1 });
};
SC.end = (ctx, S) => {
  blit(ctx, bgOf('endbg', g => { g.fillStyle = '#2a2236'; g.fillRect(0, 0, W, H); const r = rng(5); g.fillStyle = '#f6e7b4'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * W, r() * H * 0.7, 0.8 + r() * 1.5, 0, TAU); g.fill(); } hills(g, 620, 30, '#1c1626', 3, 4, 5); }));
  const a = k => ease(seg(S.t, k, k + 1.2));
  textCard(ctx, 'The Paper Menagerie', W / 2, 170, 56, `rgba(246,232,190,${a(0.3)})`);
  textCard(ctx, 'Based on the short story by Ken Liu (2011),', W / 2, 250, 26, `rgba(230,220,200,${a(1.2)})`);
  textCard(ctx, 'from "The Paper Menagerie and Other Stories".', W / 2, 286, 26, `rgba(230,220,200,${a(1.2)})`);
  textCard(ctx, 'A non-commercial children\'s retelling. New narration, paper-cut art and music.', W / 2, 350, 22, `rgba(200,190,175,${a(2.2)})`);
  textCard(ctx, 'Voices: Kokoro (open-weight TTS). Fonts: EB Garamond, Caveat, Ma Shan Zheng (SIL OFL).', W / 2, 384, 20, `rgba(200,190,175,${a(2.6)})`);
  tiger(ctx, 640, 600, 1.1, { t: S.t, eyesClosed: true, crouch: 0.5, purr: true, patched: true });
  crane(ctx, lerp(1300, -100, S.p), 470 - S.p * 120, 0.8, { flap: S.t * 4, face: -1 });
};

// ================= ONE: the tiger =================
SC.night_house = (ctx, S) => {
  cam(ctx, S, 1.0, 1.22, 555, 460);
  blit(ctx, setNightHouse());
  const k = 0.5 + 0.5 * Math.sin(S.t * 2);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 555, 460, 120, 'rgba(255,210,120,A)', 0.35 + 0.15 * k); ctx.restore();
  for (let i = 0; i < 3; i++) cloud(ctx, ((i * 520 + S.t * 12) % (W + 300)) - 150, 120 + i * 60, 0.4 + i * 0.1, 'rgba(70,78,128,0.85)', 300 + i, 2);
  // a tiny crying child in the window
  ctx.save(); ctx.beginPath(); ctx.rect(510, 420, 90, 80); ctx.clip(); person(ctx, 556, 520, 0.5, { look: 'jack5', t: S.t, eyes: 'closed', mouth: 0.6 + 0.3 * Math.sin(S.t * 9), tear: 1, shadow: false }); ctx.restore();
};
SC.kitchen_night = (ctx, S) => {
  cam(ctx, S, 1.0, 1.05, 640, 380);
  blit(ctx, setKitchen(true));
  // Dad gives up and leaves (first line), Mom crosses to the fridge and reaches for the paper (second line)
  const d = S.since(0);
  const dadX = lerp(560, -150, ease(seg(d, 3.5, 8)));
  if (dadX > -140) person(ctx, dadX, 640, 1.3, { look: 'dad', t: S.t, face: -1, walk: d > 3.5 ? d * 6 : null, brows: 'sad', smile: -0.3, aR: 0.1, blinkSeed: 2 });
  const s1 = S.since(1);
  const momX = s1 < 0 ? lerp(900, 380, ease(seg(d, 1, 7))) : 380;
  const reach = ease(seg(s1, 0.5, 2.5)) * (1 - ease(seg(s1, 6, 7.5)));
  person(ctx, momX, 640, 1.3, { look: 'mom', t: S.t, face: -1, walk: d > 1 && d < 7 ? d * 6 : null, aR: 2.6 * reach + 0.15, eR: 0.2, aL: 0.1, mouth: M(S, 'mom'), lookY: -reach, blinkSeed: 1 });
  if (reach > 0.6 || s1 > 6) { const hp = handPos({ look: 'mom', aR: 2.6 * reach + 0.15, eR: 0.2 }, 1); paperSquare(ctx, momX + hp[0] * 1.3 * 0.92 * -1, 640 + hp[1] * 1.3 * 0.92, 0.5, 0.2, 'wrap', 'sqk'); }
  person(ctx, 860, 630, 1.8, { look: 'jack5', t: S.t, sit: true, eyes: 'closed', mouth: 0.5 + 0.3 * Math.sin(S.t * 8), tear: 1 - ease(seg(s1, 4, 8)) * 0.5, smile: -1, face: -1, blinkSeed: 3 });
  table(ctx, 560, '#9b6236', 560, W + 20);
  lampGlow(ctx);
};
SC.fold = (ctx, S) => {
  cam(ctx, S, 1.04, 1.12, 640, 420);
  blit(ctx, bgOf('foldbg', g => { g.fillStyle = '#6b4a35'; g.fillRect(0, 0, W, H); paint(g, cut(rect(-20, 360, W + 40, 400), 2), '#b67a45', 6); g.strokeStyle = 'rgba(90,50,25,0.3)'; g.lineWidth = 3; for (let y = 390; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(400, y + 10, 800, y - 10, W, y + 5); g.stroke(); } }));
  // Mom, close and large, leaning over the table
  const s2 = S.since(2), lift = ease(seg(s2, 1.5, 3.5));
  person(ctx, 640, 900 - lift * 30, 2.4, { look: 'mom', t: S.t, eyes: s2 > 3.6 ? 'closed' : 'down', smile: 0.5, mouth: M(S, 'mom') + (s2 > 3.8 && s2 < 6 ? 0.25 : 0), shadow: false, blinkSeed: 4, aL: 0.15, aR: 0.15 });
  // the paper: shown, flipped, folded smaller and smaller, then lifted to her lips
  const s1 = S.since(1);
  const fk = ease(seg(s1, 0.3, 7));
  const flip = seg(S.t, 1.5, 2.3);
  const sc = lerp(1.9, 0.42, fk), rot = fk * 2.4 + Math.sin(S.t * 3) * 0.05 * fk;
  const px = 640, py = 520 - lift * 150;
  ctx.save(); ctx.translate(px, py); ctx.scale(Math.abs(Math.cos(flip * Math.PI)) * 0.9 + 0.1, 1); ctx.translate(-px, -py);
  paperSquare(ctx, px, py, sc, rot, flip < 0.5 ? 'wrap' : 'plain', 'sqf');
  ctx.restore();
  if (s1 > 0 && fk < 1) { // a triangle flap folding over
    const k = (s1 * 1.2) % 1; ctx.save(); ctx.translate(px, py); ctx.rotate(rot + Math.floor(s1 * 1.2) * 1.57); ctx.scale(sc, sc * Math.cos(k * Math.PI));
    paint(ctx, P('flap', () => [[-50, -50], [50, -50], [0, 0]], 0.5, 30), k < 0.5 ? '#f6efe0' : TEX.wrap, 2); ctx.restore();
  }
  // her hands around the paper
  for (const sd of [-1, 1]) { const hx = px + sd * (sc * 55 + 20), hy = py + 20 + Math.sin(S.t * 6 + sd) * 6 * (fk < 1 ? 1 : 0); ctx.save(); ctx.translate(hx, hy); ctx.rotate(sd * 0.5); paint(ctx, P('bighand', () => ell(0, 0, 34, 26, 20)), '#efcca5', 4); ctx.restore(); }
  breathPuffs(ctx, 650, py - 30, S.t, ease(seg(s2, 4, 4.5)) * (1 - ease(seg(s2, 6, 7))));
  lampGlow(ctx, 640, 0, 700, 0.25);
};
SC.tiger_born = (ctx, S) => {
  cam(ctx, S, 1.06, 1.16, 640, 470);
  blit(ctx, setKitchen(true));
  person(ctx, 900, 700, 1.7, { look: 'mom', t: S.t, sit: true, face: -1, eyes: S.cur >= 3 ? 'happy' : 'open', smile: 0.7, mouth: M(S, 'mom'), lookY: 0.6, aL: 0.5, eL: 1.2, blinkSeed: 5 });
  const s2 = S.since(2), s3 = S.since(3);
  const reachK = ease(seg(s2, 1.0, 2.2));
  const jackEyes = S.cur >= 3 ? 'happy' : S.cur >= 1 ? 'wide' : 'open';
  person(ctx, 330, 640, 1.9, { look: 'jack5', t: S.t, sit: true, face: 1, eyes: jackEyes, mouth: S.cur >= 3 ? 0.5 + 0.3 * Math.sin(S.t * 10) * (s3 < 5 ? 1 : 0) : S.cur === 0 ? 0.1 : 0, smile: S.cur >= 1 ? 0.8 : -0.2, tear: S.cur < 1 ? 0.6 : 0, aR: 1.25 * reachK, eR: 0.1, lookY: 0.5, blinkSeed: 6 });
  table(ctx, 560);
  // tiger: a packet that pops open, then twitch, crouch, pounce at Jack's finger, purr
  const s0 = S.since(0);
  const born = easeOut(seg(s0, 0.2, 1.4));
  const fingerX = 330 + 105 * reachK;
  let tx = 640, ty = 572, crouch = 0, face = -1;
  const pn = seg(s2, 2.6, 3.4);
  if (s2 > 1.6 && s2 < 2.6) crouch = ease(seg(s2, 1.6, 2.4));
  if (pn > 0) { tx = lerp(640, fingerX + 60, ease(pn)); ty = 572 - Math.sin(pn * Math.PI) * 70; crouch = 0; }
  const sc = 0.3 + 0.95 * born;
  if (born < 1) sparkle(ctx, 640, 520, S.t, 12, 80 * born);
  tiger(ctx, tx, ty, sc * 1.3, { t: S.t, face, crouch, purr: S.cur >= 3, eyesClosed: S.cur === 3 && s3 > 1.5, tail: S.cur >= 1 ? 1.6 : 0.3 });
  if (S.cur >= 5) sparkle(ctx, tx, ty - 70, S.t, 14, 90, '#ffe3a0');
  lampGlow(ctx, 640, 260, 600, 0.3);
};

// ================= TWO: the menagerie =================
SC.menagerie = (ctx, S) => {
  cam(ctx, S, 1.0, 1.05);
  blit(ctx, setLiving('old'));
  sofa(ctx, 640, 560, 460);
  person(ctx, 640, 560, 1.6, { look: 'jack5', t: S.t, sit: true, eyes: 'happy', mouth: 0.25 + 0.2 * Math.sin(S.t * 7), smile: 1, aL: 0.8 + 0.3 * Math.sin(S.t * 4), aR: 0.8 + 0.3 * Math.cos(S.t * 4), eL: 0.4, eR: 0.4, blinkSeed: 7 });
  // the chase: everyone runs around an ellipse on the rug; Laohu catches the deer now and then
  const ents = [];
  const run = (ph, fn, sc) => { const a = S.t * 0.55 + ph, x = 640 + Math.cos(a) * 470, y = 585 + Math.sin(a) * 45; ents.push({ y, draw: () => fn(ctx, x, y, sc * 1.3 * (0.9 + 0.2 * (y - 540) / 90), { walk: S.t * 12 + ph, face: -Math.sin(a) > 0 ? 1 : -1, t: S.t }) }); };
  run(0, goat, 1.1); run(0.9, deer, 1.0); run(1.8, buffalo, 1.05);
  const a = S.t * 0.55 + 2.55; const tx = 640 + Math.cos(a) * 470, ty = 585 + Math.sin(a) * 45;
  ents.push({ y: ty, draw: () => tiger(ctx, tx, ty, 1.5, { walk: S.t * 13, face: -Math.sin(a) > 0 ? 1 : -1, t: S.t, mouth: Math.sin(S.t * 3) > 0.7 ? 0.8 : 0 }) });
  ents.sort((p, q) => p.y - q.y).forEach(e => e.draw());
};
SC.soy = (ctx, S) => {
  if (S.cur < 1) {
    cam(ctx, S, 1.05, 1.15, 640, 520);
    blit(ctx, bgOf('soybg', g => { g.fillStyle = '#6b4a35'; g.fillRect(0, 0, W, H); paint(g, cut(rect(-20, 380, W + 40, 400), 2), '#b67a45', 6); paint(g, cut(ell(380, 470, 120, 38, 30), 3), '#f4f1ea', 4); paint(g, cut(ell(380, 462, 90, 26, 30), 4), '#e5e0d6', 1); paint(g, cut(ell(950, 470, 150, 44, 30), 5), '#f4f1ea', 4); paint(g, cut(ell(950, 462, 120, 30, 30), 6), '#7a9a4a', 1); }));
    // dish of soy sauce
    paint(ctx, P('soyDish', () => ell(640, 520, 110, 34, 30)), '#f4f1ea', 4); paint(ctx, P('soyLiq', () => ell(640, 514, 86, 24, 30)), '#3a1d10', 1);
    const s0 = S.since(0), j = seg(s0, 2.6, 3.4);
    const bx = lerp(900, 640, ease(j)) + (j <= 0 ? Math.sin(S.t * 3) * 20 : 0), by = j < 1 ? lerp(520, 520, j) - Math.sin(j * Math.PI) * 120 : 524;
    ctx.save(); if (j >= 1) { ctx.beginPath(); ctx.rect(0, 0, W, 520); ctx.clip(); }
    buffalo(ctx, bx, by, 1.4, { face: -1, walk: j <= 0 ? S.t * 8 : null, soak: ease(seg(s0, 3.4, 6)) });
    ctx.restore();
    if (j >= 1) for (let i = 0; i < 8; i++) { const k = seg(s0, 3.4, 4.4); if (k > 0 && k < 1) { ctx.fillStyle = '#3a1d10'; ctx.beginPath(); ctx.arc(640 + Math.cos(i) * 90 * k, 500 - Math.sin(k * Math.PI) * 60 * Math.abs(Math.sin(i * 3)), 4, 0, TAU); ctx.fill(); } }
  } else {
    // drying on a sunny windowsill, then wallowing happily in a water dish with plastic-wrapped legs
    cam(ctx, S, 1.0, 1.06, 640, 420);
    blit(ctx, setKitchen(false));
    lightBeam(ctx, 1090, 180, 760, 620, 60, 160, 0.3);
    const s1 = S.since(1), wrapped = s1 > 3.8;
    paint(ctx, P('sill', () => rect(560, 540, 600, 30)), '#efe6d6', 4);
    if (wrapped) { paint(ctx, P('wdish', () => ell(860, 548, 120, 22, 30)), '#f4f1ea', 3); paint(ctx, P('wwat', () => ell(860, 544, 96, 14, 30)), '#9fd0ee', 1); }
    buffalo(ctx, 860, 548 + (wrapped ? 4 : 0), 1.5, { face: -1, wrap: wrapped, limp: !wrapped, sad: !wrapped, droop: !wrapped, walk: wrapped ? Math.sin(S.t) * 2 : null, soak: wrapped ? 0 : 0.6 * (1 - ease(seg(s1, 0, 3.5))) });
    if (wrapped) sparkle(ctx, 860, 480, S.t, 6, 70, '#ffffff');
    person(ctx, 380, 760, 1.6, { look: 'mom', t: S.t, face: 1, smile: 0.7, eyes: wrapped ? 'happy' : 'open', aR: 1.0, eR: 0.8, blinkSeed: 8 });
  }
};
SC.shark = (ctx, S) => {
  cam(ctx, S, 1.04, 1.12, 640, 430);
  blit(ctx, bgOf('sinkbg', g => {
    wallpaper(g, '#d8e2d3', 'rgba(120,150,130,0.25)', H);
    paint(g, cut(rect(-20, 300, W + 40, 60), 2), '#efe6d6', 5);
    paint(g, cut(rrect(330, 320, 620, 300, 40), 3), '#b9c2c6', 5); paint(g, cut(rrect(360, 340, 560, 250, 34), 4), '#dfe5e8', 2);
    paint(g, cut(rect(600, 140, 30, 180), 5), '#a6b0b6', 3); paint(g, cut(rect(600, 140, 140, 26), 6), '#a6b0b6', 3);
    paint(g, cut(rect(-20, 620, W + 40, 140), 7), '#a86a40', 5);
  }));
  const s1 = S.since(1), s2 = S.since(2);
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#7fb6d6'; ctx.fill(P('water', () => rrect(362, 392, 556, 196, 30))); ctx.restore();
  const sog = ease(seg(s1, 0, 4)), sink = ease(seg(s1, 1.5, 5)), undone = seg(s1, 4, 6);
  if (undone < 1) { const a = S.t * 1.2; shark(ctx, 640 + Math.cos(a) * 180 * (1 - sink), 460 + sink * 80 + Math.sin(a) * 20 * (1 - sink), 1.6, { t: S.t * (1 - sog * 0.8), face: -Math.sin(a) > 0 ? 1 : -1, soggy: sog, inWater: true, rot: sink * 0.6 }); }
  if (undone > 0) { ctx.save(); ctx.globalAlpha = undone * 0.8; paperSquare(ctx, 640, 560, 1.1, 0.3, 'plain', 'sqwet'); ctx.restore(); }
  // ripples
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const k = (S.t * 0.4 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(640, 400, 60 + k * 200, 6 + k * 14, 0, 0, TAU); ctx.stroke(); } ctx.restore();
  // Laohu on the edge, chin on paws when he is sad
  const sad = s2 > 0;
  tiger(ctx, 860, 330, 1.25, { t: S.t, face: -1, crouch: sad ? 1 : 0.2, headTilt: sad ? 0.35 : 0, eyesClosed: sad && Math.sin(S.t) > 0, tail: sad ? 0.1 : 1 });
  if (sad) { ctx.save(); ctx.globalAlpha = 0.6; textCard(ctx, '...', 790, 250, 40, '#5a4a40', 'EBGaramond'); ctx.restore(); }
};
SC.fishbowl = (ctx, S) => {
  cam(ctx, S, 1.02, 1.1, 640, 400);
  blit(ctx, setLiving('old'));
  paint(ctx, P('fbStand', () => rect(380, 520, 520, 30)), '#8d5a35', 5); paint(ctx, P('fbStand2', () => rect(400, 550, 480, 200)), '#7a4b2c', 4);
  const bx = 640, by = 380, br = 150;
  // Laohu behind the bowl
  const s1 = S.since(1);
  const press = ease(seg(s1, 0.5, 2));
  tiger(ctx, bx + 30 + (1 - press) * 60, 525, 1.6, { t: S.t, face: -1, crouch: 0.4 + press * 0.3, headTilt: -0.1 });
  // glass bowl
  ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = '#bfe3f2'; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(bx, by, br - 4, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(80,150,200,0.35)'; ctx.fillRect(bx - br, by - br * 0.55, br * 2, br * 2);
  if (press > 0.1) { // magnified eyes through the glass
    ctx.save(); ctx.translate(bx - 10, by + 20); ctx.scale(2.6, 2.6); ctx.globalAlpha = 0.9 * press; ctx.fillStyle = '#1f1613';
    ctx.beginPath(); ctx.ellipse(-12, 0, 6, 7, 0, 0, TAU); ctx.ellipse(12, -2, 6, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, -2, 2, 0, TAU); ctx.arc(14, -4, 2, 0, TAU); ctx.fill(); ctx.restore();
  }
  for (let i = 0; i < 3; i++) { const a = S.t * (0.9 + i * 0.2) + i * 2; const fx = bx + Math.cos(a) * 90, fy = by + 30 + Math.sin(a * 1.3) * 50, f = -Math.sin(a) > 0 ? 1 : -1; ctx.save(); ctx.translate(fx, fy); ctx.scale(f, 1); paint(ctx, P('gold', () => [[-16, 0], [0, -10], [14, -2], [18, 0], [14, 4], [0, 10]], 0.4, 30), '#f08a2a', 1); paint(ctx, P('goldt', () => [[-14, 0], [-26, -10], [-24, 10]], 0.4, 30), '#f5a54a', 1); ctx.restore(); }
  const a = S.t * 0.9 + 1; shark(ctx, bx + Math.cos(a) * 80, by + 10 + Math.sin(a) * 40, 1.1, { t: S.t, foil: true, face: -Math.sin(a) > 0 ? 1 : -1, inWater: true });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, by, br, -2.6, -1.9); ctx.stroke(); ctx.lineWidth = 3; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.stroke(); ctx.restore();
  person(ctx, 250, 700, 1.6, { look: 'jack5', t: S.t, face: 1, eyes: press > 0.5 ? 'happy' : 'wide', smile: 1, mouth: press > 0.5 ? 0.3 + 0.2 * Math.sin(S.t * 8) : 0, blinkSeed: 9 });
};
SC.family = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, 640, 420);
  blit(ctx, setKitchen(false));
  const laugh = S.cur >= 3;
  person(ctx, 900, 720, 1.55, { look: 'mom', t: S.t, sit: true, face: -1, eyes: laugh ? 'happy' : 'open', smile: 0.6, mouth: M(S, 'mom'), aR: laugh ? 2.0 : 0.3, eR: laugh ? 1.6 : 0.6, aL: 0.3, eL: 0.6, blush: laugh ? 1 : 0, blinkSeed: 10 });
  person(ctx, 380, 720, 1.6, { look: 'dad', t: S.t, sit: true, face: 1, smile: 0.6, eyes: laugh ? 'happy' : 'open', mouth: S.cur === 1 ? 0.25 + 0.25 * Math.sin(S.t * 9) : 0, aR: 0.4, eR: 0.7, blinkSeed: 11 });
  person(ctx, 640, 660, 1.7, { look: 'jack5', t: S.t, sit: true, face: S.cur === 2 ? 1 : S.cur === 1 ? -1 : 1, eyes: 'open', smile: 0.8, mouth: M(S, 'jack'), aR: S.cur === 2 ? 1.6 : 0.2, eR: 0.3, blinkSeed: 12 });
  table(ctx, 580);
  for (const x of [470, 640, 810]) { paint(ctx, P('bowl' + x, () => [[x - 46, 584], [x + 46, 584], [x + 30, 620], [x - 30, 620]]), '#f4f1ea', 4); ctx.fillStyle = '#c87a3a'; ctx.beginPath(); ctx.ellipse(x, 586, 42, 8, 0, 0, TAU); ctx.fill(); for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); const k = (S.t * 0.4 + i / 3) % 1; ctx.moveTo(x - 10 + i * 10, 570 - k * 60); ctx.quadraticCurveTo(x - 20 + i * 10, 540 - k * 60, x - 6 + i * 10, 520 - k * 60); ctx.stroke(); ctx.restore(); } }
};

// ================= THREE: cheap paper =================
SC.neighbors = (ctx, S) => {
  cam(ctx, S, 1.0, 1.05, 520, 420);
  blit(ctx, setLiving('new'));
  sofa(ctx, 420, 600, 420, '#a7b6a0');
  const whisper = S.cur >= 1 && S.cur <= 2;
  person(ctx, 330, 700, 1.4, { look: 'nb1', t: S.t, sit: true, face: 1, mouth: M(S, 'nb1'), smile: S.cur === 0 ? 0.7 : 0.1, lean: whisper ? 0.12 : 0, aR: S.cur === 1 ? 1.9 : 0.2, eR: S.cur === 1 ? 2.2 : 0.4, lookX: whisper ? 1 : 0, blinkSeed: 13 });
  person(ctx, 520, 700, 1.4, { look: 'nb2', t: S.t, sit: true, face: -1, mouth: M(S, 'nb2'), smile: S.cur === 0 ? 0.7 : 0.1, lean: whisper ? -0.1 : 0, aL: S.cur === 2 ? 1.9 : 0.2, eL: S.cur === 2 ? 2.2 : 0.4, lookX: whisper ? -1 : 0, blinkSeed: 14 });
  // Mom with a tray of tea, smiling; Jack reading in the corner
  const momIn = ease(seg(S.t, 1, 4));
  person(ctx, lerp(1200, 830, momIn), 690, 1.35, { look: 'mom', t: S.t, face: -1, walk: momIn < 1 ? S.t * 6 : null, smile: 0.6, aR: 1.3, eR: 1.0, aL: 1.3, eL: 1.0, blinkSeed: 15,
    hold: (c, B, f) => { paint(c, P('tray', () => rect(-70, B.shY + 50, 140, 10)), '#b8873f', 2); for (const x of [-40, 0, 40]) paint(c, P('cup' + x, () => rrect(x - 10, B.shY + 30, 20, 20, 4)), '#f4f1ea', 1); } });
  const knows = S.cur >= 3;
  person(ctx, 1080, 720, 1.4, { look: 'jack10', t: S.t, sit: true, face: -1, eyes: S.cur >= 1 ? (knows ? 'down' : 'open') : 'down', brows: S.cur >= 1 ? 'sad' : null, smile: S.cur >= 1 ? -0.5 : 0.2, lookX: S.cur >= 1 && !knows ? -1 : 0, aL: 0.9, eL: 1.2, aR: 0.9, eR: 1.2, blinkSeed: 16,
    hold: (c, B) => { paint(c, P('book', () => rect(-34, B.shY + 40, 68, 46)), '#3c6fa3', 2); } });
  tint(ctx, '#3a4a6a', 0.08 * S.cur);
};
function toyKnight(ctx, x, y, s, glowOn, broken = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (broken) { ctx.rotate(broken * 1.4); }
  ctx.fillStyle = '#d9dde2'; ctx.strokeStyle = '#6a7078'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-14, -60, 28, 40, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a6ab0'; ctx.fillRect(-14, -60, 28, 12);
  ctx.fillStyle = '#7a8090'; ctx.fillRect(-12, -20, 10, 20); ctx.fillRect(2, -20, 10, 20);
  if (broken < 0.5) { ctx.fillStyle = '#e6c9a8'; ctx.beginPath(); ctx.arc(0, -72, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#9aa0aa'; ctx.beginPath(); ctx.arc(0, -76, 13, Math.PI, 0); ctx.fill(); }
  const sw = glowOn ? -1.2 + Math.sin(t * 10) * 0.3 : -0.4;
  ctx.save(); ctx.translate(14, -46); ctx.rotate(sw); if (glowOn) { ctx.shadowColor = '#7fe6ff'; ctx.shadowBlur = 18; } ctx.fillStyle = glowOn ? '#bff4ff' : '#8fb7c4'; ctx.fillRect(-2, -54, 5, 54); ctx.restore();
  ctx.restore();
}
SC.mark = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 640, 470);
  blit(ctx, setLiving('new'));
  const s3 = S.since(3);
  const sneer = S.cur >= 5;
  person(ctx, 900, 720, 1.6, { look: 'mark', t: S.t, sit: true, face: -1, mouth: M(S, 'mark'), smile: sneer ? -0.1 : 0.5, brows: sneer ? 'angry' : null, aL: S.cur === 2 ? 1.1 : 0.3, eL: 0.4, blinkSeed: 17 });
  person(ctx, 380, 720, 1.6, { look: 'jack10', t: S.t, sit: true, face: 1, mouth: M(S, 'jack'), smile: sneer ? -0.6 : 0.1, brows: sneer ? 'sad' : null, eyes: sneer ? 'down' : 'open', aR: S.cur >= 3 && S.cur < 5 ? 1.1 : 0.3, eR: 0.4, blinkSeed: 18 });
  coffeeTable(ctx, 640, 580, 520);
  toyKnight(ctx, 760, 582, 1.5, S.cur === 1 || (S.cur === 2 && S.since(2) < 1), 0, S.t);
  if (S.cur >= 3) { const k = ease(seg(s3, 1, 3)); tiger(ctx, lerp(380, 560, k), 582, 1.2, { t: S.t, face: 1, walk: k < 1 ? S.t * 10 : null, patched: true, tail: 0.6 }); if (S.cur >= 4 && S.cur < 5) sparkle(ctx, 560, 520, S.t, 5, 30, '#ffffff'); }
};
SC.pounce = (ctx, S) => {
  const s0 = S.since(0), s1 = S.since(1), s2 = S.since(2), s3 = S.since(3);
  cam(ctx, S, 1.06, 1.1, 640, 470);
  blit(ctx, setLiving('new'));
  const shake = (s3 > 2 && s3 < 2.4) || (s2 > 0.5 && s2 < 0.8) ? (Math.random() - 0.5) * 10 : 0; ctx.translate(shake, 0);
  // Jack shoved to the floor in the third line
  const fall = ease(seg(s2, 0.4, 1.1));
  person(ctx, 380 - fall * 60, 720 + fall * 40, 1.6, { look: 'jack10', t: S.t, sit: true, face: 1, lean: -fall * 0.5, eyes: s3 > 2 ? 'wide' : fall > 0 ? 'closed' : 'wide', brows: 'sad', smile: -0.8, mouth: s3 > 2 ? 0.6 : 0, tear: s3 > 3 ? 1 : 0, aR: s3 > 2 ? 1.4 : 0.6, blinkSeed: 19 });
  const angry = s1 > -0.5;
  const grab = s3 > 1.4;
  person(ctx, 900, 720, 1.6, { look: 'mark', t: S.t, sit: s2 < 0, face: -1, mouth: M(S, 'mark'), brows: angry ? 'angry' : null, smile: -0.6, eyes: s2 > 0.9 && s2 < 2.5 ? 'wide' : 'open', aL: s2 > 0.2 && s2 < 0.9 ? 1.5 : grab ? 2.2 : 0.3, eL: grab ? 0.3 : 0.2, aR: grab ? 2.2 : 0.3, eR: grab ? 0.3 : 0.2, blinkSeed: 20 });
  coffeeTable(ctx, 640, 580, 520);
  // the knight is knocked off and breaks
  const knock = seg(s0, 1.2, 2.2);
  if (knock < 1) toyKnight(ctx, 760 + knock * 160, 582 + Math.pow(knock, 2) * 120 - Math.sin(knock * Math.PI) * 60, 1.5, false, knock, S.t);
  else { toyKnight(ctx, 940, 700, 1.4, false, 1.2, S.t); ctx.fillStyle = '#e6c9a8'; ctx.beginPath(); ctx.arc(1010 + Math.min(1, s0 - 2.2) * 40, 712, 14, 0, TAU); ctx.fill(); }
  // Laohu: pounce at the knight, then at Mark's face, then torn in two
  let tx = 560, ty = 582, face = 1, cr = 0;
  if (s0 > 0.4 && s0 < 1.2) cr = ease(seg(s0, 0.4, 1.0));
  const p1 = seg(s0, 1.0, 1.6); if (p1 > 0) { tx = lerp(560, 740, ease(p1)); ty = 582 - Math.sin(p1 * Math.PI) * 60; }
  const p2 = seg(s2, 1.2, 2.2); if (p2 > 0) { tx = lerp(740, 860, ease(p2)); ty = lerp(582, 430, ease(p2)) - Math.sin(p2 * Math.PI) * 40; }
  if (s3 < 1.8) tiger(ctx, tx, ty, 1.2, { t: S.t, face, crouch: cr, patched: true, mouth: p2 > 0 ? 0.8 : 0 });
  else { // torn halves in Mark's hands, then thrown
    const th = s3 > 2 ? ease(seg(S.since(4), 0.6, 1.6)) : 0;
    const apart = ease(seg(s3, 1.8, 2.3)) * 50;
    for (const side of [-1, 1]) {
      ctx.save(); const hx = 900 + side * (30 + apart), hy = 420 + th * 280 - Math.sin(th * Math.PI) * 120, rx = lerp(hx, 520 + side * 40, th);
      ctx.translate(rx, hy); ctx.rotate(side * (0.4 + th * 2)); ctx.translate(-860, -430);
      ctx.beginPath(); if (side < 0) { ctx.moveTo(0, 0); ctx.lineTo(860, 0); for (let y = 300; y <= 460; y += 12) ctx.lineTo(860 + ((y / 12) % 2 ? 6 : -6), y); ctx.lineTo(0, H); } else { ctx.moveTo(W, 0); ctx.lineTo(860, 0); for (let y = 300; y <= 460; y += 12) ctx.lineTo(860 + ((y / 12) % 2 ? 6 : -6), y); ctx.lineTo(W, H); } ctx.closePath(); ctx.clip();
      tiger(ctx, 830, 460, 1.2, { t: 0, face: 1, patched: true, shadow: false, eyesClosed: true });
      ctx.restore();
    }
  }
  tint(ctx, '#6a2a2a', 0.12 * ease(seg(s3, 1.8, 3)));
};
SC.torn = (ctx, S) => {
  cam(ctx, S, 1.08, 1.0, 640, 500);
  blit(ctx, setLiving('new'));
  tint(ctx, '#2a3050', 0.35);
  person(ctx, 520, 760, 1.6, { look: 'jack10', t: S.t, sit: true, face: 1, eyes: 'down', brows: 'sad', smile: -0.8, tear: 0.8, aR: 1.0 + 0.15 * Math.sin(S.t * 1.6), eR: 1.3, aL: 1.0, eL: 1.3, tilt: 0.12, blinkSeed: 21 });
  // the two torn halves with clumsy tape
  for (const [x, r, k] of [[660, -0.3, 'tl'], [740, 0.4, 'tr']]) { ctx.save(); ctx.translate(x + Math.sin(S.t * 1.6) * 3, 690); ctx.rotate(r); paint(ctx, P('torn' + k, () => [[-40, -26], [30, -30], [24, -10], [36, 6], [20, 28], [-36, 22]], 1.6, 8), TEX.wrap, 2); ctx.restore(); }
  ctx.fillStyle = 'rgba(240,225,170,0.7)'; ctx.save(); ctx.translate(700, 680); ctx.rotate(0.2); ctx.fillRect(-30, -4, 60, 9); ctx.restore();
  // the others creep in from the hallway, one by one, and sit
  const s1 = S.since(1);
  const come = (i, fn, x, sc) => { const k = ease(seg(s1, 0.8 + i * 1.6, 2.8 + i * 1.6)); if (k <= 0) return; const xx = lerp(1350, x, k); fn(ctx, xx, 700 + i * 8, sc, { face: -1, walk: k < 1 ? S.t * 7 : null, t: S.t, sad: true, droop: true }); };
  come(0, goat, 880, 1.1); come(1, deer, 1000, 1.0); come(2, buffalo, 1130, 1.05);
};

// ================= FOUR: speak English =================
SC.school = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 640, 400);
  blit(ctx, setSchool());
  tint(ctx, '#6a6a80', 0.12);
  const kids = [[150, 'kidA', 1], [270, 'mark', 1], [380, 'kidB', 1], [910, 'kidC', -1], [1030, 'kidA', -1], [1150, 'kidB', -1]];
  kids.forEach(([x, look, f], i) => person(ctx, x, 640 + (i % 2) * 10, 1.35, { look, t: S.t, face: f, eyes: Math.sin(S.t * 3 + i) > 0 ? 'happy' : 'open', mouth: 0.3 + 0.3 * Math.abs(Math.sin(S.t * 7 + i)), smile: 0.6, aR: f > 0 ? 1.4 + 0.1 * Math.sin(S.t * 4 + i) : 0.3, aL: f < 0 ? 1.4 + 0.1 * Math.sin(S.t * 4 + i) : 0.3, blinkSeed: 30 + i }));
  const x = lerp(560, 700, S.p);
  person(ctx, x, 690, 1.45, { look: 'jack10', t: S.t, face: 1, walk: S.t * 3.5, eyes: 'down', brows: 'sad', smile: -0.7, tilt: 0.15, blinkSeed: 22 });
};
SC.mirror = (ctx, S) => {
  cam(ctx, S, 1.0, 1.12, 640, 330);
  blit(ctx, setBath());
  // Mom in the doorway, asking
  person(ctx, 140, 760, 1.25, { look: 'mom', t: S.t, face: 1, mouth: M(S, 'mom'), smile: 0.4, eyes: S.cur >= 1 ? 'down' : 'open', brows: S.cur >= 1 ? 'sad' : null, aL: 0.3, blinkSeed: 23 });
  // Jack's reflection in the mirror
  ctx.save(); ctx.clip(P('mirrorClip', () => ell(640, 310, 226, 266, 50))); ctx.fillStyle = '#dfeaee'; ctx.fillRect(0, 0, W, H);
  person(ctx, 640, 800, 2.4, { look: 'jack10', t: S.t * 0.6, face: 1, eyes: 'open', lookY: 0.2, brows: 'sad', smile: -0.6, shadow: false, blinkSeed: 24 });
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(480, 100); ctx.lineTo(560, 100); ctx.lineTo(420, 500); ctx.lineTo(380, 500); ctx.fill();
  ctx.restore();
  paint(ctx, P('sinkFront', () => rect(300, 600, 680, 140)), '#f2f0ea', 6);
};
SC.dinner = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, 640, 440);
  blit(ctx, setKitchen(true));
  tint(ctx, '#20283a', 0.08 + 0.02 * S.cur);
  const touch = S.act('touch'), push = S.act('push'), lips = S.act('lips'), heart = S.act('heart');
  const sink = ease(seg(S.since(11), 0.5, 4));
  // Dad (back right), Mom (center), Jack (left)
  person(ctx, 1010, 720, 1.5, { look: 'dad', t: S.t, sit: true, face: -1, mouth: M(S, 'dad'), smile: -0.3, brows: S.cur >= 5 ? 'sad' : null, eyes: S.cur >= 10 ? 'down' : 'open', lookX: S.cur >= 5 ? -1 : 0, blinkSeed: 25 });
  let aL = 0.3, eL = 0.5, aR = 0.3, eR = 0.5;
  if (touch >= 0 && push < 0) { aL = 1.7; eL = 0.05; }
  if (lips >= 0 && heart < 0) { aR = 0.7; eR = 2.55; }
  if (heart >= 0 && sink <= 0.3) { aR = 0.35; eR = 2.3; }
  person(ctx, 700, 720 + sink * 30, 1.5 - sink * 0.08, { look: 'mom', t: S.t, sit: true, face: -1, mouth: M(S, 'mom'), smile: S.cur >= 6 ? -0.2 : 0.1, brows: S.cur >= 2 ? 'sad' : null, eyes: sink > 0.2 ? 'down' : 'open', tilt: sink * 0.2, aL, eL, aR, eR, tear: sink > 0.5 ? 0.6 : 0, blinkSeed: 26 });
  const shout = S.cur === 2 || S.cur === 4;
  person(ctx, 330, 720, 1.55, { look: 'jack10', t: S.t, sit: true, face: 1, mouth: M(S, 'jack'), brows: S.cur >= 2 ? 'angry' : 'sad', smile: -0.7, eyes: S.cur >= 6 ? 'down' : 'open', aR: push >= 0 && push < 2 ? 1.5 : (S.cur === 0 ? 1.3 : 0.3), eR: 0.1, lean: shout ? 0.06 : 0, blinkSeed: 27 });
  table(ctx, 580);
  // bowls; Jack's bowl pushed away
  const pb = push >= 0 ? ease(seg(push, 0, 0.6)) : 0;
  for (const x of [470 + pb * 60, 700, 960]) { ctx.save(); ctx.translate(x, 584); paint(ctx, P('dbowl', () => [[-46, 0], [46, 0], [30, 36], [-30, 36]]), '#f4f1ea', 4); ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.ellipse(0, 2, 42, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a4a2a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-24 + i * 12, 0, 4, 0, TAU); ctx.fill(); } ctx.restore(); }
};
SC.attic = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 820, 450);
  blit(ctx, setAttic(false));
  lightBeam(ctx, 640, 160, 860, 700, 40, 140, 0.18, '190,200,230');
  const s0 = S.since(0), s1 = S.since(1);
  const walkIn = ease(seg(s1, 0, 5)), leave = seg(s1, 6, 10);
  const x = leave > 0 ? lerp(1000, 1400, leave) : lerp(300, 1000, walkIn);
  const carrying = leave <= 0;
  if (carrying) {
    const jx = x - 90;
    person(ctx, jx, 660, 1.4, { look: 'jack10', t: S.t, face: 1, walk: walkIn > 0 && walkIn < 1 ? S.t * 6 : null, aL: 0.9, eL: 0.9, aR: 0.9, eR: 0.9, smile: -0.5, brows: 'sad', eyes: 'down', blinkSeed: 28 });
    const jig = s1 > 0 ? Math.sin(S.t * 30) * 2 : 0;
    shoebox(ctx, jx + 10 + jig, 560, 0.9, { taped: true });
  } else {
    const jig = Math.sin(S.t * 30) * 3 * (1 - seg(s1, 6, 9));
    shoebox(ctx, 1000 + jig, 640, 1.1, { taped: true });
    person(ctx, x - 300, 660, 1.4, { look: 'jack10', t: S.t, face: 1, walk: S.t * 6, smile: -0.5, eyes: 'down', blinkSeed: 28 });
  }
  if (s0 >= 0 && s1 < 0) { shoebox(ctx, 640, 640, 1.2, { open: s0 < 3, taped: s0 > 4 }); if (s0 < 3) { goat(ctx, 610, 600, 0.6, { t: S.t }); tiger(ctx, 670, 600, 0.6, { t: S.t, patched: true }); } person(ctx, 480, 680, 1.4, { look: 'jack10', t: S.t, face: 1, sit: true, aR: 1.2, eR: 0.5, eyes: 'down', smile: -0.4, blinkSeed: 28 }); }
  for (let i = 0; i < 18; i++) { const r = rng(i + 3); const xx = 700 + r() * 200 + Math.sin(S.t * 0.5 + i) * 20, yy = 200 + ((S.t * 8 + r() * 500) % 500); ctx.fillStyle = 'rgba(230,230,255,0.4)'; ctx.beginPath(); ctx.arc(xx + (yy - 200) * 0.3, yy, 1.5, 0, TAU); ctx.fill(); }
};
SC.nightstand = (ctx, S) => {
  if (S.cur < 1) {
    // Mom speaking to him; Jack walks past without answering
    cam(ctx, S, 1.0, 1.04, 640, 420);
    blit(ctx, setKitchen(false)); tint(ctx, '#3a4258', 0.18);
    const s0 = S.since(0), quiet = s0 > 7.5;
    person(ctx, 500, 660, 1.3, { look: 'mom', t: S.t, face: 1, mouth: quiet ? 0 : 0.2 + 0.25 * Math.abs(Math.sin(S.t * 7)), aR: quiet ? 0.2 : 0.9, eR: 0.5, smile: quiet ? -0.3 : 0.3, eyes: quiet ? 'down' : 'open', brows: quiet ? 'sad' : null, blinkSeed: 29 });
    person(ctx, lerp(700, 1350, seg(s0, 1, 9)), 660, 1.45, { look: 'jackTeen', t: S.t, face: 1, walk: S.t * 5, smile: -0.2, eyes: 'down', blinkSeed: 30 });
    return;
  }
  cam(ctx, S, 1.0, 1.12, 760, 400);
  blit(ctx, setBedroom());
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 755, 330, 160, 'rgba(255,210,140,A)', S.cur >= 2 ? 0.15 : 0.4); ctx.restore();
  lightBeam(ctx, 890, 200, 600, 700, 60, 160, 0.12, '170,190,255');
  // teen asleep in bed
  ctx.save(); ctx.translate(560, 392); ctx.rotate(-Math.PI / 2 + 0.06); person(ctx, 0, 0, 1.25, { look: 'jackTeen', t: S.t, eyes: 'closed', smile: 0.1, shadow: false, blinkSeed: 31 }); ctx.restore();
  paint(ctx, P('quilt', () => [[230, 400], [640, 390], [650, 580], [230, 580]]), '#7a8cc0', 4);
  const s1 = S.since(1);
  if (S.cur === 1) {
    // a new little paper rabbit hops on the nightstand, then a hand squeezes it flat
    const sq = ease(seg(s1, 5.5, 6.5));
    const hop = Math.abs(Math.sin(S.t * 4)) * 14 * (1 - sq);
    ctx.save(); ctx.translate(780, 420 - hop); ctx.scale(1 + sq * 0.3, 1 - sq * 0.8);
    facets(ctx, [[[-22, 0], [-16, -26], [10, -30], [22, -10], [18, 0]], [[6, -28], [2, -58], [12, -30]], [[12, -28], [18, -56], [20, -26]]], TEX.dots, 3, 'rabbit');
    ctx.fillStyle = '#1f1613'; ctx.beginPath(); ctx.arc(10, -18, 2.2, 0, TAU); ctx.fill(); ctx.restore();
    const hk = ease(seg(s1, 4.3, 5.6)) * (1 - ease(seg(s1, 7.5, 9)));
    if (hk > 0) { ctx.save(); ctx.translate(lerp(560, 780, hk), lerp(330, 380, hk)); paint(ctx, P('bhand', () => [[-140, -20], [-10, -30], [30, -10], [26, 18], [-140, 20]]), '#f2d3b1', 4); paint(ctx, P('bsleeve', () => rect(-300, -26, 170, 52)), '#3e4d6b', 3); ctx.restore(); }
  } else {
    // nothing comes any more: an empty nightstand while seasons pass in the window
    const r = rng(2); for (let i = 0; i < 8; i++) { const k = (S.t * 0.12 + r()) % 1; ctx.save(); ctx.beginPath(); ctx.rect(760, 90, 260, 230); ctx.clip(); ctx.fillStyle = ['#d9772a', '#c84a3c', '#f2f2f2'][i % 3]; ctx.beginPath(); ctx.ellipse(780 + r() * 220, 90 + k * 230, 5, 3, k * 6, 0, TAU); ctx.fill(); ctx.restore(); }
  }
};
SC.moon_kitchen = (ctx, S) => {
  const k = ease(seg(S.t, S.dur * 0.55, S.dur * 0.9));
  ctx.save(); ctx.globalAlpha = 1;
  cam(ctx, S, 1.0, 1.05, 640, 400);
  blit(ctx, setKitchen(true));
  person(ctx, 820, 650, 1.15, { look: 'mom', t: S.t, face: 1, eyes: 'closed', smile: 0.3, mouth: 0.15 + 0.1 * Math.sin(S.t * 3), tilt: 0.08 * Math.sin(S.t * 1.2), aR: 1.2, eR: 0.9, blinkSeed: 32 });
  paint(ctx, P('stove', () => rect(880, 440, 200, 30)), '#3a3a3a', 3);
  for (let i = 0; i < 3; i++) { const q = (S.t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - q) * 0.4; textCard(ctx, '♪', 860 + q * 60 + i * 10, 320 - q * 90, 26, '#5a3a2a', 'EBGaramond', 'center', 1, false); ctx.restore(); }
  person(ctx, lerp(200, 520, seg(S.t, 0.5, 6)), 680, 1.55, { look: 'jack', t: S.t, face: 1, walk: S.t < 6 ? S.t * 5 : null, eyes: 'down', smile: 0, blinkSeed: 33 });
  lampGlow(ctx);
  ctx.restore();
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = k;
    blit(ctx, bgOf('moonsky', g => { sky(g, [[0, '#121836'], [1, '#2c3567']]); const r = rng(8); g.fillStyle = '#f6e7b4'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(r() * W, r() * H, 0.6 + r() * 1.6, 0, TAU); g.fill(); } paint(g, cut(ell(820, 300, 170, 170, 60), 2), '#f6e7b4', 5); paint(g, cut(ell(880, 270, 150, 160, 60), 3), '#121836', 0, 0); }));
    person(ctx, 700, 410, 0.55, { look: 'mom', t: S.t, sit: true, face: 1, eyes: 'closed', smile: 0.2, shadow: false, blinkSeed: 34 });
    ctx.restore();
  }
};

// ================= FIVE: Qingming =================
SC.hospital = (ctx, S) => {
  cam(ctx, S, 1.0, 1.1, 600, 400);
  blit(ctx, setHospital());
  const beep = (S.t % 1.6) / 1.6; ctx.strokeStyle = '#7fe6a0'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= 116; x += 2) { const ph = (x / 116 - beep + 1) % 1; ctx.lineTo(622 + x, 210 - (ph < 0.06 ? Math.sin(ph / 0.06 * TAU) * 20 : 0)); } ctx.stroke();
  for (let i = 0; i < 30; i++) { const r = rng(i); const x = 860 + r() * 280, y = 100 + ((S.t * 120 + r() * 230) % 230); ctx.strokeStyle = 'rgba(220,230,240,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 10); ctx.stroke(); }
  hospitalBed(ctx, false);
  person(ctx, 500, 690, 1.3, { look: 'momSick', t: S.t, sit: true, face: 1, eyes: S.cur === 0 ? 'closed' : 'open', smile: 0.3, mouth: M(S, 'mom') * 0.6, tilt: -0.15, shadow: false, aR: 0.7, eR: 0.6, blinkSeed: 35 });
  hospitalBed(ctx, true);
  person(ctx, 300, 700, 1.35, { look: 'dad', t: S.t, face: 1, brows: 'sad', smile: -0.5, eyes: 'down', aR: 1.0, eR: 0.5, blinkSeed: 36 });
  person(ctx, 1030, 700, 1.4, { look: 'jack', t: S.t, face: -1, eyes: S.cur >= 1 ? 'open' : 'down', smile: -0.1, aL: 0.6, eL: 1.3, blinkSeed: 37, hold: (c, B) => { if (S.cur < 1) paint(c, P('phone', () => rrect(-48, B.shY + 70, 18, 30, 3)), '#2a2a2a', 1); } });
};
SC.hospital2 = (ctx, S) => {
  cam(ctx, S, 1.06, 1.16, 640, 420);
  blit(ctx, setHospital());
  hospitalBed(ctx, false);
  const s1 = S.since(1), s2 = S.since(2);
  const heart = s1 > 1.0 && s2 < 0;
  person(ctx, 500, 690, 1.3, { look: 'momSick', t: S.t, sit: true, face: 1, eyes: s2 > 5 ? 'open' : 'open', lookX: s2 > 4 ? 1 : 0, smile: 0.4, mouth: M(S, 'mom') * 0.6, tilt: -0.15, shadow: false, aR: heart ? 0.35 : 0.7, eR: heart ? 2.3 : 0.6, tear: s2 > 5 ? 0.7 : 0, blinkSeed: 35 });
  hospitalBed(ctx, true);
  const leave = seg(s2, 5, 10);
  const pat = s2 > 1 && s2 < 4;
  person(ctx, lerp(840, 1400, ease(leave)), 700, 1.4, { look: 'jack', t: S.t, face: leave > 0 ? 1 : -1, walk: leave > 0 ? S.t * 6 : null, mouth: M(S, 'jack'), smile: 0, aL: pat ? 1.0 + 0.08 * Math.sin(S.t * 6) : 0.3, eL: 0.3, blinkSeed: 37 });
  if (S.cur >= 1 && s2 < 0) sparkle(ctx, 600, 420, S.t, 6, 40, '#ffd6d6');
};
SC.crane_memory = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, 500, 420);
  blit(ctx, bgOf('sunsetyard', g => {
    sky(g, [[0, '#f6c28a'], [0.6, '#f2a27a'], [1, '#e9d2a8']]);
    paint(g, cut(ell(220, 380, 90, 90, 40), 2), '#fbe3a8', 2);
    hills(g, 430, 50, '#c97a6a', 3, 3); hills(g, 500, 40, '#a8606a', 4, 4);
    for (let x = -20; x < W; x += 40) paint(g, cut([[x, 520], [x + 16, 500], [x + 32, 520], [x + 32, 640], [x, 640]], x + 7), '#e8d2b4', 3);
    paint(g, cut(rect(-20, 600, W + 40, 140), 5), '#7a9a5a', 4);
  }));
  const s0 = S.since(0), s1 = S.since(1);
  const fly = ease(seg(s1, 2.2, S.L[1].e - S.L[1].s + 2.5));
  person(ctx, 760, 690, 1.3, { look: 'mom', t: S.t, face: -1, smile: 0.6, eyes: S.cur === 0 && s0 > 4 ? 'down' : 'open', mouth: S.cur === 0 && s0 < 4 ? 0.15 * Math.abs(Math.sin(S.t * 6)) : 0, aL: s1 > 1 && s1 < 3 ? 2.2 : 1.0, eL: s1 > 1 && s1 < 3 ? 0.2 : 1.2, aR: 0.3, lookY: s1 > 2 ? -1 : 0, lookX: s1 > 2 ? -1 : 0, blinkSeed: 38 });
  person(ctx, 600, 700, 1.4, { look: 'jack5', t: S.t, face: -1, eyes: s1 > 2 ? 'wide' : 'open', smile: 0.8, lookY: s1 > 2 ? -1 : 0, aL: s1 > 2.5 ? 2.4 : 0.3, eL: 0.1, blinkSeed: 39 });
  if (s1 < 2.2) { const hp = 0; paperSquare(ctx, 700, 560, 0.35, 0.4, 'letter', 'sqmem'); }
  else crane(ctx, lerp(690, 120, fly), lerp(520, 300, fly) + Math.sin(S.t * 2) * 10, lerp(0.9, 0.35, fly), { flap: S.t * 7, letter: true, face: -1 });
  tint(ctx, '#f2c28a', 0.15);
};
SC.plane = (ctx, S) => {
  cam(ctx, S, 1.0, 1.04);
  blit(ctx, setSky());
  for (let L = 0; L < 3; L++) for (let i = 0; i < 4; i++) cloud(ctx, ((i * 420 - S.t * (10 + L * 14)) % (W + 400) + W + 400) % (W + 400) - 200, 520 + L * 60, 0.8 + L * 0.3, ['#e9c4b0', '#f2d6c4', '#fbeee2'][L], 500 + L * 10 + i, 3);
  const px = lerp(-100, 1380, S.p * 0.95 + 0.02), py = 300 - S.p * 40;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.04);
  paint(ctx, P('plane', () => [[-60, 0], [-50, -8], [50, -8], [70, 0], [50, 8], [-50, 8]]), '#f4f1ea', 3);
  paint(ctx, P('wing', () => [[-10, 0], [20, 0], [-10, 28]]), '#d9d4c8', 2); paint(ctx, P('tail', () => [[-60, 0], [-48, -6], [-58, -26]]), '#c84a3c', 2);
  ctx.fillStyle = '#5a6a8a'; for (let i = 0; i < 7; i++) ctx.fillRect(-36 + i * 12, -4, 5, 4); ctx.restore();
  // a small paper crane passes the other way, west
  const ck = seg(S.t, S.dur * 0.35, S.dur * 0.95);
  if (ck > 0) crane(ctx, lerp(1350, -80, ck), 220 + Math.sin(S.t) * 10, 0.6, { flap: S.t * 6, face: -1, fill: '#f6efe0' });
  tint(ctx, '#1a1f3a', 0.35 * ease(seg(S.t, S.dur * 0.6, S.dur)));
};
SC.box_found = (ctx, S) => {
  if (S.cur < 1) {
    cam(ctx, S, 1.0, 1.08, 700, 460);
    blit(ctx, setAttic(true));
    lightBeam(ctx, 640, 160, 760, 700, 40, 160, 0.3);
    person(ctx, 400, 680, 1.35, { look: 'dadOld', t: S.t, face: 1, smile: -0.2, eyes: 'down', aR: 0.9, eR: 1.0, blinkSeed: 40, hold: (c, B) => paint(c, P('dadbox', () => rect(-30, B.shY + 40, 90, 60)), '#c8a273', 2) });
    const s0 = S.since(0), kneel = ease(seg(s0, 4, 6));
    person(ctx, 820, 680, 1.4, { look: 'jack', t: S.t, face: 1, sit: kneel > 0.5, eyes: 'down', aR: 0.4 + kneel * 0.8, eR: 0.5, blinkSeed: 41 });
    shoebox(ctx, 960, 690, 1.1, { old: true, taped: true });
  } else {
    // inside the box: faded, still paper animals
    cam(ctx, S, 1.1, 1.0, 640, 400);
    blit(ctx, bgOf('boxinside', g => { g.fillStyle = '#5a4232'; g.fillRect(0, 0, W, H); paint(g, cut(rect(180, 120, 920, 520), 2), '#b4946f', 6); paint(g, cut(rect(210, 150, 860, 460), 3), '#9a7a58', 2); }));
    goat(ctx, 400, 470, 1.6, { faded: true, face: 1 }); deer(ctx, 700, 450, 1.6, { faded: true, face: -1 }); buffalo(ctx, 900, 560, 1.4, { faded: true, face: -1, wrap: true });
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(300 + i * 200, 560 - (i % 2) * 40); ctx.rotate(i); paint(ctx, P('flat' + i, () => [[-30, -20], [24, -26], [32, 14], [-26, 22]], 1, 10), '#d8cfc0', 2); ctx.restore(); }
    tint(ctx, '#8a7a6a', 0.15 + 0.1 * S.p);
  }
};

// ================= SIX: the letter =================
SC.apartment = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 640, 430);
  blit(ctx, setApartment());
  // TV
  paint(ctx, P('tvstand', () => rect(560, 500, 300, 60)), '#3a3030', 4);
  paint(ctx, P('tv', () => rect(580, 330, 260, 160)), '#1a1a1a', 4);
  ctx.save(); ctx.beginPath(); ctx.rect(592, 342, 236, 136); ctx.clip(); ctx.fillStyle = '#2a6a9a'; ctx.fillRect(592, 342, 236, 136);
  ctx.fillStyle = '#18384f'; ctx.save(); ctx.translate(710 + Math.sin(S.t * 0.6) * 60, 410); ctx.scale(Math.cos(S.t * 0.6) > 0 ? -1 : 1, 1); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(0, -12); ctx.lineTo(4, -30); ctx.lineTo(14, -10); ctx.lineTo(40, 0); ctx.lineTo(0, 12); ctx.lineTo(-40, 0); ctx.lineTo(-56, -14); ctx.lineTo(-52, 14); ctx.fill(); ctx.restore(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 710, 420, 380, 'rgba(90,160,230,A)', 0.25); ctx.restore();
  sofa(ctx, 380, 680, 360, '#5d6b8a');
  const s1 = S.since(1), s2 = S.since(2);
  person(ctx, 360, 760, 1.4, { look: 'jack', t: S.t, sit: true, face: 1, eyes: S.cur === 1 ? 'open' : 'open', lookX: s2 > 1 ? 1 : 0.3, smile: S.cur === 1 ? 0.2 : 0, aR: S.cur === 0 ? 1.0 : 0.4, eR: 0.6, blinkSeed: 42, hold: (c, B) => { if (S.cur === 0) paint(c, P('remote', () => rect(26, B.shY + 70, 10, 26)), '#2a2a2a', 1); } });
  // memory bubble: Mom's hands folding tinfoil
  const mb = ease(seg(s1, 0.3, 1.5)) * (1 - ease(seg(s2, 0, 1)));
  if (mb > 0) {
    ctx.save(); ctx.globalAlpha = mb; ctx.beginPath(); ctx.arc(500, 220, 150, 0, TAU); ctx.fillStyle = '#f2dcb8'; ctx.fill(); ctx.clip();
    ctx.save(); ctx.translate(500, 230); ctx.rotate(S.t * 0.5); ctx.scale(0.8, 0.8); const g = ctx.createLinearGradient(-50, -50, 50, 50); g.addColorStop(0, '#f4f7f9'); g.addColorStop(0.5, '#9aa6b0'); g.addColorStop(1, '#e9eef2'); paint(ctx, P('foilsq', () => rect(-50, -50, 100, 100), 0.6, 30), g, 2); ctx.restore();
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(500 + sd * 80, 260 + Math.sin(S.t * 4 + sd) * 8); ctx.rotate(sd * 0.4); paint(ctx, P('mhand' + sd, () => ell(0, 0, 40, 28, 20)), '#efcca5', 3); ctx.restore(); }
    tiger(ctx, 420, 340, 0.8, { t: S.t, face: 1 });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = mb * 0.8; ctx.strokeStyle = '#f2dcb8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(500, 220, 150, 0, TAU); ctx.stroke(); ctx.restore();
  }
  // the crumpled ball by the bookshelf
  const un = ease(seg(s2, 2.5, 6));
  ctx.save(); ctx.translate(990 + Math.sin(S.t * 25) * (s2 > 0 && s2 < 3 ? 2 : 0), 650);
  if (un < 1) { ctx.save(); ctx.scale(1 - un * 0.6, 1 - un * 0.6); paint(ctx, P('ball', () => star(0, -30, 34, 26, 11), 2, 8), TEX.wrapFaded, 3); ctx.fillStyle = 'rgba(240,225,170,0.6)'; ctx.fillRect(-20, -40, 30, 8); ctx.restore(); }
  if (un > 0) { ctx.globalAlpha = un; tiger(ctx, 0, 0, 1.1 * un, { t: S.t, face: -1, faded: true, patched: true }); }
  ctx.restore();
};
SC.laohu_returns = (ctx, S) => {
  cam(ctx, S, 1.04, 1.14, 640, 480);
  blit(ctx, setApartment());
  tint(ctx, '#2a2a40', 0.15);
  const s3 = S.since(3), s4 = S.since(4);
  if (S.cur < 4) {
    person(ctx, 560, 780, 1.9, { look: 'jack', t: S.t, sit: true, face: 1, eyes: S.cur >= 2 ? 'happy' : 'wide', smile: S.cur >= 1 ? 0.7 : 0.2, mouth: M(S, 'jack'), aR: S.cur >= 1 && s3 < 0 ? 1.0 : 0.6, eR: 0.2, aL: s3 > 0 ? 0.9 : 0.3, eL: s3 > 0 ? 1.2 : 0.4, tear: S.cur >= 2 ? 0.4 : 0, blinkSeed: 43 });
    // tiger plays at his finger, then hops into his lap and unfolds into a letter
    const hop = ease(seg(s3, 0, 1.2)), unf = ease(seg(s3, 2.5, 7));
    const tx = lerp(860, 660, hop), ty = lerp(700, 640, hop) - Math.sin(hop * Math.PI) * 80;
    const pl = S.cur === 0 ? Math.max(0, Math.sin(S.t * 3)) : 0;
    if (unf < 1) { ctx.save(); ctx.globalAlpha = 1 - unf; tiger(ctx, tx - pl * 30, ty, 1.5 * (1 - unf * 0.4), { t: S.t, face: -1, faded: true, patched: true, crouch: pl * 0.6, purr: S.cur === 2, eyesClosed: S.cur === 2 }); ctx.restore(); }
    if (unf > 0) { ctx.save(); ctx.globalAlpha = unf; paperSquare(ctx, 660, 600, 0.4 + unf * 1.1, (1 - unf) * 1.5, 'letter', 'sqlet'); ctx.restore(); }
    if (S.cur >= 3) sparkle(ctx, 660, 560, S.t, 10, 100);
  } else {
    // the calendar on the wall: today is Qingming
    blit(ctx, bgOf('calendar', g => { g.fillStyle = '#4b5873'; g.fillRect(0, 0, W, H); paint(g, cut(rect(420, 110, 440, 500), 2), '#f6f1e6', 6); paint(g, cut(rect(420, 110, 440, 90), 3), '#c84a3c', 3); g.fillStyle = '#fff'; g.font = '54px EBGaramond'; g.textAlign = 'center'; g.fillText('APRIL', 640, 175); g.fillStyle = '#5a4a40'; g.font = '26px EBGaramond'; for (let d = 1; d <= 30; d++) { const c = (d + 1) % 7, r = Math.floor((d + 1) / 7); g.fillText(String(d), 470 + c * 57, 250 + r * 70); } }));
    const k = ease(seg(s4, 0.5, 1.8));
    ctx.save(); ctx.strokeStyle = '#c8302a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(470 + 6 * 57, 242, 30, 26, 0, -0.5, -0.5 + k * TAU); ctx.stroke(); ctx.restore();
    textCard(ctx, '清明', 640, 520, 72, `rgba(200,48,42,${ease(seg(s4, 1.5, 2.5))})`, 'MaShan');
    textCard(ctx, 'Qingming', 640, 580, 28, `rgba(90,70,60,${ease(seg(s4, 2, 3))})`, 'EBGaramondI');
  }
};
function passer(ctx, look, x, y, t, f, seed) { person(ctx, x, y, 1.25, { look, t, face: f, walk: t * 6 + seed, smile: 0.2, blinkSeed: seed }); }
SC.downtown = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, 640, 420);
  blit(ctx, setDowntown());
  petals(ctx, S.t, 30);
  // tour bus
  const bx = lerp(-460, 120, ease(seg(S.t, 0, 4)));
  ctx.save(); ctx.translate(bx, 380); paint(ctx, P('bus', () => rrect(0, 0, 440, 150, 16)), '#e2b04a', 5); for (let i = 0; i < 6; i++) paint(ctx, P('busw' + i, () => rect(20 + i * 68, 20, 56, 50)), '#bfe0ee', 1); paint(ctx, P('busst', () => rect(0, 92, 440, 16)), '#c8473a', 1); for (const wx of [80, 360]) paint(ctx, P('wheel' + wx, () => ell(wx, 150, 28, 28, 20)), '#2a2a2a', 3); ctx.restore();
  bench(ctx, 760, 640);
  const s0 = S.since(0), s1 = S.since(1), s2 = S.since(2);
  if (S.cur < 2) {
    passer(ctx, 'passer1', lerp(1400, 300, seg(S.t, 0, 14)), 690, S.t, -1, 44);
    passer(ctx, 'passer2', lerp(-100, 1300, seg(S.t, 3, 16)), 700, S.t, 1, 45);
    person(ctx, lerp(1200, 900, ease(seg(s0, 0, 4))), 700, 1.35, { look: 'jack', t: S.t, face: -1, walk: s0 < 4 ? S.t * 6 : null, mouth: M(S, 'jack'), aL: S.cur === 1 ? 1.2 : 0.4, eL: 0.6, smile: 0, brows: 'sad', blinkSeed: 46, hold: (c, B) => paint(c, P('jlet', () => rect(-54, B.shY + 76, 22, 22)), TEX.letter, 1) });
  } else {
    const sit = ease(seg(s2, 1, 4));
    person(ctx, 700, 760, 1.35, { look: 'jack', t: S.t, sit: true, face: 1, smile: 0, brows: 'sad', aR: 1.0, eR: 0.8, blinkSeed: 46 });
    person(ctx, lerp(1100, 860, sit), sit >= 1 ? 760 : 700, 1.3, { look: 'woman', t: S.t, sit: sit >= 1, face: -1, walk: sit < 1 ? S.t * 6 : null, mouth: M(S, 'woman'), smile: 0.3, aL: sit >= 1 ? 1.0 : 0.3, eL: 0.8, blinkSeed: 47, hold: (c, B) => { if (sit >= 1) paint(c, P('wlet', () => rect(-70, B.shY + 50, 46, 46)), TEX.letter, 1); } });
  }
};
function ghostMom(ctx, x, y, s, t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y - 180 * s, 260 * s, 'rgba(255,220,170,A)', 0.5); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 0.38; person(ctx, x, y, s, { look: 'mom', t, face: -1, eyes: 'closed', smile: 0.6, shadow: false, blinkSeed: 50 }); ctx.restore(); }
SC.letter_bench = (ctx, S) => {
  if (S.cur < 1) {
    // close on the letter in the young woman's hands
    cam(ctx, S, 1.0, 1.08, 640, 360);
    blit(ctx, letterBg());
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(640 + sd * 360, 520); ctx.rotate(sd * 0.3); paint(ctx, P('wh' + sd, () => ell(0, 0, 46, 32, 20)), '#ecc8a1', 4); ctx.restore(); }
    textCard(ctx, '儿子', 640, 150, 70, '#2a1f1a', 'MaShan', 'center', 1, false);
  } else {
    cam(ctx, S, 1.0, 1.08, 760, 420);
    blit(ctx, setDowntown());
    petals(ctx, S.t, 20);
    bench(ctx, 760, 640);
    ghostMom(ctx, 560, 740, 1.25, S.t, ease(seg(S.since(1), 0, 4)));
    person(ctx, 700, 760, 1.35, { look: 'jack', t: S.t, sit: true, face: 1, smile: -0.2, brows: 'sad', eyes: 'down', aR: 1.0, eR: 0.8, blinkSeed: 46 });
    person(ctx, 860, 760, 1.3, { look: 'woman', t: S.t, sit: true, face: -1, eyes: 'down', smile: 0, mouth: 0.15 * Math.abs(Math.sin(S.t * 6)), aL: 1.0, eL: 0.8, blinkSeed: 47, hold: (c, B) => paint(c, P('wlet', () => rect(-70, B.shY + 50, 46, 46)), TEX.letter, 1) });
  }
};
// ---- the letter's memories, in red paper-cut ----
const RED = '#b8281f';
SC.village = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 640, 400);
  blit(ctx, setVillage());
  // birds over the fields chasing grasshoppers
  for (let i = 0; i < 5; i++) { const a = S.t * 0.6 + i * 1.3; mono(ctx, RED, g => crane(g, (i * 260 + S.t * 50) % (W + 100) - 50, 200 + Math.sin(a) * 40 + i * 14, 0.5, { flap: S.t * 8 + i }), 2); }
  if (S.cur >= 1) for (let i = 0; i < 6; i++) { const x = (i * 210 + S.t * 140) % (W + 60) - 30, y = 600 + Math.sin(S.t * 6 + i) * 18 - Math.abs(Math.sin(S.t * 5 + i)) * 30; ctx.fillStyle = '#7a8a3a'; ctx.beginPath(); ctx.ellipse(x, y, 7, 3, -0.4, 0, TAU); ctx.fill(); }
  // a mother and her little girl folding paper together
  mono(ctx, RED, g => {
    person(g, 560, 690, 1.1, { look: 'grandma', t: S.t, sit: true, face: 1, aR: 1.2, eR: 0.9, aL: 1.0, eL: 1.0, blinkSeed: 51 });
    person(g, 700, 690, 1.15, { look: 'girl', t: S.t, sit: true, face: -1, aL: 1.2, eL: 0.9, aR: 1.0, eR: 1.0, blinkSeed: 52 });
    if (S.cur >= 1) tiger(g, 800 + Math.sin(S.t) * 30, 690, 0.6, { t: S.t, face: 1, walk: S.t * 8, shadow: false });
  }, 4);
  ctx.save(); ctx.translate(630, 610); ctx.rotate(S.t); mono(ctx, '#f1e4c8', g => crane(g, 0, 0, 0.35, { flap: S.t * 4 }), 1); ctx.restore();
};
SC.dragons = (ctx, S) => {
  cam(ctx, S, 1.0, 1.06, 640, 360);
  blit(ctx, setJianNight());
  for (const [x, y, s] of [[200, 330, 0.9], [520, 300, 0.8], [880, 320, 0.9], [1150, 300, 0.75]]) lantern(ctx, x, y, s, S.t);
  for (let i = 0; i < 3; i++) {
    const k = (S.t * 0.06 + i * 0.33) % 1; const x = lerp(-200, W + 200, k), y = 160 + i * 70 + Math.sin(S.t + i) * 20;
    dragon(ctx, x, y, 1.1 - i * 0.15, S.t + i, '#d0342c');
    // firecrackers hanging from each dragon, popping
    for (let j = 0; j < 4; j++) { ctx.fillStyle = '#e8c04a'; ctx.fillRect(x - 60 - j * 8, y + 20 + j * 10, 4, 8); }
    if (Math.sin(S.t * 9 + i * 3) > 0.6) for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 70 + Math.cos(a) * 6, y + 60 + Math.sin(a) * 6); ctx.lineTo(x - 70 + Math.cos(a) * 18, y + 60 + Math.sin(a) * 18); ctx.stroke(); }
  }
  mono(ctx, '#140c12', g => { for (const [x, l, f] of [[380, 'girl', 1], [460, 'kidB', -1], [540, 'kidC', 1]]) person(g, x, 700, 1.0, { look: l, t: S.t, face: f, aR: 2.4, aL: 2.2, eR: 0.2, eL: 0.3, blinkSeed: x }); }, 2);
};
SC.storm = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    cam(ctx, S, 1.0, 1.1, 640, 460);
    blit(ctx, bgOf('stormbg', g => { sky(g, [[0, '#4a4650'], [1, '#8a8076']]); hills(g, 520, 40, '#3a3238', 3, 4); paint(g, cut(rect(-20, 600, W + 40, 200), 4), '#2a2428', 4); }));
    for (let i = 0; i < 4; i++) cloud(ctx, ((i * 360 + S.t * 30) % (W + 300)) - 150, 140 + (i % 2) * 50, 1.2, '#2a2630', 700 + i, 4);
    const gone = ease(seg(S.since(0), 3, 7));
    ctx.save(); ctx.globalAlpha = 1 - gone; mono(ctx, RED, g => { person(g, 520 - gone * 100, 640, 1.1, { look: 'grandma', t: S.t, face: 1 }); person(g, 760 + gone * 100, 640, 1.15, { look: 'grandpa', t: S.t, face: -1 }); }, 3); ctx.restore();
    mono(ctx, '#d9472f', g => person(g, 640, 650, 1.0, { look: 'girl', t: S.t, face: 1, tilt: 0.15, aR: 0.2, aL: 0.2 }), 3);
    for (let i = 0; i < 60; i++) { const r = rng(i); const x = r() * W, y = (S.t * 400 + r() * H) % H; ctx.strokeStyle = 'rgba(200,200,220,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18); ctx.stroke(); }
  } else if (c === 1) {
    const s1 = S.since(1);
    if (s1 < S.L[1].e - S.L[1].s - 4) {
      cam(ctx, S, 1.0, 1.0);
      blit(ctx, bgOf('trainbg', g => { sky(g, [[0, '#2a2236'], [1, '#6a4a50']]); hills(g, 480, 60, '#3a2a34', 5, 3); paint(g, cut(rect(-20, 560, W + 40, 200), 6), '#1e161c', 4); g.fillStyle = '#4a3a3a'; g.fillRect(0, 555, W, 6); }));
      const x = lerp(-900, 1500, s1 / 9);
      for (let i = 0; i < 5; i++) { const cx = x - i * 230; ctx.save(); ctx.translate(cx, 450); paint(ctx, P('car', () => rrect(0, 0, 210, 110, 10)), i === 0 ? '#8c2a1c' : RED, 4); for (let w = 0; w < 3; w++) paint(ctx, P('cw' + w, () => rect(20 + w * 64, 24, 44, 36)), '#f4c46a', 1); for (const wx of [40, 170]) paint(ctx, P('tw' + wx, () => ell(wx, 112, 18, 18, 16)), '#140c12', 2); ctx.restore(); }
      mono(ctx, '#2a1a1a', g => person(g, x - 230 * 2 + 110, 520, 0.42, { look: 'girl', t: S.t, face: 1, tilt: 0.2, shadow: false }), 0);
    } else {
      // a cupboard in the dark, a thread of light
      blit(ctx, bgOf('cupboard', g => { g.fillStyle = '#1a1418'; g.fillRect(0, 0, W, H); paint(g, cut(rect(440, 120, 400, 520), 2), '#3a2a24', 5); paint(g, cut(rect(460, 140, 175, 480), 3), '#4a3a30', 2); paint(g, cut(rect(645, 140, 175, 480), 4), '#4a3a30', 2); }));
      lightBeam(ctx, 640, 140, 640, 620, 2, 4, 0.7);
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#f4c46a'; ctx.fillRect(638, 140, 4, 480); ctx.restore();
    }
  } else {
    const s2 = S.since(2), d = S.L[2].e - S.L[2].s;
    if (s2 < d * 0.45) {
      cam(ctx, S, 1.0, 1.04);
      blit(ctx, bgOf('oceanbg', g => { sky(g, [[0, '#6a7a8e'], [1, '#c9c2b0']]); paint(g, cut(ell(1000, 200, 50, 50, 30), 3), '#f2e2c2', 2); }));
      for (let L = 0; L < 4; L++) { const y = 470 + L * 60; ctx.save(); ctx.translate(Math.sin(S.t * 0.8 + L) * 30, 0); const pts = [[-60, H + 10]]; for (let x = -60; x <= W + 60; x += 40) pts.push([x, y + Math.sin(x / 70 + S.t * (1 + L * 0.3)) * 10]); pts.push([W + 60, H + 10]); const p = new Path2D(); pts.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); paint(ctx, p, ['#3e6a8a', '#2f5a7a', '#244a68', '#1a3a56'][L], 3); ctx.restore(); if (L === 1) { const bx = lerp(1100, 300, s2 / (d * 0.45)); ctx.save(); ctx.translate(bx, 500 + Math.sin(S.t * 2) * 6); ctx.rotate(Math.sin(S.t * 1.5) * 0.05); paint(ctx, P('boat', () => [[-70, 0], [70, 0], [50, 30], [-50, 30]]), RED, 3); paint(ctx, P('sail', () => [[0, 0], [0, -110], [60, -10]]), '#f2e2c2', 3); mono(ctx, '#2a1a1a', g => person(g, -30, 2, 0.28, { look: 'mom', t: S.t, face: -1, shadow: false }), 0); ctx.restore(); } }
    } else {
      // lonely in the suburbs: a small figure at a big window
      cam(ctx, S, 1.0, 1.1, 640, 360);
      blit(ctx, setKitchen(false)); tint(ctx, '#5a6a80', 0.3);
      person(ctx, 1010, 560, 0.95, { look: 'mom', t: S.t, face: 1, eyes: 'down', smile: -0.3, brows: 'sad', aR: 0.5, eR: 1.2 });
      const meet = s2 < d * 0.7;
      if (meet) person(ctx, 820, 640, 1.2, { look: 'dad', t: S.t, face: 1, smile: 0.5, aR: 0.7 });
    }
  }
};
SC.baby = (ctx, S) => {
  cam(ctx, S, 1.0, 1.08, 640, 400);
  blit(ctx, bgOf('nursery', g => { wallpaper(g, '#f6dcc4', 'rgba(220,140,110,0.3)', 560); windowPane(g, 880, 110, 240, 220, gg => daySky(gg, 880, 110, 240, 220, '#bfe0ee')); floorBoards(g, 560, '#c49a74', 'rgba(80,55,35,0.2)'); paint(g, cut(ell(640, 650, 360, 50, 40), 3), '#e8b0a0', 2); }));
  lightBeam(ctx, 1000, 220, 640, 700, 60, 200, 0.28);
  const rock = Math.sin(S.t * 1.4) * 0.04;
  if (S.cur < 1 || S.since(1) < 3) {
    ctx.save(); ctx.translate(560, 700); ctx.rotate(rock); ctx.translate(-560, -700);
    paint(ctx, P('rocker', () => rrect(440, 380, 240, 260, 30)), '#a66a3a', 5);
    person(ctx, 560, 760, 1.35, { look: 'mom', t: S.t, sit: true, face: 1, eyes: 'down', smile: 0.8, aR: 1.1, eR: 1.4, aL: 1.0, eL: 1.5, tear: S.cur === 0 && S.since(0) > 4 ? 0.6 : 0, blinkSeed: 53,
      hold: (c, B) => { paint(c, P('bundle', () => ell(20, B.shY + 70, 46, 30, 24)), '#fbf3e6', 3); paint(c, P('babyface', () => ell(48, B.shY + 62, 16, 15, 16)), '#f2d3b1', 1); } });
    ctx.restore();
  } else {
    person(ctx, 840, 700, 1.4, { look: 'mom', t: S.t, sit: true, face: -1, eyes: 'happy', smile: 1, tear: 0.5, blinkSeed: 53 });
    person(ctx, 440, 640, 1.5, { look: 'jack5', t: S.t, sit: true, face: 1, eyes: 'happy', mouth: 0.4 + 0.3 * Math.sin(S.t * 9), smile: 1, aR: 1.5, aL: 1.2, blinkSeed: 54 });
    tiger(ctx, 620 + Math.sin(S.t * 2) * 30, 630, 1.5, { t: S.t, face: -1, crouch: Math.max(0, Math.sin(S.t * 2.5)) * 0.5 });
    sparkle(ctx, 620, 560, S.t, 10, 120);
  }
};
SC.letter_close = (ctx, S) => {
  cam(ctx, S, 1.06, 1.18, 700, 420);
  blit(ctx, setDowntown());
  petals(ctx, S.t, 16);
  bench(ctx, 760, 640);
  ghostMom(ctx, 560, 740, 1.25, S.t, 1 - ease(seg(S.since(2), S.L[2].e - S.L[2].s - 1, S.L[2].e - S.L[2].s + 2.5)));
  person(ctx, 700, 760, 1.35, { look: 'jack', t: S.t, sit: true, face: 1, smile: -0.6, brows: 'sad', eyes: S.cur >= 1 ? 'closed' : 'down', tear: S.cur >= 1 ? 1 : 0.4, aR: 1.0, eR: 0.8, tilt: 0.12, blinkSeed: 46 });
  person(ctx, 860, 760, 1.3, { look: 'woman', t: S.t, sit: true, face: -1, eyes: 'down', smile: -0.1, mouth: 0.15 * Math.abs(Math.sin(S.t * 6)) * (S.cur < 3 ? 1 : 0), aL: 1.0, eL: 0.8, blinkSeed: 47, hold: (c, B) => paint(c, P('wlet', () => rect(-70, B.shY + 50, 46, 46)), TEX.letter, 1) });
};
SC.ai = (ctx, S) => {
  const s1 = S.since(1), s2 = S.since(2);
  if (S.cur < 2) {
    cam(ctx, S, 1.0, 1.06, 640, 380);
    blit(ctx, letterBg());
    // 爱 written again and again under her letter
    const n = 6, k = s1 > 0 ? clamp(s1 / 7) * n : 0;
    for (let i = 0; i < n; i++) {
      const vis = clamp(k - i); if (vis <= 0 && S.cur >= 1) continue;
      if (S.cur < 1 && i > 0) continue;
      const x = 380 + (i % 3) * 260, y = 420 + Math.floor(i / 3) * 140;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 70, y - 70, 140 * (S.cur < 1 ? ease(seg(S.since(0), 4, 6)) : vis), 140); ctx.clip();
      textCard(ctx, '爱', x, y, 120, '#1f3a6a', 'MaShan', 'center', 1, false); ctx.restore();
    }
    if (S.cur >= 1) { const i = Math.min(n - 1, Math.floor(k)), x = 380 + (i % 3) * 260 + (k % 1) * 100 - 50, y = 420 + Math.floor(i / 3) * 140 + 40; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); paint(ctx, P('pen', () => rect(-4, -120, 8, 120)), '#2a2a2a', 3); ctx.restore(); ctx.save(); ctx.translate(x + 30, y + 10); paint(ctx, P('jhand', () => ell(0, 0, 40, 28, 18)), '#f0d0ae', 3); ctx.restore(); }
    if (S.cur < 1) textCard(ctx, 'ài  ·  love', 640, 640, 30, `rgba(60,40,30,${ease(seg(S.since(0), 5, 6))})`, 'EBGaramondI');
  } else {
    cam(ctx, S, 1.0, 1.06, 760, 420);
    blit(ctx, setDowntown());
    petals(ctx, S.t, 24);
    bench(ctx, 760, 640);
    const leave = ease(seg(s2, 4, 9)), hand = s2 > 0.5 && s2 < 4;
    person(ctx, 700, 760, 1.35, { look: 'jack', t: S.t, sit: true, face: 1, smile: -0.2, brows: 'sad', eyes: 'down', tear: 0.6, aR: 1.0, eR: 0.8, blinkSeed: 46 });
    person(ctx, leave > 0 ? lerp(860, 1400, leave) : 860, leave > 0 ? 700 : 760, 1.3, { look: 'woman', t: S.t, sit: leave <= 0, face: leave > 0 ? 1 : -1, walk: leave > 0 ? S.t * 6 : null, smile: 0.3, eyes: 'down', aL: hand ? 1.6 : 0.3, eL: 0.6, blinkSeed: 47 });
  }
};
SC.walk_home = (ctx, S) => {
  const scroll = S.t * 60;
  blit(ctx, bgOf('duskbg', g => { sky(g, [[0, '#3a3f6e'], [0.6, '#d98a7a'], [1, '#f2c28a']]); paint(g, cut(ell(220, 420, 60, 60, 30), 2), '#fbe3a8', 2); }));
  for (const [sp, y, col, sd] of [[0.2, 470, '#8a5a6a', 1], [0.5, 520, '#6a4a5a', 2]]) { ctx.save(); ctx.translate(-((scroll * sp) % 600), 0); for (let i = 0; i < 5; i++) { const x = i * 600; paint(ctx, P('dh' + sd + i, () => [[x + 40, y], [x + 40, y - 120], [x + 150, y - 200], [x + 260, y - 120], [x + 260, y], [x + 330, y], [x + 330, y - 90], [x + 420, y - 150], [x + 510, y - 90], [x + 510, y]], 1.2, 14), col, 3); ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + 90, y - 90, 30, 30); ctx.fillRect(x + 400, y - 70, 26, 26); } ctx.restore(); }
  paint(ctx, P('road', () => rect(-20, 600, W + 40, 140)), '#5a4a50', 4); paint(ctx, P('walkway', () => rect(-20, 580, W + 40, 30)), '#8a7a7a', 3);
  ctx.save(); ctx.translate(-((scroll) % 400), 0); for (let i = 0; i < 5; i++) { const x = i * 400 + 100; paint(ctx, P('lamp' + i, () => rect(x, 330, 8, 260)), '#2a2a30', 3); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, x + 4, 330, 110, 'rgba(255,210,130,A)', 0.4); ctx.restore(); paint(ctx, P('lamph' + i, () => ell(x + 4, 330, 14, 10, 12)), '#ffe3a0', 1); } ctx.restore();
  petals(ctx, S.t, 24);
  person(ctx, 600, 640, 1.4, { look: 'jack', t: S.t, face: 1, walk: S.t * 5, smile: 0.5, eyes: 'down', lookX: -0.5, aL: 0.35, eL: 1.6, aR: 0.35, eR: 1.6, blinkSeed: 55,
    hold: (c, B) => tiger(c, -10, B.shY + 80, 0.62, { t: S.t, face: 1, faded: true, patched: true, eyesClosed: true, purr: true, shadow: false }) });
};
SC.crane_west = (ctx, S) => {
  cam(ctx, S, 1.0, 1.1, 400, 380);
  blit(ctx, bgOf('westhill', g => { sky(g, [[0, '#5a5a8a'], [0.55, '#f29a6a'], [1, '#f6d6a0']]); paint(g, cut(ell(260, 430, 80, 80, 40), 2), '#fde0a0', 2); hills(g, 470, 40, '#b8706a', 3, 3); hills(g, 560, 50, '#6a7a5a', 4, 4); paint(g, cut([[500, H + 10], [700, 560], [1000, 540], [W + 20, 570], [W + 20, H + 10]], 5, 2, 16), '#4a5a3a', 5); }));
  const s1 = S.since(1);
  shoebox(ctx, 960, 590, 0.9, { open: true, old: true });
  // on Qingming the menagerie wakes: they play at his feet
  goat(ctx, 1080 + Math.sin(S.t) * 20, 600, 0.8, { t: S.t, faded: true, face: -1, walk: S.t * 6 }); deer(ctx, 870 + Math.sin(S.t * 0.8 + 1) * 30, 600, 0.75, { t: S.t, faded: true, walk: S.t * 6 });
  buffalo(ctx, 1180, 610, 0.75, { faded: true, wrap: true, face: -1 });
  tiger(ctx, 760, 595, 0.95, { t: S.t, faded: true, patched: true, face: -1, crouch: Math.max(0, Math.sin(S.t * 1.5)) * 0.4 });
  const rel = s1 > 1.6, fly = ease(seg(s1, 1.6, S.dur - S.L[1].s - 1));
  person(ctx, 880, 600, 1.3, { look: 'jack', t: S.t, face: -1, smile: 0.5, eyes: rel ? 'open' : 'down', lookY: rel ? -1 : 0.5, lookX: -1, aL: rel ? 2.4 : 1.2, eL: rel ? 0.1 : 1.0, mouth: S.cur === 0 ? 0.12 * Math.abs(Math.sin(S.t * 5)) : 0, blinkSeed: 56 });
  if (!rel) paperSquare(ctx, 820, 440, 0.3, 0.2, 'letter', 'sqw');
  else crane(ctx, lerp(800, 240, fly), lerp(380, 400, fly) - Math.sin(fly * Math.PI) * 120, lerp(0.8, 0.2, fly), { flap: S.t * 7, letter: true, face: -1 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 260, 430, 300, 'rgba(255,200,140,A)', 0.25 + 0.1 * fly); ctx.restore();
};
