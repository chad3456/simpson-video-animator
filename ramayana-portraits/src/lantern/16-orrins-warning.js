// 16. By the fire in his tower Orrin tells them what lives under the lake: the Hollow King, who eats names and the
// light that goes with them, and wakes once in a thousand years. In the smoke above the fire, the shape of a crown.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['16-orrins-warning'] = {
    title: "Orrin's Warning", W: 1200, H: 1800, seed: 9116, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => -Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.9, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(600, 1250, 50, 1500, ['#ffb04a', '#a03a2a', '#3a1020', '#0a0410']));
      K.fill(K.poly([[0, 1500], [1200, 1500], [1200, 1800], [0, 1800]]), K.lin(0, 1500, 0, 1800, ['#6a3a2a', '#3a1a14', '#140806']));
      K.flame(600, 1470, 220, 420);
      K.blob(600, 1350, 420, '#ffb02a', 0.55);
      K.strokeRef([[600, 1100], [560, 900], [640, 720], [600, 520]], 160, '#4a2a3a', 0.5);
      K.overlay((pen) => { const c = [600, 560]; for (let k = 0; k < 7; k++) { const u = -90 + k * 30; pen.line([[c[0] + u, c[1]], [c[0] + u * 1.1 + K.R(-8, 8), c[1] - 70 - K.R(0, 40)]], { w: 10, color: '#1a0a1a', alpha: 0.7, taper: 1 }); } pen.line([[510, 560], [690, 560]], { w: 12, color: '#1a0a1a', alpha: 0.7, taper: 0.3 }); for (const sd of [-1, 1]) pen.dab(600 + sd * 30, 640, 8, '#ff5a1a'); });
      K.orrin({ x: 960, y: 1780, h: 1100, turn: -0.4, pose: { legs: 'kneel', armL: [0.9, 0.4], armR: [0.3, -0.6] }, face: { eyes: 'soft', mouth: 'grim', gaze: [-0.8, 0.1] }, staff: { hand: 'R', len: 1.0, ang: -1.4 } });
      K.tobin({ x: 150, y: 1800, h: 740, turn: 0.4, pose: { legs: 'kneel', armL: [0.5, -0.8], armR: [0.5, -0.8] }, face: { eyes: 'wide', mouth: 'calm', gaze: [0.6, -0.2] } });
      K.nira({ x: 320, y: 1820, h: 820, turn: 0.35, pose: { legs: 'kneel', armL: [0.4, -1.0], armR: [0.5, -1.0] }, face: { eyes: 'wide', mouth: 'grim', gaze: [0.7, -0.4] } });
      K.sefa({ x: 500, y: 1860, h: 700, turn: 0.2, pose: { legs: 'kneel', armL: [0.3, -1.2], armR: [0.3, -1.2] }, face: { eyes: 'wide', mouth: 'open', gaze: [0.4, -0.8] } });
      K.sparks(40, [450, 900, 750, 1450]);
    },
  };
})();
