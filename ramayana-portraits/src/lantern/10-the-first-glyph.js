// 10. In her first lesson Nira draws a simple glyph in the air and it flares far too bright, flooding the hall with
// light. The others shield their eyes; Orrin, at the back, does not.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['10-the-first-glyph'] = {
    title: 'The First Glyph', W: 1200, H: 1800, seed: 9110, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 650, x - 640) + n(x * 0.002, y * 0.002) * 0.5, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#2a1a4a', '#4a2a5a', '#3a1a3a', '#1a0a1a']));
      for (let k = 0; k < 3; k++) { const x = 180 + k * 420; const w = K.path([[x - 110, 1100], [x - 110, 420], [x, 300], [x + 110, 420], [x + 110, 1100]]); K.fill(w, K.lin(0, 300, 0, 1100, ['#8ab0ff', '#4a6ad0', '#2a2a8a'])); K.focus(w, 0.4); }
      K.blob(640, 650, 900, '#fff6c8', 0.75);
      K.fill(K.poly([[0, 1300], [1200, 1300], [1200, 1800], [0, 1800]]), K.lin(0, 1300, 0, 1800, ['#a08aa0', '#6a4a6a', '#2a1a2a']));
      K.glyph(760, 560, 200, '#ffe68a', { points: 7 });
      K.orrin({ x: 1050, y: 1300, h: 520, turn: -0.4, staff: { hand: 'R', len: 1.2 }, face: { mouth: 'smile' } });
      K.sefa({ x: 160, y: 1720, h: 820, turn: 0.4, pose: { armL: [0.3, 0.1], armR: [2.2, 1.4] }, face: { eyes: 'closed', mouth: 'grim' } });
      K.corvin({ x: 1080, y: 1780, h: 840, turn: -0.4, pose: { armL: [2.2, 1.4], armR: [0.3, 0.1] }, face: { eyes: 'half', mouth: 'grim', gaze: [-0.5, -0.3] } });
      const n = K.nira({ x: 560, y: 1800, h: 980, turn: 0.15, pose: { armL: [0.2, 0.1], armR: [2.6, 0.2] }, wind: 0.2, face: { eyes: 'wide', mouth: 'open', gaze: [0.3, -1] } });
      K.lightTrail([n.handR, [n.handR[0] + 40, n.handR[1] - 60], [660, 680]], 5, '#ffe68a');
      K.sparks(60, [300, 300, 1000, 1000], ['#ffffff', '#fff4c0', '#ffd23a']);
    },
  };
})();
