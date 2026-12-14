// 13. Showing off, Sefa sings the bridge too far, and it shatters under her. Nira throws herself flat on the edge
// and catches her wrist, and Tobin's crows seize her cloak. After that day the three of them are never apart.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['13-the-glass-bridge-breaks'] = {
    title: 'The Glass Bridge Breaks', W: 1200, H: 1800, seed: 9113, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.8, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#1a2a6a', '#3a5ab0', '#8ab0f0', '#3a3a8a', '#0a0a2a']));
      
      K.fill(K.poly([[0, 760], [760, 740], [740, 1800], [0, 1800]]), K.split(0, 0, 760, 0, ['#fff0d8', '#c8a8b8', '#6a5a8a', '#20183a']));
K.fill(K.poly([[0, 720], [780, 700], [780, 780], [0, 800]]), K.lin(0, 520, 0, 660, ['#e8d0c0', '#8a6a7a', '#3a2a4a']));
      const n = K.nira({ x: 560, y: 720, h: 640, turn: 0.4, rot: 0.55, wind: 0.3, pose: { legs: 'kneel', armL: [0.6, 0.3], armR: [0.25, 0.0] }, face: { eyes: 'fierce', mouth: 'open', gaze: [0.6, 0.9] } });
      const s = K.sefa({ x: 900, y: 1820, h: 860, turn: -0.2, wind: -0.7, pose: { armL: [0.4, 0.2], armR: [2.85, 0.05] }, face: { eyes: 'wide', mouth: 'open', gaze: [0, -1] } });
      K.lightTrail([n.handR, s.handR], 5, K.C.glowTeal, { sparks: 10 });
      K.tobin({ x: 200, y: 740, h: 520, turn: 0.4, pose: { armL: [0.3, 0.1], armR: [2.6, 0.2] }, face: { mouth: 'open', eyes: 'wide' } });
      K.crow(760, 1160, 90, { fly: true, dir: -1 }); K.crow(380, 1240, 80, { fly: true, dir: 1, up: -1 }); K.crow(820, 980, 70, { fly: true, dir: -1, up: -1 });
      K.overlay((pen) => { for (let k = 0; k < 160; k++) { const x = K.R(0, W), y = K.R(700, 1800); pen.line([[x, y], [x + K.R(-18, 18), y + K.R(-26, 26)]], { w: K.R(3, 9), color: K.pick(['#ffffff', '#bff4ff', '#e0d0ff', '#8af0ff']), alpha: 0.85, taper: 0.3 }); } });
    },
  };
})();
