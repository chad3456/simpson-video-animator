// 8. On their first night the new apprentices stand on the jetty and swear the Lake Oath, and one by one their
// lanterns kindle by themselves. Every lantern but Nira's. She holds it close, frightened, in the only dark place on the water.
(function () {
  RP.lantern = RP.lantern || {};
  RP.lantern['08-the-lake-oath'] = {
    title: 'The Lake Oath', W: 1200, H: 1800, seed: 9108, layers: RP.eventLayers,
    accents: ['#ffd23a', '#7af8ff', '#ff8ac0', '#ffffff', '#5ab0ff'],
    flow: (x, y, n) => 0.05 + n(x * 0.002, y * 0.002) * 0.8, turbulence: 0.6,
    draw(K) {
      const { W, H, C } = K;
      K.bg(K.lin(0, 0, 0, H, ['#04061a', '#0a1040', '#14205a', '#0a1a3a', '#040a1a']));
      K.stars(200, [0, 0, W, 800]);
      K.observatory(600, 720, 900, { lit: 0.7 });
      K.floatLanterns(40, [0, 100, W, 900], { size: 14 });
      K.fill(K.poly([[0, 1250], [1200, 1250], [1200, 1440], [0, 1440]]), K.lin(0, 1250, 0, 1440, ['#5a3a2a', '#3a2018', '#1a0a0a']));
      for (let k = 0; k < 9; k++) { if (k === 4) continue; const x = 80 + k * 130, kid = K.mage({ x, y: 1270, h: 380, female: k % 2 === 0, cloak: K.pick([C.tobinCloak, C.sefaCloak, C.orrinCloak, C.corvinCloak]), robe: C.niraRobe, hair: K.pick([C.niraHair, C.sefaHair, C.corvinHair]), short: k % 3 === 0, skin: K.pick([C.skinWarm, C.skinFair, C.skinDeep]), turn: (k - 4) * -0.08, pose: { armL: [0.2, 0.1], armR: [0.5, -0.8] } }); K.lantern(kid.handR[0], kid.handR[1] + 8, 20, { lit: true }); }
      K.fill(K.poly([[0, 1440], [1200, 1440], [1200, 1800], [0, 1800]]), K.lin(0, 1440, 0, 1800, ['#1a2a6a', '#0a1440', '#040a20']));
      K.shimmer(90, [0, 1450, W, 1800], ['#ffc24a', '#ffe08a', '#5a7ad0']);
      const n = K.nira({ x: 600, y: 1780, h: 1000, turn: 0.0, pose: { armL: [0.55, -1.35], armR: [0.55, -1.35] }, face: { eyes: 'down', mouth: 'sad', gaze: [0, 0.9] } });
      K.lantern((n.handL[0] + n.handR[0]) / 2, Math.max(n.handL[1], n.handR[1]) - 30, 62, { lit: false });
    },
  };
})();
