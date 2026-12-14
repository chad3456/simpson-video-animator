// 18. At noon on midsummer's day a black bite appears in the sun and does not pass. The apprentices crowd the
// terrace in the strange copper light; Orrin, beside Nira, knows exactly what it means.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['18-the-bitten-sun'] = {
    title: 'The Bitten Sun', W: 1200, H: 1800, seed: 9118, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 420, x - 640) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(640, 420, 60, 1600, ['#fff0c0', '#ff9a4a', '#a03a2a', '#3a1020', '#0a0410']));
      K.fill(K.ell(640, 420, 170, 170), K.rad(640, 420, 0, 170, ['#ffffff', '#fff4c0', '#ffc24a']));
      K.fill(K.ell(720, 380, 150, 150), '#0a0410'); K.focus(K.ell(640, 420, 180, 180), 1);
      K.wisps(18, [500, 260, 900, 620]);
      K.overlay((pen) => { for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; pen.line([[640 + Math.cos(a) * 190, 420 + Math.sin(a) * 190], [640 + Math.cos(a) * 280, 420 + Math.sin(a) * 280]], { w: 4, color: '#fff4c0', alpha: 0.6, taper: 1 }); } });
      K.fill(K.poly([[0, 1200], [1200, 1200], [1200, 1800], [0, 1800]]), K.lin(0, 1200, 0, 1800, ['#c87a5a', '#7a3a3a', '#3a1a2a', '#140810']));
      K.strokeRef([[0, 1230], [1200, 1230]], 24, '#3a1a1a');
      for (let k = 0; k < 10; k++) K.mage({ x: 60 + k * 120, y: 1230, h: 300, female: k % 2 === 1, cloak: K.pick([C.tobinCloak, C.sefaCloak, C.orrinCloak, C.corvinCloak, C.niraCloak]), robe: C.niraRobe, short: k % 2 === 0, hair: K.pick([C.niraHair, C.corvinHair, C.sefaHair]), skin: K.pick([C.skinWarm, C.skinFair, C.skinDeep]), pose: { armL: [0.2, 0.1], armR: k % 3 === 0 ? [2.6, 0.2] : [0.2, 0.1] }, face: { gaze: [0, -1] } });
      K.orrin({ x: 880, y: 1800, h: 1080, turn: -0.2, pose: { armL: [0.2, 0.1], armR: [0.4, -0.5] }, face: { eyes: 'soft', mouth: 'grim', gaze: [-0.4, -0.9] }, staff: { hand: 'R', len: 1.1 } });
      K.nira({ x: 360, y: 1800, h: 1000, turn: 0.25, pose: { armL: [0.25, 0.1], armR: [2.4, 0.3] }, face: { eyes: 'wide', mouth: 'open', gaze: [0.5, -1] } });
    },
  };
})();
