const SHOW_MS = 8000;

export function createToast(root) {
  const text = root.querySelector('span'), undo = root.querySelector('button');
  let timer, onUndo;
  const hide = () => { clearTimeout(timer); root.hidden = true; };
  undo.addEventListener('click', () => { hide(); onUndo?.(); });
  return function toast(message, undoAction) {
    clearTimeout(timer);
    onUndo = undoAction;
    text.textContent = message;
    undo.hidden = !undoAction;
    root.hidden = false;
    timer = setTimeout(hide, SHOW_MS);
  };
}
