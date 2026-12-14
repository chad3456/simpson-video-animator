// 9. Tobin Ash, a fisherman's son who stammers and hates to speak, never needs to: every crow on the mountain comes
// when he whistles. Nira finds him in the autumn courtyard and they become friends without a word.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['09-tobin-and-the-crows'] = {
    title: 'Tobin and the Crows', W: 1200, H: 1800, seed: 9109, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.6 + n(x * 0.002, y * 0.002) * 1.6, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, W, H, ['#ffe0a0', '#ffb06a', '#e06a4a', '#8a3a5a']));
      for (const [x, h] of [[100, 1300], [1100, 1250]]) K.tree(x, 1250, h, { leaves: ['#fff08a', '#ffb02a', '#e0501a', '#7a1a1a'], n: 8 });
      K.fill(K.poly([[0, 1250], [1200, 1250], [1200, 1800], [0, 1800]]), K.lin(0, 1250, 0, 1800, ['#e8c8a0', '#b08a7a', '#6a4a5a', '#2a1a2a']));
      K.overlay((pen) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) pen.line([[c * 140 + (r % 2) * 70, 1280 + r * 90], [c * 140 + (r % 2) * 70 + 120, 1280 + r * 90]], { w: 3, color: '#6a4a4a', alpha: 0.4 }); });
      K.petals(70, [0, 0, W, 1800], ['#ffb02a', '#e0501a', '#ffd23a']);
      const t = K.tobin({ x: 680, y: 1720, h: 1080, turn: -0.2, pose: { armL: [1.45, -0.1], armR: [0.3, 0.1] }, face: { eyes: 'soft', mouth: 'smile', gaze: [-0.7, -0.2] } });
      K.crow(t.handL[0], t.handL[1] + 10, 150, { dir: -1 });
      K.crow(t.hc[0] + 110, t.hc[1] + 150, 120, { dir: 1 });
      K.crow(t.handL[0] - 220, t.handL[1] - 260, 70, { fly: true, dir: 1 });
      K.crow(900, 380, 60, { fly: true, dir: -1, up: -1 }); K.crow(1040, 300, 50, { fly: true, dir: -1 });
      K.nira({ x: 230, y: 1720, h: 920, turn: 0.45, pose: { armL: [0.3, -1.4], armR: [0.3, -1.4] }, face: { eyes: 'soft', mouth: 'smile', gaze: [0.8, -0.2] } });
    },
  };
})();
