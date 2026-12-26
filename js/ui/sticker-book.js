import { stickerSvg } from '../sprites.js';
import { ink, tally } from '../sketch.js';
import { findDare, showDate } from '../store.js';

const TICK = '<svg class="tick" viewBox="0 0 40 34" aria-hidden="true"><path d="M5 18q5 4 8 11Q20 12 35 4"/></svg>';

export function createStickerBook(root, onOpen) {
  const list = root.querySelector('#stickers'), score = root.querySelector('#score'), marks = root.querySelector('#tally');
  let shown;

  list.addEventListener('click', e => {
    const button = e.target.closest('button[data-id]');
    if (button) onOpen(button.dataset.id);
  });

  function sticker(state, s, i) {
    const dare = findDare(state, s.id), li = document.createElement('li'), button = document.createElement('button');
    button.type = 'button';
    button.className = 'sticker';
    button.dataset.id = s.id;
    button.innerHTML = ink(i, { fill: s.done ? '#fff' : 'none', width: 2 }) + stickerSvg(dare.art, 48, !!s.done) + '<span class="name"></span>' + (s.done ? '<span class="when"></span>' + TICK : '');
    button.querySelector('.name').textContent = dare.name;
    if (s.done) button.querySelector('.when').textContent = showDate(s.done);
    button.setAttribute('aria-label', `${dare.name}, ${s.done ? `done ${showDate(s.done)}` : 'still to do'}`);
    li.append(button);
    return li;
  }

  return {
    render(state) {
      if (state.stickers === shown) return;
      shown = state.stickers;
      const done = shown.filter(s => s.done).length;
      const blanks = Math.max(4, Math.ceil((shown.length + 1) / 4) * 4) - shown.length;
      list.replaceChildren(...shown.map((s, i) => sticker(state, s, i)), ...Array.from({ length: blanks }, (_, i) => {
        const li = document.createElement('li');
        li.className = 'blank';
        li.setAttribute('aria-hidden', 'true');
        li.innerHTML = ink(shown.length + i, { width: 1.5, dashed: true });
        return li;
      }));
      score.textContent = shown.length ? `${done} of ${shown.length} done` : 'Accept a dare to get your first sticker.';
      const { d, width } = tally(done);
      marks.innerHTML = done ? `<svg viewBox="0 0 ${width} 30" width="${width}" height="30" aria-hidden="true"><path d="${d}"/></svg>` : '';
    },
    focus(id) { [...list.querySelectorAll('button')].find(b => b.dataset.id === id)?.focus(); },
  };
}
