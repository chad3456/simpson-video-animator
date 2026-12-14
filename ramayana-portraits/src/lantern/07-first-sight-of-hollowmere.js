// 7. Over the last ridge: the Observatory of Hollowmere, towers and domes on a forest of stilts above a mirror
// lake, every window lit. Nira stands at the edge with her dark lantern.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['07-first-sight-of-hollowmere'] = {
    title: 'First Sight of Hollowmere', W: 1200, H: 1800, seed: 9107, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => (y > 1150 ? 0.0 + n(x * 0.003, y * 0.003) * 0.25 : 0.1 + n(x * 0.0015, y * 0.0015) * 1.3), turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, 1150, ['#1a1a6a', '#4a3aa0', '#c06aa0', '#ffa07a', '#ffd8a0']));
      K.stars(80, [0, 0, W, 450]);
      K.mountain([[0, 1150], [0, 700], [200, 560], [380, 760], [560, 620], [760, 800], [980, 540], [1200, 700], [1200, 1150]], ['#9aa0e0', '#5a5aa0', '#2a2a6a', '#140a3a'], 0.3);
      K.fill(K.poly([[0, 1150], [1200, 1150], [1200, 1800], [0, 1800]]), K.lin(0, 1150, 0, 1800, ['#ffc8a0', '#c06aa0', '#4a3aa0', '#1a1a5a']));
      K.observatory(640, 1150, 880);
      K.fill(K.poly([[200, 1160], [1080, 1160], [1060, 1420], [220, 1420]]), K.lin(0, 1160, 0, 1420, ['rgba(255,200,120,0.35)', 'rgba(120,80,200,0)']));
      K.shimmer(120, [180, 1160, 1100, 1500], ['#ffe08a', '#ffc24a', '#fff4c0', '#c8a0ff']);
      K.fill(K.path([[0, 1800], [0, 1500], [300, 1470], [600, 1560], [700, 1800]]), K.lin(0, 1470, 0, 1800, ['#3a2a5a', '#1a1030', '#0a0618']));
      const n = K.nira({ x: 300, y: 1560, h: 560, turn: 0.55, pose: { armL: [0.2, 0.1], armR: [0.3, 0.1] }, wind: 0.3, face: { eyes: 'wide', mouth: 'open', gaze: [0.9, -0.3] } });
      K.lantern(n.handR[0], n.handR[1] + 18, 30, { lit: false });
      K.orrin({ x: 110, y: 1530, h: 600, turn: 0.4, staff: { hand: 'R', len: 1.2 } });
    },
  };
})();
