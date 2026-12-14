// 6. They cross the cloud sea to the mountains on a little sky skiff. Nira at the bow, wind in her hair, laughs
// for the first time since Ama died; Orrin holds the tiller.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['06-the-sky-skiff'] = {
    title: 'The Sky Skiff', W: 1200, H: 1800, seed: 9106, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.05 + n(x * 0.0012, y * 0.0012) * 1.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#2a3aa0', '#6a7ae0', '#ffa0c0', '#ffc88a', '#ffe0b0']));
      K.blob(250, 700, 300, '#fff4c0', 0.85);
      for (let k = 0; k < 9; k++) { const y = 900 + k * 110, x = K.R(-100, 1100); K.fill(K.patch(x, y, K.R(260, 420), K.R(60, 110), 0), K.lin(0, y - 100, 0, y + 100, ['#ffffff', '#ffe0f0', '#d0a0d0', '#8a6aa0'])); }
      K.fill(K.path([[0, 1300], [300, 1260], [600, 1300], [900, 1250], [1200, 1290], [1200, 1800], [0, 1800]]), K.lin(0, 1250, 0, 1800, ['#fff4ff', '#f0c8e8', '#b08ac8', '#6a5aa0']));
      K.mountain([[700, 1000], [880, 720], [960, 760], [1080, 600], [1200, 700], [1200, 1000]], ['#c8d8ff', '#8a9ae0', '#4a4aa0', '#2a1a5a'], 0.3);
      K.skiff(600, 1320, 1000);
      K.orrin({ x: 260, y: 1250, h: 560, turn: 0.3, pose: { armL: [0.5, 0.4], armR: [0.3, 0.2] } });
      K.nira({ x: 820, y: 1260, h: 680, turn: 0.4, wind: 0.8, pose: { legs: 'stride', armL: [1.6, 0.2], armR: [0.5, 0.3] }, face: { eyes: 'soft', mouth: 'smile', gaze: [0.7, -0.2] } });
      K.crow(1000, 400, 40, { fly: true, dir: -1 }); K.crow(1080, 470, 30, { fly: true, dir: -1, up: -1 });
    },
  };
})();
