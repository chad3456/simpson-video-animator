// 14. After curfew the three friends climb into the Library of Sleeping Stars, where every fallen star is kept
// asleep in a jar, shelf above shelf into the dark. Tobin holds the lantern; Sefa is already on the ladder.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['14-the-library-of-sleeping-stars'] = {
    title: 'The Library of Sleeping Stars', W: 1200, H: 1800, seed: 9114, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.6, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#05061a', '#0a1030', '#1a1a4a', '#2a1a3a']));
      for (const x0 of [0, 860]) { const sh = K.poly([[x0, 0], [x0 + 340, 0], [x0 + 340, 1800], [x0, 1800]]); K.fill(sh, K.split(x0, 0, x0 + 340, 0, ['#8a5a3a', '#5a3a2a', '#2a1a14', '#100806'])); K.focus(sh, 0.4); K.flow(sh, Math.PI / 2); }
      for (let r = 0; r < 12; r++) for (const x0 of [0, 860]) { const y = 120 + r * 140; K.strokeRef([[x0, y], [x0 + 340, y]], 14, '#2a140a'); for (let c = 0; c < 4; c++) { const x = x0 + 50 + c * 80, col = K.pick(['#fff6c8', '#bff4ff', '#ffd0f0', '#c8d8ff']); K.blob(x, y - 45, 50, col, 0.55); const j = K.ell(x, y - 42, 20, 32); K.fill(j, K.rad(x, y - 45, 0, 30, ['#ffffff', col, 'rgba(255,255,255,0.3)'])); K.focus(j, 0.7); } }
      K.fill(K.poly([[340, 1500], [860, 1500], [860, 1800], [340, 1800]]), K.lin(0, 1500, 0, 1800, ['#4a2a3a', '#2a1420', '#0a0408']));
      K.overlay((pen) => { pen.line([[700, 1500], [760, 380]], { w: 12, color: '#8a5a2a', taper: 0 }); pen.line([[800, 1500], [860, 380]], { w: 12, color: '#8a5a2a', taper: 0 }); for (let k = 0; k < 12; k++) { const t = k / 12; pen.line([[700 + t * 60, 1500 - t * 1120], [800 + t * 60, 1500 - t * 1120]], { w: 8, color: '#8a5a2a', taper: 0 }); } });
      K.sefa({ x: 800, y: 900, h: 420, turn: -0.3, pose: { armL: [2.6, 0.2], armR: [0.5, 0.1] }, face: { eyes: 'wide', mouth: 'smile', gaze: [0.6, -0.8] } });
      const t = K.tobin({ x: 560, y: 1760, h: 700, turn: 0.2, pose: { armL: [0.2, 0.1], armR: [1.3, 0.7] }, face: { eyes: 'wide', mouth: 'open', gaze: [0.2, -1] } });
      K.lantern(t.handR[0], t.handR[1] - 10, 36);
      K.nira({ x: 380, y: 1780, h: 760, turn: 0.35, pose: { armL: [0.3, 0.1], armR: [0.4, 0.1] }, face: { eyes: 'wide', mouth: 'smile', gaze: [0.4, -1] } });
      K.stars(90, [340, 0, 860, 1400]);
    },
  };
})();
