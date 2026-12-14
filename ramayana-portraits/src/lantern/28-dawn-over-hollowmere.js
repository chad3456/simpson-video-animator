// 28. The bite closes; the sun is whole. The Hollow King comes apart into a storm of black crows that scatter over
// the mountains, and the lake turns gold. The four of them watch from the terrace, Corvin among them now.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['28-dawn-over-hollowmere'] = {
    title: 'Dawn over Hollowmere', W: 1200, H: 1800, seed: 9128, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.05 + n(x * 0.0015, y * 0.0015) * 1.0, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1100, ['#3a6ad0', '#8ab0f0', '#ffd0a0', '#ffb06a', '#fff0c0']));
      K.blob(600, 950, 400, '#fff8d0', 0.9); K.fill(K.ell(600, 950, 120, 120), K.rad(600, 950, 0, 120, ['#ffffff', '#fff8d0', '#ffe08a']));
      K.mountain([[0, 1100], [0, 780], [200, 700], [400, 860], [600, 820], [820, 900], [1000, 680], [1200, 760], [1200, 1100]], ['#c8a0d0', '#8a6aa0', '#4a3a6a', '#1a1030'], 0.3);
      for (let k = 0; k < 40; k++) K.crow(K.R(100, 1100), K.R(80, 700), K.R(18, 44), { fly: true, dir: K.rand() < 0.5 ? 1 : -1, up: K.rand() < 0.5 ? 1 : -1 });
      K.fill(K.poly([[0, 1100], [1200, 1100], [1200, 1800], [0, 1800]]), K.lin(0, 1100, 0, 1800, ['#fff0b0', '#ffc24a', '#e07a3a', '#6a2a3a']));
      K.shimmer(160, [0, 1110, W, 1500], ['#ffffff', '#fff4c0', '#ffd23a']);
      K.observatory(1000, 1220, 520, { lit: 0.2 });
      K.fill(K.poly([[0, 1560], [1200, 1520], [1200, 1800], [0, 1800]]), K.lin(0, 1520, 0, 1800, ['#a06a5a', '#5a3a3a', '#1a0a14']));
      const xs = [170, 420, 700, 960];
      [K.corvin, K.nira, K.tobin, K.sefa].forEach((f, k) => f({ x: xs[k], y: 1700, h: k === 1 ? 760 : 700, turn: (k - 1.5) * -0.1, wind: 0.3, pose: k === 1 ? { armL: [0.3, 0.1], armR: [0.5, -1.4] } : { armL: [0.25, 0.1], armR: [0.25, 0.1] }, face: { eyes: 'soft', mouth: 'smile', gaze: [0, -0.4] } }));
      K.lantern(xs[1] + 60, 1260, 30, { lit: true });
    },
  };
})();
