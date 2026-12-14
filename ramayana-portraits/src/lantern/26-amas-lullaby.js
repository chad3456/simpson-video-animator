// 26. With nothing left to draw with, Nira sings Ama's lullaby, the one from the Well. The shadow falters, and the
// brass lantern in her hands, dark all her life, lights at last.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['26-amas-lullaby'] = {
    title: "Ama's Lullaby", W: 1200, H: 1800, seed: 9126, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 1250, x - 600) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(600, 1250, 60, 1500, ['#fff0b0', '#ffb04a', '#a03a5a', '#2a0a3a', '#06040e']));
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 - 1.2, r = K.R(420, 620); K.glyph(600 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.9, K.R(55, 95), K.pick(['#ffe68a', '#bff4ff', '#ffd0f0']), { points: K.pick([5, 6, 7]), rot: K.R(0, 3) }); }
      const n = K.nira({ x: 600, y: 2400, h: 2100, turn: 0.05, tilt: -0.08, pose: { armL: [0.5, -1.5], armR: [0.5, -1.5] }, face: { eyes: 'closed', mouth: 'open' } });
      K.lantern(600, 1360, 110, { lit: true });
      K.blob(600, 1450, 700, '#ffd86a', 0.5);
      K.sparks(60, [200, 300, 1000, 1500], ['#ffffff', '#fff4c0', '#ffd23a']);
      void n;
    },
  };
})();
