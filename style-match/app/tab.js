// The Style Match tab of the gallery (index.html): drop in a reference video, see it dissected, and preview,
// edit and record a new piece in the same rhythm, motion and look. Needs styler.js and analyse.js.
(function (root) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (el, q) => el.querySelector(q);
  const pct = v => `${Math.round(v * 100)}%`;
  let state = { profile: null, piece: null, refUrl: null, sm: null, playing: false, t: 0, images: [] };

  const CSS = `
  #sm { display: grid; gap: 22px; }
  #sm .panel { background: var(--surface); border: 2px solid var(--line); border-radius: 12px; padding: 18px; display: grid; gap: 14px; }
  #sm h3 { font: 400 30px/1 Bangers, Impact, sans-serif; letter-spacing: .03em; margin: 0; }
  #sm h3 small { font: 700 14px Nunito, sans-serif; color: var(--muted); letter-spacing: 0; margin-left: 8px; }
  #sm .drop { border: 2px dashed var(--line); border-radius: 10px; padding: 28px; text-align: center; color: var(--muted); cursor: pointer; }
  #sm .drop.over, #sm .drop:hover { border-color: var(--toon); color: var(--fg); }
  #sm .row { align-items: center; }
  #sm select, #sm input[type=text], #sm textarea { font: 600 15px Nunito, sans-serif; background: var(--bg); color: var(--fg); border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; }
  #sm textarea { width: 100%; min-height: 110px; resize: vertical; }
  #sm textarea.code { font: 13px/1.45 ui-monospace, Menlo, monospace; min-height: 260px; }
  #sm .bar { height: 10px; background: var(--bg); border-radius: 99px; overflow: hidden; }
  #sm .bar i { display: block; height: 100%; width: 0; background: var(--toon); transition: width .2s; }
  #sm .stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  #sm .stat { background: var(--bg); border-radius: 10px; padding: 10px 12px; }
  #sm .stat b { display: block; font: 900 24px/1.1 Nunito, sans-serif; }
  #sm .stat span { font-size: 13px; color: var(--muted); }
  #sm .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  #sm .tag { font: 800 13px Nunito, sans-serif; padding: 4px 10px; border-radius: 99px; background: var(--toon); color: var(--ink); }
  #sm .swatches { display: flex; height: 54px; border-radius: 8px; overflow: hidden; border: 2px solid var(--ink); }
  #sm .swatches div { display: grid; place-items: end start; padding: 4px; font: 700 11px ui-monospace, monospace; }
  #sm .timeline { display: flex; height: 62px; gap: 1px; border-radius: 6px; overflow: hidden; background: var(--ink); }
  #sm .timeline div { background-size: cover; background-position: center; min-width: 2px; position: relative; }
  #sm .timeline div.fade::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 6px; background: linear-gradient(90deg, #fff8, transparent); }
  #sm .meters { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px 18px; }
  #sm .meter { display: grid; grid-template-columns: 110px 1fr 44px; gap: 8px; align-items: center; font-size: 14px; }
  #sm .meter .bar i { transition: none; }
  #sm .split { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  #sm .split.one { grid-template-columns: 1fr; }
  #sm .split video, #sm .split canvas { width: 100%; aspect-ratio: auto; border: 4px solid var(--ink); border-radius: 6px; background: #000; box-shadow: none; display: block; }
  #sm .cap { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
  #sm .note { font-size: 14px; color: var(--muted); margin: 0; }
  #sm .err { color: var(--hot); font-weight: 800; }
  #sm .keyframes { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 6px; }
  #sm .keyframes img { width: 100%; border-radius: 4px; display: block; }
  #sm .keyframes figure { margin: 0; font-size: 11px; color: var(--muted); }
  @media (max-width: 700px) { #sm .split { grid-template-columns: 1fr; } }`;

  function mount(el, base) {
    if (el.dataset.ready) return;
    el.dataset.ready = '1';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el.innerHTML = `
    <div id="sm">
      <p class="note" style="font-size:16px;color:var(--fg)">Give it a reference video. It watches every frame and learns the cutting rhythm, how often the picture is redrawn (ones, twos, threes), how the camera moves and eases, the palette and the texture. Then it builds a new piece with your words in the same style. Your video stays on your computer; nothing is uploaded.</p>
      <section class="panel">
        <h3>1 · Reference <small>MP4, WebM or MOV your browser can play</small></h3>
        <label class="drop" id="sm-drop"><input type="file" id="sm-file" accept="video/*" hidden><b>Drop a video here</b> or click to choose one</label>
        <div class="row">
          <label>Analysis <select id="sm-rate"><option value="1">Every frame (real time)</option><option value="2">Fast (2x, may skip frames)</option></select></label>
          <span style="flex:1"></span>
          <label class="btn ghost" style="cursor:pointer">Load profile.json<input type="file" id="sm-prof" accept=".json,application/json" hidden></label>
          <button class="btn ghost" id="sm-sample">Try the sample profile</button>
        </div>
        <div id="sm-prog" hidden><div class="bar"><i></i></div><p class="cap" id="sm-msg"></p></div>
        <video id="sm-watch" muted playsinline hidden style="max-width:420px;box-shadow:none;border-width:2px"></video>
      </section>
      <section class="panel" id="sm-report" hidden></section>
      <section class="panel" id="sm-make" hidden>
        <h3>3 · Recreate <small>new content, same style</small></h3>
        <div class="split one" style="gap:8px">
          <label>What should the new piece say? One line per beat.
            <textarea id="sm-lines">Ideas move fast
Make them feel inevitable
Draft, test, repeat
Built to be remembered</textarea></label>
        </div>
        <div class="row">
          <label class="btn ghost" style="cursor:pointer">Add your images<input type="file" id="sm-imgs" accept="image/*" multiple hidden></label>
          <span id="sm-imgn" class="cap"></span>
          <label><input type="checkbox" id="sm-len"> Match the reference's length</label>
          <span style="flex:1"></span>
          <button class="btn" id="sm-build">Build piece</button>
        </div>
        <div class="split" id="sm-stage">
          <div><canvas id="sm-canvas" width="1280" height="720"></canvas><p class="cap">New piece</p></div>
          <div id="sm-refbox"><video id="sm-ref" muted playsinline controls></video><p class="cap">Reference</p></div>
        </div>
        <div class="row">
          <button class="btn" id="sm-play">Play</button>
          <button class="btn ghost" id="sm-both">Play side by side</button>
          <input type="range" id="sm-seek" min="0" max="1000" value="0" style="flex:1">
          <span id="sm-clock" class="cap"></span>
        </div>
        <div class="row">
          <button class="btn ghost" id="sm-rec">Record WebM</button>
          <button class="btn ghost" id="sm-dl-prof">Download profile.json</button>
          <button class="btn ghost" id="sm-dl-piece">Download piece.json</button>
          <span id="sm-recmsg" class="cap"></span>
        </div>
        <details><summary style="cursor:pointer;font-weight:800">Edit the piece (JSON)</summary>
          <p class="note">Scene kinds: type, lines, grid, strokes, blobs, particles, image, split, solid. Each scene can set text, dur, shots (split one scene into several reference-timed cuts), camera, transition, background, color, colors. See style-match/PIECE.md in the repo.</p>
          <textarea class="code" id="sm-json" spellcheck="false"></textarea>
          <div class="row"><button class="btn" id="sm-apply">Apply edits</button><span id="sm-jerr" class="err"></span></div>
        </details>
        <p class="note">For a finished MP4 with custom-drawn scenes, music and a check score against the reference, ask Claude to use the <b>style-match</b> skill with this reference (the profile downloaded here works too).</p>
      </section>
    </div>`;

    const file = $(el, '#sm-file'), drop = $(el, '#sm-drop');
    file.onchange = () => file.files[0] && run(file.files[0]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) run(f); };
    $(el, '#sm-prof').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { setProfile(JSON.parse(await f.text()), null); } catch (err) { msg('Could not read that profile: ' + err.message, true); } };
    $(el, '#sm-sample').onclick = async () => { const p = await fetch(base + 'pieces/studio-reel-profile.json').then(r => r.json()); setProfile(p, null); };
    $(el, '#sm-imgs').onchange = e => { state.images.forEach(u => URL.revokeObjectURL(u)); state.images = [...e.target.files].map(f => URL.createObjectURL(f)); $(el, '#sm-imgn').textContent = state.images.length ? `${state.images.length} image(s)` : ''; };
    $(el, '#sm-build').onclick = () => { state.piece = suggest(state.profile, $(el, '#sm-lines').value, state.images, $(el, '#sm-len').checked); $(el, '#sm-json').value = JSON.stringify(state.piece, null, 1); preview(); };
    $(el, '#sm-apply').onclick = () => { try { state.piece = JSON.parse($(el, '#sm-json').value); $(el, '#sm-jerr').textContent = ''; preview(); } catch (err) { $(el, '#sm-jerr').textContent = err.message; } };
    $(el, '#sm-play').onclick = () => toggle();
    $(el, '#sm-both').onclick = () => { const v = $(el, '#sm-ref'); state.t = 0; if (v.src) { v.currentTime = 0; v.play(); } toggle(true); };
    $(el, '#sm-seek').oninput = e => { if (!state.sm) return; state.t = e.target.value / 1000 * state.sm.duration; state.sm.renderAt(state.t); clock(); };
    $(el, '#sm-dl-prof').onclick = () => state.profile && download('profile.json', JSON.stringify(stripThumbs(state.profile), null, 1));
    $(el, '#sm-dl-piece').onclick = () => state.piece && download('piece.json', JSON.stringify(state.piece, null, 1));
    $(el, '#sm-rec').onclick = record;

    function msg(m, err) { const p = $(el, '#sm-prog'); p.hidden = false; $(el, '#sm-msg').innerHTML = err ? `<span class="err">${esc(m)}</span>` : esc(m); }

    async function run(f) {
      const watch = $(el, '#sm-watch');
      watch.hidden = false; $(el, '#sm-prog').hidden = false;
      const bar = $(el, '#sm-prog i');
      try {
        const prof = await StyleAnalyse.analyse(f, watch, { rate: Number($(el, '#sm-rate').value), onProgress: (p, m) => { bar.style.width = pct(p); $(el, '#sm-msg').textContent = `${m}… ${pct(p)}`; } });
        watch.hidden = true;
        if (state.refUrl) URL.revokeObjectURL(state.refUrl);
        state.refUrl = URL.createObjectURL(f);
        $(el, '#sm-msg').textContent = `Analysed ${prof.source.duration.toFixed(1)}s in ${prof.source.wall_seconds}s.`;
        setProfile(prof, state.refUrl);
      } catch (err) { watch.hidden = true; msg(err.message || String(err), true); }
    }

    function setProfile(p, refUrl) {
      state.profile = p;
      report(p);
      $(el, '#sm-make').hidden = false;
      const rv = $(el, '#sm-ref');
      if (refUrl) { rv.src = refUrl; rv.preload = 'auto'; rv.onloadeddata = () => { if (rv.currentTime === 0) rv.currentTime = 0.05; }; $(el, '#sm-stage').classList.remove('one'); $(el, '#sm-refbox').hidden = false; }
      else { rv.removeAttribute('src'); $(el, '#sm-stage').classList.add('one'); $(el, '#sm-refbox').hidden = true; }
      $(el, '#sm-build').click();
    }

    function report(p) {
      const r = $(el, '#sm-report'); r.hidden = false;
      const mo = p.motion, tm = p.timing, c = p.colour, tx = p.texture, a = p.audio;
      const camMix = Object.entries(mo.camera_mix || {}).map(([k, v]) => `${k} ${pct(v)}`).join(', ');
      const trans = Object.entries(tm.transitions || {}).map(([k, v]) => `${v} ${k}`).join(', ') || 'none';
      const D = p.source.duration || 1;
      const meters = [['flat fills', tx.flatness, 1], ['detail (edges)', tx.edge_density, 0.2], ['grain', tx.grain, 0.05], ['ink outlines', tx.outline, 1], ['vignette', Math.max(0, tx.vignette), 0.5],
        ['saturation', c.saturation, 1], ['brightness', c.brightness, 1], ['contrast', c.contrast, 0.4], ['in-frame motion', mo.local_motion, 0.3], ['camera smoothness', mo.smoothness, 1]];
      r.innerHTML = `
        <h3>2 · What it learned <small>${esc(p.source.name || '')}${p.source.crop ? ' · cropped to the moving picture' : ''}</small></h3>
        <div class="tags">${(p.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="stats">
          <div class="stat"><b>${tm.shots}</b><span>shots in ${D.toFixed(1)}s</span></div>
          <div class="stat"><b>${tm.asl.toFixed(2)}s</b><span>average shot (median ${tm.median_shot.toFixed(2)}s)</span></div>
          <div class="stat"><b>${mo.drawn_fps.toFixed(1)}</b><span>drawings per second (capture ${p.source.capture_fps})</span></div>
          <div class="stat"><b>${tm.cuts_per_min}</b><span>cuts per minute · ${esc(trans)}</span></div>
          <div class="stat"><b>${pct(mo.still_share || 0)}</b><span>of the time the picture holds still</span></div>
          <div class="stat"><b>${a && a.bpm ? a.bpm : '–'}</b><span>${a && a.bpm ? `bpm · ${a.cuts_on_onsets != null ? pct(a.cuts_on_onsets) + ' of cuts on a hit' : ''}` : 'no usable soundtrack'}</span></div>
        </div>
        <p class="note"><b>Camera:</b> ${esc(camMix)} · easing on moving shots: ${esc(Object.entries(mo.easing_mix || {}).map(([k, v]) => `${k} ${v}`).join(', ') || 'none')}</p>
        <div><div class="swatches">${(c.palette || []).map(q => `<div style="flex:${q.share};background:${q.hex};color:${q.lum > 0.5 ? '#111' : '#fff'}">${q.hex}</div>`).join('')}</div><p class="cap">Palette, by share of screen time</p></div>
        <div><div class="timeline">${(p.shots_detail || []).map(s => `<div class="${s.transition_in !== 'cut' && s.transition_in !== 'start' ? 'fade' : ''}" title="${s.dur.toFixed(2)}s · ${esc(s.camera)} · ${esc(s.easing)} · ${s.drawn_fps} fps" style="flex:${s.dur};${s.keyframe && s.keyframe.startsWith('data:') ? `background-image:url(${s.keyframe})` : `background:${(s.palette && s.palette[0]) || '#333'}`}"></div>`).join('')}</div><p class="cap">Every shot, as wide as it lasts (hover for camera, easing and drawing rate)</p></div>
        <div><canvas id="sm-chart" width="1100" height="120" style="width:100%;height:120px;aspect-ratio:auto;border:0;box-shadow:none;background:var(--bg);border-radius:8px"></canvas><p class="cap"><span style="color:#ffc440">activity</span> and <span style="color:#64c8ff">camera speed</span> over time; pink ticks are cuts</p></div>
        <div class="meters">${meters.map(([k, v, m]) => `<div class="meter"><span>${k}</span><div class="bar"><i style="width:${Math.min(100, (v || 0) / m * 100)}%"></i></div><span class="cap">${(v || 0).toFixed(2)}</span></div>`).join('')}</div>
        ${(p.shots_detail || []).some(s => s.keyframe && s.keyframe.startsWith('data:')) ? `<details><summary style="cursor:pointer;font-weight:800">Keyframes (one per shot)</summary><div class="keyframes">${p.shots_detail.map((s, i) => s.keyframe ? `<figure><img src="${s.keyframe}" alt=""><figcaption>${i + 1} · ${s.dur.toFixed(2)}s · ${esc(s.camera)}</figcaption></figure>` : '').join('')}</div></details>` : ''}`;
      const cv = $(r, '#sm-chart'), x = cv.getContext('2d'), act = p.rhythm.activity || [], sp = p.rhythm.camera_speed || [];
      const line = (v, col) => { if (!v.length) return; const m = Math.max(...v, 1e-6); x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); v.forEach((y, i) => { const X = i / Math.max(1, v.length - 1) * cv.width, Y = 100 - y / m * 90; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); };
      line(act, '#ffc440'); line(sp, '#64c8ff');
      x.fillStyle = '#ff5c93'; (p.shots_detail || []).forEach(s => x.fillRect(s.start / D * cv.width, 104, 2, 16));
    }

    function preview() {
      const cv = $(el, '#sm-canvas'), p = state.profile; if (!p || !state.piece) return;
      const aspect = state.piece.aspect || (p.source && p.source.aspect) || 16 / 9;
      cv.width = 1280; cv.height = Math.round(1280 / aspect / 2) * 2;
      state.playing = false; $(el, '#sm-play').textContent = 'Play';
      state.sm = StyleMatch.create(cv, p, state.piece, { base: base + 'pieces/' });
      state.t = 0;
      state.sm.ready.then(() => { state.sm.renderAt(0.4); clock(); });
    }

    let raf = 0, startAt = 0;
    function toggle(force) {
      if (!state.sm) return;
      state.playing = force ?? !state.playing;
      $(el, '#sm-play').textContent = state.playing ? 'Pause' : 'Play';
      if (!state.playing) { $(el, '#sm-ref').pause(); return; }
      startAt = performance.now() / 1000 - state.t;
      cancelAnimationFrame(raf);
      const tick = () => {
        if (!state.playing) return;
        state.t = performance.now() / 1000 - startAt;
        if (state.t >= state.sm.duration) { state.t = 0; startAt = performance.now() / 1000; }
        state.sm.renderAt(state.t); $(el, '#sm-seek').value = state.t / state.sm.duration * 1000; clock();
        raf = requestAnimationFrame(tick);
      };
      tick();
    }
    function clock() { const f = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; $(el, '#sm-clock').textContent = state.sm ? `${f(state.t)} / ${f(state.sm.duration)}` : ''; }

    async function record() {
      if (!state.sm) return;
      const cv = $(el, '#sm-canvas');
      if (!cv.captureStream || !root.MediaRecorder) { $(el, '#sm-recmsg').textContent = 'This browser cannot record a canvas.'; return; }
      toggle(false);
      const stream = cv.captureStream(30), type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 8e6 } : {}), chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const done = new Promise(r => rec.onstop = r);
      rec.start(250);
      const t0 = performance.now() / 1000, D = state.sm.duration;
      await new Promise(res => { const step = () => { const t = performance.now() / 1000 - t0; if (t >= D) return res(); state.sm.renderAt(t); $(el, '#sm-recmsg').textContent = `Recording… ${Math.round(t / D * 100)}%`; requestAnimationFrame(step); }; step(); });
      rec.stop(); await done;
      const blob = new Blob(chunks, { type: 'video/webm' });
      download('style-match.webm', blob);
      $(el, '#sm-recmsg').textContent = `Saved style-match.webm (${(blob.size / 1e6).toFixed(1)} MB).`;
    }
  }

  function stripThumbs(p) { const q = JSON.parse(JSON.stringify(p)); (q.shots_detail || []).forEach(s => { if (s.keyframe && s.keyframe.startsWith('data:')) delete s.keyframe; }); return q; }

  function download(name, data) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // A starter piece: your lines as kinetic type, with motif scenes chosen from what the reference looks like.
  function suggest(p, text, images, matchLength) {
    const lines = String(text || '').split('\n').map(s => s.trim()).filter(Boolean);
    const tx = p.texture || {}, c = p.colour || {}, mo = p.motion || {}, tm = p.timing || {};
    const motifs = [];
    if ((tx.flatness ?? 0.5) > 0.55) motifs.push('lines', 'blobs'); else motifs.push('strokes', 'blobs');
    if ((c.saturation || 0) > 0.35 || (tx.glow || 0) > 0.05) motifs.push('strokes');
    if ((mo.local_motion || 0) > 0.05 || (mo.activity || 0) > 1) motifs.push('particles');
    motifs.push('grid');
    const fast = (tm.median_shot || 2) < 0.9;
    const scenes = []; let mi = 0, ii = 0;
    const first = lines[0] || 'Your idea here';
    scenes.push({ kind: 'type', text: first.split(/\s+/)[0].toLowerCase() + '_', reveal: 'type', size: 0.08 });
    lines.forEach((ln, i) => {
      if (images.length) scenes.push({ kind: 'image', src: images[ii++ % images.length] });
      scenes.push({ kind: 'type', text: ln, reveal: i % 3 === 2 ? 'letters' : 'words' });
      const m = motifs[mi++ % motifs.length];
      scenes.push(Object.assign({ kind: m }, fast && i % 2 === 1 ? { shots: 4 } : {}, m === 'grid' ? { under: { kind: 'strokes' }, labels: ln.toUpperCase().split(/\s+/).slice(0, 4) } : {}));
    });
    const piece = { title: 'Style match: ' + first, note: `Timed and styled by ${p.source && p.source.name || 'the reference'}.`, scenes };
    if (matchLength && p.source && p.source.duration) piece.duration = Math.round(p.source.duration * 10) / 10;
    return piece;
  }

  root.StyleMatchTab = { mount, suggest };
})(window);
