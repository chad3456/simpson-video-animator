// 1. Nira sketches by lamplight at the foot of the lighthouse while her grandmother Ama stands in the doorway with
// the lamp she lights every night, for ships that have not come in a hundred years.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['01-the-lighthouse-on-the-salt'] = {
    title: 'The Lighthouse on the Salt', W: 1200, H: 1800, seed: 9101, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => (y < 1150 ? 0.1 + n(x * 0.0015, y * 0.0015) * 1.2 : 0.02 + n(x * 0.003, y * 0.003) * 0.4), turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1180, ['#140a3a', '#3a1a6a', '#a04a8a', '#ff9a7a', '#ffd8a0']));
      K.stars(140, [0, 0, W, 700]);
      K.moon(180, 230, 44, '#d8d0ff');
      K.fill(K.path([[0, 1180], [300, 1150], [700, 1165], [1200, 1140], [1200, 1800], [0, 1800]]), K.lin(0, 1140, 0, H, ['#f0d8f0', '#c8a0d8', '#7a5aa0', '#2a1a4a']));
      K.shimmer(60, [0, 1200, W, 1800], ['#ffffff', '#f0c8ff', '#ffd8a0']);
      K.lighthouse(860, 1230, 1000);
      K.fill(K.poly([[815, 1230], [815, 1120], [905, 1120], [905, 1230]]), K.rad(860, 1180, 0, 90, ['#fff4c0', '#ffb84a', '#a0501a']));
      const a = K.ama({ x: 860, y: 1250, h: 520, turn: -0.4, pose: { armL: K.poses.rest, armR: [2.3, 0.4] }, face: { eyes: 'soft', mouth: 'smile', gaze: [-0.6, 0.3] } });
      K.lantern(a.handR[0], a.handR[1] - 10, 34);
      const n = K.nira({ x: 360, y: 1700, h: 900, turn: 0.35, pose: { legs: 'kneel', armL: [0.5, -1.2], armR: [0.7, -1.45] }, face: { eyes: 'down', mouth: 'smile', gaze: [0.3, 0.9] } });
      const bx = (n.handL[0] + n.handR[0]) / 2, by = Math.max(n.handL[1], n.handR[1]) + 10;
      const bk = K.poly([[bx - 120, by - 10], [bx + 110, by - 30], [bx + 130, by + 40], [bx - 110, by + 60]]);
      K.fill(bk, K.lin(0, by - 30, 0, by + 60, ['#fffaf0', '#f0e0c0'])); K.focus(bk, 0.95);
      K.overlay((pen) => { pen.line([[bx - 70, by + 20], [bx - 20, by], [bx + 30, by + 4], [bx + 70, by - 18]], { w: 3, color: '#2a6aa0', taper: 0.5 }); pen.line([[bx - 30, by + 6], [bx - 10, by - 22], [bx + 10, by + 2]], { w: 3, color: '#2a6aa0', taper: 0.5 }); });
      K.lantern(120, 1640, 38, { lit: false });
      K.petals(30, [0, 1250, W, 1800], ['#ffffff', '#f0d0ff']);
    },
  };
})();
