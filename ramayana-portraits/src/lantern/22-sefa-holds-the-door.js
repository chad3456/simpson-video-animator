// 22. At the head of the Well the shadows come after them. Sefa sings a wall of glass across the stair and holds it
// with her voice alone. 'Go,' she tells them, without stopping the note. They go.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['22-sefa-holds-the-door'] = {
    title: 'Sefa Holds the Door', W: 1200, H: 1800, seed: 9122, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.5 + n(x * 0.002, y * 0.002) * 1.6, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#06040e', '#1a0a2a', '#2a1040', '#140a22']));
      K.wisps(60, [0, 0, W, 1000], { angle: Math.PI / 2 });
      for (let k = 0; k < 7; k++) { const x = K.R(80, 1100), y = K.R(150, 800); for (const sd of [-1, 1]) K.blob(x + sd * 14, y, 18, '#ff5a1a', 0.85); }
      const wall = K.poly([[60, 220], [1140, 220], [1140, 1150], [60, 1150]]);
      K.fill(wall, K.lin(0, 220, 1200, 1150, ['rgba(200,250,255,0.55)', 'rgba(140,220,255,0.35)', 'rgba(220,200,255,0.5)'])); K.focus(wall, 0.7);
      K.overlay((pen) => { for (let k = 0; k < 40; k++) { const x0 = K.R(60, 1140), y0 = K.R(220, 1150); pen.line([[x0, y0], [x0 + K.R(-120, 120), y0 + K.R(-120, 120)]], { w: K.R(2, 5), color: K.pick(['#ffffff', '#bff4ff', '#e0d0ff']), alpha: 0.8, taper: 0.4 }); } });
      K.fill(K.poly([[0, 1300], [1200, 1300], [1200, 1800], [0, 1800]]), K.lin(0, 1300, 0, 1800, ['#4a3a5a', '#2a1a3a', '#0a0610']));
      K.nira({ x: 1020, y: 1500, h: 380, turn: -0.5, face: { eyes: 'wide', mouth: 'sad' } }); K.tobin({ x: 1120, y: 1540, h: 400, turn: -0.5 });
      K.sefa({ x: 560, y: 1860, h: 1250, turn: 0.0, wind: -0.5, pose: { armL: [1.9, 0.4], armR: [1.9, 0.4] }, face: { eyes: 'fierce', mouth: 'open', gaze: [0, -0.2] } });
      K.sparks(50, [80, 220, 1120, 1150], ['#ffffff', '#bff4ff']);
    },
  };
})();
