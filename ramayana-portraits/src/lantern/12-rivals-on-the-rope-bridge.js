// 12. Corvin Hale, heir of an old house, blocks Nira on the rope bridge above the gorge and tells her a girl from
// a salt flat has no business at Hollowmere. She does not step back.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['12-rivals-on-the-rope-bridge'] = {
    title: 'Rivals on the Rope Bridge', W: 1200, H: 1800, seed: 9112, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.1 + n(x * 0.0015, y * 0.0015) * 1.2, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#8ab0e0', '#c8d8f0', '#f0e0d0', '#a09ab0', '#4a4a6a']));
      K.mountain([[0, 1000], [150, 500], [300, 760], [0, 1800]], ['#9aa0c0', '#5a6090', '#2a2a50', '#10102a'], 0.4);
      K.mountain([[1200, 1000], [1050, 440], [900, 780], [1200, 1800]], ['#9aa0c0', '#5a6090', '#2a2a50', '#10102a'], 0.4);
      for (let k = 0; k < 6; k++) K.fill(K.patch(K.R(200, 1000), K.R(1300, 1700), K.R(200, 400), K.R(50, 90), 0), 'rgba(255,255,255,0.6)');
      const by = (x) => 1260 + Math.sin((x / W) * Math.PI) * 70;
      K.overlay((pen) => {
        pen.line(Array.from({ length: 13 }, (_, k) => [k * 100, by(k * 100)]), { w: 14, color: '#6a4a2a', taper: 0 });
        pen.line(Array.from({ length: 13 }, (_, k) => [k * 100, by(k * 100) - 300 + Math.sin(k / 12 * Math.PI) * 50]), { w: 6, color: '#8a6a3a', taper: 0 });
      });
      K.strokeRef(Array.from({ length: 13 }, (_, k) => [k * 100, by(k * 100) + 10]), 30, '#5a3a1a');
      const n = K.nira({ x: 330, y: by(330) - 10, h: 880, turn: 0.4, wind: 0.6, pose: { armL: [0.3, 0.1], armR: [0.35, 0.05] }, face: { eyes: 'fierce', mouth: 'grim', gaze: [0.9, -0.1] } });
      K.corvin({ x: 860, y: by(860) - 10, h: 960, turn: -0.4, wind: 0.6, pose: { armL: [0.6, -1.6], armR: [0.6, -1.6] }, face: { eyes: 'half', mouth: 'grim', gaze: [-0.9, 0.1] } });
      K.lantern(n.handR[0], n.handR[1] + 18, 36, { lit: false });
    },
  };
})();
