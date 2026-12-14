// 5. Dawn. Nira leaves the only home she has known, the unlit lantern in her hand, and looks back once at the
// dark lighthouse. Orrin waits a few steps ahead, saying nothing.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['05-farewell-to-the-lighthouse'] = {
    title: 'Farewell to the Lighthouse', W: 1200, H: 1800, seed: 9105, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => (y < 1050 ? 0.0 + n(x * 0.0015, y * 0.0015) * 0.8 : 0.05 + n(x * 0.003, y * 0.003) * 0.4), turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1060, ['#3a4a9a', '#8a7ac0', '#ff9aa0', '#ffc88a', '#fff0c0']));
      K.blob(900, 1040, 260, '#fff4c0', 0.9);
      K.fill(K.ell(900, 1060, 120, 120), K.rad(900, 1060, 0, 120, ['#ffffff', '#fff4c0', '#ffd88a']));
      K.fill(K.path([[0, 1060], [500, 1040], [1200, 1060], [1200, 1800], [0, 1800]]), K.lin(0, 1040, 0, H, ['#fff0e0', '#f0c8c8', '#b08ab0', '#5a4a7a']));
      K.shimmer(80, [0, 1080, W, 1800], ['#ffffff', '#ffe8d0', '#f0c8ff']);
      K.lighthouse(180, 1070, 420, { lit: false, beams: false, colors: ['#e8e0f0', '#b0a0c0', '#6a5a8a', '#2a1a4a'] });
      K.orrin({ x: 960, y: 1300, h: 420, turn: -0.5, pose: { legs: 'stand' }, staff: { hand: 'R', len: 1.2 } });
      const n = K.nira({ x: 560, y: 1720, h: 1050, turn: -0.6, pose: { legs: 'walk', armL: [0.1, 0.05], armR: [0.25, 0.1] }, wind: -0.5, face: { eyes: 'soft', mouth: 'sad', gaze: [-1, -0.1] } });
      K.lantern(n.handR[0], n.handR[1] + 30, 54, { lit: false });
      K.overlay((pen) => { for (let k = 0; k < 12; k++) { const t = k / 12; pen.dab(560 + t * 320 + (k % 2 ? 14 : -14), 1760 - t * 440, 10 * (1 - t * 0.7), '#a08ab0', 0.7); } });
    },
  };
})();
