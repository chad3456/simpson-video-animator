// 29. In the infirmary the next morning Tobin opens his eyes, and the first word of his new voice, without a stammer,
// is her name: 'Nira.' She laughs and cries at once; Sefa throws her arms around both of them.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['29-tobin-speaks-her-name'] = {
    title: 'Tobin Speaks Her Name', W: 1200, H: 1800, seed: 9129, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.7 + n(x * 0.002, y * 0.002) * 1.2, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, W, H, ['#fff8e0', '#ffe0b0', '#f0b0a0', '#a06a8a']));
      const win = K.path([[700, 900], [700, 300], [900, 160], [1100, 300], [1100, 900]]); K.fill(win, K.lin(0, 160, 0, 900, ['#ffffff', '#fff4c0', '#ffd88a'])); K.focus(win, 0.4);
      K.fill(K.poly([[700, 900], [1100, 900], [800, 1800], [100, 1800]]), 'rgba(255,250,220,0.35)');
      K.crow(780, 900, 70, { dir: -1 }); K.crow(900, 900, 60, { dir: -1 }); K.crow(1020, 900, 66, { dir: 1 });
      K.fill(K.poly([[0, 1500], [1200, 1500], [1200, 1800], [0, 1800]]), K.lin(0, 1500, 0, 1800, ['#ffffff', '#e0e0f0', '#a0a0c0']));
      K.sefa({ x: 580, y: 1620, h: 1000, turn: 0.0, tilt: 0.1, pose: { armL: [0.7, 0.6], armR: [0.7, 0.6] }, face: { eyes: 'closed', mouth: 'smile' } });
const t = K.tobin({ x: 760, y: 1900, h: 1150, turn: -0.35, pose: { legs: 'kneel', armL: [0.9, 0.6], armR: [0.3, 0.1] }, face: { eyes: 'soft', mouth: 'open', gaze: [-0.9, 0] } });
      const n = K.nira({ x: 380, y: 1900, h: 1150, turn: 0.4, tilt: 0.1, pose: { legs: 'kneel', armL: [0.3, 0.1], armR: [1.1, 0.6] }, face: { eyes: 'closed', mouth: 'smile' } });
            K.overlay((pen) => { for (const [x, y] of [[n.hc[0] + 16, n.hc[1] + 10], [n.hc[0] - 20, n.hc[1] + 14]]) pen.line([[x, y], [x + 2, y + 34]], { w: 5, color: '#c8f0ff', taper: 1 }); });
      void t;
    },
  };
})();
