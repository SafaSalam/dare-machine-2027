import { TWIST_FRAMES, machineMarkup } from '../machine.js';

const FRAME_MS = 110;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createMachineView(root) {
  const art = root.querySelector('#machine-art'), says = root.querySelector('#machine-says');
  let last = '';
  const show = (mood, frame, colour) => {
    const key = `${mood}${frame}${colour}`;
    if (key !== last) art.innerHTML = machineMarkup(mood, frame, colour);
    last = key;
  };
  return {
    show,
    say(text) { says.textContent = text; },
    /** Play one twist; resolves when the capsule has landed. */
    twist(colour, onFrame) {
      if (calm()) return Promise.resolve();
      return new Promise(resolve => {
        let frame = 0;
        show('twisting', 0, colour);
        const timer = setInterval(() => {
          if (++frame >= TWIST_FRAMES) { clearInterval(timer); resolve(); return; }
          show('twisting', frame, colour);
          onFrame(frame);
        }, FRAME_MS);
      });
    },
  };
}
