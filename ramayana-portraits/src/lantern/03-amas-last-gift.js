// 3. Ama, frail now, gives Nira the brass lantern that has never been lit. 'It will light,' she says, 'when you
// know what you are for.' Moonlight through the window, one candle.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['03-amas-last-gift'] = {
    title: "Ama's Last Gift", W: 1200, H: 1800, seed: 9103, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.3 + n(x * 0.002, y * 0.002) * 1.2, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, W, H, ['#1a1a4a', '#2a2060', '#4a2a5a', '#2a1020']));
      const win = K.poly([[760, 160], [1100, 160], [1100, 820], [760, 820]]); K.fill(win, K.lin(760, 160, 1100, 820, ['#8ab0ff', '#3a4aa0', '#1a1a5a'])); K.focus(win, 0.5);
      K.moon(960, 330, 60, '#e0e8ff');
      K.fill(K.poly([[760, 820], [1100, 820], [700, 1800], [200, 1800]]), 'rgba(160,190,255,0.22)');
      K.strokeRef([[760, 160], [1100, 160], [1100, 820], [760, 820], [760, 160]], 20, '#3a2a3a'); K.strokeRef([[930, 160], [930, 820]], 12, '#3a2a3a'); K.strokeRef([[760, 490], [1100, 490]], 12, '#3a2a3a');
      K.fill(K.poly([[0, 1450], [1200, 1400], [1200, 1800], [0, 1800]]), K.lin(0, 1400, 0, 1800, ['#7a4a4a', '#4a2a3a', '#1a0a1a']));
      const a = K.ama({ x: 790, y: 1650, h: 1000, turn: -0.45, tilt: -0.08, pose: { legs: 'kneel', armL: [0.9, 0.5], armR: [0.95, 0.35] }, face: { eyes: 'soft', mouth: 'smile', gaze: [-0.9, 0.2] } });
      const n = K.nira({ x: 330, y: 1700, h: 980, turn: 0.45, pose: { legs: 'kneel', armL: [0.9, 0.55], armR: [1.0, 0.4] }, face: { eyes: 'soft', mouth: 'sad', gaze: [0.9, 0.3] } });
      const lx = (a.handL[0] + n.handR[0]) / 2, ly = Math.min(a.handL[1], n.handR[1]) - 10;
      K.lantern(lx, ly - 20, 60, { lit: false });
      K.altar(1080, 1560, 26);
      K.overlay((pen) => { pen.dab(n.headF ? n.headF.T(0.35, 0.35)[0] : 0, n.headF ? n.headF.T(0.35, 0.35)[1] : 0, 6, '#c8f0ff'); });
    },
  };
})();
