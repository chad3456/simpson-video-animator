// 25. In the dark dome of the Observatory, under the bitten sun, the Hollow King rises to his full height. He knows her
// name and tries to take it. Nira, very small, raises the only light she has.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['25-face-to-face-with-the-hollow-king'] = {
    title: 'Face to Face with the Hollow King', W: 1200, H: 1800, seed: 9125, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 1500, x - 360) + n(x * 0.002, y * 0.002) * 0.5, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#0a0612', '#1a0a2a', '#140a22', '#06040a']));
      const dome = K.path([[0, 1100], [0, 500], [300, 160], [600, 60], [900, 160], [1200, 500], [1200, 1100]]); K.fill(dome, K.lin(0, 0, 0, 1100, ['#1a1a3a', '#0e0a20', '#06040e'])); K.focus(dome, 0.3);
      K.fill(K.poly([[520, 70], [680, 70], [700, 500], [500, 500]]), K.lin(0, 70, 0, 500, ['#a03a2a', '#5a1a2a', '#1a0a14']));
      K.fill(K.ell(600, 230, 70, 70), '#ffc24a'); K.fill(K.ell(630, 215, 62, 62), '#0a0410');
      K.hollowKing(700, 1600, 1550, { arms: true, armsUp: true });
      K.wisps(50, [100, 300, 1200, 1700]);
      const n = K.nira({ x: 300, y: 1760, h: 620, turn: 0.4, wind: 0.6, pose: { armL: [0.3, 0.1], armR: [2.6, 0.3] }, face: { eyes: 'fierce', mouth: 'grim', gaze: [0.6, -1] } });
      K.light(n.handR[0], n.handR[1] - 20, 40, K.C.glowTeal);
      K.blob(n.handR[0], n.handR[1], 380, '#7af8ff', 0.35);
    },
  };
})();
