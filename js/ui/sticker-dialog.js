import { stickerSvg } from '../sprites.js';
import { findDare, today } from '../store.js';

/** The page for one sticker. `actions` = { finish(id, date, memory), reopen(id), remove(id), closed(id) } */
export function createStickerDialog(dialog, actions) {
  const $ = id => dialog.querySelector(id);
  let id;
  const act = fn => () => { fn(); dialog.close(); };

  $('form').addEventListener('submit', e => {
    e.preventDefault();
    act(() => actions.finish(id, $('#done-date').value || today(), $('#memory').value))();
  });
  $('#not-done').addEventListener('click', act(() => actions.reopen(id)));
  $('#take-out').addEventListener('click', act(() => actions.remove(id)));
  $('#close-sticker').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => actions.closed(id));

  return function open(state, stickerId) {
    id = stickerId;
    const s = state.stickers.find(x => x.id === id), dare = findDare(state, id);
    $('#sticker-art').innerHTML = stickerSvg(dare.art, 108, !!s.done);
    $('#sticker-name').textContent = dare.name;
    $('#done-date').value = s.done || today();
    $('#memory').value = s.memory;
    $('#did-it .label').textContent = s.done ? 'Save changes' : 'I did it!';
    $('#not-done').hidden = !s.done;
    dialog.showModal();
  };
}
