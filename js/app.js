import { SIZES } from './dares.js';
import { capsuleSvg, stickerSvg } from './sprites.js';
import { ink } from './sketch.js';
import { createSound } from './sound.js';
import { giveFile } from './files.js';
import { drawPoster } from './poster.js';
import * as store from './store.js';
import { createMachineView } from './ui/machine-view.js';
import { createStickerBook } from './ui/sticker-book.js';
import { createStickerDialog } from './ui/sticker-dialog.js';
import { createToast } from './ui/toast.js';

const $ = id => document.getElementById(id);

// localStorage itself can throw when a browser blocks it.
let disk = null;
try { disk = window.localStorage; } catch { /* play without saving */ }

let state = store.load(disk);
let twisting = false;
let note = '';

const play = createSound(() => state.muted);
const toast = createToast($('toast'));
const machine = createMachineView($('machine'));
const book = createStickerBook($('book'), id => openSticker(state, id));
const openSticker = createStickerDialog($('sticker-dialog'), {
  finish(id, date, memory) {
    const wasDone = state.stickers.find(s => s.id === id).done;
    set(store.finish(state, id, date, memory));
    if (!wasDone) play('done');
  },
  reopen: id => set(store.reopen(state, id)),
  remove(id) {
    const at = state.stickers.findIndex(s => s.id === id), sticker = state.stickers[at];
    set(store.remove(state, id));
    toast('Back in the machine it goes.', () => set(store.putBack(state, sticker, at)));
  },
  closed: id => book.focus(id),
});

function set(next) {
  state = next;
  $('unsaved').hidden = store.save(disk, state);
  render();
}

function render() {
  const dare = store.findDare(state, state.drawn);
  if (!twisting) {
    machine.show(dare ? 'landed' : 'empty', 0, SIZES[dare ? dare.size : state.size].colour);
    machine.say(dare ? 'ooh, this one!' : note ? 'got it!' : 'what’s inside?');
  }
  for (const button of document.querySelectorAll('[data-size]')) {
    const on = button.dataset.size === state.size;
    button.setAttribute('aria-pressed', on);
    button.disabled = twisting;
  }
  const ready = !!dare && !twisting;
  $('dare-art').innerHTML = stickerSvg(ready ? dare.art : 'egg', 120);
  const words = twisting ? 'Rattling around in there…' : ready ? dare.name : note || 'Ready when you are.';
  if ($('dare').textContent !== words) $('dare').textContent = words;
  $('accept').hidden = !ready;
  $('bin').hidden = !ready || !state.own.some(d => d.id === dare.id);
  $('twist').querySelector('.label').textContent = ready ? 'Eek, another' : 'Twist the knob';
  $('twist').setAttribute('aria-disabled', twisting);
  $('mute').querySelector('.label').textContent = state.muted ? 'Sound off' : 'Sound on';
  $('mute').setAttribute('aria-pressed', !state.muted);
  $('save-picture').disabled = !state.stickers.length;
  book.render(state);
}

async function twist() {
  if (twisting) return;
  if (!store.available(state).length) {
    const held = store.findDare(state, state.drawn);
    if (held && held.size === state.size) return toast('That’s the last one of this size. Try another, or add your own.');
    note = 'No more of that size in there. Try another, or add your own.';
    return set({ ...state, drawn: null });
  }
  twisting = true;
  note = '';
  machine.say('clunk, clunk…');
  render();
  await machine.twist(SIZES[state.size].colour, frame => { if (frame <= 8) play(frame === 8 ? 'drop' : 'clunk'); });
  twisting = false;
  set(store.draw(state));
  $('card').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

$('knob').addEventListener('click', twist);
$('twist').addEventListener('click', twist);

$('accept').addEventListener('click', () => {
  note = 'Stuck in your book. Another?';
  play('accept');
  set(store.accept(state));
  $('twist').focus();
});

$('bin').addEventListener('click', () => {
  const dare = store.findDare(state, state.drawn);
  note = 'Gone. Twist for another.';
  set(store.deleteOwn(state, dare.id));
  toast('Your dare is in the bin.', () => set({ ...state, own: [...state.own, dare] }));
  $('twist').focus();
});

$('sizes').addEventListener('click', e => {
  const button = e.target.closest('[data-size]');
  if (button && !twisting) { note = ''; set({ ...state, size: button.dataset.size }); }
});

$('own-form').addEventListener('submit', e => {
  e.preventDefault();
  const next = store.addOwn(state, $('own').value);
  if (next === state) return $('own').focus();
  $('own').value = '';
  play('drop');
  set(next);
  toast(`Dropped in with the ${SIZES[state.size].label.toLowerCase()} dares.`);
});

$('mute').addEventListener('click', () => { set({ ...state, muted: !state.muted }); play('accept'); });

$('save-picture').addEventListener('click', async () => {
  try { await giveFile(await drawPoster(state), 'my-2027-in-dares.png', { share: true }); } catch { toast('The picture didn’t save. Try again.'); }
});
$('back-up').addEventListener('click', () => giveFile(new Blob([store.toBackup(state)], { type: 'application/json' }), 'dare-machine-2027-backup.json'));
$('restore').addEventListener('click', () => $('restore-file').click());
$('restore-file').addEventListener('change', async e => {
  const [file] = e.target.files;
  e.target.value = '';
  const restored = file && store.fromBackup(await file.text().catch(() => ''));
  if (!restored) return toast('That file isn’t a dare machine backup.');
  const before = state;
  note = '';
  set(restored);
  toast('Backup restored.', () => set(before));
});

// Keep two open tabs in step.
addEventListener('storage', e => { if (e.key === store.KEY && !twisting) { state = store.load(disk); render(); } });

for (const [i, [id, size]] of Object.entries(SIZES).entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'size';
  button.dataset.size = id;
  button.innerHTML = `${ink(i, { crayon: '#fff' })}<span class="label">${capsuleSvg(size.colour)}${size.label}</span>`;
  $('sizes').append(button);
}
document.querySelectorAll('[data-ink]').forEach((el, i) => {
  const [fill, crayon] = el.dataset.ink.split(' ');
  el.insertAdjacentHTML('afterbegin', ink(el.matches('#card, dialog form') ? 'panel' : i, { fill: fill || 'none', crayon: crayon || '' }));
});
render();
