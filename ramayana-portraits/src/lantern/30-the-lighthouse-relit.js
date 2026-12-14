// 30. Midsummer, and Nira goes home. She carries her lantern up the stair of the lighthouse and lights the lamp
// that Ama kept for a hundred years, so that someone, someday, can find their way across the salt. Her friends watch
// from below; the beam crosses the whole sky.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['30-the-lighthouse-relit'] = {
    title: 'The Lighthouse Relit', W: 1200, H: 1800, seed: 9130, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => (y < 1150 ? 0.1 + n(x * 0.0015, y * 0.0015) * 1.2 : 0.02 + n(x * 0.003, y * 0.003) * 0.4), turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1180, ['#0a0a3a', '#2a1a6a', '#6a3a9a', '#d07aa0', '#ffd0a0']));
      K.stars(200, [0, 0, W, 800]);
      K.overlay((pen) => { for (let k = 0; k < 80; k++) { const t = k / 80; pen.dab(K.R(0, W), 100 + t * 400 + K.R(-60, 60), K.R(1.5, 3), K.pick(['#ffffff', '#ffd0ff', '#c8e0ff'])); } });
      K.fill(K.path([[0, 1180], [400, 1150], [800, 1170], [1200, 1140], [1200, 1800], [0, 1800]]), K.lin(0, 1140, 0, H, ['#fff0ff', '#d0a8e0', '#7a5aa0', '#2a1a4a']));
      K.shimmer(70, [0, 1200, W, 1800], ['#ffffff', '#ffe8a0', '#f0c8ff']);
      const lamp = K.lighthouse(600, 1250, 1100);
      for (const sd of [-1, 1]) K.fill(K.poly([[600, lamp[1] - 10], [600 + sd * 1400, lamp[1] - 260], [600 + sd * 1400, lamp[1] + 140]]), 'rgba(255,240,180,0.35)');
      K.blob(lamp[0], lamp[1], 300, '#fff0a0', 0.8);
      K.nira({ x: 600, y: lamp[1] + 60, h: 110, turn: 0 });
      K.orrin({ x: 160, y: 1700, h: 700, turn: 0.3, staff: { hand: 'R', len: 1.2, glow: '#c8f0ff', glowR: 18 }, face: { gaze: [0.4, -1], mouth: 'smile' } });
      K.tobin({ x: 920, y: 1720, h: 680, turn: -0.3, pose: { armL: [0.3, 0.1], armR: [2.5, 0.3] }, face: { gaze: [-0.3, -1], mouth: 'smile' } });
      K.sefa({ x: 1080, y: 1760, h: 640, turn: -0.35, face: { gaze: [-0.4, -1], mouth: 'smile' } });
      K.crow(1000, 1000, 50, { fly: true, dir: -1 });
    },
  };
})();
