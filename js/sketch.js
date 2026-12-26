// Wobbly biro boxes and crayon scribbles, drawn in a 100 x 100 square and stretched to fit.
export const BOXES = [
  'M3 6C28 1 70 7 98 3 101 30 96 68 99 95 70 99 30 93 2 97-1 70 5 34 3 6z',
  'M2 3C35 7 66 0 97 5 99 36 102 62 97 97 64 94 34 101 3 95 0 66 1 30 2 3z',
  'M4 4C30 6 72 1 99 6 96 38 100 70 98 94 66 100 38 94 1 98 4 62-1 34 4 4z',
];
// Straighter, for big boxes where a wobble would eat into the words.
const PANEL = 'M1 2C30 .4 72 1.6 99 .8 99.8 30 98.9 70 99.6 98.5 70 99.7 32 98.6.9 99.4.2 70 1.2 32 1 2zM99 3C99.9 40 99.2 74 98.7 97.5 66 98.5 40 98.9 3 98.2';
const SCRIBBLE = 'M4 80L12 14 18 88 27 12 34 86 43 14 50 90 59 12 66 86 75 13 82 88 91 14 96 84';

/** An outline to put first inside any positioned element. */
export function ink(variant, { fill = 'none', crayon = '', width = 2.5, dashed = false } = {}) {
  const scribble = crayon ? `<path d="${SCRIBBLE}" stroke="${crayon}" stroke-width="13"/>` : '';
  const shape = variant === 'panel' ? PANEL : BOXES[variant % 3];
  const dash = dashed ? ' stroke-dasharray="7 8"' : '';
  return `<svg class="ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${scribble}<path d="${shape}" fill="${fill}" stroke="#1f2f9e" stroke-width="${width}"${dash}/></svg>`;
}

/** Tally marks in fives. Returns the path and its width. */
export function tally(count) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = 6 + Math.floor(i / 5) * 48;
    d += i % 5 === 4 ? `M${x - 4} 22L${x + 32} 8` : `M${x + (i % 5) * 9} ${4 + (i % 2)}l${i % 2 ? 1 : -1} 22`;
  }
  return { d, width: Math.ceil(count / 5) * 48 };
}
