// 21. In a clearing deep in the wood a white stag made of starlight waits for them. Nira holds out her hand and it
// bows its head to her palm: it will lead them to the Well.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['21-the-white-stag'] = {
    title: 'The White Stag', W: 1200, H: 1800, seed: 9121, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.3 + n(x * 0.002, y * 0.002) * 1.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(760, 900, 50, 1500, ['#3a6aa8', '#1a3a7a', '#0a1a4a', '#040a1e']));
      K.stars(100, [0, 0, W, 600]);
      for (const [x, h] of [[40, 1300], [250, 900], [1000, 950], [1180, 1300]]) K.pine(x, 1300, h, { colors: ['#a8d0e0', '#3a6a8a', '#14304a', '#06101e'] });
      K.fill(K.path([[0, 1300], [600, 1260], [1200, 1300], [1200, 1800], [0, 1800]]), K.lin(0, 1260, 0, H, ['#a8c0e8', '#6a88c0', '#3a4a8a', '#141a40']));
      K.stag(820, 1480, 560, { dir: -1 });
      const n = K.nira({ x: 330, y: 1720, h: 960, turn: 0.45, pose: { armL: [0.2, 0.1], armR: [1.45, 0.15] }, face: { eyes: 'soft', mouth: 'smile', gaze: [0.9, -0.1] } });
      K.light(n.handR[0] + 10, n.handR[1] - 10, 22, '#c8f0ff', { rays: 6 });
      K.sefa({ x: 120, y: 1520, h: 520, turn: 0.4, face: { eyes: 'wide', mouth: 'open' } });
      K.tobin({ x: 1100, y: 1560, h: 540, turn: -0.4, face: { eyes: 'wide' } });
      K.overlay((pen) => { for (let k = 0; k < 120; k++) pen.dab(K.R(0, W), K.R(0, H), K.R(1.5, 3.5), '#ffffff', 0.85); });
    },
  };
})();
