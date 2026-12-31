// Drawing kit for the reel: easing, pixel sprites, wobbly biro and captions on a 1080 x 1920 canvas.
import { INK, stickerGrid } from '../../js/sprites.js';
import { machineGrid } from '../../js/machine.js';

export const W = 1080, H = 1920, FPS = 30;
export const C = { pen: '#1f2f9e', dark: '#1b2566', pink: '#ffc4da', yellow: '#ffd23c', red: '#f2452e', mint: '#2fb795', blue: '#4d79ff', white: '#ffffff', lines: '#dbe6ff' };
export const HAND = "'Delicious Handrawn'", BODY = "'Shantell Sans'";

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
/** Progress of t through a window, 0 to 1. */
export const span = (t, from, to) => clamp((t - from) / (to - from));
export const easeOut = t => 1 - (1 - t) ** 3;
export const easeIn = t => t ** 3;
export const easeInOut = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const pop = t => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
export const noise = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const cache = new Map();
function bitmap(key, makeGrid) {
  if (!cache.has(key)) {
    const grid = makeGrid(), c = new OffscreenCanvas(grid[0].length, grid.length), x = c.getContext('2d');
    grid.forEach((row, j) => row.forEach((p, i) => { if (p !== '.') { x.fillStyle = INK[p] || p; x.fillRect(i, j, 1, 1); } }));
    cache.set(key, c);
  }
  return cache.get(key);
}
export const sticker = (name, done = true) => bitmap(`s${name}${done}`, () => stickerGrid(name, done));
export const machine = (mood, frame = 0, colour = 'r') => bitmap(`m${mood}${frame}${colour}`, () => machineGrid(mood, frame, colour));

/** Draw a bitmap by its centre. */
export function put(ctx, bmp, x, y, unit, { rot = 0, sx = 1, sy = 1 } = {}) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.drawImage(bmp, -bmp.width * unit / 2, -bmp.height * unit / 2, bmp.width * unit, bmp.height * unit);
  ctx.restore();
}

export function graphPaper(ctx, dy = 0) {
  ctx.fillStyle = C.white;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.lines;
  for (let x = 20; x < W; x += 40) ctx.fillRect(x, 0, 2, H);
  for (let y = ((dy % 40) + 40) % 40; y < H; y += 40) ctx.fillRect(0, y, W, 2);
}

/** A biro box whose line shivers a little, like hand-drawn animation. `boil` is the shiver frame. */
export function box(ctx, x, y, w, h, { fill, line = C.pen, width = 7, seed = 0, boil = 0, dash = null } = {}) {
  const j = n => (noise(seed * 13 + n) - 0.5) * 14 + (noise(seed * 7 + n * 3 + boil * 17) - 0.5) * 5;
  const p = [[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]];
  ctx.beginPath();
  ctx.moveTo(...p[0]);
  for (let i = 0; i < 4; i++) {
    const a = p[i], b = p[(i + 1) % 4];
    ctx.quadraticCurveTo((a[0] + b[0]) / 2 + j(10 + i), (a[1] + b[1]) / 2 + j(20 + i), ...b);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) {
    ctx.setLineDash(dash || []);
    ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.strokeStyle = line; ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** Zigzag felt-tip scribble across a line of text, drawn up to `t`. */
export function scribble(ctx, x, y, w, h, t, colour, seed, width = 20) {
  if (t <= 0) return;
  const n = 15, reach = t * n;
  ctx.beginPath();
  for (let i = 0; i <= Math.ceil(reach); i++) {
    const k = Math.min(i, reach), at = i => [x + (i / n) * w + (noise(seed + i) - 0.5) * 24, y + (i % 2 ? -h : h) / 2 * (0.7 + noise(seed + i * 5) * 0.5)];
    const [ax, ay] = at(Math.floor(k)), [bx, by] = at(Math.floor(k) + 1), u = k % 1;
    ctx[i ? 'lineTo' : 'moveTo'](mix(ax, bx, u), mix(ay, by, u));
  }
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}

/**
 * A caption line. Words pop in one after another from `from`, `gap` seconds apart.
 * Words wrapped in *stars* get a crayon highlight.
 */
export function words(ctx, text, y, t, { from = -9, gap = 0.12, size = 92, font = BODY, weight = 800, colour = C.pen, mark = C.yellow, x = W / 2, boil = 0 } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const list = text.split(' ').map(w => ({ hot: w.startsWith('*'), w: w.replaceAll('*', '') }));
  const space = size * (font === HAND ? 0.36 : 0.27), widths = list.map(o => ctx.measureText(o.w).width);
  let left = x - (widths.reduce((a, b) => a + b, 0) + space * (list.length - 1)) / 2;
  list.forEach((o, i) => {
    const s = pop(span(t, from + i * gap, from + i * gap + 0.22)), wide = widths[i];
    if (s > 0) {
      ctx.save();
      ctx.translate(left + wide / 2, y - size * 0.32);
      ctx.scale(s, s);
      ctx.rotate((noise(i + size + boil * 31) - 0.5) * 0.016);
      if (o.hot) box(ctx, -wide / 2 - 16, -size * 0.56, wide + 32, size * 1.12, { fill: mark, line: null, seed: i + 3, boil });
      ctx.fillStyle = colour;
      ctx.fillText(o.w, -wide / 2, size * 0.32);
      ctx.restore();
    }
    left += wide + space;
  });
}

/** Square pixel confetti thrown out from a point. */
export function burst(ctx, x, y, t, { count = 26, reach = 620, colours = [C.yellow, C.red, C.mint, C.blue, C.pink], seed = 1, size = 24, up = 0 } = {}) {
  if (t <= 0 || t >= 1) return;
  for (let i = 0; i < count; i++) {
    const a = noise(seed + i) * Math.PI * 2, r = reach * (0.35 + noise(seed + i * 9) * 0.65) * easeOut(t);
    const s = Math.ceil(size * (1 - t) * (0.6 + noise(seed + i * 4)) / 4) * 4;
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - up * t + 500 * t * t - s / 2, s, s);
  }
}
