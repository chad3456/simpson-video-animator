// In-browser reference analyser for the Style Match tab. Produces the same profile schema as
// style-match/tools/dissect.py (a lighter version of it): cuts and shot lengths, transitions, drawn frame rate
// (holds), per-shot camera paths, activity envelope, palette, texture and tempo.
// Everything stays on the visitor's machine: the video is read from a local file and never uploaded.
(function (root) {
  'use strict';
  const AW = 160;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
  const hex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

  function gray(data, n) { const g = new Float32Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = 0.2126 * data[j] + 0.7152 * data[j + 1] + 0.0722 * data[j + 2]; return g; }

  function seek(video, t) { return new Promise(res => { const on = () => { video.removeEventListener('seeked', on); res(); }; video.addEventListener('seeked', on); video.currentTime = t; }); }

  // ---------------------------------------------------------------- motion: 3x3 block matching + similarity fit
  function blockShift(a, b, w, h, cx, cy, bs, R) {
    let best = Infinity, bx = 0, by = 0; const sc = new Float32Array((2 * R + 1) ** 2);
    const x0 = Math.round(cx - bs / 2), y0 = Math.round(cy - bs / 2);
    let mean0 = 0, var0 = 0;
    for (let y = 0; y < bs; y += 2) for (let x = 0; x < bs; x += 2) { const v = a[(y0 + y) * w + x0 + x]; mean0 += v; var0 += v * v; }
    const nn = (bs / 2) ** 2; mean0 /= nn; var0 = var0 / nn - mean0 * mean0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      let s = 0;
      for (let y = 0; y < bs; y += 2) {
        const yb = y0 + y + dy; if (yb < 0 || yb >= h) { s += 255 * bs; continue; }
        const ra = (y0 + y) * w + x0, rb = yb * w + x0 + dx;
        for (let x = 0; x < bs; x += 2) { const xb = x0 + x + dx; s += (xb < 0 || xb >= w) ? 255 : Math.abs(a[ra + x] - b[rb + x]); }
      }
      sc[(dy + R) * (2 * R + 1) + dx + R] = s;
      if (s < best) { best = s; bx = dx; by = dy; }
    }
    const at = (dx, dy) => sc[(dy + R) * (2 * R + 1) + dx + R];
    const sub = (m, c, p) => { const d = m - 2 * c + p; return d > 1e-6 ? 0.5 * (m - p) / d : 0; };
    let fx = bx, fy = by;
    if (Math.abs(bx) < R) fx += sub(at(bx - 1, by), best, at(bx + 1, by));
    if (Math.abs(by) < R) fy += sub(at(bx, by - 1), best, at(bx, by + 1));
    return { dx: fx, dy: fy, conf: var0 > 30 ? 1 : 0.05 };
  }

  function solve4(M, v, wts) {           // weighted least squares for [tx, ty, s, r]
    const A = Array.from({ length: 4 }, () => new Float64Array(5));
    for (let i = 0; i < M.length; i++) for (let p = 0; p < 4; p++) { for (let q = 0; q < 4; q++) A[p][q] += wts[i] * M[i][p] * M[i][q]; A[p][4] += wts[i] * M[i][p] * v[i]; }
    for (let p = 0; p < 4; p++) A[p][p] += 1e-6;
    for (let c = 0; c < 4; c++) {
      let piv = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      [A[c], A[piv]] = [A[piv], A[c]];
      for (let r = 0; r < 4; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 5; k++) A[r][k] -= f * A[c][k]; }
    }
    return [0, 1, 2, 3].map(i => A[i][4] / A[i][i]);
  }

  function motion(a, b, w, h) {
    const bs = 24, R = 8, M = [], v = [], wt = [], res = [];
    for (const fy of [0.25, 0.5, 0.75]) for (const fx of [0.22, 0.5, 0.78]) {
      const cx = w * fx, cy = h * fy, r = blockShift(a, b, w, h, cx, cy, bs, R), X = cx - w / 2, Y = cy - h / 2;
      M.push([1, 0, X, -Y], [0, 1, Y, X]); v.push(r.dx, r.dy); wt.push(r.conf, r.conf); res.push(r);
    }
    if (wt.reduce((x, y) => x + y, 0) < 2) return { sol: [0, 0, 0, 0], conf: 0, resid: 0 };
    const sol = solve4(M, v, wt);
    let e = 0; for (let i = 0; i < M.length; i++) e += (M[i][0] * sol[0] + M[i][1] * sol[1] + M[i][2] * sol[2] + M[i][3] * sol[3] - v[i]) ** 2;
    return { sol, conf: mean(wt), resid: Math.sqrt(e / M.length) };
  }

  // ---------------------------------------------------------------- texture and colour on a sample frame
  function texture(img, w, h) {
    const n = w * h, L = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) L[i] = (0.2126 * img[j] + 0.7152 * img[j + 1] + 0.0722 * img[j + 2]) / 255;
    let edges = 0, flat = 0, darkEdge = 0, lapS = 0, lapS2 = 0, grainS = 0, grainN = 0, cnt = 0, sat = 0, vivid = 0, dark = 0, light = 0, Ls = 0, Ls2 = 0, temp = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, gx = (L[i + 1] - L[i - 1]) / 2, gy = (L[i + w] - L[i - w]) / 2, g = Math.hypot(gx, gy);
      const lap = 4 * L[i] - L[i - 1] - L[i + 1] - L[i - w] - L[i + w];
      lapS += lap; lapS2 += lap * lap; cnt++;
      const loc = (L[i - 1] + L[i + 1] + L[i - w] + L[i + w] + L[i - w - 1] + L[i - w + 1] + L[i + w - 1] + L[i + w + 1] + L[i]) / 9;
      if (g > 0.08) { edges++; if (L[i] < loc - 0.06) darkEdge++; }
      if (g < 0.012) flat++;
      if (g < 0.03) { grainS += (L[i] - loc) ** 2; grainN++; }
    }
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const r = img[j], g = img[j + 1], b = img[j + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
      sat += s; if (s > 0.55 && mx > 140) vivid++; if (L[i] < 0.2) dark++; if (L[i] > 0.85) light++; Ls += L[i]; Ls2 += L[i] * L[i]; temp += (r - b) / 255;
    }
    const box = (x0, y0, x1, y1) => { let s = 0, k = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { s += L[y * w + x]; k++; } return s / k; };
    const cw = w >> 3, ch = h >> 3;
    const corners = (box(0, 0, cw, ch) + box(w - cw, 0, w, ch) + box(0, h - ch, cw, h) + box(w - cw, h - ch, w, h)) / 4, centre = box(w / 3 | 0, h / 3 | 0, 2 * w / 3 | 0, 2 * h / 3 | 0);
    const lm = lapS / cnt, Lm = Ls / n;
    return {
      t: { edge_density: edges / cnt, flatness: flat / cnt, grain: grainN ? Math.sqrt(grainS / grainN) : 0, sharpness: (lapS2 / cnt - lm * lm) * 1000,
        vignette: (centre - corners) / Math.max(centre, 1e-3), glow: 0, outline: edges ? darkEdge / edges : 0 },
      c: { saturation: sat / n, brightness: Lm, contrast: Math.sqrt(Math.max(0, Ls2 / n - Lm * Lm)), temperature: temp / n, dark_share: dark / n, light_share: light / n, vivid_share: vivid / n },
    };
  }

  function kmeans(px, k) {      // px: array of [r,g,b]
    if (!px.length) return [];
    const cs = []; for (let i = 0; i < k; i++) cs.push(px[Math.floor((i + 0.5) / k * px.length)].slice());
    // seed by luminance order for stability
    const sorted = [...px].sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    for (let i = 0; i < k; i++) cs[i] = sorted[Math.floor((i + 0.5) / k * sorted.length)].slice();
    let as = new Int32Array(px.length);
    for (let it = 0; it < 12; it++) {
      const sum = cs.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < px.length; i++) {
        let bi = 0, bd = Infinity; const p = px[i];
        for (let c = 0; c < k; c++) { const d = (p[0] - cs[c][0]) ** 2 + (p[1] - cs[c][1]) ** 2 + (p[2] - cs[c][2]) ** 2; if (d < bd) { bd = d; bi = c; } }
        as[i] = bi; const s = sum[bi]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
      }
      sum.forEach((s, c) => { if (s[3]) cs[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    const counts = new Array(k).fill(0); for (const a of as) counts[a]++;
    const out = [];
    cs.map((c, i) => ({ c, n: counts[i] })).sort((a, b) => b.n - a.n).forEach(({ c, n }) => {
      if (!n) return;
      const o = out.find(o => Math.abs(o.c[0] - c[0]) + Math.abs(o.c[1] - c[1]) + Math.abs(o.c[2] - c[2]) < 36);
      if (o) o.n += n; else out.push({ c, n });
    });
    return out.map(({ c, n }) => { const mx = Math.max(...c), mn = Math.min(...c); return { hex: hex(...c), share: +(n / px.length).toFixed(3), sat: +(mx ? (mx - mn) / mx : 0).toFixed(3), lum: +((0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255).toFixed(3) }; });
  }

  // ---------------------------------------------------------------- audio tempo
  async function audioStats(file, cuts) {
    try {
      const buf = await file.arrayBuffer();
      const AC = root.OfflineAudioContext || root.webkitOfflineAudioContext; if (!AC) return null;
      const ac = new AC(1, 22050, 22050);
      const ab = await ac.decodeAudioData(buf);
      const x = ab.getChannelData(0), sr = ab.sampleRate, hop = Math.round(sr * 0.0116), n = hop * 2;
      const env = [], db = [];
      let prev = 0;
      for (let i = 0; i + n < x.length; i += hop) {
        let e = 0, hf = 0; for (let k = 0; k < n; k++) { const v = x[i + k]; e += v * v; if (k) hf += (v - x[i + k - 1]) ** 2; }
        const le = Math.log1p(e * 100 + hf * 200); env.push(Math.max(0, le - prev)); prev = le;
        db.push(10 * Math.log10(e / n + 1e-12));
      }
      if (env.length < 50) return null;
      const dt = hop / sr, m = mean(env), sd = std(env);
      const onsets = []; for (let i = 1; i < env.length - 1; i++) if (env[i] > m + sd && env[i] >= env[i - 1] && env[i] >= env[i + 1] && (!onsets.length || (i - onsets[onsets.length - 1]) * dt > 0.08)) onsets.push(i);
      const e = env.map(v => v - m), lo = Math.floor(60 / 180 / dt), hi = Math.floor(1 / dt);
      let best = 0, lag = lo, ac0 = 0; for (let i = 0; i < e.length; i++) ac0 += e[i] * e[i];
      for (let L = lo; L < hi && L < e.length; L++) { let s = 0; for (let i = 0; i + L < e.length; i++) s += e[i] * e[i + L]; if (s > best) { best = s; lag = L; } }
      const ot = onsets.map(i => i * dt), loud = db.filter(v => v > Math.max(...db) - 50);
      return { bpm: +(60 / (lag * dt)).toFixed(1), beat_confidence: +(best / (ac0 || 1)).toFixed(3), onset_rate: +(ot.length / (x.length / sr)).toFixed(2),
        loudness_db: loud.length ? +mean(loud).toFixed(1) : null, silence_share: +(1 - loud.length / db.length).toFixed(3),
        cuts_on_onsets: cuts.length && ot.length ? +mean(cuts.map(c => Math.min(...ot.map(o => Math.abs(o - c))) < 0.1 ? 1 : 0)).toFixed(3) : null };
    } catch (_) { return null; }
  }

  function easing(speed) {
    if (speed.length < 6 || Math.max(...speed) < 1e-6) return 'none';
    const k = Math.floor(speed.length / 3), a = mean(speed.slice(0, k)), b = mean(speed.slice(k, 2 * k)), c = mean(speed.slice(2 * k));
    if (b > 1.3 * a && b > 1.3 * c) return 'ease-in-out';
    if (a > 1.4 * c && a >= b * 0.9) return 'ease-out';
    if (c > 1.4 * a && c >= b * 0.9) return 'ease-in';
    return 'linear';
  }
  function camLabel(tx, ty, zs, rs, jit) {
    const cand = { pan: Math.abs(tx) / 0.025, tilt: Math.abs(ty) / 0.025, zoom: Math.abs(zs) / 0.03, roll: Math.abs(rs) / 3 };
    const k = Object.keys(cand).reduce((a, b) => cand[a] >= cand[b] ? a : b);
    if (cand[k] < 1) return jit > 0.004 ? 'handheld' : 'static';
    if (k === 'pan') return tx < 0 ? 'pan-right' : 'pan-left';
    if (k === 'tilt') return ty < 0 ? 'tilt-down' : 'tilt-up';
    if (k === 'zoom') return zs > 0 ? 'push-in' : 'pull-out';
    return rs > 0 ? 'roll-cw' : 'roll-ccw';
  }

  // ---------------------------------------------------------------- main
  // opts: { rate: playback rate (1 = every frame), onProgress(f, msg), maxSeconds }
  async function analyse(file, video, opts = {}) {
    const prog = opts.onProgress || (() => {});
    const url = URL.createObjectURL(file);
    video.muted = true; video.playsInline = true; video.src = url;
    await new Promise((res, rej) => { video.onloadedmetadata = res; video.onerror = () => rej(new Error('This browser cannot decode that video. Try an MP4 (H.264) or WebM file.')); });
    const VW = video.videoWidth, VH = video.videoHeight, dur = Math.min(video.duration || 0, opts.maxSeconds || 600);
    if (!dur || !isFinite(dur)) throw new Error('Could not read the video length.');

    // pass 1: find the part of the frame that changes (strips bars, page chrome in screen recordings)
    prog(0.01, 'Finding the picture area');
    const cw = 160, ch = Math.max(2, Math.round(VH * cw / VW)), c1 = document.createElement('canvas'); c1.width = cw; c1.height = ch;
    const x1 = c1.getContext('2d', { willReadFrequently: true });
    const samples = [];
    for (let i = 0; i < 24; i++) { await seek(video, dur * (i + 0.5) / 24); x1.drawImage(video, 0, 0, cw, ch); samples.push(gray(x1.getImageData(0, 0, cw, ch).data, cw * ch)); prog(0.01 + 0.04 * i / 24, 'Finding the picture area'); }
    const chg = new Uint8Array(cw * ch);
    for (let i = 1; i < samples.length; i++) for (let p = 0; p < chg.length; p++) if (Math.abs(samples[i][p] - samples[i - 1][p]) > 10) chg[p]++;
    const rowShare = y => { let s = 0; for (let x = 0; x < cw; x++) s += chg[y * cw + x] >= 3; return s / cw; };
    const colShare = x => { let s = 0; for (let y = 0; y < ch; y++) s += chg[y * cw + x] >= 3; return s / ch; };
    let y0 = 0, y1 = ch - 1, x0 = 0, x1c = cw - 1;
    while (y0 < ch - 1 && rowShare(y0) <= 0.04) y0++; while (y1 > y0 && rowShare(y1) <= 0.04) y1--;
    while (x0 < cw - 1 && colShare(x0) <= 0.04) x0++; while (x1c > x0 && colShare(x1c) <= 0.04) x1c--;
    let crop = null;
    if ((y1 - y0 + 1) * (x1c - x0 + 1) < 0.93 * cw * ch && (y1 - y0) > ch * 0.2 && (x1c - x0) > cw * 0.2)
      crop = [Math.round(x0 * VW / cw), Math.round(y0 * VH / ch), Math.round((x1c - x0 + 1) * VW / cw), Math.round((y1 - y0 + 1) * VH / ch)];
    const [sx, sy, sw, shh] = crop || [0, 0, VW, VH];
    const aw = AW, ah = Math.max(48, Math.round(shh * aw / sw / 2) * 2);

    // pass 2: play through and look at every frame
    const ca = document.createElement('canvas'); ca.width = aw; ca.height = ah; const xa = ca.getContext('2d', { willReadFrequently: true });
    const ct = document.createElement('canvas'); ct.width = 320; ct.height = Math.round(320 * shh / sw); const xt = ct.getContext('2d', { willReadFrequently: true });
    const thumbs = [], texS = [], pxS = [];
    const F = { t: [], diff: [], hd: [], luma: [], cam: [] };
    let prev = null, prevU = null, prevH = null, lastThumb = -1, lastTex = -1;
    const texEvery = Math.max(0.5, dur / 36), thumbEvery = dur > 240 ? 1 : dur > 60 ? 0.5 : 0.25;
    const onFrame = (mt) => {
      xa.drawImage(video, sx, sy, sw, shh, 0, 0, aw, ah);
      const d = xa.getImageData(0, 0, aw, ah).data, g = gray(d, aw * ah);
      const h = new Float32Array(32); for (let i = 0; i < g.length; i++) h[Math.min(31, g[i] >> 3)]++;
      for (let i = 0; i < 32; i++) h[i] /= g.length;
      let lm = 0; for (let i = 0; i < g.length; i++) lm += g[i]; lm /= g.length * 255;
      if (!prev) { F.diff.push(0); F.hd.push(0); F.cam.push(null); }
      else {
        let s = 0; for (let i = 0; i < g.length; i++) s += Math.abs(g[i] - prev[i]); s /= g.length;
        let hd = 0; for (let i = 0; i < 32; i++) hd += Math.abs(h[i] - prevH[i]); hd *= 0.5;
        F.diff.push(s); F.hd.push(hd);
        if (s < 0.9) F.cam.push(null); else { const m = motion(prevU, g, aw, ah); F.cam.push(m); }
      }
      if (!prev || F.diff[F.diff.length - 1] >= 0.9) prevU = g;
      prev = g; prevH = h; F.t.push(mt); F.luma.push(lm);
      if (mt - lastThumb >= thumbEvery) { lastThumb = mt; xt.drawImage(video, sx, sy, sw, shh, 0, 0, ct.width, ct.height); thumbs.push({ t: mt, url: ct.toDataURL('image/jpeg', 0.7) }); }
      if (mt - lastTex >= texEvery) {
        lastTex = mt; xt.drawImage(video, sx, sy, sw, shh, 0, 0, ct.width, ct.height);
        const id = xt.getImageData(0, 0, ct.width, ct.height).data; texS.push(texture(id, ct.width, ct.height));
        for (let i = 0; i < id.length; i += 4 * 37) pxS.push([id[i], id[i + 1], id[i + 2]]);
      }
    };
    await seek(video, 0);
    video.playbackRate = opts.rate || 1;
    const t0 = performance.now();
    await new Promise((res) => {
      let done = false;
      const finish = () => { if (!done) { done = true; video.pause(); res(); } };
      if ('requestVideoFrameCallback' in video) {
        const cb = (now, meta) => { if (done) return; onFrame(meta.mediaTime); prog(0.05 + 0.85 * meta.mediaTime / dur, 'Watching every frame'); if (meta.mediaTime >= dur - 0.02) return finish(); video.requestVideoFrameCallback(cb); };
        video.requestVideoFrameCallback(cb);
      } else {
        const tick = () => { if (done) return; onFrame(video.currentTime); prog(0.05 + 0.85 * video.currentTime / dur, 'Watching'); if (video.currentTime >= dur - 0.02) return finish(); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
      video.onended = finish;
      video.play().catch(finish);
      setTimeout(() => { if (video.currentTime >= dur - 0.05) finish(); }, (dur / (opts.rate || 1)) * 1000 + 3000);
    });
    prog(0.92, 'Measuring');
    const n = F.t.length;
    if (n < 5) throw new Error('Too few frames were decoded.');
    const dts = []; for (let i = 1; i < n; i++) dts.push(F.t[i] - F.t[i - 1]);
    const fps = clamp(1 / (median(dts.filter(x => x > 0)) || 1 / 30), 5, 240);
    // missed frames (playback skipped some): treat held detection only where steps are one frame long
    const T = F.t.map(t => t - F.t[0]);

    // cuts
    const nz = F.hd.filter(v => v > 0), cutThr = Math.max(0.28, median(nz) * 6), hw = Math.max(2, Math.round(fps * 0.5));
    const cuts = [];
    for (let i = 1; i < n; i++) {
      const nb = F.diff.slice(Math.max(1, i - hw), i).concat(F.diff.slice(i + 1, i + hw + 1)).filter(v => v > 0.9);
      const spike = !nb.length || F.diff[i] > 6 * median(nb);
      if ((F.hd[i] > cutThr && F.diff[i] > 12) || (spike && F.diff[i] > 4 && F.hd[i] > 0.04)) {
        let peak = true; for (let j = Math.max(1, i - 3); j < Math.min(n, i + 4); j++) if (F.hd[j] > F.hd[i]) peak = false;
        if (peak && (!cuts.length || T[i] - cuts[cuts.length - 1].t > 0.25)) cuts.push({ t: T[i], kind: 'cut', i });
      }
    }
    const k = Math.max(3, Math.round(fps * 0.4));
    for (let i = k; i < n; i++) {
      let mx = 0, sum = 0, dm = 0; for (let j = i - k + 1; j <= i; j++) { mx = Math.max(mx, F.hd[j]); sum += F.hd[j]; dm += F.diff[j]; }
      if (mx < cutThr * 0.8 && sum > Math.max(0.45, cutThr * 1.6) && dm / k > 2) {
        const seg = F.luma.slice(i - k, i + 1), lo = Math.min(...seg), hi = Math.max(...seg);
        const kind = lo < 0.06 && lo < Math.min(seg[0], seg[seg.length - 1]) - 0.05 ? 'fade-black' : hi > 0.94 && hi > Math.max(seg[0], seg[seg.length - 1]) + 0.05 ? 'fade-white' : 'dissolve';
        const t = T[i - (k >> 1)];
        if (cuts.every(c => Math.abs(c.t - t) > 0.6)) { cuts.push({ t, kind, i: i - (k >> 1) }); i += k; }
      }
    }
    cuts.sort((a, b) => a.t - b.t);
    const ev = []; for (const c of cuts) if (!ev.length || c.t - ev[ev.length - 1].t >= 0.25) ev.push(c);
    const D = T[n - 1] + 1 / fps;
    const bounds = [0].concat(ev.map(e => e.t), [D]), kinds = ['start'].concat(ev.map(e => e.kind));

    // holds
    const held = F.cam.map((c, i) => i > 0 && c === null), win = Math.max(1, Math.round(fps * 0.25));
    const active = held.map((_, i) => { let m = 0; for (let j = Math.max(0, i - win); j < Math.min(n, i + win + 1); j++) if (!held[j]) m++; return m >= 2; });
    for (const e of ev) { active[e.i] = false; if (e.i > 0) active[e.i - 1] = false; }
    let actN = 0, actU = 0; for (let i = 0; i < n; i++) if (active[i]) { actN++; if (!held[i]) actU++; }
    const drawn = fps * (actN ? actU / actN : 1);
    const runs = {}; let r = 0; for (let i = 1; i < n; i++) { if (!active[i]) { r = 0; continue; } if (held[i]) r++; else { runs[r + 1] = (runs[r + 1] || 0) + 1; r = 0; } }
    const on = +Object.keys(runs).reduce((a, b) => (runs[a] || 0) >= runs[b] ? a : b, 1);

    // camera per frame, per second, widths
    const cam = F.cam.map(c => c ? c.sol : [0, 0, 0, 0]), conf = F.cam.map(c => c ? c.conf : 0);
    const txs = cam.map(c => c[0] / aw * fps), tys = cam.map(c => c[1] / aw * fps), zs = cam.map(c => c[2] * fps), rs = cam.map(c => c[3] * 180 / Math.PI * fps);
    const speed = txs.map((v, i) => Math.hypot(v, tys[i]) + Math.abs(zs[i]) * 0.5);
    const shots = [];
    for (let s = 0; s < bounds.length - 1; s++) {
      const a = bounds[s], b = bounds[s + 1];
      const idx = []; for (let i = 0; i < n; i++) if (T[i] > a + 0.5 / fps && T[i] < b - 0.5 / fps) idx.push(i);
      const mov = idx.filter(i => !held[i]), good = mov.filter(i => conf[i] > 0.3), share = idx.length ? mov.length / idx.length : 0;
      const m = arr => good.length ? median(good.map(i => arr[i])) * share : 0;
      const tx = m(txs), ty = m(tys), z = m(zs), ro = m(rs), jit = good.length > 3 ? std(good.map(i => txs[i])) / fps : 0;
      const kind = camLabel(tx, ty, z, ro, jit);
      let path = [[0, 0, 0, 0]], acc = [0, 0, 0, 0];
      for (const i of idx) { if (conf[i] > 0.3) { acc = [acc[0] + cam[i][0] / aw, acc[1] + cam[i][1] / aw, acc[2] + Math.log1p(cam[i][2]), acc[3] + cam[i][3]]; } path.push(acc); }
      const P = Array.from({ length: 16 }, (_, q) => kind === 'static' ? [0, 0, 0, 0] : path[Math.round(q / 15 * (path.length - 1))].map(v => +v.toFixed(4)));
      const ai = idx.filter(i => active[i]);
      shots.push({ start: +a.toFixed(3), end: +b.toFixed(3), dur: +(b - a).toFixed(3), transition_in: kinds[s], camera: kind,
        pan: +tx.toFixed(4), tilt: +ty.toFixed(4), zoom: +z.toFixed(4), roll: +ro.toFixed(3), easing: easing(idx.map(i => speed[i])), jitter: +jit.toFixed(5),
        drawn_fps: +(fps * (ai.length ? ai.filter(i => !held[i]).length / ai.length : 1)).toFixed(2),
        activity: +(mean(idx.map(i => F.diff[i])) / 255 * fps).toFixed(3),
        local_motion: +(mean(mov.map(i => F.cam[i] ? F.cam[i].resid : 0)) / aw * fps).toFixed(4),
        luma: +mean(idx.map(i => F.luma[i])).toFixed(3), path: P });
    }
    // keyframes from the thumbnails
    shots.forEach(s => { const mid = (s.start + s.end) / 2 + F.t[0]; let best = null; for (const th of thumbs) if (!best || Math.abs(th.t - mid) < Math.abs(best.t - mid)) best = th; s.keyframe = best && best.url; });

    const pal = kmeans(pxS, 10).slice(0, 8);
    const avgT = key => +mean(texS.map(s => s.t[key])).toFixed(4), avgC = key => +mean(texS.map(s => s.c[key])).toFixed(4);
    const texture_ = {}; ['edge_density', 'flatness', 'grain', 'sharpness', 'vignette', 'glow', 'outline'].forEach(k => texture_[k] = avgT(k));
    const colour = {}; ['saturation', 'brightness', 'contrast', 'temperature', 'dark_share', 'light_share', 'vivid_share'].forEach(k => colour[k] = avgC(k));
    colour.palette = pal; colour.background = pal.length ? pal[0].hex : '#000000';
    colour.accents = [...pal].sort((a, b) => b.sat * (0.4 + b.lum) - a.sat * (0.4 + a.lum)).slice(0, 3).map(p => p.hex);

    prog(0.95, 'Listening');
    const audio = await audioStats(file, ev.map(e => e.t));
    const bucket = Math.max(1, Math.round(fps / 4)), act = [], spd = [];
    for (let i = 0; i < n; i += bucket) { act.push(+(mean(F.diff.slice(i, i + bucket)) / 255 * fps).toFixed(3)); spd.push(+mean(speed.slice(i, i + bucket)).toFixed(4)); }
    const lens = shots.map(s => s.dur), mixes = {}, eas = {}, trans = {};
    shots.forEach(s => { const b = s.camera.split('-')[0]; mixes[b] = (mixes[b] || 0) + s.dur; if (s.camera !== 'static') eas[s.easing] = (eas[s.easing] || 0) + 1; });
    shots.slice(1).forEach(s => trans[s.transition_in] = (trans[s.transition_in] || 0) + 1);
    Object.keys(mixes).forEach(k => mixes[k] = +(mixes[k] / D).toFixed(3));
    const sp = speed.filter((v, i) => !held[i] && v > 0.01); let smooth = 1;
    if (sp.length > 6) { const dd = []; for (let i = 1; i < sp.length; i++) dd.push(Math.abs(sp[i] - sp[i - 1])); smooth = 1 / (1 + median(dd) / (median(sp) + 1e-3)); }
    const prof = {
      version: 1, analyser: 'browser',
      source: { name: file.name, duration: +D.toFixed(3), capture_fps: +fps.toFixed(2), analysed_fps: +fps.toFixed(2), width: VW, height: VH, crop, aspect: +(sw / shh).toFixed(4), wall_seconds: +((performance.now() - t0) / 1000).toFixed(1) },
      timing: { shots: shots.length, asl: +mean(lens).toFixed(3), median_shot: +median(lens).toFixed(3), shot_len_cv: +(std(lens) / (mean(lens) || 1)).toFixed(3),
        min_shot: +Math.min(...lens).toFixed(3), max_shot: +Math.max(...lens).toFixed(3), cuts_per_min: +(60 * (shots.length - 1) / D).toFixed(2), transitions: trans },
      motion: { drawn_fps: +drawn.toFixed(2), on, still_share: +(1 - active.filter(Boolean).length / n).toFixed(3), camera_mix: mixes, easing_mix: eas,
        pan_speed: +mean(shots.map(s => Math.abs(s.pan) + Math.abs(s.tilt))).toFixed(4), zoom_speed: +mean(shots.map(s => Math.abs(s.zoom))).toFixed(4),
        roll_speed: +mean(shots.map(s => Math.abs(s.roll))).toFixed(3), jitter: +mean(shots.map(s => s.jitter)).toFixed(5), activity: +mean(act).toFixed(3),
        local_motion: +mean(shots.map(s => s.local_motion)).toFixed(4), smoothness: +smooth.toFixed(3) },
      colour, texture: texture_, audio, rhythm: { bucket: 0.25, activity: act.slice(0, 2400), camera_speed: spd.slice(0, 2400) },
      shots_detail: shots,
      look: { medium: '', subjects: '', linework: '', shading: '', typography: '', composition: '', transitions_notes: '', motifs: [], notes: '' },
    };
    prof.tags = tags(prof);
    URL.revokeObjectURL(url);
    prog(1, 'Done');
    return prof;
  }

  function tags(p) {
    const t = [], tm = p.timing, tx = p.texture, c = p.colour, mo = p.motion, asl = tm.asl;
    t.push(asl < 1.2 ? 'rapid-fire cutting' : asl < 2.5 ? 'fast cutting' : asl < 6 ? 'measured pacing' : 'long takes');
    t.push(mo.drawn_fps < 14 ? `limited animation (~${Math.round(mo.drawn_fps)} drawings/s)` : mo.drawn_fps < 20 ? 'animated on twos' : 'smooth full-rate motion');
    const top = Object.keys(mo.camera_mix).sort((a, b) => mo.camera_mix[b] - mo.camera_mix[a])[0] || 'static';
    t.push({ static: 'locked-off camera', pan: 'panning camera', tilt: 'tilting camera', push: 'push-ins', pull: 'pull-outs', roll: 'rolling camera', handheld: 'handheld drift' }[top] || top);
    if (mo.local_motion > 0.03) t.push('lots of in-frame movement');
    if (tx.flatness > 0.6) t.push('flat fills'); else if (tx.flatness < 0.25) t.push('dense texture / detail');
    if (tx.grain > 0.02) t.push('visible grain');
    if (tx.outline > 0.35 && tx.edge_density > 0.03) t.push('dark ink outlines');
    if (tx.vignette > 0.15) t.push('vignette');
    if (c.saturation > 0.45) t.push('saturated colour'); else if (c.saturation < 0.12) t.push('near-monochrome');
    if (c.brightness < 0.25) t.push('low-key / dark'); else if (c.brightness > 0.65) t.push('high-key / bright');
    if (c.temperature > 0.06) t.push('warm'); else if (c.temperature < -0.06) t.push('cool');
    const tr = tm.transitions; if ((tr.dissolve || 0) + (tr['fade-black'] || 0) + (tr['fade-white'] || 0) > (tr.cut || 0)) t.push('soft transitions');
    if (p.audio && p.audio.cuts_on_onsets > 0.6 && tm.shots > 4) t.push('cuts on the beat');
    return t;
  }

  root.StyleAnalyse = { analyse, tags };
})(window);
