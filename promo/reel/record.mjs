// Records the real app being used, in one take, to promo/out/. Usage: node promo/reel/record.mjs
import { execFileSync } from 'node:child_process';
import { createReadStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), OUT = join(ROOT, 'promo/out'), SHOTS = join(OUT, 'frames');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const FPS = 30, START = new Date('2027-01-10T18:30:00').getTime();

const server = createServer((req, res) => {
  const path = join(ROOT, normalize(new URL(req.url, 'http://x').pathname));
  res.setHeader('content-type', TYPES[extname(path)] || 'application/octet-stream');
  createReadStream(path).on('error', () => { res.statusCode = 404; res.end(); }).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
rmSync(SHOTS, { recursive: true, force: true });
mkdirSync(SHOTS, { recursive: true });

// A sticker book that's been in use for a few days.
const BOOK = {
  v: 1, size: 'weekend', muted: false, drawn: null, own: [],
  stickers: [
    { id: 'whole-sunset', done: '2027-01-02', memory: 'Forgot my phone. Glad I did.' },
    { id: 'odd-flavour', done: '2027-01-05', memory: 'Blue cheese. Never again.' },
    { id: 'scary-thing', done: null, memory: '' },
    { id: 'mystery-country', done: null, memory: '' },
  ],
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.setDefaultTimeout(5000);
page.on('pageerror', e => { console.error(e); process.exitCode = 1; });
await page.clock.install({ time: START - 60000 });
await page.addInitScript(book => {
  if (window === top) { window.tones = []; return; }
  localStorage.setItem('dare-machine-2027', JSON.stringify(book));
  // Which dares come out in this take: the party, then the blanket fort.
  const picks = [6.5 / 8, 1.5 / 7];
  const random = Math.random;
  Math.random = () => picks.shift() ?? random();
  // Note every sound the game makes, so the soundtrack is the game's own.
  window.AudioContext = class {
    state = 'running'; currentTime = 0; destination = {};
    createGain() { const g = { gain: { setValueAtTime(v) { g.volume = v; }, exponentialRampToValueAtTime() {} }, connect: x => x }; return g; }
    createOscillator() {
      const tone = {};
      return {
        frequency: { setValueAtTime(v) { tone.from = v; }, exponentialRampToValueAtTime(v) { tone.to = v; } },
        connect(g) { tone.gain = g; return g; },
        start(t) { tone.start = t; },
        stop(t) { top.tones.push({ at: Date.now(), start: tone.start, length: t - tone.start, from: tone.from, to: tone.to, volume: tone.gain.volume }); },
      };
    }
  };
}, BOOK);
await page.goto(`http://127.0.0.1:${server.address().port}/promo/reel/stage.html`);
const app = page.frames()[1];
await app.waitForSelector('#twist .ink');
await page.evaluate(() => document.fonts.load("700 84px 'Shantell Sans'"));
await app.evaluate(() => Promise.all(["32px 'Delicious Handrawn'", "500 17px 'Shantell Sans'", "700 17px 'Shantell Sans'"].map(f => document.fonts.load(f))));
await page.clock.pauseAt(START);

/* ---- camera ---- */
let shot = 0;
const touch = { x: 860, y: 1500, show: 0, press: 0 };
const caption = { text: '', since: 0, until: 0 }, lines = [];
const keys = [], taps = [];
async function frame() {
  await page.clock.runFor(Math.round((shot + 1) * 1000 / FPS) - Math.round(shot * 1000 / FPS));
  // Captions wait their turn, and stay up just long enough to read.
  if (lines.length && shot >= caption.until) {
    caption.text = lines.shift();
    caption.since = shot;
    caption.until = shot + Math.round((0.42 + caption.text.length * 0.034) * FPS);
  }
  await page.evaluate(({ touch: t, text, size }) => {
    const dot = document.getElementById('touch').style, words = document.getElementById('caption');
    dot.left = `${t.x}px`; dot.top = `${t.y}px`; dot.opacity = t.show; dot.transform = `scale(${1 - t.press * 0.22})`;
    if (words.textContent !== text) words.textContent = text;
    words.style.transform = `scale(${size})`;
  }, { touch, text: caption.text, size: [1.12, 1.06, 1.02][shot - caption.since] ?? 1 });
  writeFileSync(join(SHOTS, `${String(shot++).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 95 }));
}
const now = () => shot / FPS;
const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const say = (...text) => { lines.push(...text); };
async function during(seconds, each = () => {}) {
  const n = Math.max(1, Math.round(seconds * FPS));
  for (let i = 1; i <= n; i++) { await each(i / n); await frame(); }
}
/** Let the captions catch up, plus a little extra. */
async function read(extra = 0) {
  while (lines.length || shot < caption.until) await wait(1 / FPS);
  if (extra) await wait(extra);
}
/** Until the capsule drops and the dare is showing. */
async function landed() {
  while (!(await app.locator('#accept').isVisible())) await wait(1 / FPS);
}
const wait = seconds => during(seconds, () => { touch.show = Math.max(0, touch.show - 0.08); });

/** Move a thumb to something, slightly off its middle and along a curve, then tap it for real. */
async function tap(selector, { travel = 0.6, off = [6, 5] } = {}) {
  const b = await app.locator(selector).boundingBox();
  const to = { x: b.x + b.width / 2 + off[0], y: b.y + b.height / 2 + off[1] }, from = { ...touch };
  await during(travel, p => {
    const e = ease(p);
    touch.show = Math.min(1, touch.show + 0.12);
    touch.x = from.x + (to.x - from.x) * e + Math.sin(p * Math.PI) * 26;
    touch.y = from.y + (to.y - from.y) * e;
  });
  await during(0.1, p => { touch.press = p; });
  taps.push(now());
  await page.mouse.click(to.x, to.y);
  await during(0.14, p => { touch.press = 1 - p; });
}
async function scrollTo(selector, block, seconds) {
  const [from, to] = await app.evaluate(([s, where]) => {
    const r = document.querySelector(s).getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
    return [scrollY, Math.max(0, Math.min(max, scrollY + r.top - where))];
  }, [selector, block]);
  await during(seconds, async p => {
    touch.show = Math.max(0, touch.show - 0.08);
    await app.evaluate(y => scrollTo(0, y), from + (to - from) * ease(p));
  });
}
async function type(selector, text) {
  for (const [i, letter] of [...text].entries()) {
    await app.locator(selector).pressSequentially(letter);
    keys.push(now());
    await during(letter === ' ' ? 0.1 : letter === '.' ? 0.17 : [0.07, 0.07, 0.035, 0.07, 0.1][i % 5], () => { touch.show = Math.max(0, touch.show - 0.12); });
  }
}

/* ---- the take ---- */
say('I make terrible decisions', 'so this machine\nmakes them now');
await wait(1.5);
await tap('#knob', { travel: 0.45 });
say('please be a nap');
await landed();
say('a PARTY??', 'I know 3 people');
await read(0.1);
say('next.');
await tap('#twist', { travel: 0.4 });
say('something for\ncowards pls');
await landed();
say('BLANKET FORT', 'I’ve trained for this', 'since I was 6');
await read();
await tap('#accept', { travel: 0.4 });
say('legally binding btw');
await wait(0.5);
await scrollTo('#book', 40, 0.9);
say('now it sits here', 'all faded', 'judging me');
await read(0.1);
say('one (1) fort later');
await tap('button[data-id=blanket-fort]', { travel: 0.45 });
await read();
await tap('#memory', { travel: 0.4 });
say('my official statement:');
await type('#memory', 'fell on us twice. 10/10.');
say('architect of the year');
await read();
await tap('#did-it', { travel: 0.4 });
say('IT GOT ITS COLOURS', 'I have peaked');
await read(0.2);
say('add your own dares', 'mine’s ambitious');
await scrollTo('#own-form', 330, 0.9);
await tap('#own', { travel: 0.4 });
await type('#own', 'out-nap the cat');
say('she’s undefeated');
await wait(0.5);
await tap('#own-form button', { travel: 0.35 });
say('ok your turn');
await scrollTo('.graph-page', 0, 1.1);
say('first dare you get\nis the one you do', 'no crying', 'it’s free. link in bio');
await read(0.8);

const events = { seconds: now(), taps, keys, tones: await page.evaluate(start => window.tones.map(t => ({ ...t, at: (t.at - start) / 1000 })), START) };
await browser.close();
server.close();
writeFileSync(join(OUT, 'events.json'), JSON.stringify(events));
execFileSync('python3', [join(ROOT, 'promo/reel/sound.py'), join(OUT, 'events.json'), join(OUT, 'sound.wav')], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', join(SHOTS, '%04d.jpg'), '-i', join(OUT, 'sound.wav'),
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-profile:v', 'high',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k',
  '-t', String(events.seconds), '-movflags', '+faststart', join(OUT, 'dare-machine-real.mp4')], { stdio: 'inherit' });
console.log(`${events.seconds.toFixed(1)} s, ${events.tones.length} game sounds`);
