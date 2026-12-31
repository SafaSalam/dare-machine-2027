// Renders the reel to promo/out/. Usage: node promo/reel/render.mjs [frame ...] (frames only, as stills)
import { spawn, execFileSync } from 'node:child_process';
import { createReadStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), OUT = join(ROOT, 'promo/out'), SHOTS = join(OUT, 'frames');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const stills = process.argv.slice(2).map(Number), wholeReel = !stills.length;

const server = createServer((req, res) => {
  const path = join(ROOT, normalize(new URL(req.url, 'http://x').pathname));
  res.setHeader('content-type', TYPES[extname(path)] || 'application/octet-stream');
  createReadStream(path).on('error', () => { res.statusCode = 404; res.end(); }).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));

rmSync(SHOTS, { recursive: true, force: true });
mkdirSync(SHOTS, { recursive: true });
const FRAMES = 600; // 20 seconds at 30 a second, as in reel.js
const todo = !wholeReel ? stills : Array.from({ length: FRAMES }, (_, i) => i);
const browser = await chromium.launch();
await Promise.all([0, 1, 2, 3].map(async () => {
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await page.goto(`http://127.0.0.1:${server.address().port}/promo/reel/index.html?render`);
  await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
  for (let n; (n = todo.shift()) !== undefined;) writeFileSync(join(SHOTS, `${String(n).padStart(4, '0')}.jpg`), await page.evaluate(i => window.frameJpeg(i), n), 'base64');
}));
await browser.close();
server.close();

if (wholeReel) {
  execFileSync('python3', [join(ROOT, 'promo/reel/music.py'), join(OUT, 'music.wav')], { stdio: 'inherit' });
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', join(SHOTS, '%04d.jpg'), '-i', join(OUT, 'music.wav'),
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-profile:v', 'high',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k',
    '-t', '20', '-movflags', '+faststart', join(OUT, 'dare-machine-reel.mp4')], { stdio: 'inherit' });
  process.exitCode ||= await new Promise(r => ff.on('exit', r));
}
