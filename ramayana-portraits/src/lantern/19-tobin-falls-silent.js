// 19. The shadow comes for Tobin in the courtyard and takes his voice, the voice he was always ashamed of, and
// his name goes dark with it. Nira holds him while the crows wheel and scream above them.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['19-tobin-falls-silent'] = {
    title: 'Tobin Falls Silent', W: 1200, H: 1800, seed: 9119, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.3 + n(x * 0.002, y * 0.002) * 1.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#3a3a5a', '#5a4a6a', '#2a1a3a', '#0a0610']));
      K.wisps(40, [0, 0, W, 900], { colors: ['#140a22', '#2a1040', '#3a2a4a'] });
      for (let k = 0; k < 14; k++) K.crow(K.R(60, 1140), K.R(80, 700), K.R(40, 90), { fly: true, dir: K.rand() < 0.5 ? 1 : -1, up: K.rand() < 0.5 ? 1 : -1 });
      K.fill(K.poly([[0, 1300], [1200, 1300], [1200, 1800], [0, 1800]]), K.lin(0, 1300, 0, 1800, ['#8a7a8a', '#5a4a5a', '#2a1a2a', '#0a060a']));
      K.tobin({ x: 820, y: 1880, h: 1000, rot: -0.3, tilt: -0.35, turn: -0.3, pose: { legs: 'kneel', armL: [0.1, 0.0], armR: [0.15, 0.1] }, face: { eyes: 'closed', mouth: 'calm' } });
      const n = K.nira({ x: 470, y: 1860, h: 1080, turn: 0.35, tilt: 0.12, pose: { legs: 'kneel', armL: [0.6, 0.4], armR: [1.2, 0.7] }, face: { eyes: 'down', mouth: 'sad', gaze: [0.5, 0.8] } });
      K.overlay((pen) => { const c = n.hc ? [n.hc[0], n.hc[1]] : [560, 960]; for (let k = 0; k < 3; k++) pen.line([[c[0] + 18 + k * 4, c[1]], [c[0] + 20 + k * 4, c[1] + 40]], { w: 5, color: '#c8f0ff', taper: 1 }); });
      K.strokeRef([[700, 960], [800, 800], [760, 620], [860, 420]], 26, '#140a22', 0.85); K.flowStroke([[700, 960], [800, 800], [760, 620], [860, 420]], 40);
      K.sefa({ x: 180, y: 1680, h: 760, turn: 0.4, pose: { legs: 'kneel', armL: [0.5, -1.6], armR: [0.5, -1.6] }, face: { eyes: 'wide', mouth: 'open', gaze: [0.7, 0.3] } });
      void n;
    },
  };
})();
