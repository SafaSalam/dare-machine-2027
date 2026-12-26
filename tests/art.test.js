import test from 'node:test';
import assert from 'node:assert/strict';
import { ART, INK, rowsOf, stickerGrid, toPaths } from '../js/sprites.js';
import { DARES, SIZES } from '../js/dares.js';
import { HEIGHT, TWIST_FRAMES, WIDTH, machineGrid } from '../js/machine.js';

test('every sprite is 12 wide, fits its frame and uses known colours', () => {
  for (const [name, art] of Object.entries(ART)) {
    const rows = rowsOf(art);
    assert.ok(rows.length <= 13, `${name} is too tall`);
    rows.forEach((r, i) => assert.equal(r.length, 12, `${name} row ${i}`));
    rows.flat().forEach(c => assert.ok(c === '.' || INK[c], `${name} uses "${c}"`));
  }
});

test('27 dares, nine of each size, each with its own id and sticker', () => {
  assert.equal(DARES.length, 27);
  for (const size of Object.keys(SIZES)) assert.equal(DARES.filter(d => d.size === size).length, 9);
  assert.equal(new Set(DARES.map(d => d.id)).size, 27);
  assert.equal(new Set(DARES.map(d => d.art)).size, 27);
  DARES.forEach(d => assert.ok(ART[d.art], d.art));
});

test('paths join neighbouring pixels of one colour', () => {
  assert.deepEqual(toPaths([['k', 'k', '.', 'r']]), [
    { d: 'M0 0h2v1h-2z', fill: INK.k }, { d: 'M3 0h1v1h-1z', fill: INK.r },
  ]);
});

test('stickers to do have no colour', () => {
  assert.ok(!stickerGrid('fire', false).flat().includes('r'));
});

test('the machine paints every mood, and moves while twisting', () => {
  const still = machineGrid('empty', 0, 'r');
  assert.equal(still.length, HEIGHT);
  assert.ok(still.every(r => r.length === WIDTH && r.every(c => c === '.' || INK[c])));
  for (let f = 1; f < TWIST_FRAMES; f++) assert.notDeepEqual(machineGrid('twisting', f, 'r'), machineGrid('twisting', f - 1, 'r'));
  assert.notDeepEqual(machineGrid('landed', 0, 'r'), still);
});
