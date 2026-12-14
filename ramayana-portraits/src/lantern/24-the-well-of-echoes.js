// 24. Down and down the Well of Echoes, where every word ever spoken at Hollowmere still sounds. Halfway, Nira hears
// a voice she knows: Ama, singing the lullaby of the lighthouse. She stops on the stair and weeps.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['24-the-well-of-echoes'] = {
    title: 'The Well of Echoes', W: 1200, H: 1800, seed: 9124, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 300, x - 600) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(600, 260, 40, 1800, ['#e8f8ff', '#5aa0d8', '#1a3a8a', '#0a1240', '#02040e']));
      K.fill(K.ell(600, 260, 150, 70), K.rad(600, 260, 0, 150, ['#ffffff', '#c8f0ff', '#8ab8ff'])); K.focus(K.ell(600, 260, 150, 70), 0.8);
      for (let k = 0; k < 14; k++) { const t = k / 14, y = 340 + t * 1460, r = 200 + t * 450, a = t * 9; const x = 600 + Math.cos(a) * r; K.fill(K.poly([[x - 70, y], [x + 70, y], [x + 60, y + 26], [x - 60, y + 26]]), '#6a5a8a'); }
      K.overlay((pen) => { for (let r = 0; r < 18; r++) { const y = 340 + r * 85, w = 210 + r * 26; pen.line([[600 - w, y], [600 - w * 0.98, y + 40]], { w: 3, color: '#3a3a6a', alpha: 0.5 }); pen.line([[600 + w, y], [600 + w * 0.98, y + 40]], { w: 3, color: '#3a3a6a', alpha: 0.5 }); } });
      const a = K.ama({ x: 830, y: 1100, h: 700, turn: -0.3, pose: { armL: [0.4, -0.3], armR: [1.2, 0.3] }, face: { eyes: 'closed', mouth: 'open' } });
      K.fill(K.ell(830, 750, 330, 460), 'rgba(200,240,255,0.35)');
      K.blob(830, 760, 420, '#bff4ff', 0.4);
      K.overlay((pen) => { for (let k = 0; k < 7; k++) { const y = 600 + k * 70; pen.line([[620, y], [560, y - 30], [500, y + 10], [440, y - 20]], { w: 3, color: '#ffffff', alpha: 0.6, taper: 1 }); } });
      K.nira({ x: 330, y: 1800, h: 1100, turn: 0.45, pose: { armL: [0.25, -1.9], armR: [0.3, 0.1] }, face: { eyes: 'down', mouth: 'sad', gaze: [0.6, 0.2] } });
      void a;
    },
  };
})();
