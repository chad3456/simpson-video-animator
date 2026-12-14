// 27. By her own lantern's light Nira climbs to the top of the dome and draws a sun across the bitten sky, one
// great circle of light, while her friends hold the stair below.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['27-drawing-the-sun'] = {
    title: 'Drawing the Sun', W: 1200, H: 1800, seed: 9127, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => Math.atan2(y - 520, x - 620) + Math.PI / 2 + n(x * 0.002, y * 0.002) * 0.3, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.rad(620, 520, 80, 1500, ['#fff6c8', '#ffb04a', '#c04a5a', '#3a1a5a', '#0a0a2a']));
      const ring = Array.from({ length: 49 }, (_, k) => [620 + Math.cos(k / 48 * 6.283 - 1.6) * 330, 520 + Math.sin(k / 48 * 6.283 - 1.6) * 330]);
      K.fill(K.ell(620, 520, 300, 300), K.rad(620, 520, 0, 300, ['#ffffff', '#fff4c0', 'rgba(255,210,100,0.4)']));
      K.lightTrail(ring.slice(0, 44), 9, '#ffe68a', { sparks: 60 });
      K.overlay((pen) => { for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; pen.line([[620 + Math.cos(a) * 360, 520 + Math.sin(a) * 360], [620 + Math.cos(a) * K.R(450, 600), 520 + Math.sin(a) * K.R(450, 600)]], { w: 6, color: '#fff4c0', alpha: 0.7, taper: 1 }); } });
      const dome = K.path([[0, 1800], [0, 1500], [300, 1270], [600, 1200], [900, 1270], [1200, 1500], [1200, 1800]]); K.fill(dome, K.split(0, 0, 1200, 0, ['#9af0ff', '#3aa0c8', '#1a4a8a', '#0a1a3a'])); K.focus(dome, 0.5);
      const n = K.nira({ x: 560, y: 1220, h: 520, turn: 0.2, wind: 0.6, pose: { legs: 'stride', armL: [0.5, 0.1], armR: [2.75, 0.15] }, face: { eyes: 'fierce', mouth: 'open', gaze: [0.3, -1] } });
      K.lightTrail([n.handR, [n.handR[0] + 40, n.handR[1] - 60], ring[44]], 5, '#ffe68a');
      K.lantern(n.handL[0], n.handL[1] + 10, 22, { lit: true });
      for (const [f, x] of [[K.tobin, 180], [K.sefa, 1000], [K.corvin, 1110]]) f({ x, y: 1800, h: 500, turn: x < 600 ? 0.3 : -0.3, pose: { armL: [0.3, 0.1], armR: [0.3, 0.1] }, face: { gaze: [0, -1], eyes: 'wide' } });
    },
  };
})();
