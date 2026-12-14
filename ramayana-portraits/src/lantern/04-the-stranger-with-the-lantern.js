// 4. The night after the burial an old man walks out of the dark across the salt, his staff lit like a small star:
// Orrin Thale, star-cartographer of Hollowmere. Nira waits in the doorway of the dark lighthouse.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['04-the-stranger-with-the-lantern'] = {
    title: 'The Stranger with the Lantern', W: 1200, H: 1800, seed: 9104, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => (y < 1100 ? 0.05 + n(x * 0.0015, y * 0.0015) * 0.9 : 0.0 + n(x * 0.003, y * 0.003) * 0.3), turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1100, ['#04061a', '#0a1240', '#1a2a6a', '#3a4a8a']));
      K.stars(260, [0, 0, W, 1000], { max: 3.8 });
      K.overlay((pen) => { for (let k = 0; k < 70; k++) { const t = k / 70; pen.dab(100 + t * 1000 + K.R(-40, 40), 120 + Math.sin(t * 3) * 80 + t * 250 + K.R(-40, 40), K.R(1.5, 3.5), K.pick(['#c8d8ff', '#ffffff', '#ffc8f0'])); } });
      K.fill(K.path([[0, 1100], [600, 1080], [1200, 1100], [1200, 1800], [0, 1800]]), K.lin(0, 1080, 0, H, ['#8a9ad0', '#4a5a9a', '#2a2a5a', '#0a0a20']));
      K.lighthouse(200, 1110, 640, { lit: false, beams: false });
      K.fill(K.poly([[170, 1110], [170, 1040], [230, 1040], [230, 1110]]), K.rad(200, 1080, 0, 60, ['#ffe8a0', '#ffb04a', '#8a4a1a']));
      K.nira({ x: 200, y: 1112, h: 150, turn: 0.4 });
      const o = K.orrin({ x: 720, y: 1700, h: 1180, turn: -0.15, pose: { legs: 'walk', armL: [0.15, 0.1], armR: [0.55, -1.3] }, staff: { hand: 'R', len: 1.3, ang: -1.5, glow: '#c8f0ff', glowR: 34 }, wind: -0.4, face: { eyes: 'soft', mouth: 'calm', gaze: [-0.3, 0.1] } });
      K.blob(o.staffTop[0], o.staffTop[1], 500, '#8ac8ff', 0.3);
      K.overlay((pen) => { for (let k = 0; k < 10; k++) pen.dab(720 + K.R(-260, 260), 1720 + K.R(-20, 40), K.R(10, 20), '#2a2a5a', 0.6); });
    },
  };
})();
