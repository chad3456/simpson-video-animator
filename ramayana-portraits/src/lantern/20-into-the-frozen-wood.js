// 20. To find a way to the Well of Echoes the three of them walk into the frozen wood at night. Nira's lantern
// is still dark, so she carries a light drawn in her own palm; Tobin, silent now, keeps close.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['20-into-the-frozen-wood'] = {
    title: 'Into the Frozen Wood', W: 1200, H: 1800, seed: 9120, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.PI / 2 + 0.2 + n(x * 0.002, y * 0.002) * 0.8, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#0a1440', '#1a3a7a', '#3a6aa0', '#8ab0d0', '#d8e8f8']));
      K.stars(80, [0, 0, W, 500]);
      K.moon(900, 260, 50, '#e0f0ff');
      for (let k = 0; k < 7; k++) K.pine(K.R(0, 1200), 1100, K.R(500, 800), { colors: ['#a8d0e0', '#3a6a8a', '#14304a', '#06101e'], focus: 0.3 });
      K.fill(K.path([[0, 1100], [600, 1070], [1200, 1110], [1200, 1800], [0, 1800]]), K.lin(0, 1070, 0, H, ['#ffffff', '#d8e8ff', '#8aa8d8', '#3a4a8a']));
      for (const x of [60, 1140]) K.pine(x, 1800, 1500, { colors: ['#8ab0c8', '#2a5a7a', '#0a2a3a', '#040e18'] });
      const n = K.nira({ x: 600, y: 1680, h: 900, turn: 0.05, wind: -0.2, pose: { legs: 'walk', armL: [0.2, 0.1], armR: [0.9, -1.5] }, face: { eyes: 'soft', mouth: 'grim', gaze: [0, 0.2] } });
      K.light(n.handR[0], n.handR[1] - 30, 40, K.C.glowTeal);
      K.blob(n.handR[0], n.handR[1], 600, '#8af8ff', 0.25);
      K.sefa({ x: 330, y: 1580, h: 720, turn: 0.3, pose: { legs: 'walk' }, face: { eyes: 'soft', mouth: 'calm' } });
      K.tobin({ x: 880, y: 1600, h: 760, turn: -0.3, pose: { legs: 'walk' }, face: { eyes: 'down', mouth: 'calm' } });
      K.overlay((pen) => { for (let k = 0; k < 200; k++) pen.dab(K.R(0, W), K.R(0, H), K.R(1.5, 4), '#ffffff', 0.9); });
    },
  };
})();
