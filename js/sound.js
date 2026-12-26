// Tiny square-wave sounds made on the spot, so there are no audio files to load.
const NOTES = {
  // [start, length, from Hz, to Hz, volume]
  clunk: [[0, 0.05, 150, 70, 0.10]],
  drop: [[0, 0.08, 320, 160, 0.09], [0.1, 0.06, 240, 130, 0.07]],
  accept: [[0, 0.07, 523, 523, 0.06], [0.08, 0.1, 784, 784, 0.06]],
  done: [[0, 0.09, 523, 523, 0.06], [0.1, 0.09, 659, 659, 0.06], [0.2, 0.09, 784, 784, 0.06], [0.3, 0.22, 1047, 1047, 0.06]],
};

export function createSound(isMuted) {
  let audio;
  return function play(name) {
    if (isMuted()) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
      for (const [start, length, from, to, volume] of NOTES[name]) {
        const t = audio.currentTime + start, tone = audio.createOscillator(), gain = audio.createGain();
        tone.type = 'square';
        tone.frequency.setValueAtTime(from, t);
        tone.frequency.exponentialRampToValueAtTime(to, t + length);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
        tone.connect(gain).connect(audio.destination);
        tone.start(t);
        tone.stop(t + length);
      }
    } catch { /* No sound available: the game plays on quietly. */ }
  };
}
