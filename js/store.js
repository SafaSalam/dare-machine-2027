// All the rules of the game, as pure functions over one plain state object, plus saving it.
import { DARES, SIZES } from './dares.js';

export const KEY = 'dare-machine-2027';
export const NAME_MAX = 44;
export const MEMORY_MAX = 120;

export const emptyState = () => ({ v: 1, size: 'weekend', muted: false, drawn: null, own: [], stickers: [] });

const allDares = state => [...DARES, ...state.own];
export const findDare = (state, id) => allDares(state).find(d => d.id === id) || null;

/** Dares of the chosen size that aren't in the book or already in the chute. */
export function available(state) {
  const taken = new Set(state.stickers.map(s => s.id));
  return allDares(state).filter(d => d.size === state.size && !taken.has(d.id) && d.id !== state.drawn);
}

/** Pick the next dare. If the chute holds the only one left, it stays put. */
export function draw(state, random = Math.random) {
  const pool = available(state);
  if (pool.length) return { ...state, drawn: pool[Math.floor(random() * pool.length)].id };
  const held = findDare(state, state.drawn);
  return held && held.size === state.size ? state : { ...state, drawn: null };
}

export function accept(state) {
  if (!state.drawn) return state;
  return { ...state, drawn: null, stickers: [...state.stickers, { id: state.drawn, done: null, memory: '' }] };
}

export function addOwn(state, text, id = `own-${Date.now().toString(36)}-${state.own.length}`) {
  const name = text.trim().replace(/\s+/g, ' ').slice(0, NAME_MAX);
  if (!name) return state;
  return { ...state, own: [...state.own, { id, name, art: 'star', size: state.size }] };
}

/** Throw away one of your own dares that isn't in the book. */
export function deleteOwn(state, id) {
  if (state.stickers.some(s => s.id === id)) return state;
  return { ...state, drawn: state.drawn === id ? null : state.drawn, own: state.own.filter(d => d.id !== id) };
}

const change = (state, id, fields) => ({ ...state, stickers: state.stickers.map(s => (s.id === id ? { ...s, ...fields } : s)) });

export const finish = (state, id, done, memory = '') => change(state, id, { done, memory: memory.trim().slice(0, MEMORY_MAX) });
export const reopen = (state, id) => change(state, id, { done: null });
/** Take a sticker out of the book; its dare goes back in the machine. */
export const remove = (state, id) => ({ ...state, stickers: state.stickers.filter(s => s.id !== id) });
/** Undo a removal, unless the same dare has been accepted again since. */
export function putBack(state, sticker, at) {
  if (state.stickers.some(s => s.id === sticker.id)) return state;
  return { ...state, drawn: state.drawn === sticker.id ? null : state.drawn, stickers: state.stickers.toSpliced(at, 0, sticker) };
}

/** Today's date where the person is, as YYYY-MM-DD. */
export function today(now = new Date()) {
  const two = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export const showDate = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Make any saved or restored data safe to use, dropping whatever doesn't fit. Null if it isn't ours. */
export function normalize(data) {
  if (!data || typeof data !== 'object' || data.v !== 1 || !Array.isArray(data.stickers)) return null;
  const state = emptyState();
  if (Object.hasOwn(SIZES, data.size)) state.size = data.size;
  state.muted = data.muted === true;
  const ids = new Set(DARES.map(d => d.id));
  for (const d of Array.isArray(data.own) ? data.own : []) {
    if (!d || typeof d.id !== 'string' || typeof d.name !== 'string' || !d.name.trim() || !Object.hasOwn(SIZES, d.size) || ids.has(d.id)) continue;
    ids.add(d.id);
    state.own.push({ id: d.id, name: d.name.trim().slice(0, NAME_MAX), art: 'star', size: d.size });
  }
  const seen = new Set();
  for (const s of data.stickers) {
    if (!s || !ids.has(s.id) || seen.has(s.id)) continue;
    seen.add(s.id);
    state.stickers.push({ id: s.id, done: isDate(s.done) ? s.done : null, memory: typeof s.memory === 'string' ? s.memory.slice(0, MEMORY_MAX) : '' });
  }
  if (ids.has(data.drawn) && !seen.has(data.drawn)) state.drawn = data.drawn;
  return state;
}

export const toBackup = state => JSON.stringify(state, null, 2);
export function fromBackup(text) {
  try { return normalize(JSON.parse(text)); } catch { return null; }
}

export function load(storage) {
  try { return fromBackup(storage.getItem(KEY)) || emptyState(); } catch { return emptyState(); }
}
/** False when the browser refuses to save (private mode, storage full). */
export function save(storage, state) {
  try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
