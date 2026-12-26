import test from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../js/store.js';

const fresh = () => store.emptyState();
const memoryStorage = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

test('nine weekend dares come out once each, then the size is empty', () => {
  let s = fresh();
  const got = new Set();
  for (let i = 0; i < 9; i++) { s = store.draw(s); got.add(s.drawn); s = store.accept(s); }
  assert.equal(got.size, 9);
  assert.equal(store.available(s).length, 0);
  assert.equal(store.draw(s).drawn, null);
});

test('twisting again swaps the dare, and the last one left stays', () => {
  let s = store.draw(fresh());
  assert.notEqual(store.draw(s).drawn, s.drawn);
  while (store.available(s).length) s = store.accept(store.draw(s));
  s = store.remove(s, s.stickers[0].id);
  s = store.draw(s);
  assert.equal(store.draw(s).drawn, s.drawn);
});

test('own dares join the chosen size, tidied and trimmed', () => {
  const s = store.addOwn({ ...fresh(), size: 'tiny' }, '  Dance   in the shop ', 'own-1');
  assert.deepEqual(s.own, [{ id: 'own-1', name: 'Dance in the shop', art: 'star', size: 'tiny' }]);
  assert.equal(store.available(s).length, 10);
  assert.equal(store.addOwn(s, '   '), s);
});

test('an own dare can be binned unless it is in the book', () => {
  const s = { ...store.addOwn(fresh(), 'Mine', 'own-1'), drawn: 'own-1' };
  assert.deepEqual(store.deleteOwn(s, 'own-1'), fresh());
  const kept = store.accept(s);
  assert.equal(store.deleteOwn(kept, 'own-1'), kept);
});

test('finish, reopen and remove a sticker', () => {
  let s = store.accept({ ...fresh(), drawn: 'camp-out' });
  s = store.finish(s, 'camp-out', '2027-06-21', ' Rained. Worth it. ');
  assert.deepEqual(s.stickers, [{ id: 'camp-out', done: '2027-06-21', memory: 'Rained. Worth it.' }]);
  s = store.reopen(s, 'camp-out');
  assert.equal(s.stickers[0].done, null);
  assert.equal(s.stickers[0].memory, 'Rained. Worth it.');
  assert.equal(store.remove(s, 'camp-out').stickers.length, 0);
});

test('a removed sticker goes back where it was', () => {
  let s = fresh();
  for (const id of ['camp-out', 'perform', 'launch']) s = store.accept({ ...s, drawn: id });
  const gone = { ...store.remove(s, 'perform'), drawn: 'perform' };
  assert.deepEqual(store.putBack(gone, s.stickers[1], 1), s);
  assert.equal(store.putBack(s, s.stickers[1], 1), s);
});

test('progress survives saving, and a backup round trip', () => {
  let s = store.addOwn(fresh(), 'Mine', 'own-1');
  s = store.finish(store.accept({ ...s, drawn: 'own-1' }), 'own-1', '2027-01-02', 'Yes');
  s = store.draw(s);
  const disk = memoryStorage();
  assert.equal(store.save(disk, s), true);
  assert.deepEqual(store.load(disk), s);
  assert.deepEqual(store.fromBackup(store.toBackup(s)), s);
});

test('bad data is refused or cleaned', () => {
  for (const bad of ['', 'nope', '[]', '{}', 'null', '{"v":2,"stickers":[]}']) assert.equal(store.fromBackup(bad), null);
  const s = store.normalize({ v: 1, size: 'constructor', drawn: 'camp-out', own: [null, { id: 'x', name: 5, size: 'tiny' }],
    stickers: [{ id: 'camp-out', done: 'yesterday', memory: 7 }, { id: 'camp-out' }, { id: 'unknown' }] });
  assert.equal(s.size, 'weekend');
  assert.equal(s.drawn, null);
  assert.deepEqual(s.own, []);
  assert.deepEqual(s.stickers, [{ id: 'camp-out', done: null, memory: '' }]);
});

test('a browser that refuses storage still plays', () => {
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.deepEqual(store.load(broken), fresh());
  assert.equal(store.save(broken, fresh()), false);
});

test('today is the local date', () => {
  assert.equal(store.today(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});
