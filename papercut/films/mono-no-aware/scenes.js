// Mono no Aware: a boy from Kurume, a ship shaped like an umbrella, and one stone in the gap.
// Earth scenes are warm summer pastels; the ship is cool steel blue; Go boards frame the choices.
'use strict';
Object.assign(LOOKS, {
  hiroto: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'short', top: '#4a6a8a', top2: '#3a5a7a', bottom: '#2f3a52' },
  hiroSuit: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'short', top: '#f6f6f2', top2: '#e2e2de', bottom: '#f6f6f2' },
  hiroKid: { body: 'kid10', skin: '#efcca5', hair: '#1c1820', hairStyle: 'mop', top: '#fbf6ea', top2: '#e6e2da', bottom: '#2f3a52' },
  hDad: { body: 'adult', skin: '#e9c49c', hair: '#1c1820', hairStyle: 'short', top: '#fbf6ea', top2: '#e6e2da', bottom: '#3a3a44', glasses: true },
  hMom: { body: 'adult', skin: '#efcca5', hair: '#1c1820', hairStyle: 'bun', top: '#b9a6d6', top2: '#a594c4', bottom: '#3a3a44', skirt: true, h: 0.94 },
  maeda: { body: 'adult', skin: '#e9c49c', hair: '#e6e0d6', hairStyle: 'bun', top: '#6e5a9a', top2: '#5e4a8a', bottom: '#3a3a44', skirt: true, h: 0.86 },
  mindy: { body: 'adult', skin: '#c89268', hair: '#2a1e18', hairStyle: 'curly', top: '#e7a2a4', top2: '#d48a8e', bottom: '#2f3a52', h: 0.94 },
  hamilton: { body: 'adult', skin: '#f2d6bc', hair: '#e6e0d6', hairStyle: 'short', top: '#2f3a52', top2: '#1f2a42', bottom: '#2f3a52', glasses: true },
  bobbyM: { body: 'kid10', skin: '#f2d6bc', hair: '#c4903a', hairStyle: 'mop', top: '#9fcab0', top2: '#86b096', bottom: '#2f3a52', h: 0.9 },
  ericM: { body: 'kid10', skin: '#8a5a3a', hair: '#141014', hairStyle: 'short', top: '#f2d98a', top2: '#e0c470', bottom: '#2f3a52', h: 0.9 },
  pm: { body: 'adult', skin: '#e9c49c', hair: '#c4b49a', hairStyle: 'short', top: '#2a2a32', top2: '#1e1e26', bottom: '#2a2a32', glasses: true },
});
function goBoard(ctx, x, y, s, stones, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  paint(ctx, P('gob', () => rect(-200, -200, 400, 400)), '#e0b45a', 4);
  ctx.strokeStyle = 'rgba(60,40,20,0.7)'; ctx.lineWidth = 1.2; for (let i = 0; i < 19; i++) { const p = -180 + i * 20; ctx.beginPath(); ctx.moveTo(-180, p); ctx.lineTo(180, p); ctx.moveTo(p, -180); ctx.lineTo(p, 180); ctx.stroke(); }
  for (const [i, j, col, al] of stones) { ctx.save(); ctx.globalAlpha *= al == null ? 1 : al; ctx.fillStyle = col ? '#fbf6ea' : '#1e1e26'; ctx.beginPath(); ctx.arc(-180 + i * 20, -180 + j * 20, 9, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
const STONES = (() => { const r = rng(17), out = []; for (let k = 0; k < 40; k++) out.push([Math.floor(r() * 19), Math.floor(r() * 19), r() > 0.5]); return out; })();
function hammer(ctx, x, y, r, t, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen'; glow(ctx, x, y, r * 6, 'rgba(255,200,170,A)', 0.4); ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fbe6d0'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
function cicadaTree(g, x, y, s, seed) { paint(g, cut(rect(x - 10 * s, y - 160 * s, 20 * s, 160 * s), seed), '#6a4a3a', 2); paint(g, cut(ell(x, y - 190 * s, 80 * s, 70 * s, 24), seed + 1), '#4f8a4a', 3); }
// ---------- title ----------
SC.title_mn = (ctx, S) => {
  ctx.fillStyle = '#1e2648'; ctx.fillRect(0, 0, W, H);
  const r = rng(3); ctx.fillStyle = '#fbf6ea'; for (let i = 0; i < 120; i++) { ctx.globalAlpha = 0.3 + r() * 0.7; ctx.fillRect(r() * W, r() * H, 2, 2); } ctx.globalAlpha = 1;
  const a = k => ease(seg(S.t, k, k + 1));
  textCard(ctx, '傘', W / 2, 360, 260, `rgba(246,224,160,${0.25 * a(0.2)})`, 'MaShan', 'center', 1);
  textCard(ctx, 'MONO  NO  AWARE', W / 2, 220, 66, '#f6e0a0', 'Jost', 'center', a(0.6), true, 14, '600');
  textCard(ctx, 'もののあはれ', W / 2, 290, 30, '#e7a2a4', 'MaShan', 'center', a(1.4));
  textCard(ctx, 'after a story by Ken Liu', W / 2, 350, 24, '#cfdce2', 'EBGaramondI', 'center', a(2));
  goBoard(ctx, W / 2, 560, 0.4, STONES.slice(0, 18), S.t, a(2.6));
};
// ---------- the ship ----------
SC.umbrella = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#d6e9f2'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, 1.05, W / 2, 360);
  if (c === 0) {
    // the character for umbrella, brushed large, which then becomes the ship
    const k = ease(seg(S.since(0), 1, 4));
    textCard(ctx, '傘', W / 2, 400, 360, `rgba(30,58,82,${k})`, 'MaShan', 'center', 1);
    placard(ctx, W / 2, 620, 260, ['umbrella', 'kasa'], PAL.ice, ease(seg(S.since(0), 4, 5)));
    return;
  }
  // a technical drawing of the Hopeful: sail, cable, habitat
  ctx.strokeStyle = '#1e3a52'; ctx.lineWidth = 2;
  ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(W / 2 - 460, 220); ctx.quadraticCurveTo(W / 2, 40, W / 2 + 460, 220); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(W / 2, 120); ctx.lineTo(W / 2 - 460 + i * 115, 220); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(W / 2, 220); ctx.lineTo(W / 2, 440); ctx.stroke();
  paint(ctx, P('habitat', () => rrect(W / 2 - 40, 440, 80, 160, 16)), '#a9cfe0', 3); for (let i = 0; i < 8; i++) { ctx.fillStyle = '#f6c87a'; ctx.fillRect(W / 2 - 26 + (i % 2) * 36, 460 + Math.floor(i / 2) * 34, 16, 10); }
  const lab = (t, x, y, k) => textCard(ctx, t, x, y, 18, '#1e3a52', 'EBGaramondI', 'center', ease(seg(S.since(1), k, k + 1)));
  if (c === 1) { lab('the sail: one thousand kilometres', W / 2, 250, 2); lab('the cable', W / 2 + 120, 340, 6); lab('the Hopeful: 1,021 people', W / 2 + 200, 520, 9); }
  if (c === 2) { ctx.fillStyle = '#f2d98a'; ctx.beginPath(); ctx.arc(W - 160, 120, 10, 0, TAU); ctx.fill(); textCard(ctx, '61 Virginis', W - 160, 160, 18, '#1e3a52', 'EBGaramondI', 'center', 1); ctx.fillStyle = '#e8743a'; ctx.beginPath(); ctx.arc(120, 600, 14, 0, TAU); ctx.fill(); textCard(ctx, 'the Sun', 120, 640, 16, '#1e3a52', 'EBGaramondI', 'center', 1); ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(140, 590); ctx.lineTo(W - 180, 130); ctx.stroke(); ctx.setLineDash([]); }
};
SC.school = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('mnschool', g => {
    room(g, PAL.ice, { floor: '#8ab4c8' });
    // the American flag in the middle, small flags in rows either side, the faded Hinomaru last on the left
    paint(g, cut(rect(W / 2 - 110, 90, 220, 130), 3), '#fbf6ea', 3); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fbf6ea' : '#b8403a'; g.fillRect(W / 2 - 110, 90 + i * 18.5, 220, 18.5); } g.fillStyle = '#2f3a6a'; g.fillRect(W / 2 - 110, 90, 90, 74);
    const fl = ['#2f7a4a', '#f2d98a', '#5a7ac8', '#a8443e', '#3a3a44'];
    for (let sd of [-1, 1]) for (let i = 0; i < 4; i++) { const x = W / 2 + sd * (180 + i * 110); paint(g, cut(rect(x - 40, 110, 80, 54), 10 + i + sd * 5), fl[(i + (sd > 0 ? 2 : 0)) % 5], 2); }
    paint(g, cut(rect(W / 2 - 610, 110, 80, 54), 30), '#f6efe0', 2); g.fillStyle = '#e8943a'; g.beginPath(); g.arc(W / 2 - 570, 137, 15, 0, TAU); g.fill();
  }));
  if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 4, 6)); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W / 2 - 570, 137, 56, 40, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  paint(ctx, P('stable', () => rect(W / 2 - 240, 480, 480, 20)), '#c48a5a', 3);
  goBoard(ctx, W / 2, 440, 0.22, STONES.slice(0, 12), S.t);
  person(ctx, W / 2 - 300, 640, 1.0, { look: 'bobbyM', t: S.t, sit: true, face: 1, smile: c === 0 ? -0.4 : 0.2, mouth: S.mouth('bobby'), lookX: 1, aR: c === 2 ? 1.6 : 0.3, eR: 0.5, blinkSeed: 4 });
  person(ctx, W / 2 + 300, 640, 1.0, { look: 'ericM', t: S.t, sit: true, face: -1, smile: c === 1 ? 0.9 : 0.3, mouth: S.mouth('eric'), lookX: -1, aL: c === 1 ? 2.4 : 0.3, eL: 0.3, blinkSeed: 5 });
  person(ctx, W / 2, 660, 1.25, { look: 'hiroto', t: S.t, sit: true, smile: c === 3 ? 0 : 0.3, eyes: c === 3 ? 'down' : 'open', blinkSeed: 1 });
  paint(ctx, P('stableF', () => rect(W / 2 - 230, 500, 460, 160)), '#a8703a', 3);
  if (c === 2) placard(ctx, W / 2 - 300, 320, 180, ['the queen'], PAL.ice, ease(seg(S.since(2), 1, 2)));
};
// ---------- Kurume ----------
function streetBg(key, dusk) {
  return bgOf(key, g => {
    sky(g, dusk ? [[0, '#e7a2a4'], [0.6, '#f6c8a0'], [1, '#f6e0c4']] : [[0, '#1e2648'], [1, '#3a3a6a']]);
    if (!dusk) { const r = rng(7); g.fillStyle = '#fbf6ea'; for (let i = 0; i < 90; i++) g.fillRect(r() * W, r() * 300, 2, 2); }
    // a row of small Japanese houses, perfectly frontal, identical, each with a lamp
    for (let i = 0; i < 6; i++) { const x = 110 + i * 212; paint(g, cut(rect(x - 90, 260, 180, 230), 3 + i), dusk ? '#f6efe0' : '#c4c0d0', 3); paint(g, cut([[x - 110, 270], [x, 200], [x + 110, 270]], 10 + i), dusk ? '#3a4a5a' : '#2a3048', 3); paint(g, cut(rect(x - 30, 380, 60, 110), 20 + i), '#8a5a35', 2); paint(g, cut(rect(x - 70, 300, 50, 40), 30 + i), dusk ? '#bfe6f6' : '#f6c87a', 1); }
    paint(g, cut(rect(-10, 490, W + 20, 250), 40), dusk ? '#c0b4a4' : '#5a5a6a', 3);
    for (let i = 0; i < 5; i++) { paint(g, cut(rect(220 + i * 212 - 4, 380, 8, 110), 50 + i), '#2a2a32', 1); }
  });
}
SC.kurume = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 380);
  blit(ctx, streetBg('mnnight', false));
  hammer(ctx, W / 2, 110, 10 + (c === 0 ? seg(S.since(0), 0, 8) * 6 : 6), S.t);
  if (c === 0) { textCard(ctx, 'THE  HAMMER', W / 2, 160, 18, '#fbe6d0', 'Jost', 'center', ease(seg(S.since(0), 5, 6)), false, 6, '600'); return; }
  if (c === 1) { ctx.save(); ctx.fillStyle = 'rgba(246,200,122,0.9)'; ctx.fillRect(W / 2 - 100, 300, 50, 40); ctx.restore(); person(ctx, W / 2 - 60, 640, 1.25, { look: 'hDad', t: S.t, face: 1, smile: 0, mouth: S.mouth('dad'), lookX: 1, blinkSeed: 2 }); person(ctx, W / 2 + 80, 640, 1.0, { look: 'hiroKid', t: S.t, face: -1, smile: 0, eyes: 'open', lookX: -1, blinkSeed: 3, hold: (cc, B) => paint(cc, P('hcase', () => rect(-B.shW - 30, B.shY + 120, 40, 34)), '#a8443e', 2) }); return; }
  if (c === 2) { const k = ((S.since(2) * 0.08) % 1.4) - 0.2; ctx.save(); ctx.translate(lerp(-200, W + 200, k), 560); paint(ctx, P('truck', () => rect(-110, -70, 220, 70)), '#fbf6ea', 3); paint(ctx, P('truckc', () => rect(60, -100, 50, 30)), '#fbf6ea', 2); for (const sd of [-1, 1]) { ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.arc(sd * 70, 0, 16, 0, TAU); ctx.fill(); } ctx.fillStyle = '#a8443e'; ctx.fillRect(-30, -120, 40, 24); ctx.restore(); }
  // the street: neighbours in a long, orderly row, everyone with a suitcase, bowing
  const row = ['nb1', 'kidA', 'dad', 'nb2', 'woman', 'kidB'];
  for (let i = 0; i < row.length; i++) { const x = 120 + i * 210 + (i >= 3 ? 40 : -40); const bow = Math.max(0, Math.sin(S.t * 0.8 + i)) * 0.15; ctx.save(); ctx.translate(x, 640); ctx.rotate(c === 3 ? bow : 0); person(ctx, 0, 0, 1.0, { look: row[i], t: S.t, face: i < 3 ? 1 : -1, smile: 0.1, blinkSeed: 120 + i, hold: (cc, B) => paint(cc, P('ncase' + (i % 3), () => rect(-B.shW - 26, B.shY + 110, 32, 30)), ['#5a7ac8', '#4f8a72', '#c48a5a'][i % 3], 2) }); ctx.restore(); }
  if (c >= 3) {
    person(ctx, W / 2 - 100, 660, 1.25, { look: 'hDad', t: S.t, face: 1, smile: 0.2, mouth: S.mouth('dad'), lookX: 1, blinkSeed: 2, hold: (cc, B) => paint(cc, P('maedacase', () => rect(-B.shW - 30, B.shY + 120, 40, 34)), '#6e5a9a', 2) });
    person(ctx, W / 2 + 20, 660, 1.0, { look: 'hiroKid', t: S.t, face: 1, smile: 0.4, mouth: S.mouth('hirokid'), lookX: 1, blinkSeed: 3 });
    person(ctx, W / 2 + 140, 660, 1.0, { look: 'maeda', t: S.t, face: -1, smile: 0.3, lookX: -1, blinkSeed: 9 });
  }
  if (c === 5) { // silk threads between everyone
    const pts = [120 - 40, 330 - 40, 540 - 40, W / 2 - 100, W / 2 + 20, W / 2 + 140, 770 + 40, 980 + 40, 1190 + 40];
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(5), 2, 5)) * 0.8; ctx.strokeStyle = '#f6e0a0'; ctx.lineWidth = 1.2; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { if ((i + j) % 2) continue; ctx.beginPath(); ctx.moveTo(pts[i], 470); ctx.quadraticCurveTo((pts[i] + pts[j]) / 2, 420 - Math.abs(pts[j] - pts[i]) * 0.1, pts[j], 470); ctx.stroke(); } ctx.restore();
  }
};
SC.camp = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('mncamp', g => { sky(g, [[0, '#bfe6f6'], [1, '#f6efe0']]); for (let i = 0; i < 5; i++) { const x = W / 2 - 400 + i * 200; paint(g, cut([[x - 14, 330], [x, 160], [x + 14, 330]], 3 + i), '#c0c8d4', 3); } paint(g, cut(rect(-10, 330, W + 20, 410), 10), '#c4a46a', 3); for (let i = 0; i < 9; i++) { const x = 70 + i * 140; paint(g, cut([[x - 60, 480], [x, 410], [x + 60, 480]], 20 + i), ['#f6efe0', '#cfe6d4', '#f3cbc5'][i % 3], 2); for (let k = 0; k < 3; k++) paint(g, cut(rect(x - 50 + k * 34, 480, 30, 30), 40 + i * 3 + k), ['#5a7ac8', '#a8443e', '#4f8a72'][k], 1); } }));
  if (c === 3) { for (let i = 0; i < 4; i++) { const n = Math.floor(S.since(3) / 1.6); if (i > n) continue; placard(ctx, W / 2 - 300 + i * 200, 170 + (i % 2) * 40, 150, ['day ' + [1, 2, 3, 4][i]], PAL.yellow, 1); } for (let i = 0; i < 3; i++) { const q = (S.t * 0.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; textCard(ctx, 'psst', 200 + i * 400, 300 - q * 40, 18, '#6a3a2a', 'EBGaramondI', 'center', 1); ctx.restore(); } }
  const lift = c === 4 ? ease(seg(S.since(4), 1, 3)) : 0;
  person(ctx, W / 2 - 120, 660, 1.25, { look: 'hDad', t: S.t, face: 1, smile: c === 4 ? -0.2 : 0.2, mouth: S.mouth('dad'), lookX: 1, aR: lift ? 1.8 : 0.3, eR: 1.6, aL: c === 4 && lift ? 2.6 : 0.3, eL: 0.2, blinkSeed: 2 });
  person(ctx, W / 2 + 40, 660 - lift * 140, 1.0, { look: 'hiroKid', t: S.t, face: -1, smile: 0.2, mouth: S.mouth('hirokid'), lookX: lift ? 0 : -1, blinkSeed: 3, shadow: lift === 0 });
  person(ctx, W / 2 + 200, 660, 1.15, { look: 'hMom', t: S.t, face: -1, smile: c >= 3 ? -0.3 : 0.2, brows: c >= 3 ? 'sad' : null, lookX: -1, blinkSeed: 4 });
  if (c === 1) { ctx.save(); ctx.translate(W / 2 + 40, 260); paint(ctx, P('wseat', () => rrect(-50, -40, 100, 80, 30)), '#d6e0ea', 3); ctx.fillStyle = '#1e2648'; ctx.beginPath(); ctx.roundRect(-38, -28, 76, 56, 22); ctx.fill(); ctx.restore(); }
};
SC.skylight = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#0e1226'; ctx.fillRect(0, 0, W, H);
  // overhead shot: the two of them lying side by side on the floor, the starry ceiling-screen glowing above
  const r = rng(21); for (let i = 0; i < 160; i++) { const x = (r() * W + S.t * 20 * (r() + 0.3)) % W, y = r() * H; ctx.fillStyle = ['#fbf6ea', '#bfe6f6', '#f6e0a0'][i % 3]; ctx.globalAlpha = 0.4 + r() * 0.6; ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1;
  ctx.save(); ctx.strokeStyle = '#c0c8d4'; ctx.lineWidth = 10; ctx.strokeRect(60, 50, W - 120, H - 100); ctx.restore();
  if (c === 3) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(3), 1, 2)) * 0.9; ctx.translate(W / 2, 330); paint(ctx, P('manga', () => rect(-180, -120, 360, 240)), '#fbf6ea', 3); ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 3; ctx.strokeRect(-170, -110, 160, 220); ctx.strokeRect(10, -110, 160, 100); ctx.strokeRect(10, 10, 160, 100); ctx.fillStyle = '#5a7ac8'; ctx.fillRect(-120, -60, 60, 100); ctx.fillStyle = '#a8443e'; ctx.fillRect(-110, -90, 40, 30); ctx.fillStyle = '#f2d98a'; ctx.fillRect(-140, -40, 20, 60); ctx.fillRect(-60, -40, 20, 60); ctx.restore(); }
  for (const [lk, x, f, who] of [['hiroto', W / 2 - 70, -1, 'hiroto'], ['mindy', W / 2 + 70, 1, 'mindy']]) { ctx.save(); person(ctx, x, 640, 1.2, { look: lk, t: S.t, smile: c === 4 ? 0 : 0.4, mouth: S.mouth(who), eyes: c === 4 ? 'closed' : 'open', shadow: false, blinkSeed: lk === 'mindy' ? 6 : 1 }); ctx.restore(); }
  if (c === 2) { textCard(ctx, '星', W / 2 - 200, 220, 60, '#f6e0a0', 'MaShan', 'center', ease(seg(S.since(2), 0.5, 1.5))); textCard(ctx, 'hoshi', W / 2 - 200, 270, 20, '#f6e0a0', 'EBGaramondI', 'center', ease(seg(S.since(2), 0.8, 1.8))); }
};
SC.apology = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('mncamp', () => {}));
  if (c === 0) { ctx.save(); ctx.translate(W / 2, 260); paint(ctx, P('tvbig', () => rect(-200, -130, 400, 260)), '#2a2a32', 4); ctx.fillStyle = '#d6e0ea'; ctx.fillRect(-184, -114, 368, 228); ctx.beginPath(); ctx.rect(-184, -114, 368, 228); ctx.clip(); person(ctx, 0, 300, 1.4, { look: 'pm', t: S.t, smile: -0.5, brows: 'sad', mouth: S.mouth('pm'), eyes: S.since(0) > 2 ? 'down' : 'open', shadow: false, blinkSeed: 8 }); ctx.restore(); }
  const leave = c === 2 ? ease(seg(S.since(2), 3, 9)) : c > 2 ? 1 : 0;
  // the crowd, silent, then folding sheets and walking away in two neat lines
  for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, x = W / 2 + sd * (140 + (i % 4) * 120); ctx.save(); ctx.globalAlpha = 1 - leave * 0.9; person(ctx, x + sd * leave * 500, 660, 1.0, { look: ['nb1', 'kidA', 'dad', 'nb2', 'woman', 'kidB', 'maeda', 'hMom'][i], t: S.t, face: leave > 0 ? sd : -sd, walk: leave > 0 && leave < 1 ? S.t * 4 + i : null, smile: -0.2, eyes: 'down', blinkSeed: 130 + i }); ctx.restore(); }
  if (c >= 3) { ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#0e1226'; ctx.fillRect(0, 0, W, H); ctx.restore(); person(ctx, W / 2 - 160, 640, 1.2, { look: 'mindy', t: S.t, face: 1, smile: 0, mouth: S.mouth('mindy'), lookX: 1, blinkSeed: 6 }); person(ctx, W / 2 + 160, 640, 1.25, { look: 'hiroto', t: S.t, face: -1, smile: -0.3, brows: c === 4 ? 'sad' : null, mouth: S.mouth('hiroto'), lookX: -1, blinkSeed: 1 }); }
};
SC.walk = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, c === 4 ? 1.1 : 1.05, W / 2, 400);
  blit(ctx, bgOf('mndusk', g => { sky(g, [[0, '#e7a2a4'], [0.55, '#f6c8a0'], [1, '#f6e0c4']]); g.fillStyle = '#f2903a'; g.beginPath(); g.arc(W / 2, 420, 90, 0, TAU); g.fill(); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) cicadaTree(g, W / 2 + sd * (260 + i * 150), 500, 1.1 - i * 0.1, 3 + i * 5 + sd * 20); paint(g, cut(rect(-10, 470, W + 20, 270), 40), '#9fcab0', 3); paint(g, cut([[W / 2 - 70, 470], [W / 2 + 70, 470], [W / 2 + 380, H], [W / 2 - 380, H]], 41), '#d6c4a4', 3); }));
  hammer(ctx, W / 2, 90, 16, S.t);
  if (c === 1) for (let i = 0; i < 4; i++) { const q = (S.t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; textCard(ctx, 'chirr', 300 + i * 220, 250 - q * 30, 18, '#2f5a3a', 'EBGaramondI', 'center', 1); ctx.restore(); }
  if (c === 2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 420, 400, 'rgba(255,190,120,A)', 0.35); ctx.restore(); }
  // the dandelion, tilted just so
  ctx.save(); ctx.translate(W / 2 + 200, 600); ctx.strokeStyle = '#4f8a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -50, 26, -70); ctx.stroke(); ctx.fillStyle = '#f2d98a'; ctx.beginPath(); ctx.arc(28, -74, 14, 0, TAU); ctx.fill(); ctx.restore();
  const wk = c === 5 ? S.t * 4 : null;
  person(ctx, W / 2 - 70, 660, 1.25, { look: 'hDad', t: S.t, face: 1, smile: 0.4, mouth: S.mouth('dad'), lookX: 1, eyes: c === 2 ? 'down' : 'open', walk: wk, blinkSeed: 2 });
  person(ctx, W / 2 + 70, 660, 1.0, { look: 'hiroKid', t: S.t, face: -1, smile: c >= 3 ? 0.5 : 0.1, mouth: S.mouth('hirokid'), lookX: c === 3 ? 0 : -1, walk: wk, blinkSeed: 3 });
  if (c === 4) { textCard(ctx, 'もののあはれ', W / 2, 220, 40, '#a8443e', 'MaShan', 'center', ease(seg(S.since(4), 1, 2))); textCard(ctx, 'everything passes', W / 2, 270, 22, '#6a3a2a', 'EBGaramondI', 'center', ease(seg(S.since(4), 2, 3))); }
};
// ---------- the tear ----------
SC.monitor = (ctx, S) => {
  const c = S.cur;
  ctx.fillStyle = '#1e2a3a'; ctx.fillRect(0, 0, W, H);
  cam(ctx, S, 1.0, c === 1 ? 1.2 : 1.05, c === 1 ? W / 2 - 160 : W / 2, c === 1 ? 470 : 360);
  paint(ctx, P('mpanel', () => rect(W / 2 - 300, 80, 600, 460)), '#2a3a4a', 4);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 10; j++) { const ph = Math.sin(S.t * 1.2 - i * 0.4 - j * 0.3); let on = ph > 0.3; const bad = i === 2 && j === 8 && c >= 1; if (bad) on = Math.sin(S.t * 1.2 * 1.35) > 0.3; ctx.fillStyle = on ? (bad ? '#f2903a' : '#6ad0b8') : '#1e3a3a'; ctx.beginPath(); ctx.arc(W / 2 - 270 + i * 45, 120 + j * 44, 8, 0, TAU); ctx.fill(); if (bad) { ctx.save(); ctx.strokeStyle = '#f2903a'; ctx.lineWidth = 2; ctx.globalAlpha = ease(seg(S.since(1), 2, 3)); ctx.beginPath(); ctx.arc(W / 2 - 270 + i * 45, 120 + j * 44, 18, 0, TAU); ctx.stroke(); ctx.restore(); } }
  person(ctx, W / 2, 700, 1.3, { look: 'hiroto', t: S.t, sit: true, face: 0, smile: 0, eyes: c === 0 ? 'open' : 'wide', blinkSeed: 1 });
  if (c === 2) { ctx.save(); ctx.translate(W - 200, 200); paint(ctx, P('mspk', () => rrect(-80, -40, 160, 80, 12)), '#e7a2a4', 2); textCard(ctx, 'NAVIGATION', 0, 6, 16, '#5a2a34', 'Jost', 'center', 1, false, 4, '600'); ctx.restore(); }
};
SC.fukuoka = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('mnoffice', g => { room(g, PAL.yellow, { floor: '#c4a46a' }); paint(g, cut(rect(W / 2 - 120, 90, 240, 150), 3), '#fbf6ea', 3); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fbf6ea' : '#b8403a'; g.fillRect(W / 2 - 110, 100 + i * 18.5, 220, 18.5); } g.fillStyle = '#2f3a6a'; g.fillRect(W / 2 - 110, 100, 90, 74); paint(g, cut(rect(W / 2 - 80, 260, 160, 260), 4), '#8a5a35', 3); mirror(g, cc => paint(cc, cut(rect(170, 120, 160, 260), 5), '#c48a3a', 3)); }));
  const dadIn = c >= 3;
  if (dadIn) { ctx.fillStyle = '#f6e0c4'; ctx.fillRect(W / 2 - 74, 266, 148, 254); }
  person(ctx, W / 2 + 330, 640, 1.25, { look: 'hamilton', t: S.t, face: -1, smile: -0.2, brows: 'sad', lookX: -1, aL: c === 2 ? 1.6 : 0.3, eL: 1.6, blinkSeed: 7 });
  person(ctx, W / 2 - 300, 640, 1.15, { look: 'hMom', t: S.t, face: 1, smile: -0.3, mouth: S.mouth('mom'), tear: c >= 1 ? 0.6 : 0, lookX: 1, blinkSeed: 4 });
  const hx = c === 2 ? W / 2 + 220 + Math.sin(S.t * 14) * 6 : c >= 3 ? W / 2 - 80 : W / 2 - 160;
  person(ctx, hx, 640, 1.0, { look: 'hiroKid', t: S.t, face: c === 2 ? 1 : -1, smile: c === 2 ? -0.6 : 0, mouth: S.mouth('hirokid'), eyes: c === 2 ? 'closed' : 'open', tear: c === 2 ? 0.6 : 0, aR: c === 2 ? 2.4 : 0.3, aL: c === 2 ? 2.4 : 0.3, blinkSeed: 3 });
  if (dadIn) person(ctx, W / 2, 620, 1.25, { look: 'hDad', t: S.t, face: 0, smile: c >= 4 ? 0.3 : 0, mouth: S.mouth('dad'), aR: c === 3 ? 1.6 : 0.3, eR: 1.8, aL: c === 3 ? 1.6 : 0.3, eL: 1.8, blinkSeed: 2 });
  if (c === 5) { for (let i = 0; i < 14; i++) { const q = (S.t * 0.15 + i / 14) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8; ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 1.5; const x = W / 2 - 300 + i * 46 + q * 80, y = 300 - q * 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); for (let k = 0; k < 6; k++) { ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(k) * 7, y + Math.sin(k) * 7 - 4); } ctx.stroke(); ctx.restore(); } }
};
SC.meeting = (ctx, S) => {
  const c = S.cur;
  cam(ctx, S, 1.0, 1.05, W / 2, 400);
  blit(ctx, bgOf('mnmeet', g => { room(g, PAL.ice, { floor: '#8ab4c8' }); paint(g, cut(rect(W / 2 - 220, 90, 440, 250), 3), '#1e2648', 4); paint(g, cut(rect(W / 2 - 360, 470, 720, 24), 4), '#c0c8d4', 3); paint(g, cut(rect(W / 2 - 350, 494, 700, 160), 5), '#a9b4c0', 3); }));
  // the sail diagram on the big screen, with a red mark where the tear is
  ctx.save(); ctx.translate(W / 2, 215); ctx.strokeStyle = '#9ff0ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.stroke(); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i / 12 * TAU) * 110, Math.sin(i / 12 * TAU) * 110); ctx.stroke(); } ctx.fillStyle = '#f2903a'; ctx.beginPath(); ctx.arc(-70, 70, 6 + Math.sin(S.t * 4) * 2, 0, TAU); ctx.fill(); if (c === 1) { ctx.strokeStyle = '#f2d98a'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(0, 0); const k = ease(seg(S.since(1), 1, 4)); ctx.lineTo(lerp(0, -40, k), lerp(0, 20, k)); ctx.lineTo(lerp(0, -70, k), lerp(0, 70, k)); ctx.stroke(); ctx.setLineDash([]); } ctx.restore();
  const seats = [['hamilton', -240, 'hamilton'], ['pm', -90, null], ['mindy', 90, 'mindy'], ['hiroto', 240, 'hiroto']];
  seats.forEach(([lk, dx, who], i) => person(ctx, W / 2 + dx, 620, 1.1, { look: lk, t: S.t, sit: true, face: dx < 0 ? 1 : -1, smile: who && c === 2 && lk === 'mindy' ? 0.6 : 0, mouth: who ? S.mouth(who) : 0, lookX: dx < 0 ? 1 : -1, brows: lk === 'hamilton' && c === 0 ? 'sad' : null, blinkSeed: 140 + i }));
  paint(ctx, P('meetF', () => rect(W / 2 - 350, 520, 700, 160)), '#a9b4c0', 3);
  if (c === 1) placard(ctx, W / 2, 400, 200, ['72 hours'], PAL.ice, ease(seg(S.since(1), 4, 5)));
};
// ---------- the stone in the gap ----------
function sailSky(ctx) { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d6e0ea'); gr.addColorStop(0.3, '#8a96a8'); gr.addColorStop(1, '#0e1226'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
SC.climb = (ctx, S) => {
  const c = S.cur;
  if (c === 0) {
    ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H); cam(ctx, S, 1.0, 1.05);
    textCard(ctx, '翔', W / 2, 400, 360, 'rgba(30,58,82,0.9)', 'MaShan', 'center', ease(seg(S.since(0), 0.5, 2)));
    ctx.save(); ctx.globalAlpha = ease(seg(S.since(0), 4, 5)); ctx.strokeStyle = '#a8443e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W / 2 - 80, 380, 80, 170, 0, 0, TAU); ctx.stroke(); ctx.restore();
    placard(ctx, W / 2 + 300, 600, 200, ['to soar'], PAL.ice, ease(seg(S.since(0), 2, 3)));
    return;
  }
  sailSky(ctx);
  cam(ctx, S, 1.0, 1.05, W / 2, 360);
  // the great mirror canopy overhead, the cable running up the middle, a small figure climbing
  ctx.fillStyle = '#e6ecf2'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.quadraticCurveTo(W / 2, 170, W + 50, 0); ctx.lineTo(W + 50, -10); ctx.lineTo(-50, -10); ctx.fill();
  ctx.strokeStyle = '#c0c8d4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2, 85); ctx.lineTo(W / 2, H); ctx.stroke();
  const k = (S.t * 0.02) % 1;
  const y = c === 3 ? 260 : lerp(560, 200, (S.since(c) * 0.03 + (c === 2 ? 0.4 : 0)) % 1);
  ctx.save(); ctx.translate(W / 2 + 14, y); person(ctx, 0, 0, 0.5, { look: 'hiroSuit', t: S.t, face: -1, aL: 2.6, eL: 0.2, aR: 2.4, eR: 0.2, eyes: c === 3 && S.since(3) < 4 ? 'closed' : 'open', shadow: false, blinkSeed: 1 }); ctx.fillStyle = '#c0c8d4'; ctx.fillRect(8, -110, 18, 40); ctx.restore();
  if (c === 2) { for (let i = 0; i < 3; i++) { const q = (S.t * 0.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.7; textCard(ctx, '♪', W / 2 - 140 - i * 50, 400 - q * 100, 26, '#fbf6ea', 'EBGaramond', 'center', 1); ctx.restore(); } }
  if (c === 3) { ctx.save(); ctx.globalAlpha = 0.4 * (1 - seg(S.since(3), 3, 5)); person(ctx, W / 2 - 160, 520, 1.0, { look: 'hDad', t: S.t, face: 1, smile: 0.3, shadow: false, walk: S.t * 3 }); ctx.restore(); if (S.since(3) > 5 && S.since(3) < 6) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
};
SC.hole = (ctx, S) => {
  const c = S.cur;
  if (c === 3 || c === 4) {
    // the Go board in space, Dad across from him, every stone a person waiting
    blit(ctx, bgOf('mnvoid', g => { sky(g, [[0, '#0e1226'], [1, '#1e2648']]); const r = rng(9); g.fillStyle = '#fbf6ea'; for (let i = 0; i < 160; i++) g.fillRect(r() * W, r() * H, 1.6, 1.6); }));
    cam(ctx, S, 1.0, 1.08, W / 2, 360);
    goBoard(ctx, W / 2, 340, 0.8, STONES.concat([[3, 15, false], [4, 16, false], [2, 16, false], [15, 3, false], [16, 4, false]]), S.t);
    ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 3); ctx.strokeStyle = '#f2903a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2 - 0.8 * 180 + 0.8 * 3 * 20, 340 - 0.8 * 180 + 0.8 * 16 * 20 - 16, 16, 0, TAU); ctx.stroke(); ctx.restore();
    person(ctx, W / 2 + 330, 660, 1.2, { look: 'hDad', t: S.t, sit: true, face: -1, smile: 0.2, mouth: S.mouth('dad'), lookX: -1, blinkSeed: 2 });
    if (c === 4) { const ppl = ['hMom', 'maeda', 'nb1', 'kidA', 'nb2', 'dad', 'woman', 'kidB']; ppl.forEach((lk, i) => { ctx.save(); ctx.globalAlpha = 0.5 * ease(seg(S.since(4), 1 + i * 0.5, 2 + i * 0.5)); person(ctx, 140 + i * 140 - (i > 3 ? 0 : 0), 640, 0.8, { look: lk, t: S.t, smile: 0.2, shadow: false, blinkSeed: 150 + i }); ctx.restore(); }); }
    return;
  }
  sailSky(ctx);
  cam(ctx, S, 1.0, c === 9 ? 1.0 : 1.06, W / 2, 360);
  if (c === 9) {
    // letting go: the sail recedes upward, the stars open out
    const k = ease(seg(S.since(9), 1, 9));
    ctx.save(); ctx.globalAlpha = k; blit(ctx, bgOf('mnvoid', () => {})); ctx.restore();
    ctx.fillStyle = `rgba(230,236,242,${1 - k})`; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.quadraticCurveTo(W / 2, 200 * (1 - k), W + 50, 0); ctx.fill();
    ctx.save(); ctx.translate(W / 2, lerp(300, 420, k)); ctx.rotate(Math.sin(S.t * 0.3) * 0.3); person(ctx, 0, 0, lerp(0.8, 0.35, k), { look: 'hiroSuit', t: S.t, eyes: 'closed', smile: 0.5, aR: 1.4, eR: 1.6, aL: 1.4, eL: 1.6, shadow: false, blinkSeed: 1 }); ctx.restore();
    if (S.since(9) > 9) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 420, 80, 'rgba(255,230,200,A)', 0.5 * ease(seg(S.since(9), 9, 11))); ctx.restore(); }
    return;
  }
  // the sail surface, seen face-on, a jagged hole with stars through it
  ctx.fillStyle = '#e6ecf2'; ctx.fillRect(0, 0, W, 520); ctx.strokeStyle = 'rgba(140,150,170,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 180, 0); ctx.lineTo(i * 180 + 80, 520); ctx.stroke(); }
  const patched = c === 6 || c === 7 || c === 8 ? 1 : c === 0 ? seg(S.since(0), 6, 10) * 0.5 : 0.5;
  ctx.save(); ctx.translate(W / 2, 260); ctx.fillStyle = '#0e1226'; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 90 + (i % 2) * 24; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7); } ctx.fill(); ctx.fillStyle = '#fbf6ea'; const rr = rng(4); for (let i = 0; i < 20; i++) ctx.fillRect((rr() - 0.5) * 140, (rr() - 0.5) * 100, 2, 2);
  ctx.fillStyle = '#c0c8d4'; ctx.save(); ctx.beginPath(); ctx.rect(-130, -100, 260 * patched, 200); ctx.clip(); ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 118; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.72); } ctx.fill(); ctx.restore(); ctx.restore();
  const torchOn = (c === 0 && S.since(0) > 6) || c === 1 || (c === 2 && S.since(2) < 1.5) || c === 6;
  const tx = W / 2 - 130 + 260 * patched;
  person(ctx, tx + 60, 520, 0.9, { look: 'hiroSuit', t: S.t, face: -1, smile: c === 1 ? 0.6 : c >= 7 ? 0.2 : 0, aL: 2.0, eL: 0.4, eyes: c === 8 ? 'down' : 'open', tear: c === 8 ? 0.4 : 0, blinkSeed: 1, shadow: false });
  if (torchOn) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, tx, 300, 40, 'rgba(160,240,255,A)', 0.9); ctx.restore(); ctx.fillStyle = '#e6f6ff'; ctx.beginPath(); ctx.moveTo(tx + 20, 300); ctx.lineTo(tx - 10, 296); ctx.lineTo(tx - 10, 304); ctx.fill(); }
  if (c === 1) textCard(ctx, 'a hero', W / 2 + 300, 160, 24, '#6a3a2a', 'EBGaramondI', 'center', ease(seg(S.since(1), 0.5, 1.5)));
  if (c === 5) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#1e2648'; ctx.fillRect(0, 0, W, H); ctx.restore(); textCard(ctx, 'Hiroto.  Thank you.', W / 2, 300, 34, '#fbf6ea', 'EBGaramondI', 'center', ease(seg(S.since(5), 0.3, 1.5))); }
  if (c === 2 && S.since(2) > 4) { ctx.save(); ctx.translate(tx + 100, 380); paint(ctx, P('ftank', () => rrect(-14, -30, 28, 60, 10)), '#c0c8d4', 2); ctx.fillStyle = '#f2903a'; ctx.fillRect(-8, 10, 16, 6); ctx.restore(); textCard(ctx, 'EMPTY', tx + 100, 440, 14, '#a8443e', 'Jost', 'center', 1, false, 3, '600'); }
};
SC.goboard = (ctx, S) => {
  const c = S.cur;
  if (c <= 2) {
    // the board, from straight above; the stone is played; the stones blur into a crowd
    ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H);
    cam(ctx, S, 1.0, 1.08, W / 2, 340);
    const k = c === 0 ? ease(seg(S.since(0), 1, 3)) : 1;
    const corner = c === 0 ? 1 - ease(seg(S.since(0), 5, 8)) : 0;
    const stones = STONES.concat([[3, 15, false, k], [15, 3, false, corner], [16, 4, false, corner], [16, 3, false, corner]]);
    goBoard(ctx, W / 2, 340, 1.4, stones, S.t);
    if (c === 2) { const a = ease(seg(S.since(2), 3, 9)); ctx.save(); ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#f6efe0'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = a; const row = ['mindy', 'hamilton', 'hMom', 'hDad', 'maeda', 'bobbyM', 'ericM', 'nb1', 'kidA']; row.forEach((lk, i) => person(ctx, 120 + i * 130, 600, 1.0, { look: lk, t: S.t, smile: 0.5, blinkSeed: 160 + i })); ctx.restore(); }
    if (c === 1) { ctx.save(); ctx.globalAlpha = ease(seg(S.since(1), 0, 1)); ctx.translate(W - 220, 600); person(ctx, 0, 0, 0.9, { look: 'bobbyM', t: S.t, face: -1, smile: 0.6, mouth: S.mouth('bobby'), blinkSeed: 4 }); ctx.restore(); }
    return;
  }
  cam(ctx, S, 1.0, 1.06, W / 2, 400);
  blit(ctx, bgOf('mndusk', () => {}));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, W / 2, 420, 400, 'rgba(255,190,120,A)', 0.3); ctx.restore();
  ctx.save(); ctx.translate(W / 2 + 200, 600); ctx.strokeStyle = '#4f8a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -50, 26, -70); ctx.stroke(); ctx.fillStyle = '#f2d98a'; ctx.beginPath(); ctx.arc(28, -74, 14, 0, TAU); ctx.fill(); ctx.restore();
  const k = c === 4 ? ease(seg(S.since(4), 1, 10)) : 0;
  person(ctx, W / 2 - lerp(110, 40, k), lerp(660, 500, k), lerp(1.25, 0.5, k), { look: 'hDad', t: S.t, face: c === 4 ? 0 : 1, walk: c === 4 ? S.t * 4 : null, smile: 0.5, mouth: S.mouth('dad'), lookX: 1, blinkSeed: 2 });
  person(ctx, W / 2 + lerp(110, 40, k), lerp(660, 500, k), lerp(1.25, 0.5, k), { look: 'hiroto', t: S.t, face: c === 4 ? 0 : -1, walk: c === 4 ? S.t * 4 : null, smile: 0.5, lookX: -1, blinkSeed: 1 });
};
