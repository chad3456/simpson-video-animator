// StyleMatch renderer: draws a new piece in the rhythm, motion and look of a reference profile.
// Used by style-match/engine/player.html (and render.mjs) and by the Style Match tab in index.html.
//
//   const sm = StyleMatch.create(canvas, profile, piece, { base: 'pieces/' });
//   await sm.ready;  sm.renderAt(t);  sm.duration
//
// profile: output of style-match/tools/dissect.py (or the in-browser analyser). piece: see style-match/PIECE.md.
// What is carried over from the reference:
//   timing      shot lengths (in order), transition types, cuts on beats
//   motion      drawn frame rate per shot (holds: on ones/twos/threes), the recorded camera path of each shot
//               (pan, tilt, zoom, roll, with its easing), in-frame activity and the activity envelope
//   colour      palette roles (background, ink, light, accents), saturation, contrast, temperature
//   texture     grain, vignette, glow, flat vs gradient fills, outline weight, softness
(function (root) {
  'use strict';

  // ------------------------------------------------------------ small helpers
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = {
    linear: t => t, none: t => t,
    'ease-in': t => t * t, 'ease-out': t => 1 - (1 - t) * (1 - t),
    'ease-in-out': t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function hash(str) { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = ([r, g, b]) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const lum = h => { const [r, g, b] = hex2rgb(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const sat = h => { const c = hex2rgb(h), mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
  const mix = (a, b, t) => rgb2hex(hex2rgb(a).map((v, i) => lerp(v, hex2rgb(b)[i], t)));
  const alpha = (h, a) => { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; };
  // smooth value noise for organic motion
  function noise1(x, seed) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const r = n => { const s = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return s - Math.floor(s); };
    return lerp(r(i), r(i + 1), u) * 2 - 1;
  }

  // ------------------------------------------------------------ style tokens from a profile
  function tokens(profile, piece) {
    const c = profile.colour || {}, tx = profile.texture || {}, mo = profile.motion || {};
    const pal = (c.palette || []).map(p => p.hex);
    if (!pal.length) pal.push('#111111', '#f4f4f4', '#ff5c93');
    const byLum = [...pal].sort((a, b) => lum(a) - lum(b));
    const vivid = [...pal].sort((a, b) => sat(b) * (0.4 + lum(b)) - sat(a) * (0.4 + lum(a)));
    const over = (piece && piece.style) || {};
    const bg = over.background || c.background || pal[0];
    const ink = over.ink || (lum(bg) > 0.5 ? byLum[0] : byLum[byLum.length - 1]);
    const accents = over.accents || (c.accents && c.accents.length ? c.accents : vivid.slice(0, 3));
    const T = {
      palette: over.palette || pal, bg, ink, light: lum(bg) > 0.5 ? bg : byLum[byLum.length - 1], dark: byLum[0],
      accents: accents.length ? accents : [ink],
      // texture knobs, all 0..1-ish
      grain: clamp(over.grain ?? (tx.grain || 0) / 0.04, 0, 1.5),
      vignette: clamp(over.vignette ?? (tx.vignette || 0) / 0.4, 0, 1),
      glow: clamp(over.glow ?? (tx.glow || 0) / 0.2, 0, 1),
      flat: clamp(over.flat ?? ((tx.flatness ?? 0.5) - 0.2) / 0.6, 0, 1),
      outline: clamp(over.outline ?? ((tx.outline || 0) * (tx.edge_density || 0) * 30), 0, 1),
      soft: clamp(over.soft ?? (tx.sharpness != null ? 1 - tx.sharpness / 2 : 0), 0, 1),
      saturation: c.saturation ?? 0.4, contrast: c.contrast ?? 0.2, temperature: c.temperature ?? 0,
      energy: clamp(over.energy ?? (mo.local_motion != null ? 0.3 + mo.local_motion * 4 : 0.6), 0.15, 2.5),
      font: over.font || 'Nunito, system-ui, sans-serif', fontWeight: over.fontWeight || 800,
      bpm: (profile.audio && profile.audio.bpm && profile.audio.beat_confidence > 0.2) ? profile.audio.bpm : (over.bpm || 0),
    };
    T.beat = T.bpm ? 60 / T.bpm : clamp((profile.timing && profile.timing.median_shot) || 0.5, 0.25, 1.2) / 2;
    return T;
  }

  // ------------------------------------------------------------ shot list: piece scenes timed by the reference
  function synthPath(kind, dur, speed, easing) {
    // a 16-point cumulative content path (x, y in widths, log zoom, roll rad) like dissect.py records
    const d = { 'pan-right': [-1, 0, 0, 0], 'pan-left': [1, 0, 0, 0], 'tilt-up': [0, 1, 0, 0], 'tilt-down': [0, -1, 0, 0],
      'push-in': [0, 0, 1, 0], 'pull-out': [0, 0, -1, 0], 'roll-cw': [0, 0, 0, 1], 'roll-ccw': [0, 0, 0, -1] }[kind] || [0, 0, 0, 0];
    const e = ease[easing] || ease['ease-in-out'];
    const amt = [speed.pan * dur, speed.pan * dur, speed.zoom * dur, speed.roll * Math.PI / 180 * dur];
    return Array.from({ length: 16 }, (_, i) => { const f = e(i / 15); return d.map((v, k) => v * amt[k] * f); });
  }

  function buildShots(profile, piece, T) {
    const ref = (profile.shots_detail && profile.shots_detail.length) ? profile.shots_detail : [{ dur: 3, camera: 'static', path: null, transition_in: 'cut', drawn_fps: 24, easing: 'linear' }];
    const mo = profile.motion || {};
    const pace = piece.pace || 1, camScale = piece.camera_scale ?? 1;
    const speed = { pan: Math.max(mo.pan_speed || 0.03, 0.02), zoom: Math.max(mo.zoom_speed || 0.03, 0.02), roll: Math.max(mo.roll_speed || 2, 1) };
    const shots = []; let t = 0, ri = piece.ref_offset || 0;
    const scenes = piece.scenes || [];
    const target = piece.duration || 0;
    let si = 0;
    while (si < scenes.length || (target && t < target - 0.05)) {
      const sc = scenes[si % Math.max(1, scenes.length)] || { kind: 'blobs' };
      const parts = sc.shots || 1;
      for (let p = 0; p < parts; p++) {
        const r = ref[ri % ref.length]; ri++;
        let dur = (sc.dur ? sc.dur / parts : r.dur * pace);
        dur = Math.max(0.2, dur);
        if (target && t + dur > target) dur = Math.max(0.2, target - t);
        const camKind = sc.camera || r.camera;
        let path = null;
        if (sc.camera && sc.camera !== r.camera) path = synthPath(sc.camera, dur, speed, sc.easing || r.easing);
        else if (r.path && r.path.length && !/^static/.test(camKind)) {
          const k = dur / Math.max(r.dur, 0.05);     // keep the reference's per-second speed
          path = r.path.map(q => [q[0] * k, q[1] * k, q[2] * k, q[3] * k]);
        }
        if (path) path = path.map(q => q.map(v => v * camScale));
        // over-scan once per shot (constant, so it never reads as a zoom) so pans and pull-outs never show the edge
        const overscan = path ? 1 + Math.min(0.5, Math.max(...path.map(q => Math.abs(q[0]) + Math.abs(q[1]) + Math.max(0, -q[2]) + Math.abs(q[3]) * 0.6))) * 1.1 : 1;
        shots.push({ start: t, dur, scene: sc, part: p, parts, ref: r, camera: camKind, path, overscan,
          transition: si === 0 && p === 0 ? 'start' : (sc.transition || r.transition_in || 'cut'),
          drawn: piece.drawn_fps || sc.drawn_fps || r.drawn_fps || mo.drawn_fps || 24, seed: hash((sc.text || sc.kind || '') + si + ':' + p) });
        t += dur;
        if (target && t >= target - 0.05) break;
      }
      si++;
      if (!target && si >= scenes.length) break;
      if (si > 500) break;
    }
    return { shots, duration: t };
  }

  function camAt(path, f) {
    if (!path) return [0, 0, 0, 0];
    const x = clamp(f, 0, 1) * (path.length - 1), i = Math.floor(x), u = x - i;
    const a = path[i], b = path[Math.min(path.length - 1, i + 1)];
    return a.map((v, k) => lerp(v, b[k], u));
  }

  // ------------------------------------------------------------ scenes
  // Each scene: draw(ctx, W, H, t, s) with t = local seconds (already held to the drawn frame rate),
  // s = { dur, f (0..1), T (tokens), scene, rnd, seed, energy, beat, img }
  const SCENES = {};

  SCENES.solid = (ctx, W, H, t, s) => { ctx.fillStyle = s.scene.color || s.T.bg; ctx.fillRect(0, 0, W, H); };

  function bgFill(ctx, W, H, s, col) {
    const T = s.T, c = col || s.scene.background || T.bg;
    if (T.flat > 0.6) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); return; }
    const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, mix(c, T.light, 0.12 * (1 - T.flat))); g.addColorStop(1, mix(c, T.dark, 0.25 * (1 - T.flat)));
    ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3);
  }

  // kinetic typography: words land on the beat; optional typewriter cursor
  SCENES.type = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene;
    bgFill(ctx, W, H, s, sc.background);
    const text = String(sc.text || '').trim();
    const words = text.split(/\s+/).filter(Boolean);
    const size = (sc.size || (words.length <= 2 ? 0.16 : words.length <= 6 ? 0.1 : 0.07)) * H;
    ctx.font = `${sc.weight || T.fontWeight} ${size}px ${sc.font || T.font}`;
    ctx.textBaseline = 'alphabetic';
    const maxW = W * (sc.width || 0.8);
    const lines = []; let cur = '';
    for (const w of words) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
    if (cur) lines.push(cur);
    const mode = sc.reveal || 'words';           // words | letters | type | all
    const step = sc.step || (mode === 'letters' || mode === 'type' ? Math.min(0.06, s.dur * 0.5 / Math.max(1, text.length)) : Math.min(T.beat, s.dur * 0.7 / Math.max(1, words.length)));
    const lh = size * 1.08, y0 = H / 2 - (lines.length - 1) * lh / 2 + size * 0.35;
    const align = sc.align || 'center';
    let k = 0;
    const color = sc.color || T.ink;
    lines.forEach((ln, li) => {
      const lw = ctx.measureText(ln).width;
      let x = align === 'left' ? W * 0.1 : (W - lw) / 2;
      const y = y0 + li * lh;
      const units = (mode === 'letters' || mode === 'type') ? ln.split('') : ln.split(' ').map((w, i, a) => i < a.length - 1 ? w + ' ' : w);
      for (const u of units) {
        const appear = mode === 'all' ? 0 : k * step, local = t - appear;
        const uw = ctx.measureText(u).width;
        if (local >= 0) {
          const a = mode === 'type' ? 1 : ease['ease-out'](clamp(local / (step * 2.5 + 0.08), 0, 1));
          const dy = mode === 'type' ? 0 : (1 - a) * size * 0.45;
          ctx.globalAlpha = a; ctx.fillStyle = color;
          if (s.T.outline > 0.5 && sc.outline !== false) { ctx.lineWidth = size * 0.04; ctx.strokeStyle = T.dark; ctx.strokeText(u, x, y + dy); }
          ctx.fillText(u, x, y + dy);
          ctx.globalAlpha = 1;
        }
        x += uw; k++;
      }
      if (mode === 'type' && li === lines.length - 1 && Math.floor(t / 0.5) % 2 === 0) {
        ctx.fillStyle = color; ctx.fillRect(x + size * 0.05, y - size * 0.75, size * 0.07, size * 0.85);
      }
    });
    if (sc.caption) { ctx.font = `600 ${H * 0.022}px ${T.font}`; ctx.fillStyle = alpha(color, 0.6); ctx.textAlign = 'left'; ctx.fillText(sc.caption, W * 0.05, H * 0.93); }
  };

  // organic blobs drifting and breathing (flat or gradient fills)
  SCENES.blobs = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene, r = rng(s.seed);
    bgFill(ctx, W, H, s);
    const n = sc.count || 5;
    for (let i = 0; i < n; i++) {
      const col = (sc.colors || T.accents.concat(T.palette))[i % (sc.colors || T.accents.concat(T.palette)).length];
      const cx = W * (0.2 + 0.6 * r()) + noise1(t * 0.3 * s.energy + i, s.seed) * W * 0.08;
      const cy = H * (0.25 + 0.5 * r()) + noise1(t * 0.27 * s.energy + i + 9, s.seed) * H * 0.08;
      const R = H * (0.12 + 0.2 * r()) * (1 + 0.05 * Math.sin(t * 2 * s.energy + i));
      ctx.beginPath();
      for (let a = 0; a <= 48; a++) {
        const th = a / 48 * Math.PI * 2, rr = R * (1 + 0.18 * noise1(Math.cos(th) * 1.5 + t * 0.5 * s.energy + i * 3, s.seed + i) + 0.12 * noise1(Math.sin(th) * 1.5 - t * 0.4 * s.energy, s.seed - i));
        const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr;
        a ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      if (T.flat > 0.55) ctx.fillStyle = col;
      else { const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R * 1.2); g.addColorStop(0, mix(col, '#ffffff', 0.35)); g.addColorStop(1, alpha(col, 0.2 + 0.8 * T.flat)); ctx.fillStyle = g; }
      ctx.fill();
      if (T.outline > 0.3) { ctx.lineWidth = 2 + T.outline * 5; ctx.strokeStyle = T.dark; ctx.stroke(); }
    }
  };

  // painterly petals / brush strokes that grow and sway (good for saturated, glowing references)
  SCENES.strokes = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene, r = rng(s.seed);
    bgFill(ctx, W, H, s);
    const n = sc.count || 3, grow = ease['ease-out'](clamp(t / Math.max(0.4, s.dur * 0.6), 0, 1));
    const cols = sc.colors || T.accents.concat(T.palette.slice(1));
    for (let fl = 0; fl < n; fl++) {
      const cx = W * (0.2 + 0.6 * r()), cy = H * (0.35 + 0.4 * r()), petals = 5 + Math.floor(r() * 4), R = H * (0.18 + 0.18 * r());
      for (let p = 0; p < petals; p++) {
        const th = p / petals * Math.PI * 2 + noise1(t * 0.4 * s.energy + p, s.seed + fl) * 0.25 + fl;
        const len = R * grow * (0.7 + 0.4 * r());
        for (let k = 0; k < 9; k++) {           // layered strokes make a brushy petal
          const off = (k - 4) / 4, col = cols[(p + k + fl) % cols.length];
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          const bx = cx + Math.cos(th + off * 0.35) * len * 0.6, by = cy + Math.sin(th + off * 0.35) * len * 0.6;
          const ex = cx + Math.cos(th + off * 0.12) * len, ey = cy + Math.sin(th + off * 0.12) * len;
          ctx.quadraticCurveTo(bx + noise1(t + k, fl) * 10, by, ex, ey);
          ctx.strokeStyle = alpha(col, 0.35 + 0.5 * T.flat); ctx.lineWidth = H * 0.012 * (1.4 - Math.abs(off)); ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      ctx.fillStyle = T.light; ctx.beginPath(); ctx.arc(cx, cy, H * 0.012 * grow, 0, 7); ctx.fill();
    }
  };

  // HUD / data overlay: tracking boxes with numbers and labels (sits over an image or another scene)
  SCENES.grid = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene, r = rng(s.seed);
    if (sc.under) drawScene(ctx, W, H, t, Object.assign({}, s, { scene: Object.assign({}, sc, sc.under, { kind: sc.under.kind }) }));
    else bgFill(ctx, W, H, s);
    const n = sc.count || 14, col = sc.color || (lum(T.bg) > 0.5 ? T.dark : T.light);
    ctx.font = `700 ${H * 0.016}px ui-monospace, Menlo, monospace`;
    for (let i = 0; i < n; i++) {
      const born = r() * s.dur * 0.5; if (t < born) { r(); r(); r(); continue; }
      const x = W * r() + noise1(t * s.energy + i, s.seed) * W * 0.02, y = H * r() + noise1(t * s.energy - i, s.seed) * H * 0.02;
      const w = W * (0.04 + 0.07 * r()), h = w * (0.7 + 0.6 * r());
      ctx.strokeStyle = alpha(col, 0.75); ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = col; ctx.fillText(String(Math.floor((i * 7 + t * 3 * s.energy) % 60)).padStart(2, '0'), x + 4, y + H * 0.02);
    }
    if (sc.labels) {
      ctx.font = `800 ${H * 0.022}px ui-monospace, Menlo, monospace`; ctx.fillStyle = col;
      sc.labels.forEach((l, i) => ctx.fillText(l, W * (0.03 + i * 0.94 / sc.labels.length), H * 0.5));
    }
  };

  // a line drawing that draws itself on, with vertex handles (vector-construction look)
  SCENES.lines = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene, r = rng(s.seed);
    bgFill(ctx, W, H, s);
    const pts = sc.points ? sc.points.map(([x, y]) => [x * W, y * H]) : (() => {
      const n = 7 + Math.floor(r() * 6), out = [];
      for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; const rr = H * (0.18 + 0.14 * r()); out.push([W / 2 + Math.cos(th) * rr * 1.2, H / 2 + Math.sin(th) * rr]); }
      out.push(out[0]); return out;
    })();
    const segs = pts.length - 1, f = clamp(t / Math.max(0.3, s.dur * 0.7), 0, 1) * segs;
    const col = sc.color || T.accents[0];
    ctx.strokeStyle = col; ctx.lineWidth = sc.width || 2 + T.outline * 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (let i = 1; i <= segs; i++) {
      if (i - 1 > f) break;
      const u = clamp(f - (i - 1), 0, 1);
      ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u));
    }
    ctx.stroke();
    for (let i = 0; i <= Math.min(segs, Math.floor(f)); i++) { const [x, y] = pts[i]; ctx.fillStyle = T.bg; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeRect(x - 4, y - 4, 8, 8); }
    if (sc.text && f >= segs) SCENES.type(ctx, W, H, t - s.dur * 0.7, Object.assign({}, s, { scene: Object.assign({ background: 'transparent', reveal: 'all', size: 0.09 }, sc, { kind: 'type' }) }));
  };

  // drifting particles / dust, with energy from the reference's local motion
  SCENES.particles = (ctx, W, H, t, s) => {
    const T = s.T, sc = s.scene, r = rng(s.seed);
    bgFill(ctx, W, H, s);
    const n = sc.count || 220;
    for (let i = 0; i < n; i++) {
      const x0 = r() * W, y0 = r() * H, sp = (0.2 + r()) * s.energy, z = r();
      const x = (x0 + t * sp * 40 * (z + 0.3)) % W, y = (y0 + noise1(t * 0.5 + i, s.seed) * 30 - t * sp * 15) % H;
      ctx.fillStyle = alpha((sc.colors || T.accents)[i % (sc.colors || T.accents).length], 0.3 + 0.7 * z);
      ctx.beginPath(); ctx.arc(x < 0 ? x + W : x, y < 0 ? y + H : y, 1 + z * H * 0.006, 0, 7); ctx.fill();
    }
    if (sc.text) SCENES.type(ctx, W, H, t, Object.assign({}, s, { scene: Object.assign({ background: 'transparent' }, sc, { kind: 'type' }) }));
  };

  // a picture (photo, render, your own art): cover-fit, optional duotone to the palette, optional text over it
  SCENES.image = (ctx, W, H, t, s) => {
    const sc = s.scene, img = s.img;
    bgFill(ctx, W, H, s);
    if (img) {
      const k = Math.max(W / img.width, H / img.height) * (sc.scale || 1);
      ctx.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
    }
    if (sc.text) SCENES.type(ctx, W, H, t, Object.assign({}, s, { scene: Object.assign({ background: 'transparent', color: s.T.light }, sc, { kind: 'type' }) }));
  };

  // two scenes side by side or a picture-in-picture inset
  SCENES.split = (ctx, W, H, t, s) => {
    const sc = s.scene, parts = sc.parts || [{ kind: 'blobs' }, { kind: 'type', text: sc.text || '' }];
    const n = parts.length;
    parts.forEach((p, i) => {
      ctx.save(); ctx.beginPath(); ctx.rect(W * i / n, 0, W / n, H); ctx.clip(); ctx.translate(W * (i + 0.5) / n - W / 2, 0);
      drawScene(ctx, W, H, t, Object.assign({}, s, { scene: p, seed: s.seed + i * 99 }));
      ctx.restore();
    });
  };

  function drawScene(ctx, W, H, t, s) {
    const fn = SCENES[s.scene.kind] || root.StyleMatch.scenes[s.scene.kind] || SCENES.blobs;
    ctx.save(); fn(ctx, W, H, t, s); ctx.restore();
  }

  // ------------------------------------------------------------ the renderer
  function create(canvas, profile, piece, opts = {}) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const T = tokens(profile, piece);
    const { shots, duration } = buildShots(profile, piece, T);
    const imgs = {};
    const base = opts.base || '';
    const loads = [];
    for (const sh of shots) {
      const src = sh.scene.image || sh.scene.src;
      if (src && !imgs[src]) {
        imgs[src] = null;
        loads.push(new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { imgs[src] = duotone(im, sh.scene.duotone ? T : null); res(); }; im.onerror = res; im.src = /^(data:|blob:|https?:|\/)/.test(src) ? src : base + src; }));
      }
    }
    const scripts = (piece.scripts || []).map(src => new Promise(res => { if (typeof document === 'undefined') return res(); const el = document.createElement('script'); el.src = /^(https?:|\/)/.test(src) ? src : base + src; el.onload = el.onerror = res; document.head.appendChild(el); }));
    const ready = Promise.all(loads.concat(scripts, typeof document !== 'undefined' && document.fonts ? [document.fonts.ready] : []));

    // layers that never change are made once: grain tiles, vignette
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const grainTiles = [];
    if (T.grain > 0.05) {
      for (let k = 0; k < 6; k++) {
        const g = mk(256, 256), gx = g.getContext('2d'), d = gx.createImageData(256, 256), r = rng(k * 7 + 1);
        for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
        gx.putImageData(d, 0, 0); grainTiles.push(g);
      }
    }
    const vig = mk(W, H);
    if (T.vignette > 0.15) {
      const vx = vig.getContext('2d'), g = vx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.55);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.75 * T.vignette})`); vx.fillStyle = g; vx.fillRect(0, 0, W, H);
    }
    const frameA = mk(W, H), frameB = mk(W, H), glowC = mk(Math.max(1, W >> 2), Math.max(1, H >> 2));
    const grade = [];
    if (piece.grade !== false) {
      if (T.soft > 0.4) grade.push(`blur(${(T.soft * 1.2).toFixed(2)}px)`);
    }

    function duotone(im, Tk) {
      if (!Tk) return im;
      const c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), a = hex2rgb(Tk.dark), b = hex2rgb(Tk.accents[0] || Tk.light);
      for (let i = 0; i < d.data.length; i += 4) { const l = (0.2126 * d.data[i] + 0.7152 * d.data[i + 1] + 0.0722 * d.data[i + 2]) / 255; d.data[i] = lerp(a[0], b[0], l); d.data[i + 1] = lerp(a[1], b[1], l); d.data[i + 2] = lerp(a[2], b[2], l); }
      x.putImageData(d, 0, 0); return c;
    }

    function shotIndex(t) { let lo = 0, hi = shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (shots[m].start <= t) lo = m; else hi = m - 1; } return lo; }

    function drawShot(target, sh, t) {
      const x = target.getContext('2d');
      const local = clamp(t - sh.start, 0, sh.dur);
      // holds: the picture only changes drawn_fps times a second, like the reference
      const held = sh.drawn >= 50 ? local : Math.floor(local * sh.drawn + 1e-6) / sh.drawn;
      const f = held / sh.dur;
      const [px, py, pz, pr] = camAt(sh.path, f);
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = T.bg; x.fillRect(0, 0, W, H);
      // camera: content moves along the reference path. Over-scan a little so pans never show the edge.
      const k = Math.exp(pz) * sh.overscan;
      x.translate(W / 2, H / 2); x.scale(k, k); x.rotate(pr);
      x.translate(-W / 2 + px * W, -H / 2 + py * W);
      const s = { dur: sh.dur, f, T, scene: sh.scene, seed: sh.seed, rnd: rng(sh.seed), energy: T.energy * (sh.scene.energy || 1) * activityAt(t), beat: T.beat, img: imgs[sh.scene.image || sh.scene.src], part: sh.part, parts: sh.parts };
      drawScene(x, W, H, held, s);
      x.setTransform(1, 0, 0, 1, 0, 0);
      return held;
    }

    // the reference's activity envelope gently drives how busy each moment is
    const env = (profile.rhythm && profile.rhythm.activity) || [];
    const envMean = env.length ? env.reduce((a, b) => a + b, 0) / env.length : 1;
    function activityAt(t) {
      if (!env.length || piece.follow_rhythm === false) return 1;
      const refDur = (profile.source && profile.source.duration) || duration;
      const i = Math.floor(((t / duration) * refDur) / 0.25) % env.length;
      return clamp(0.6 + 0.4 * env[i] / (envMean || 1), 0.4, 2);
    }

    function post(t, held) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (T.glow > 0.05) {
        const g = glowC.getContext('2d'); g.filter = 'blur(6px)'; g.clearRect(0, 0, glowC.width, glowC.height); g.drawImage(canvas, 0, 0, glowC.width, glowC.height); g.filter = 'none';
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.55 * T.glow; ctx.drawImage(glowC, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
      if (T.vignette > 0.15) ctx.drawImage(vig, 0, 0);
      if (grainTiles.length) {
        const tile = grainTiles[Math.floor(held * 24) % grainTiles.length];
        ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = clamp(0.12 + 0.35 * T.grain, 0, 0.6);
        ctx.fillStyle = ctx.createPattern(tile, 'repeat'); ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }

    function renderAt(t) {
      t = clamp(t, 0, Math.max(0, duration - 1e-4));
      const i = shotIndex(t), sh = shots[i];
      const held = drawShot(frameA, sh, t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = grade.length ? grade.join(' ') : 'none';
      // transitions into this shot
      const tl = t - sh.start, td = Math.min(0.5, sh.dur * 0.4);
      if (i > 0 && tl < td && sh.transition !== 'cut' && sh.transition !== 'start') {
        const u = tl / td, prev = shots[i - 1];
        if (sh.transition === 'dissolve') {
          drawShot(frameB, prev, prev.start + prev.dur - 1e-3);
          ctx.drawImage(frameB, 0, 0); ctx.globalAlpha = ease['ease-in-out'](u); ctx.drawImage(frameA, 0, 0); ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = sh.transition === 'fade-white' ? '#ffffff' : '#000000'; ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = ease['ease-in'](u); ctx.drawImage(frameA, 0, 0); ctx.globalAlpha = 1;
        }
      } else ctx.drawImage(frameA, 0, 0);
      ctx.filter = 'none';
      post(t, held);
    }

    return { ready, renderAt, duration, shots, tokens: T };
  }

  root.StyleMatch = { create, tokens, buildShots, scenes: {}, builtins: SCENES, util: { ease, rng, noise1, mix, alpha, lum, sat, hex2rgb, rgb2hex, clamp, lerp } };
})(typeof window !== 'undefined' ? window : globalThis);
