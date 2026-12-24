// Render a style-matched piece to MP4: headless Chromium draws each frame on a canvas, ffmpeg encodes.
// Usage:
//   node style-match/engine/render.mjs --profile .style-match/ref/profile.json --piece style-match/pieces/demo.json
//        [--out out.mp4] [--fps 30] [--width 1280] [--audio music.wav] [--stills 1,4.5,9] [--crf 20]
// Stills are written next to --out as <out>-still-<t>.jpg. The page is served from the repo root, so
// --profile and --piece must live inside the repo (the .style-match/ folder is fine; it is gitignored).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
// require() also finds a globally installed playwright (NODE_PATH), which a bare ESM import does not
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const profile = path.resolve(opt('profile', 'style-match/pieces/demo-profile.json'));
const piece = path.resolve(opt('piece', 'style-match/pieces/demo.json'));
const out = path.resolve(opt('out', piece.replace(/\.json$/, '.mp4')));
const fps = Number(opt('fps', 30)), width = Number(opt('width', 1280)), stills = opt('stills', null), audio = opt('audio', null);
for (const p of [profile, piece]) if (!p.startsWith(root)) { console.error(`${p} must be inside ${root}`); process.exit(1); }

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;
const url = p => '/' + path.relative(root, p).split(path.sep).map(encodeURIComponent).join('/');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width, height: Math.round(width * 1.2) } });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
await page.goto(`http://127.0.0.1:${port}/style-match/engine/player.html?render=1&w=${width}&profile=${encodeURIComponent(url(profile))}&piece=${encodeURIComponent(url(piece))}`);
await page.waitForFunction('window.__ready === true', null, { timeout: 60000 });
const duration = await page.evaluate('SM.duration');
const grab = async t => {
  const b64 = await page.evaluate(t => { SM.renderAt(t); return document.getElementById('stage').toDataURL('image/jpeg', 0.92).slice(23); }, t);
  return Buffer.from(b64, 'base64');
};

if (stills) {
  for (const s of stills.split(',')) {
    const f = out.replace(/\.mp4$/, '') + `-still-${s}.jpg`;
    fs.writeFileSync(f, await grab(Number(s))); console.log('wrote', f);
  }
  await browser.close(); server.close(); process.exit(0);
}

const frames = Math.ceil(duration * fps);
const ffArgs = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-'];
if (audio) ffArgs.push('-i', path.resolve(audio));
ffArgs.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', String(opt('crf', 20)), '-t', String(duration));
if (audio) ffArgs.push('-c:a', 'aac', '-b:a', '160k', '-shortest');
ffArgs.push('-movflags', '+faststart', out);
const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const buf = await grab(f / fps);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % (fps * 5) === 0) console.log(`frame ${f}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close(); server.close();
console.log(`wrote ${out} (${duration.toFixed(2)}s)`);
