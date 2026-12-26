// The capsule machine, painted pixel by pixel on a 106 x 124 grid.
import { toMarkup } from './sprites.js';

export const WIDTH = 106;
export const HEIGHT = 124;
/** Frames in one twist of the knob; the last three show the capsule dropping. */
export const TWIST_FRAMES = 11;

const GLOBE = { x: 53, y: 36 };
const PILE = [
  // x, y, tilt
  [53, 14, 0.3], [42, 29, -0.5], [63, 29, 0.6], [33, 44, 0.2],
  [53, 44, -0.3], [72, 44, -0.7], [43, 59, 0.5], [63, 59, -0.2],
];
const HEART = ['.pp..pp.', 'pwpppppp', 'pwpppppp', 'pppppppp', '.pppppp.', '..pppp..', '...pp...'];
const YEAR = ['111001111100111', '111101101101111', '111001111100111', '111001001001001']; // 2, 0, 2, 7 as 3 x 5 digits

/** Small painting kit over a grid of colour letters. A colour may be a function of (x, y). */
function brushes(grid) {
  const fill = (x0, y0, x1, y1, colour, inside = () => true) => {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(HEIGHT, y1); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(WIDTH, x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        if (inside(px, py)) grid[y][x] = typeof colour === 'function' ? colour(px, py) : colour;
      }
    }
  };
  const oval = (cx, cy, rx, ry, colour, clip = () => true) =>
    fill(cx - rx, cy - ry, cx + rx, cy + ry, colour,
      (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && clip(x, y));
  const slab = (x, y, w, h, radius, colour) =>
    fill(x, y, x + w, y + h, colour, (px, py) => {
      const dx = Math.max(x + radius - px, px - x - w + radius, 0);
      const dy = Math.max(y + radius - py, py - y - h + radius, 0);
      return Math.hypot(dx, dy) <= radius + 0.1;
    });
  const line = (x1, y1, x2, y2, thick, colour) =>
    fill(Math.min(x1, x2) - thick, Math.min(y1, y2) - thick, Math.max(x1, x2) + thick, Math.max(y1, y2) + thick, colour, (x, y) => {
      const dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) <= thick;
    });
  const stamp = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') grid[y + j][x + i] = c; }));
  return { fill, oval, slab, line, stamp };
}

function paintCapsule({ oval, line }, cx, cy, radius, colour, tilt, clip) {
  const nx = Math.sin(tilt), ny = -Math.cos(tilt);
  oval(cx, cy, radius, radius, 'k', clip);
  oval(cx, cy, radius - 1.6, radius - 1.6, (x, y) => {
    const side = (x - cx) * nx + (y - cy) * ny;
    if (Math.abs(side) < 0.9) return 'k';
    if (side > 0) return colour;
    return x - cx + y - cy > radius * 0.75 ? 's' : 'w';
  }, clip);
  line(cx - radius * 0.4, cy - radius * 0.5, cx - radius * 0.1, cy - radius * 0.62, 0.9, 'w');
}

function paintGlobe(brush, twisting, frame) {
  const { fill, oval, slab } = brush;
  const { x: gx, y: gy } = GLOBE;
  oval(gx, gy, 32, 32, 'k');
  oval(gx, gy, 30, 30, (x, y) => (Math.hypot(x - 48, y - 32) > 30.5 ? 's' : 'g'));
  PILE.forEach(([x, y, tilt], i) => {
    const dx = twisting ? [0, 2, 0, -2][(frame + i) % 4] : 0;
    const dy = twisting ? [0, -2, -4, -1][(frame + i * 2) % 4] : 0;
    const spin = twisting ? frame * 0.7 * (i % 2 ? 1 : -1) : 0;
    paintCapsule(brush, x + dx, y + dy, 8.6, 'myr'[i % 3], tilt + spin, (px, py) => Math.hypot(px - gx, py - gy) < 29.5);
  });
  // Shine on the glass
  fill(20, 4, 53, 36, 'w', (x, y) => {
    const r = Math.hypot(x - gx, y - gy), a = Math.atan2(y - gy, x - gx);
    return r > 25 && r < 27.6 && ((a > -2.85 && a < -2.15) || (a > -2.02 && a < -1.9));
  });
  slab(39, 0, 28, 7, 2.5, 'k');
  slab(41, 1.5, 24, 4, 1.5, 'y');
  fill(58, 2, 64, 5, 'o');
}

function paintBody({ fill, slab, stamp }) {
  for (const x of [24, 66]) {
    slab(x, 112, 16, 12, 3, 'k');
    slab(x + 2, 112, 12, 10, 2, 'r');
  }
  const halfWidth = y => 30 + (y - 70) / 9;
  const inBody = pad => (x, y) => {
    const h = halfWidth(y) - pad, r = 7 - pad, bottom = 116 - pad, dy = Math.max(0, y - bottom + r);
    return y < bottom && Math.abs(x - 53) <= h - r + Math.sqrt(Math.max(0, r * r - dy * dy));
  };
  fill(14, 70, 92, 116, 'k', inBody(0));
  fill(14, 70, 92, 116, (x, y) => (x - 53 > halfWidth(y) - 9 ? 'd' : 'b'), inBody(2));

  slab(16, 61, 74, 11, 4, 'k');
  slab(18, 63, 70, 7, 2.5, (x, y) => (y > 67.5 ? 'o' : 'y'));
  slab(22, 64, 13, 2, 1, 'w');
  YEAR.forEach((digit, i) => stamp(digit.match(/.../g).map(r => r.replace(/0/g, '.').replace(/1/g, 'k')), 45 + i * 4, 64));

  stamp(HEART, 28, 80);
  slab(70, 77, 11, 15, 2, 'k');
  slab(72, 79, 7, 11, 1, 'y');
  slab(75, 81, 2, 7, 0.5, 'k');
}

function paintKnob({ oval, line }, angle) {
  oval(53, 84, 11, 11, 'k');
  oval(53, 84, 9.2, 9.2, 'w');
  oval(53, 84, 7.6, 7.6, (x, y) => (x + y > 142 ? 'o' : 'y'));
  const dx = 8.5 * Math.cos(angle), dy = 8.5 * Math.sin(angle);
  line(53 - dx, 84 - dy, 53 + dx, 84 + dy, 3.6, 'k');
  line(53 - dx, 84 - dy, 53 + dx, 84 + dy, 2, 'r');
}

function paintChute(brush, capsuleY, colour, tilt) {
  const { fill, oval, slab, line } = brush;
  oval(53, 107, 15, 11, 'k', (x, y) => y < 107);
  fill(38, 107, 68, 115, 'k');
  line(42, 108, 42, 111, 1, 'd');
  if (capsuleY) paintCapsule(brush, 53, capsuleY, 6.8, colour, tilt);
  slab(33, 112, 40, 6, 2, 'k');
  slab(35, 114, 36, 2, 0.5, 'y');
}

/**
 * @param {'empty'|'twisting'|'landed'} mood
 * @param {number} frame 0 to TWIST_FRAMES - 1 while twisting
 * @param {string} colour letter for the capsule in the chute
 */
export function machineGrid(mood, frame, colour) {
  const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('.'));
  const brush = brushes(grid);
  const twisting = mood === 'twisting';
  const dropFrame = frame - (TWIST_FRAMES - 3);
  const falling = twisting && dropFrame >= 0;
  paintGlobe(brush, twisting, frame);
  paintBody(brush);
  paintKnob(brush, twisting ? Math.min(frame, 8) * Math.PI / 4 : 0);
  paintChute(brush, mood === 'landed' ? 107 : falling ? [105, 110, 105][dropFrame] : 0, colour, falling ? frame : 0.15);
  return grid;
}

export const machineMarkup = (...args) => toMarkup(machineGrid(...args));
