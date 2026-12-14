// 11. Sefa Morrow, proud and brilliant, sings a single long note and a thousand shards of glass rise from the gorge
// and ring together into a bridge between two towers. Nira and Tobin watch from the parapet.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['11-sefas-glass-song'] = {
    title: "Sefa's Glass Song", W: 1200, H: 1800, seed: 9111, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.4 + n(x * 0.0018, y * 0.0018) * 1.6, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#3a5ad0', '#7aa0f0', '#c8d8ff', '#a08ae0', '#3a2a6a']));
      K.mountain([[0, 900], [180, 600], [380, 820], [600, 560], [820, 780], [1000, 520], [1200, 700], [1200, 1400], [0, 1400]], ['#e0e8ff', '#9aa8e0', '#5a5aa0', '#2a2060'], 0.3);
      for (const [x, w] of [[90, 200], [1110, 200]]) { const t = K.poly([[x - w / 2, 1800], [x - w / 2, 640], [x + w / 2, 640], [x + w / 2, 1800]]); K.fill(t, K.split(x - w / 2, 0, x + w / 2, 0, ['#fff0d8', '#c8a8b8', '#6a5a8a', '#20183a'])); K.focus(t, 0.5); }
      const br = [[190, 820], [400, 760], [600, 740], [800, 760], [1010, 820]];
      K.strokeRef(br, 70, '#c8f8ff', 0.6); K.lightTrail(br, 6, '#bff4ff', { sparks: 40 });
      K.overlay((pen) => { for (let k = 0; k < 120; k++) { const t = K.rand(); const x = 190 + t * 820, y = 820 - Math.sin(t * Math.PI) * 80 + K.R(-30, 30) + (k > 70 ? K.R(80, 600) : 0); pen.line([[x, y], [x + K.R(-14, 14), y + K.R(-22, 22)]], { w: K.R(4, 10), color: K.pick(['#ffffff', '#bff4ff', '#e0d0ff', '#8af0ff']), alpha: 0.9, taper: 0.3 }); } });
      K.nira({ x: 1080, y: 640, h: 210, turn: -0.4 }); K.tobin({ x: 1150, y: 640, h: 220, turn: -0.4 });
      K.sefa({ x: 560, y: 1820, h: 1080, turn: 0.1, wind: 0.4, pose: { armL: [2.0, 0.3], armR: [2.0, 0.3] }, face: { eyes: 'closed', mouth: 'open', gaze: [0, -0.5] } });
      K.sparks(30, [200, 600, 1000, 1200], ['#ffffff', '#bff4ff']);
    },
  };
})();
