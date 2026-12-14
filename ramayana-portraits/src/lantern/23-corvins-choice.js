// 23. On the stair below, someone is waiting: Corvin Hale, who followed them all the way. He could turn back. Instead
// he holds out his hand, and the silver lantern of his old house. 'You'll need more than one light,' he says.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['23-corvins-choice'] = {
    title: "Corvin's Choice", W: 1200, H: 1800, seed: 9123, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.9, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(600, 900, 50, 1400, ['#3a4a8a', '#1a1a4a', '#0a0a22', '#030308']));
      for (let k = 0; k < 9; k++) { const y = 1800 - k * 170, x = 200 + (k % 2) * 520; K.fill(K.poly([[x - 60, y], [x + 520, y], [x + 480, y - 50], [x - 30, y - 50]]), K.lin(0, y - 50, 0, y, ['#8a7a9a', '#4a3a5a', '#1a1028'])); }
      K.wisps(20, [0, 0, 300, 1800]); K.wisps(20, [900, 0, 1200, 1800]);
      const c = K.corvin({ x: 780, y: 1500, h: 1000, turn: -0.35, pose: { armL: [1.2, 0.3], armR: [0.6, -1.2] }, face: { eyes: 'soft', mouth: 'calm', gaze: [-0.9, 0.3] } });
      K.lantern(c.handR[0], c.handR[1] - 20, 50, { color: '#c8e0ff' });
      const n = K.nira({ x: 280, y: 1800, h: 920, turn: 0.4, pose: { armL: [0.2, 0.1], armR: [1.0, 0.4] }, face: { eyes: 'wide', mouth: 'calm', gaze: [0.9, -0.4] } });
      K.lightTrail([n.handR, c.handL], 2, '#ffffff', { sparks: 12 });
    },
  };
})();
