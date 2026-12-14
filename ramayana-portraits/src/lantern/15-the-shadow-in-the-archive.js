// 15. Alone among the shelves, Nira sees it for the first time at the end of the aisle: a tall shape of shadow
// with a crown of thorns and two ember eyes. Every star-jar near it has gone dark.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['15-the-shadow-in-the-archive'] = {
    title: 'The Shadow in the Archive', W: 1200, H: 1800, seed: 9115, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 700, x - 600) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.4, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(600, 700, 30, 1300, ['#2a1a4a', '#140a2a', '#06040e', '#020206']));
      for (const [x0, x1] of [[0, 380], [820, 1200]]) { const sh = K.poly([[x0, 0], [x1, 0], [x1 === 380 ? 520 : x1, 1800], [x0 === 820 ? 680 : x0, 1800]]); void sh; }
      for (let r = 0; r < 14; r++) { const y = 80 + r * 130; for (const side of [-1, 1]) { const xin = 600 + side * (170 + (y - 700) * 0.12), xout = side < 0 ? 0 : 1200; K.strokeRef([[xin, y], [xout, y + (y - 700) * 0.15]], 10, '#3a2014'); for (let c = 0; c < 4; c++) { const t = (c + 0.5) / 4, x = xin + (xout - xin) * t, yy = y - 40 + (y - 700) * 0.15 * t; const lit = Math.abs(x - 600) > 280; const col = lit ? K.pick(['#fff6c8', '#bff4ff', '#ffd0f0']) : '#1a1a2a'; if (lit) K.blob(x, yy, 46, col, 0.45); const j = K.ell(x, yy, 16 + t * 10, 26 + t * 14); K.fill(j, lit ? K.rad(x, yy, 0, 30, ['#ffffff', col]) : '#141420'); K.focus(j, 0.6); } } }
      K.hollowKing(600, 1150, 900, { arms: true });
      K.wisps(30, [350, 300, 850, 1100]);
      const n = K.nira({ x: 600, y: 2150, h: 1350, turn: -0.05, pose: { armL: [0.3, 0.1], armR: [0.3, 0.1] }, face: { eyes: 'wide', mouth: 'open', gaze: [0, -0.3] } });
      K.lantern(n.handR[0] + 30, n.handR[1] - 60, 60, { lit: false });
    },
  };
})();
