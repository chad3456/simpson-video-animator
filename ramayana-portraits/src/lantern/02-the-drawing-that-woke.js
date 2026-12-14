// 2. In the lamp room at midnight a chalk bird lifts off Nira's page as living light. It is the first sign that she
// is a lumenwright, one of the rare people who can draw with light.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['02-the-drawing-that-woke'] = {
    title: 'The Drawing That Woke', W: 1200, H: 1800, seed: 9102, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 600, x - 620) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.6, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(620, 600, 50, 1400, ['#3a5a8a', '#1a2a5a', '#0a1030', '#05061a']));
      const win = K.ell(620, 520, 330, 330); K.fill(win, K.rad(620, 520, 0, 330, ['#2a3a8a', '#141a5a', '#0a0a30'])); K.focus(win, 0.5);
      K.stars(60, [330, 220, 910, 820]);
      { const r = 330; K.strokeRef(Array.from({ length: 41 }, (_, k) => [620 + Math.cos(k / 40 * 6.283) * r, 520 + Math.sin(k / 40 * 6.283) * r]), 26, '#5a3a2a'); K.strokeRef([[290, 520], [950, 520]], 14, '#5a3a2a'); K.strokeRef([[620, 190], [620, 850]], 14, '#5a3a2a'); }
      K.fill(K.poly([[0, 1350], [1200, 1350], [1200, 1800], [0, 1800]]), K.lin(0, 1350, 0, 1800, ['#6a3a2a', '#3a1a14', '#1a0a0a']));
      K.lightBird(780, 520, 240, K.C.glowTeal, { dir: 1 });
      K.lightTrail([[480, 1330], [560, 1100], [700, 850], [770, 620]], 4, K.C.glowTeal, { sparks: 30 });
      const n = K.nira({ x: 430, y: 2200, h: 1650, turn: 0.15, pose: { armL: [0.55, -1.1], armR: [0.6, -1.3] }, face: { eyes: 'wide', mouth: 'open', gaze: [0.4, -0.9] } });
      const by = Math.max(n.handL[1], n.handR[1]);
      const bk = K.poly([[n.handL[0] - 140, by - 30], [n.handR[0] + 140, by - 40], [n.handR[0] + 160, by + 60], [n.handL[0] - 150, by + 70]]);
      K.fill(bk, K.rad((n.handL[0] + n.handR[0]) / 2, by, 0, 260, ['#ffffff', '#e8fbff', '#a8e0f0'])); K.focus(bk, 0.95);
      K.blob((n.handL[0] + n.handR[0]) / 2, by, 320, K.C.glowTeal, 0.45);
      K.lantern(1020, 1290, 46, { lit: true });
      K.sparks(40, [300, 300, 1100, 1300], ['#ffffff', '#7af8ff', '#c8fbff']);
    },
  };
})();
