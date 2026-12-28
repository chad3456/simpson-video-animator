// Render a paper-cut film to MP4: headless Chromium draws each frame on a canvas, ffmpeg encodes and muxes the soundtrack.
// Usage: node papercut/engine/render.mjs papercut/films/<slug> [--fps 24] [--from 0] [--to 1e9] [--stills 10,42] [--out film.mp4] [--crf 21]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const filmDir = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = Number(opt('fps', 24)), from = Number(opt('from', 0)), to = Number(opt('to', 1e9)), stills = opt('stills', null);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('console', m => { if (m.type() === 'error') console.error('page:', m.text()); });
page.on('pageerror', e => console.error('pageerror:', e.message));
const rel = path.relative(path.join(root, 'papercut/engine'), filmDir);
await page.goto(`http://127.0.0.1:${port}/papercut/engine/player.html?render=1&film=${encodeURIComponent(rel)}`);
await page.waitForFunction('window.__ready === true', null, { timeout: 60000 });
const duration = await page.evaluate('PCF.duration');
const grab = async t => { const d = await page.evaluate(t => { PCF.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
if (stills) {
  const outDir = path.join(filmDir, 'stills'); fs.mkdirSync(outDir, { recursive: true });
  for (const s of stills.split(',')) fs.writeFileSync(path.join(outDir, `still-${s}.jpg`), await grab(Number(s)));
  console.log('stills written'); await browser.close(); server.close(); process.exit(0);
}
const end = Math.min(duration, to), frames = Math.ceil((end - from) * fps);
const out = path.resolve(filmDir, opt('out', 'film.mp4'));
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-ss', String(from), '-t', String(end - from), '-i', path.join(filmDir, 'film.wav'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', String(opt('crf', 21)), '-tune', 'animation',
  '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const buf = await grab(from + f / fps);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % (fps * 20) === 0) console.log(`frame ${f}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await browser.close(); server.close(); console.log('wrote', out);
