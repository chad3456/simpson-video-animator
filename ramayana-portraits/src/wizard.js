/*
 * The Lantern of Hollowmere — kit for an original wizard tale, on top of the figure kit.
 * Robed and cloaked figures (hood or hair), the cast's palettes, lanterns, staffs, drawn-light glyphs and trails,
 * a lighthouse, the stilted Observatory, snowy pines, crows, the white stag and the Hollow King.
 */
(function (global) {
  'use strict';
  const RP = global.RP;
  const baseMakeKit = RP.makeKit;

  RP.makeKit = function (env) {
    const K = baseMakeKit(env);

    // ---- palettes (light side → shadow)
    K.C = {
      skinFair: ['#ffe0b8', '#f4a878', '#b05a6a', '#4a1a4a'],
      skinWarm: ['#ffd0a0', '#e89060', '#a04a5a', '#3a1440'],
      skinDeep: ['#e8a878', '#b06a40', '#6a2a3a', '#2a0a2a'],
      skinOld: ['#fff0d8', '#e8b898', '#a06a7a', '#40203a'],
      niraCloak: ['#8af4e8', '#1ab4b4', '#0a6a80', '#06283a'],
      niraRobe: ['#fff0c0', '#e8c070', '#b07a3a', '#4a2a1a'],
      niraHair: ['#6a3a2a', '#3a1a14', '#200a0a', '#0e0406'],
      tobinCloak: ['#ffa070', '#e0502a', '#902018', '#3a0a10'],
      tobinRobe: ['#f0e0b0', '#c0a070', '#7a5a3a', '#2a1a10'],
      tobinHair: ['#3a2a3a', '#1a0e1a', '#0a060a', '#040204'],
      sefaCloak: ['#d8a0ff', '#9a4ae0', '#5a1a9a', '#24083a'],
      sefaRobe: ['#fff4f0', '#e8c8d8', '#a07aa0', '#3a2440'],
      sefaHair: ['#ff9a4a', '#d0501a', '#8a2a10', '#3a0a06'],
      orrinCloak: ['#d8e4ff', '#8aa0d0', '#4a5a90', '#1a1a40'],
      orrinRobe: ['#f0f0ff', '#b0b8d8', '#6a6a9a', '#24203a'],
      corvinCloak: ['#8a8aa0', '#3a3a50', '#16162a', '#06060e'],
      corvinRobe: ['#f0f4ff', '#c0c8e0', '#7a80a0', '#2a2a40'],
      corvinHair: ['#fff8d0', '#f0d890', '#b09a5a', '#4a3a1a'],
      amaShawl: ['#e8a0c8', '#b04a8a', '#6a1a5a', '#2a0a2a'],
      amaRobe: ['#f0d8c0', '#b08a7a', '#6a4a4a', '#2a1a1a'],
      white: ['#ffffff', '#e8f0ff', '#a8b8e0', '#5a6aa0'],
      light: '#fff6c8', lightCore: '#ffffff', glowGold: '#ffc84a', glowTeal: '#7af8ff',
    };

    // the figure's own frame, to place cloaks and sleeves exactly where the body is
    const frame = (o) => {
      const h = o.h, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
      const dv = (o.pose && o.pose.legs === 'kneel') ? 0.2 : 0;
      return (u, v) => { v += dv; return [o.x + (u * cr - v * sr) * h, o.y + (u * sr + v * cr) * h]; };
    };

    /*
     * A robed figure with a cloak. o: everything K.figure takes, plus
     *   cloak[4], robe[4], hood (bool), hair[4], short (bool), wind (-1..1 sideways billow), hem (0 ground, -0.2 shorter),
     *   staff: { len, ang, glow }, lantern: 'L'|'R' (lit unless lanternDark), light: 'L'|'R' (a drawn light in the hand).
     */
    K.mage = (o) => {
      const T = frame(o), h = o.h;
      const cl = o.cloak || K.C.niraCloak, robe = o.robe || K.C.niraRobe;
      const wind = o.wind || 0, legs = (o.pose && o.pose.legs) || 'stand';
      const hem = legs === 'sit' ? -0.3 : legs === 'kneel' ? -0.22 : (o.hem || 0);
      const F = o.female, sh = F ? 0.105 : 0.125;
      // cloak behind the body
      if (o.cloak !== null) {
        const flare = legs === 'stride' || legs === 'walk' ? 0.03 : 0.0;
        const back = K.path([T(-sh - 0.01, -0.84), T(sh + 0.01, -0.84), T(sh + 0.04 + flare + Math.max(0, wind) * 0.25, (hem - 0.84) / 2),
          T(sh + 0.05 + flare + Math.max(0, wind) * 0.4, hem - 0.01 + Math.abs(wind) * -0.06), T(wind * 0.2, hem + 0.01),
          T(-sh - 0.05 - flare + Math.min(0, wind) * 0.4, hem - 0.01 - Math.abs(wind) * 0.06), T(-sh - 0.04 - flare + Math.min(0, wind) * 0.25, (hem - 0.84) / 2)]);
        K.fill(back, K.split(...T(-0.3, -0.5), ...T(0.3, -0.5), cl));
        K.fill(back, K.lin(...T(0, -0.85), ...T(0, hem), ['rgba(0,0,0,0)', RP.css(RP.hex(cl[3]), 0.45)]));
        K.focus(back, 0.55);
        K.flow(back, Math.PI / 2 + (o.rot || 0) + wind * 0.3);
        K.overlay((pen) => {
          for (let k = 0; k < 6; k++) {
            const u = -sh - 0.06 + k * (2 * sh + 0.12) / 5;
            pen.line([T(u * 0.7, -0.8), T(u * 0.9 + wind * 0.05, (hem - 0.84) / 2), T(u * 1.05 + wind * 0.12, hem - 0.03)], { w: 0.008 * h, color: k % 2 ? cl[3] : cl[1], alpha: 0.45, taper: 1 });
          }
        });
      }
      const fig = K.figure(Object.assign({}, o, {
        skin: o.skin || K.C.skinWarm, long: true, plain: true, earrings: false, top: robe, cloth: robe, sleeves: true,
        head: o.head || (o.hood ? 'veil' : o.short ? 'short' : 'long'), veil: cl, veilBorder: cl[3],
        hairColors: o.hair || K.C.niraHair, border: o.border || cl[2],
      }));
      // full sleeves over the arms
      const pose = o.pose || {};
      const sleeve = (side, ang) => {
        const sA = (ang && ang[0]) || 0.12, eA = (ang && ang[1]) || 0.05;
        const shp = [side * sh * 0.92, -0.8];
        const a1 = sA * side, a2 = (sA + eA) * side;
        const el = [shp[0] + Math.sin(a1) * 0.19, shp[1] + Math.cos(a1) * 0.19];
        const wr = [el[0] + Math.sin(a2) * 0.14, el[1] + Math.cos(a2) * 0.14];
        const g = K.split(...T(-0.25, -0.6), ...T(0.25, -0.6), o.sleeveCloak === false ? robe : cl);
        for (const [a, b, w0, w1] of [[shp, el, 0.064, 0.05], [el, wr, 0.05, 0.064]]) { const p = K.limbPath(T(...a), T(...b), w0 * h, w1 * h); K.fill(p, g); K.focus(p, 0.75); K.flowStroke([T(...a), T(...b)], w0 * h); }
        if (h < 1200) K.overlay((pen) => { for (const [a, b, w] of [[shp, el, 0.026], [el, wr, 0.028]]) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; for (const sd of [-1, 1]) pen.line([T(a[0] - dy / d * w * sd, a[1] + dx / d * w * sd), T(b[0] - dy / d * w * sd, b[1] + dx / d * w * sd)], { w: 0.005 * h, color: cl[3], alpha: 0.55, taper: 0.8 }); } });
        K.overlay((pen) => pen.line([T(wr[0] - Math.cos(a2) * 0.035, wr[1] + Math.sin(a2) * 0.035), T(wr[0] + Math.cos(a2) * 0.035, wr[1] - Math.sin(a2) * 0.035)], { w: 0.01 * h, color: cl[2], taper: 0 }));
      };
      if (o.sleeves !== false) { sleeve(-1, pose.armL); sleeve(1, pose.armR); }
      // cloak edges falling over the shoulders in front, and a clasp
      if (o.cloak !== null) {
        for (const sd of [-1, 1]) {
          const lap = K.path([T(sd * 0.04, -0.85), T(sd * (sh + 0.02), -0.83), T(sd * (sh + 0.035), -0.7), T(sd * (sh + 0.01 + (sd * wind > 0 ? 0.05 : 0)), (hem - 0.6) / 2), T(sd * (sh - 0.035), hem + 0.005), T(sd * (sh - 0.04), -0.66), T(sd * 0.06, -0.8)]);
          K.fill(lap, K.split(...T(-0.25, -0.5), ...T(0.25, -0.5), cl)); K.focus(lap, 0.6); K.flow(lap, Math.PI / 2 + (o.rot || 0));
        }
        K.overlay((pen) => { const c = T(0, -0.835); pen.dab(c[0], c[1], 0.016 * h, '#ffd25a'); pen.dab(c[0] - 0.004 * h, c[1] - 0.004 * h, 0.006 * h, '#fff8e0'); });
      }
      // props
      if (o.staff) {
        const s = o.staff, hand = s.hand === 'L' ? fig.handL : fig.handR;
        const len = (s.len || 1.15) * h, a = s.ang == null ? -1.62 : s.ang;
        const top = [hand[0] + Math.cos(a) * len * 0.62, hand[1] + Math.sin(a) * len * 0.62], bot = [hand[0] - Math.cos(a) * len * 0.38, hand[1] - Math.sin(a) * len * 0.38];
        K.strokeRef([bot, top], 0.018 * h, '#5a3a1a'); K.focus(K.limbPath(bot, top, 0.022 * h, 0.022 * h), 0.85);
        K.overlay((pen) => { pen.line([bot, top], { w: 0.016 * h, color: '#6a4220', taper: 0.1 }); pen.line([bot, top], { w: 0.005 * h, color: '#c89a5a', alpha: 0.6, taper: 0.4 }); });
        if (s.glow) K.light(top[0], top[1], s.glowR || 0.08 * h, s.glow);
        fig.staffTop = top;
      }
      if (o.lantern) {
        const hand = o.lantern === 'L' ? fig.handL : fig.handR;
        fig.lantern = K.lantern(hand[0], hand[1] + 0.07 * h, 0.06 * h, { lit: !o.lanternDark, color: o.lanternColor });
      }
      if (o.light) {
        const hand = o.light === 'L' ? fig.handL : fig.handR;
        K.light(hand[0], hand[1] - 0.02 * h, o.lightR || 0.07 * h, o.lightColor || K.C.glowTeal);
      }
      return fig;
    };

    // a point of drawn light: glow in the reference, a bright core and rays on top
    K.light = (x, y, r, color, o) => {
      o = o || {};
      K.blob(x, y, r * 4, color, 0.55);
      K.blob(x, y, r * 1.6, '#ffffff', 0.9);
      K.focus(K.ell(x, y, r * 1.5, r * 1.5), 0.95);
      K.overlay((pen) => {
        pen.dab(x, y, r * 0.55, '#ffffff');
        const n = o.rays == null ? 10 : o.rays;
        for (let k = 0; k < n; k++) { const a = K.R(0, Math.PI * 2), l = r * K.R(1.2, 2.6); pen.line([[x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { w: Math.max(1.5, r * 0.12), color: K.pick(['#ffffff', color]), alpha: 0.8, taper: 1 }); }
      });
    };
    // a line drawn in light through the air
    K.lightTrail = (pts, w, color, o) => {
      o = o || {};
      K.strokeRef(pts, w * 5, color, 0.35);
      K.strokeRef(pts, w * 2.2, color, 0.8);
      K.strokeRef(pts, w, '#ffffff');
      K.flowStroke(pts, w * 4);
      const p = new Path2D(); const d = RP.sampleCurve(pts, 20); for (let i = 0; i < d.length - 1; i++) p.addPath(K.limbPath(d[i], d[i + 1], w * 3, w * 3));
      K.focus(p, 0.9);
      K.overlay((pen) => {
        pen.line(pts, { w: w * 0.9, color: '#ffffff', taper: o.taper == null ? 0.6 : o.taper });
        if (o.sparks !== false) for (let k = 0; k < (o.sparks || 14); k++) { const q = d[(K.rand() * d.length) | 0]; pen.dab(q[0] + K.R(-w * 4, w * 4), q[1] + K.R(-w * 4, w * 4), K.R(1.5, 3.5), K.pick(['#ffffff', color])); }
      });
    };
    // a glyph: concentric rings, a star polygon and tick marks, drawn in light
    K.glyph = (x, y, r, color, o) => {
      o = o || {};
      K.blob(x, y, r * 1.8, color, 0.4);
      K.focus(K.ell(x, y, r * 1.2, r * 1.2), 0.9);
      const n = o.points || 6, rot = o.rot || 0;
      K.overlay((pen) => {
        const ring = (rr) => Array.from({ length: 33 }, (_, k) => [x + Math.cos(k / 32 * Math.PI * 2) * rr, y + Math.sin(k / 32 * Math.PI * 2) * rr * (o.squash || 1)]);
        pen.line(ring(r), { w: Math.max(2, r * 0.05), color: '#ffffff', taper: 0 });
        pen.line(ring(r * 0.78), { w: Math.max(1.5, r * 0.025), color, taper: 0 });
        const star = []; for (let k = 0; k <= n; k++) { const a = rot + (k * 2 % n) / n * Math.PI * 2 * (n % 2 ? 1 : 1); star.push([x + Math.cos(rot + k * Math.PI * 2 * 2 / n) * r * 0.74, y + Math.sin(rot + k * Math.PI * 2 * 2 / n) * r * 0.74 * (o.squash || 1)]); }
        pen.line(star, { w: Math.max(1.5, r * 0.03), color: '#ffffff', alpha: 0.9, taper: 0 });
        for (let k = 0; k < 24; k++) { const a = rot + k / 24 * Math.PI * 2; pen.line([[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82 * (o.squash || 1)], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94 * (o.squash || 1)]], { w: Math.max(1.2, r * 0.02), color, taper: 0 }); }
        pen.dab(x, y, r * 0.1, '#ffffff');
      });
    };
    // a bird drawn in light (open wings)
    K.lightBird = (x, y, s, color, o) => {
      o = o || {}; const d = o.dir || 1, up = o.up == null ? 1 : o.up;
      const P = (u, v) => [x + u * s * d, y + v * s];
      K.blob(x, y, s * 1.6, color, 0.45);
      const wingL = [P(0, 0), P(-0.35, -0.3 * up), P(-0.75, -0.55 * up), P(-1.1, -0.45 * up)];
      const wingR = [P(0.05, 0), P(0.3, -0.38 * up), P(0.6, -0.7 * up), P(0.85, -0.8 * up)];
      const body = [P(-0.45, 0.12), P(0, 0.02), P(0.35, -0.04), P(0.5, -0.1)];
      for (const pts of [wingL, wingR, body]) K.lightTrail(pts, s * 0.045, color, { sparks: 6 });
      K.overlay((pen) => {
        for (let k = 0; k < 5; k++) { pen.line([P(-0.15 - k * 0.18, -0.12 * up - k * 0.09 * up), P(-0.3 - k * 0.18, 0.05 - k * 0.04 * up)], { w: s * 0.025, color: '#ffffff', alpha: 0.8, taper: 1 }); pen.line([P(0.12 + k * 0.14, -0.15 * up - k * 0.13 * up), P(0.05 + k * 0.17, 0.02 - k * 0.1 * up)], { w: s * 0.025, color: '#ffffff', alpha: 0.8, taper: 1 }); }
        pen.line([P(-0.45, 0.12), P(-0.7, 0.25), P(-0.62, 0.1)], { w: s * 0.03, color: '#ffffff', taper: 0.5 });
      });
    };
    // a brass lantern; lit gives a warm glow
    K.lantern = (x, y, s, o) => {
      o = o || {};
      const col = o.color || K.C.glowGold;
      if (o.lit !== false) { K.blob(x, y + s * 0.6, s * 6, col, 0.5); K.blob(x, y + s * 0.6, s * 2, '#fff4c0', 0.95); }
      const glass = K.poly([[x - s * 0.5, y + s * 0.2], [x + s * 0.5, y + s * 0.2], [x + s * 0.42, y + s * 1.2], [x - s * 0.42, y + s * 1.2]]);
      K.fill(glass, o.lit !== false ? K.rad(x, y + s * 0.7, 0, s * 0.8, ['#ffffff', '#fff0a0', col]) : K.lin(x - s, 0, x + s, 0, ['#5a6a7a', '#2a3a4a', '#10141a']));
      K.focus(glass, 0.95);
      K.overlay((pen) => {
        pen.line([[x, y - s * 0.35], [x, y - s * 0.05]], { w: s * 0.08, color: '#6a4a1a', taper: 0 });
        pen.line([[x - s * 0.3, y - s * 0.05], [x, y - s * 0.4], [x + s * 0.3, y - s * 0.05]], { w: s * 0.06, color: '#b08a3a', taper: 0 });
        pen.line([[x - s * 0.62, y + s * 0.2], [x + s * 0.62, y + s * 0.2]], { w: s * 0.14, color: '#c89a3a', taper: 0 });
        pen.line([[x - s * 0.5, y + s * 1.25], [x + s * 0.5, y + s * 1.25]], { w: s * 0.16, color: '#8a6420', taper: 0 });
        for (const u of [-0.46, 0, 0.46]) pen.line([[x + u * s, y + s * 0.22], [x + u * s * 0.9, y + s * 1.2]], { w: s * 0.05, color: '#7a5418', taper: 0 });
        if (o.lit !== false) pen.dab(x, y + s * 0.72, s * 0.2, '#ffffff');
      });
      return [x, y + s * 0.7];
    };
    // stars in a region
    K.stars = (n, region, o) => {
      o = o || {};
      K.overlay((pen) => {
        for (let k = 0; k < n; k++) {
          const x = K.R(region[0], region[2]), y = K.R(region[1], region[3]), r = K.R(1, o.max || 3.4);
          pen.dab(x, y, r, K.pick(o.colors || ['#ffffff', '#fff4c8', '#c8e0ff']));
          if (r > 2.8) { pen.line([[x - r * 3, y], [x + r * 3, y]], { w: 1.2, color: '#ffffff', alpha: 0.6 }); pen.line([[x, y - r * 3], [x, y + r * 3]], { w: 1.2, color: '#ffffff', alpha: 0.6 }); }
        }
      });
    };
    // a lighthouse on a rocky base
    K.lighthouse = (x, base, h, o) => {
      o = o || {};
      const w0 = h * 0.17, w1 = h * 0.11;
      const rock = K.patch(x, base, h * 0.32, h * 0.08, 0); K.fill(rock, K.split(x - h * 0.3, 0, x + h * 0.3, 0, ['#d8c8b0', '#9a8070', '#5a4040', '#20141a'])); K.focus(rock, 0.4);
      const tower = K.poly([[x - w0, base], [x - w1, base - h * 0.78], [x + w1, base - h * 0.78], [x + w0, base]]);
      K.fill(tower, K.split(x - w0, 0, x + w0, 0, o.colors || ['#fff8ec', '#e8d8c8', '#9a8a9a', '#3a2a4a'])); K.focus(tower, 0.6);
      K.flow(tower, Math.PI / 2);
      for (let k = 0; k < 3; k++) {
        const y0 = base - h * (0.12 + k * 0.24), y1 = y0 - h * 0.1, f = (yy) => w0 + (w1 - w0) * (base - yy) / (h * 0.78);
        K.fill(K.poly([[x - f(y0), y0], [x - f(y1), y1], [x + f(y1), y1], [x + f(y0), y0]]), K.split(x - w0, 0, x + w0, 0, ['#ff8a7a', '#d03a3a', '#801a2a', '#300a1a']));
      }
      const gal = K.poly([[x - w1 * 1.4, base - h * 0.78], [x + w1 * 1.4, base - h * 0.78], [x + w1 * 1.4, base - h * 0.81], [x - w1 * 1.4, base - h * 0.81]]); K.fill(gal, '#2a1a2a');
      const lamp = K.poly([[x - w1 * 0.8, base - h * 0.81], [x + w1 * 0.8, base - h * 0.81], [x + w1 * 0.8, base - h * 0.92], [x - w1 * 0.8, base - h * 0.92]]);
      const lit = o.lit !== false;
      K.fill(lamp, lit ? K.rad(x, base - h * 0.865, 0, w1, ['#ffffff', '#fff0a0', '#ffc24a']) : '#2a3040'); K.focus(lamp, 0.9);
      const cap = K.poly([[x - w1, base - h * 0.92], [x, base - h * 1.0], [x + w1, base - h * 0.92]]); K.fill(cap, K.split(x - w1, 0, x + w1, 0, ['#ff8a7a', '#c03a3a', '#6a1a2a', '#200a1a'])); K.focus(cap, 0.7);
      if (lit) {
        K.blob(x, base - h * 0.865, h * 0.25, '#ffd86a', 0.8);
        if (o.beams !== false) for (const sd of [-1, 1]) K.fill(K.poly([[x, base - h * 0.875], [x + sd * h * 2.2, base - h * 1.05], [x + sd * h * 2.2, base - h * 0.7]]), 'rgba(255,240,180,0.38)');
      }
      K.overlay((pen) => {
        pen.line([[x - w1 * 1.45, base - h * 0.79], [x + w1 * 1.45, base - h * 0.79]], { w: h * 0.008, color: '#1a0a1a', taper: 0 });
        for (let k = -3; k <= 3; k++) pen.line([[x + k * w1 * 0.45, base - h * 0.79], [x + k * w1 * 0.45, base - h * 0.815]], { w: h * 0.004, color: '#1a0a1a', taper: 0 });
        pen.dab(x - w1 * 0.25, base - h * 0.45, h * 0.015, lit ? '#ffcf6a' : '#1a1a2a');
        if (lit) pen.dab(x, base - h * 0.865, h * 0.03, '#ffffff');
      });
      return [x, base - h * 0.865];
    };
    // the Observatory of Hollowmere: towers and domes on stilts over the lake
    K.observatory = (x, base, w, o) => {
      o = o || {};
      const stone = o.colors || ['#fff0d8', '#c8a8b8', '#6a5a8a', '#20183a'];
      const roof = o.roof || ['#9af0ff', '#3aa0c8', '#1a4a8a', '#0a1a3a'];
      // stilts
      K.overlay((pen) => { for (let k = 0; k < 16; k++) { const sx = x - w * 0.5 + k * w / 15; pen.line([[sx, base - w * 0.06], [sx + K.R(-3, 3), base + w * 0.08]], { w: w * 0.008, color: '#2a1a2a', taper: 0 }); } });
      const deck = K.poly([[x - w * 0.55, base - w * 0.04], [x + w * 0.55, base - w * 0.04], [x + w * 0.52, base - w * 0.07], [x - w * 0.52, base - w * 0.07]]); K.fill(deck, '#3a2a3a');
      const towers = o.towers || [[-0.38, 0.08, 0.38], [-0.22, 0.1, 0.55], [0, 0.17, 0.48], [0.2, 0.09, 0.72], [0.38, 0.08, 0.42]];
      const tops = [];
      for (const [u, tw, th] of towers) {
        const cx = x + u * w, hw = tw * w / 2, top = base - w * 0.07 - th * w;
        const body = K.poly([[cx - hw, base - w * 0.07], [cx - hw, top], [cx + hw, top], [cx + hw, base - w * 0.07]]);
        K.fill(body, K.split(cx - hw, 0, cx + hw, 0, stone)); K.focus(body, 0.5); K.flow(body, Math.PI / 2);
        let cap;
        if (tw > 0.14) cap = K.ell(cx, top, hw * 1.05, hw * 0.9);
        else cap = K.poly([[cx - hw * 1.2, top], [cx, top - hw * 3.2], [cx + hw * 1.2, top]]);
        K.fill(cap, K.split(cx - hw, 0, cx + hw, 0, roof)); K.focus(cap, 0.6);
        tops.push([cx, top]);
        K.overlay((pen) => {
          for (let r = 0; r < Math.floor(th * 9); r++) for (let c = -1; c <= 1; c++) if (K.rand() < (o.lit == null ? 0.55 : o.lit)) pen.dab(cx + c * hw * 0.5, top + w * 0.04 + r * w * 0.05, w * 0.007, K.pick(['#ffe08a', '#ffc24a', '#fff4c0']));
        });
      }
      // the great dome's telescope slit
      const big = tops[2];
      if (big && o.slit !== false) K.overlay((pen) => pen.line([[big[0] - w * 0.01, big[1] - w * 0.07], [big[0] + w * 0.05, big[1] - w * 0.02]], { w: w * 0.012, color: '#fff0b0', taper: 0 }));
      return tops;
    };
    // reflection band: a mirrored, darker copy of shapes is too costly; paint shimmering streaks instead
    K.shimmer = (n, region, cols) => {
      K.overlay((pen) => { for (let k = 0; k < n; k++) { const x = K.R(region[0], region[2]), y = K.R(region[1], region[3]), l = K.R(10, 50); pen.line([[x - l, y], [x + l, y]], { w: K.R(2, 4), color: K.pick(cols), alpha: 0.7, taper: 1 }); } });
    };
    // snowy pine
    K.pine = (x, base, h, o) => {
      o = o || {};
      const c = o.colors || ['#c8f0e8', '#3a8a8a', '#0a3a4a', '#04141e'];
      const trunk = K.limbPath([x, base], [x, base - h * 0.2], h * 0.05, h * 0.04); K.fill(trunk, '#2a1a1a');
      for (let k = 0; k < 5; k++) {
        const y0 = base - h * (0.12 + k * 0.18), wd = h * (0.34 - k * 0.06);
        const tier = K.poly([[x - wd, y0], [x, y0 - h * 0.3], [x + wd, y0]]);
        K.fill(tier, K.split(x - wd, 0, x + wd, 0, c)); K.focus(tier, o.focus || 0.4);
        if (o.snow !== false) K.strokeRef([[x - wd * 0.85, y0 - h * 0.015], [x - wd * 0.3, y0 - h * 0.07], [x, y0 - h * 0.03], [x + wd * 0.5, y0 - h * 0.06], [x + wd * 0.85, y0 - h * 0.015]], h * 0.03, '#f4fbff', 0.9);
      }
    };
    // crow, perched or flying
    K.crow = (x, y, s, o) => {
      o = o || {}; const d = o.dir || 1;
      const P = (u, v) => [x + u * s * d, y + v * s];
      const ink = '#140c1e';
      if (o.fly) {
        const up = o.up == null ? 1 : o.up;
        const p = K.path([P(-1.0, -0.3 * up), P(-0.45, -0.25 * up), P(-0.1, 0), P(0.2, -0.05), P(0.55, -0.35 * up), P(1.0, -0.4 * up), P(0.4, 0.05), P(0.3, 0.12), P(-0.1, 0.15), P(-0.4, 0.05)]);
        K.fill(p, ink); K.focus(p, 0.9);
        K.overlay((pen) => { pen.line([P(-0.15, 0.08), P(-0.45, 0.2)], { w: s * 0.12, color: ink, taper: 0.5 }); pen.dab(...P(0.38, 0.0), s * 0.05, '#e0e8ff'); });
        return;
      }
      const body = K.ell(...P(0, -0.35), s * 0.32, s * 0.22, -0.4 * d); K.fill(body, ink); K.focus(body, 0.9);
      const head = K.ell(...P(0.28, -0.58), s * 0.15, s * 0.14); K.fill(head, ink);
      const tail = K.poly([P(-0.25, -0.25), P(-0.62, -0.05), P(-0.55, 0.02), P(-0.2, -0.18)]); K.fill(tail, ink);
      K.overlay((pen) => {
        pen.line([P(0.4, -0.6), P(0.6, -0.55)], { w: s * 0.07, color: '#2a2030', taper: 1 });
        pen.dab(...P(0.32, -0.62), s * 0.035, '#f0f4ff');
        pen.line([P(-0.25, -0.42), P(0.1, -0.3)], { w: s * 0.04, color: '#5a4a8a', alpha: 0.7, taper: 1 });
        pen.line([P(0, -0.15), P(0, 0.02)], { w: s * 0.03, color: '#2a2030' }); pen.line([P(0.08, -0.15), P(0.1, 0.02)], { w: s * 0.03, color: '#2a2030' });
      });
    };
    // the white stag of starlight
    K.stag = (x, y, L, o) => {
      o = o || {};
      K.blob(x, y - L * 0.7, L * 1.3, '#bfe8ff', 0.45);
      K.deer(x, y, L, { dir: o.dir || 1, plain: true, colors: ['#ffffff', '#e8f4ff', '#a8c8f0', '#5a7ab0'] });
      const d = o.dir || 1, P = (u, v) => [x + u * L * d, y + v * L];
      K.overlay((pen) => {
        for (const sd of [-1, 1]) {
          const base = P(0.44, -1.04);
          const tine = (pts) => pen.line(pts.map(([u, v]) => P(u, v)), { w: L * 0.016, color: '#f4fbff', taper: 0.6 });
          tine([[0.44, -1.04], [0.38 + sd * 0.08, -1.22], [0.3 + sd * 0.18, -1.38], [0.26 + sd * 0.24, -1.55]]);
          tine([[0.38 + sd * 0.08, -1.22], [0.46 + sd * 0.12, -1.34]]);
          tine([[0.3 + sd * 0.18, -1.38], [0.4 + sd * 0.22, -1.5]]);
          tine([[0.33 + sd * 0.14, -1.3], [0.2 + sd * 0.12, -1.42]]);
          void base;
        }
        for (let k = 0; k < 30; k++) { const q = P(K.R(-0.4, 0.6), K.R(-1.5, -0.1)); pen.dab(q[0], q[1], K.R(1.5, 3.5), K.pick(['#ffffff', '#c8f0ff'])); }
      });
    };
    // the Hollow King: a tall shape of shadow with a crown of thorns and ember eyes
    K.hollowKing = (x, y, h, o) => {
      o = o || {};
      const P = (u, v) => [x + u * h, y - v * h];
      K.blob(x, y - h * 0.6, h * 0.9, o.aura || '#3a0a4a', 0.6);
      const pts = [P(-0.42, 0), P(-0.3, 0.3), P(-0.36, 0.55), P(-0.2, 0.78), P(-0.1, 0.86), P(-0.12, 0.98), P(-0.08, 1.08), P(-0.03, 0.99), P(0, 1.12), P(0.03, 0.99), P(0.08, 1.08), P(0.12, 0.98), P(0.1, 0.86), P(0.2, 0.78), P(0.36, 0.55), P(0.3, 0.3), P(0.42, 0)];
      const body = K.poly(pts);
      K.fill(body, K.lin(...P(0, 1), ...P(0, 0), ['#0a0612', '#140a22', '#1a0a2a', 'rgba(20,10,40,0.3)']));
      K.focus(body, 0.8); K.flow(body, Math.PI / 2);
      if (o.arms) for (const sd of [-1, 1]) { const a = K.limbPath(P(sd * 0.18, 0.74), P(sd * 0.55, o.armsUp ? 0.95 : 0.5), h * 0.06, h * 0.02); K.fill(a, '#0e0818'); K.focus(a, 0.8); }
      K.overlay((pen) => {
        for (let k = 0; k < 40; k++) { const u = K.R(-0.42, 0.42), v = K.R(0, 0.5); pen.line([P(u, v), P(u + K.R(-0.12, 0.12), v - K.R(0.05, 0.2))], { w: h * K.R(0.006, 0.02), color: K.pick(['#0a0612', '#2a1040', '#1a0a2a']), alpha: 0.7, taper: 1 }); }
        for (const sd of [-1, 1]) { const e = P(sd * 0.04, 0.9); pen.dab(e[0], e[1], h * 0.014, o.eyes || '#ff5a1a'); pen.dab(e[0], e[1], h * 0.006, '#fff0a0'); }
        for (let k = 0; k < 7; k++) { const u = -0.11 + k * 0.037; pen.line([P(u, 0.98), P(u + K.R(-0.02, 0.02), 1.06 + K.R(0, 0.06))], { w: h * 0.008, color: '#2a1040', taper: 1 }); }
      });
      for (const sd of [-1, 1]) K.blob(...P(sd * 0.04, 0.9), h * 0.04, o.eyes || '#ff5a1a', 0.9);
    };
    // drifting shadow tendrils
    K.wisps = (n, region, o) => {
      o = o || {};
      for (let k = 0; k < n; k++) {
        const x = K.R(region[0], region[2]), y = K.R(region[1], region[3]), l = K.R(80, 260), a = o.angle == null ? K.R(-0.6, 0.6) - Math.PI / 2 : o.angle + K.R(-0.5, 0.5);
        const pts = [[x, y], [x + Math.cos(a) * l * 0.4 + K.R(-30, 30), y + Math.sin(a) * l * 0.4], [x + Math.cos(a) * l, y + Math.sin(a) * l]];
        K.strokeRef(pts, K.R(10, 34), K.pick(o.colors || ['#140a22', '#2a1040', '#0a0612']), 0.75);
        K.flowStroke(pts, 40);
      }
    };
    // a sailing skiff
    K.skiff = (x, y, w, o) => {
      o = o || {};
      const hull = K.path([[x - w * 0.5, y - w * 0.08], [x + w * 0.55, y - w * 0.1], [x + w * 0.35, y + w * 0.06], [x - w * 0.35, y + w * 0.06]]);
      K.fill(hull, K.split(x - w / 2, 0, x + w / 2, 0, ['#e0a070', '#a05a3a', '#5a2a1a', '#200a0a'])); K.focus(hull, 0.75);
      const sail = K.path([[x - w * 0.02, y - w * 0.12], [x + w * 0.02, y - w * 0.95], [x + w * 0.42, y - w * 0.18]]);
      K.fill(sail, K.split(x, 0, x + w * 0.4, 0, o.sail || ['#ffffff', '#f0e8d0', '#c0b0a0', '#6a5a5a'])); K.focus(sail, 0.6);
      K.overlay((pen) => { pen.line([[x, y - w * 0.08], [x + w * 0.02, y - w * 1.0]], { w: w * 0.015, color: '#3a2010', taper: 0 }); pen.line([[x - w * 0.48, y - w * 0.075], [x + w * 0.53, y - w * 0.095]], { w: w * 0.012, color: '#ffd88a', taper: 0 }); });
      return [x, y];
    };
    // paper lanterns floating up
    K.floatLanterns = (n, region, o) => {
      o = o || {};
      for (let k = 0; k < n; k++) {
        const x = K.R(region[0], region[2]), y = K.R(region[1], region[3]);
        const s = (o.size || 18) * (0.4 + 0.6 * (y - region[1]) / (region[3] - region[1] + 1)) * K.R(0.8, 1.2);
        K.blob(x, y, s * 3, K.pick(o.colors || ['#ffb02a', '#ff8a2a', '#ffd25a']), 0.5);
        const b = K.ell(x, y, s * 0.7, s); K.fill(b, K.rad(x, y + s * 0.3, 0, s, ['#ffffff', '#fff0a0', '#ffb84a'])); K.focus(b, 0.85);
      }
    };
    // the cast
    const C = K.C;
    const cast = {
      nira: { female: true, cloak: C.niraCloak, robe: C.niraRobe, hair: C.niraHair, skin: C.skinWarm, hairLen: 1.9 },
      tobin: { cloak: C.tobinCloak, robe: C.tobinRobe, hair: C.tobinHair, skin: C.skinDeep, short: true },
      sefa: { female: true, cloak: C.sefaCloak, robe: C.sefaRobe, hair: C.sefaHair, skin: C.skinFair, hairLen: 1.5, strands: ['#ffb06a', '#a03a10', '#ffd08a'] },
      corvin: { cloak: C.corvinCloak, robe: C.corvinRobe, hair: C.corvinHair, skin: C.skinFair, short: true, strands: ['#fffbe0', '#c8a860', '#f0e0a0'] },
      orrin: { cloak: C.orrinCloak, robe: C.orrinRobe, skin: C.skinOld, hood: true, beard: 1.3, face: { eyes: 'soft', mouth: 'calm' } },
      ama: { female: true, cloak: C.amaShawl, robe: C.amaRobe, skin: C.skinOld, hood: true, hair: ['#ffffff', '#e0e0f0', '#a0a0c0', '#5a5a7a'] },
    };
    for (const name of Object.keys(cast)) K[name] = (o) => K.mage(Object.assign({}, cast[name], o, { face: Object.assign({}, cast[name].face || {}, o.face || {}) }));
    return K;
  };
})(typeof window !== 'undefined' ? window : globalThis);
