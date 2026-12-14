// 17. Midwinter: the whole Observatory sends a thousand paper lanterns up from the lake. For one night the three of
// them forget the shadow, and Sefa makes Nira laugh until she cries.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['17-the-festival-of-a-thousand-lanterns'] = {
    title: 'The Festival of a Thousand Lanterns', W: 1200, H: 1800, seed: 9117, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.1 + n(x * 0.0015, y * 0.0015) * 1.1, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#05061a', '#14105a', '#3a1a6a', '#14204a', '#05061a']));
      K.stars(160, [0, 0, W, 600]);
      K.observatory(600, 980, 1000, { lit: 0.8 });
      K.fill(K.poly([[0, 980], [1200, 980], [1200, 1800], [0, 1800]]), K.lin(0, 980, 0, 1800, ['#3a2a6a', '#1a1a4a', '#0a0a20']));
      K.floatLanterns(110, [0, 60, W, 1000], { size: 22 });
      K.floatLanterns(40, [0, 1000, W, 1500], { size: 12 });
      K.shimmer(140, [0, 1000, W, 1800], ['#ffc24a', '#ffe08a', '#ff8a2a']);
      K.fill(K.poly([[0, 1600], [1200, 1560], [1200, 1800], [0, 1800]]), K.lin(0, 1560, 0, 1800, ['#6a3a2a', '#3a1a14', '#140806']));
      const s = K.sefa({ x: 300, y: 1640, h: 800, turn: 0.3, pose: { armL: [0.3, 0.1], armR: [2.4, 0.3] }, face: { eyes: 'closed', mouth: 'smile' } });
      const n = K.nira({ x: 620, y: 1660, h: 860, turn: -0.1, pose: { armL: [2.5, 0.25], armR: [2.5, 0.25] }, face: { eyes: 'closed', mouth: 'smile' } });
      const t = K.tobin({ x: 930, y: 1650, h: 880, turn: -0.3, pose: { armL: [2.4, 0.3], armR: [0.3, 0.1] }, face: { eyes: 'soft', mouth: 'smile', gaze: [0, -1] } });
      for (const p of [s.handR, n.handL, n.handR, t.handL]) { K.blob(p[0], p[1] - 60, 90, '#ffb02a', 0.6); const b = K.ell(p[0], p[1] - 60, 38, 52); K.fill(b, K.rad(p[0], p[1] - 40, 0, 50, ['#ffffff', '#fff0a0', '#ffb84a'])); K.focus(b, 0.9); }
    },
  };
})();
