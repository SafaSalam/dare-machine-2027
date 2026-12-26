// Draws the sticker book as one picture to keep or share.
import { INK, stickerGrid } from './sprites.js';
import { WIDTH as MACHINE_WIDTH, machineGrid } from './machine.js';
import { BOXES } from './sketch.js';
import { findDare, showDate } from './store.js';

const PEN = '#1f2f9e';
const W = 1080, PAD = 60, GAP = 24, HEAD = 330;
const TITLE = "'Delicious Handrawn', cursive";
const BODY = "'Shantell Sans', sans-serif";

function pixels(ctx, grid, x, y, unit) {
  grid.forEach((row, j) => row.forEach((c, i) => {
    if (c === '.') return;
    ctx.fillStyle = INK[c] || c;
    ctx.fillRect(x + i * unit, y + j * unit, unit, unit);
  }));
}

function wobblyBox(ctx, variant, x, y, w, h, fill) {
  const box = new Path2D();
  box.addPath(new Path2D(BOXES[variant % 3]), new DOMMatrix([w / 100, 0, 0, h / 100, x, y]));
  ctx.fillStyle = fill;
  ctx.fill(box);
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 4;
  ctx.stroke(box);
}

/** Split text into at most `max` lines, ending in an ellipsis if some is left out. */
export function wrap(text, fits, max) {
  const lines = [''];
  for (const word of text.split(/\s+/).flatMap(w => (fits(w) ? [w] : [...w].reduce((parts, c) => {
    const last = parts.at(-1) + c;
    return fits(last) ? [...parts.slice(0, -1), last] : [...parts, c];
  }, [''])))) {
    const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (fits(longer)) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  if (lines.length <= max) return lines;
  let last = lines[max - 1];
  while (last && !fits(`${last}…`)) last = last.slice(0, -1);
  return [...lines.slice(0, max - 1), `${last.trimEnd()}…`];
}

export async function drawPoster(state) {
  await Promise.all([document.fonts.load(`80px ${TITLE}`), document.fonts.load(`700 24px ${BODY}`), document.fonts.load(`500 20px ${BODY}`)]).catch(() => {});
  const stickers = [...state.stickers].sort((a, b) => (a.done || '9').localeCompare(b.done || '9'));
  const cols = stickers.length <= 9 ? 3 : 4;
  const cellW = (W - PAD * 2 - GAP * (cols - 1)) / cols, cellH = 300;
  const rows = Math.ceil(stickers.length / cols);
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: HEAD + rows * (cellH + GAP) + PAD - GAP });
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, canvas.height);
  ctx.fillStyle = '#dbe6ff';
  for (let i = 0; i < W; i += 20) ctx.fillRect(i, 0, 1, canvas.height);
  for (let i = 0; i < canvas.height; i += 20) ctx.fillRect(0, i, W, 1);

  pixels(ctx, machineGrid('landed', 0, 'r'), W - PAD - MACHINE_WIDTH * 2, 36, 2);
  ctx.fillStyle = PEN;
  ctx.font = `104px ${TITLE}`;
  ctx.fillText('My 2027 in dares', PAD, 170);
  ctx.font = `700 34px ${BODY}`;
  const done = stickers.filter(s => s.done).length;
  ctx.fillText(`${done} of ${stickers.length} done`, PAD, 235);

  ctx.textAlign = 'center';
  stickers.forEach((s, i) => {
    const x = PAD + (i % cols) * (cellW + GAP), y = HEAD + Math.floor(i / cols) * (cellH + GAP), mid = x + cellW / 2;
    const dare = findDare(state, s.id);
    wobblyBox(ctx, i, x, y, cellW, cellH, s.done ? '#fff' : '#ffe0ec');
    pixels(ctx, stickerGrid(dare.art, !!s.done), Math.round(mid - 48), y + 24, 8);
    const fits = t => ctx.measureText(t).width <= cellW - 52;
    ctx.fillStyle = PEN;
    ctx.font = `700 24px ${BODY}`;
    const name = wrap(dare.name, fits, 3);
    name.forEach((t, n) => ctx.fillText(t, mid, y + 166 + n * 28));
    ctx.font = `500 20px ${BODY}`;
    let at = y + 166 + name.length * 28 + 4;
    if (s.done) { ctx.fillText(showDate(s.done), mid, at); at += 27; }
    if (s.done && s.memory) wrap(s.memory, fits, Math.max(1, Math.floor((y + cellH - 22 - at) / 24) + 1)).forEach((t, n) => ctx.fillText(t, mid, at + n * 24));
  });
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('No picture'))), 'image/png'));
}
