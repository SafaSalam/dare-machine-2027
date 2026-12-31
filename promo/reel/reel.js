// The 20-second story. draw(ctx, frame) paints any frame on its own, so rendering can run in parallel.
import { DARES } from '../../js/dares.js';
import { BODY, C, FPS, H, HAND, W, box, burst, clamp, easeIn, easeInOut, easeOut, graphPaper, machine, mix, noise, pop, put, scribble, span, sticker, words } from './kit.js';

export const SECONDS = 20;
export const FRAMES = SECONDS * FPS;
const ADDRESS = 'safasalam.github.io/dare-machine-2027';
const art = Object.fromEntries(DARES.map(d => [d.id, d]));

/* 0 to 2 s: the resolutions nobody keeps */
const LIST = ['go to the gym', 'drink more water', 'wake up at 5am'];
function resolutions(ctx, t, boil) {
  graphPaper(ctx);
  words(ctx, 'we both know', 400, t, { size: 104, boil });
  words(ctx, 'how *this* ends', 525, t, { size: 104, boil, mark: C.pink });
  ctx.save();
  ctx.translate(W / 2, 1010);
  ctx.rotate(-0.025);
  box(ctx, -420, -330, 840, 760, { fill: C.white, seed: 2, boil });
  ctx.fillStyle = C.pen;
  ctx.textAlign = 'left';
  ctx.font = `400 124px ${HAND}`;
  ctx.fillText('2027 resolutions', -355, -175);
  ctx.fillRect(-355, -145, 640, 6);
  ctx.font = `400 104px ${HAND}`;
  ctx.wordSpacing = '14px';
  LIST.forEach((line, i) => {
    const y = 5 + i * 150;
    ctx.fillText(`${i + 1}. ${line}`, -355, y);
    scribble(ctx, -375, y - 32, 720, 92, span(t, 0.5 + i * 0.4, 0.76 + i * 0.4), C.red, i * 40 + 7);
  });
  ctx.wordSpacing = '0px';
  ctx.restore();
}

/* 2 to 6 s: the machine lands, then the knob gets a twist */
function machineScene(ctx, t, boil) {
  const zoom = easeInOut(span(t, 3.75, 4.25)), dive = easeInOut(span(t, 5.2, 5.5));
  graphPaper(ctx, zoom * 90);
  // Scraps of the squashed list
  if (t < 3) for (let i = 0; i < 9; i++) {
    const p = span(t, 2, 2.85), dir = i % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(W / 2 + dir * (180 + p * (420 + noise(i) * 420)), 1240 - Math.sin(p * Math.PI) * (260 + noise(i + 5) * 380) + p * 260);
    ctx.rotate(dir * p * (3 + noise(i) * 5));
    box(ctx, -60, -50, 120, 100, { fill: C.white, seed: i, boil, width: 5 });
    ctx.fillStyle = C.red; ctx.fillRect(-36, -14, 72, 9); ctx.fillRect(-36, 12, 50, 9);
    ctx.restore();
  }
  const squash = t < 2.45 ? Math.sin(span(t, 2, 2.45) * Math.PI * 2.5) * (1 - span(t, 2, 2.45)) * 0.16 : 0;
  const turning = t >= 4.35 && t < 5.55, f = turning ? Math.min(10, Math.floor((t - 4.35) / 1.2 * 11)) : 0;
  const mood = turning ? 'twisting' : t >= 5.55 ? 'landed' : 'empty';
  const unit = mix(7, 13, zoom), knobX = W / 2, focusY = mix(1090, 940, zoom);
  // Focus: machine middle, then the knob, then the chute (rows of the 124-row picture)
  const row = mix(mix(62, 76, zoom), 98, dive);
  const cy = focusY + (62 - row) * unit;
  ctx.fillStyle = '#c3d0f5';
  if (zoom < 1) ctx.fillRect(W / 2 - 330, cy + 60 * unit, 660, 24);
  put(ctx, machine(mood, f, 'y'), knobX, cy + squash * 62 * unit, unit, { sx: 1 + squash, sy: 1 - squash });
  burst(ctx, W / 2, 1500, span(t, 2, 2.7), { reach: 700, colours: ['#c3d0f5', C.lines, C.pen], seed: 4, up: 180 });

  if (t < 3.9) {
    const away = easeIn(span(t, 3.65, 3.9)) * 500;
    ctx.save(); ctx.translate(0, -away);
    words(ctx, 'so I made a *machine*', 385, t, { from: 2.15, gap: 0.125, size: 82, boil });
    words(ctx, 'that dares me instead', 510, t, { from: 2.75, gap: 0.125, size: 82, boil });
    ctx.restore();
  }
  if (t >= 4.1) {
    ctx.save(); ctx.translate(0, mix(-60, 0, easeOut(span(t, 4.1, 4.3))));
    box(ctx, 120, 268, 840, 170, { fill: C.white, seed: 5, boil });
    words(ctx, 'twist the knob', 388, t, { from: 4.12, gap: 0.09, size: 92, boil });
    ctx.restore();
  }
  // The capsule flies at the camera
  if (t >= 5.7) {
    const p = easeIn(span(t, 5.7, 6)), y0 = cy + (107 - 62) * unit;
    ctx.save();
    ctx.translate(W / 2, mix(y0, H / 2, p));
    ctx.rotate(p * 1.2);
    const r = mix(80, 1300, p);
    for (const [colour, a0] of [[C.white, 0], [C.yellow, Math.PI]]) {
      ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + Math.PI); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
    }
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.dark; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.restore();
  }
}

/* 6 to 10 s: four dares, one a second, each bigger than the last */
const SHOWN = [
  { id: 'compliments', tag: 'tiny', lines: ['compliment', '3 strangers'], bg: C.yellow, ink: C.pen },
  { id: 'blanket-fort', tag: 'weekend', lines: ['build a grown-up', 'blanket fort'], bg: C.mint, ink: C.dark },
  { id: 'solo-trip', tag: 'big leap', lines: ['take a trip', 'on my own'], bg: C.blue, ink: C.white },
  { id: 'scary-thing', tag: 'gulp', lines: ['do the thing', 'that scares me'], bg: C.red, ink: C.white },
];
function dares(ctx, t, boil) {
  const i = clamp(Math.floor(t - 6), 0, 3), at = t - 6 - i, d = SHOWN[i];
  if (i) { ctx.fillStyle = SHOWN[i - 1].bg; ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = d.bg;
  ctx.beginPath(); ctx.arc(W / 2, 1060, easeOut(span(at, 0, 0.26)) * 1500, 0, 7); ctx.fill();
  const s = pop(span(at, 0, 0.22)), hop = -Math.abs(Math.sin(at * Math.PI * 2)) * 26;
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = C.dark; ctx.beginPath(); ctx.ellipse(W / 2, 1425, 250 + hop * 2, 26, 0, 0, 7); ctx.fill(); ctx.restore();
  // White sticker edge, then the sticker
  for (const [dx, dy] of [[-16, 0], [16, 0], [0, -16], [0, 16], [-12, -12], [12, 12], [-12, 12], [12, -12]]) put(ctx, silhouette(art[d.id].art), W / 2 + dx, 1120 + hop + dy, 46, { sx: s, sy: s });
  put(ctx, sticker(art[d.id].art), W / 2, 1120 + hop, 46, { sx: s, sy: s });
  burst(ctx, W / 2, 1100, span(at, 0.02, 0.7), { seed: i * 50 + 3, reach: 760, colours: [C.white, C.pink, d.ink] });
  words(ctx, d.lines[0], 520, at, { from: 0, gap: 0.05, size: 124, font: HAND, weight: 400, colour: d.ink });
  words(ctx, d.lines[1], 650, at, { from: 0.08, gap: 0.05, size: 124, font: HAND, weight: 400, colour: d.ink });
  ctx.save(); ctx.translate(W / 2, 345); ctx.rotate(-0.04); ctx.scale(pop(span(at, 0, 0.2)), pop(span(at, 0, 0.2)));
  ctx.font = `800 54px ${BODY}`;
  const w = ctx.measureText(d.tag).width + 70;
  box(ctx, -w / 2, -48, w, 96, { fill: C.white, seed: i + 9, boil });
  ctx.fillStyle = C.pen; ctx.textAlign = 'center'; ctx.fillText(d.tag, 0, 18);
  ctx.restore();
}
const shapes = new Map();
function silhouette(name) {
  if (!shapes.has(name)) {
    const b = sticker(name), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d');
    x.drawImage(b, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = C.white; x.fillRect(0, 0, b.width, b.height);
    shapes.set(name, c);
  }
  return shapes.get(name);
}

/* 10 to 13 s: the sticker book fills on the beat */
const BOOK = ['card', 'fire', 'letter', 'mic', 'icecream', 'ring', 'cake', 'rocket', 'moon'];
function book(ctx, t, boil) {
  ctx.fillStyle = C.pink; ctx.fillRect(0, 0, W, H);
  words(ctx, 'do it.', 400, t, { from: 10, size: 112, x: 300, boil });
  words(ctx, 'stick it.', 400, t, { from: 10.5, size: 112, x: 720, boil });
  words(ctx, '*remember* it.', 540, t, { from: 11.5, size: 112, boil });
  BOOK.forEach((name, i) => {
    const x = 215 + (i % 3) * 300, y = 760 + Math.floor(i / 3) * 285, at = 10.25 + i * 0.25;
    const s = t >= at ? mix(2.1, 1, easeOut(span(t, at, at + 0.14))) : 1;
    box(ctx, x - 125, y - 125, 250, 250, { fill: t >= at ? C.white : null, seed: i, boil, dash: t >= at ? null : [18, 18], width: 6 });
    if (t < at) return;
    ctx.save(); ctx.globalAlpha = span(t, at, at + 0.07);
    put(ctx, sticker(name), x, y + 6, 15, { sx: s, sy: s, rot: (noise(i) - 0.5) * 0.12 }); ctx.restore();
    const k = span(t, at + 0.14, at + 0.26);
    if (k > 0) {
      ctx.beginPath(); ctx.moveTo(x + 62, y - 104); ctx.lineTo(mix(x + 62, x + 86, Math.min(1, k * 2)), mix(y - 104, y - 74, Math.min(1, k * 2)));
      if (k > 0.5) ctx.lineTo(mix(x + 86, x + 146, k * 2 - 1), mix(y - 74, y - 142, k * 2 - 1));
      ctx.strokeStyle = C.red; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
  });
}

/* 13 to 17 s: pause to get your dare. Only the card's middle changes, so nothing flashes. */
export const HOLD = 3; // frames each dare stays up
const ORDER = DARES.map((_, i) => (i * 10) % 27);
function roulette(ctx, t, frame, boil) {
  graphPaper(ctx);
  words(ctx, '*pause* to get', 385, t, { from: 13, gap: 0.09, size: 120, boil });
  words(ctx, 'your dare', 525, t, { from: 13.2, gap: 0.09, size: 120, boil });
  const enter = pop(span(t, 13.1, 13.45)), d = DARES[ORDER[Math.floor(frame / HOLD) % 27]];
  ctx.save();
  ctx.translate(W / 2, 960); ctx.scale(enter, enter);
  box(ctx, -420, -345, 840, 700, { fill: C.white, seed: 8, boil, width: 9 });
  put(ctx, sticker(d.art), 0, -105, 29);
  ctx.fillStyle = C.pen; ctx.textAlign = 'center'; ctx.font = `800 60px ${BODY}`;
  const lines = d.name.split(' ').reduce((a, w) => { const l = `${a.at(-1)} ${w}`.trim(); return ctx.measureText(l).width < 740 ? [...a.slice(0, -1), l] : [...a, w]; }, ['']);
  lines.forEach((l, i) => ctx.fillText(l, 0, 175 + i * 74 + (lines.length === 1 ? 34 : 0)));
  ctx.restore();
  words(ctx, 'whatever you land on is yours.', 1420, t, { from: 14, gap: 0.07, size: 48, boil });
  words(ctx, '*comment* it. no take-backs.', 1502, t, { from: 14.6, gap: 0.09, size: 52, boil, mark: C.pink });
}

/* 17 to 20 s: where to play, then the page slides back to the start */
function ending(ctx, t, boil) {
  ctx.fillStyle = C.yellow; ctx.fillRect(0, 0, W, H);
  const beat = Math.abs(Math.sin((t - 17) * Math.PI * 2)), land = pop(span(t, 17, 17.35)), f = Math.floor((t - 17) * 9) % 8;
  words(ctx, '27 dares', 390, t, { from: 17.05, gap: 0.12, size: 190, font: HAND, weight: 400 });
  words(ctx, 'for your 2027', 525, t, { from: 17.3, gap: 0.09, size: 128, font: HAND, weight: 400 });
  put(ctx, machine('twisting', f, 'r'), W / 2, 905 - beat * 14, 5, { sx: land, sy: land });
  burst(ctx, W / 2, 900, span(t, 17, 17.9), { seed: 77, reach: 820, colours: [C.white, C.red, C.pink, C.blue] });
  const p = pop(span(t, 17.75, 18));
  ctx.save(); ctx.translate(W / 2, 1310); ctx.scale(p, p);
  box(ctx, -412, -50, 824, 100, { fill: C.white, seed: 3, boil });
  ctx.font = `800 36px ${BODY}`; ctx.fillStyle = C.pen; ctx.textAlign = 'center'; ctx.fillText(ADDRESS, 0, 14);
  ctx.restore();
  words(ctx, 'free. no sign-up.', 1425, t, { from: 18.1, gap: 0.08, size: 54, boil });
  words(ctx, 'send it to someone who’d do it', 1505, t, { from: 18.6, gap: 0.06, size: 47, boil });
}

export function draw(ctx, frame) {
  const t = frame / FPS, boil = Math.floor(frame / 4) % 3;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const jolt = Math.max(1 - span(t, 2, 2.4), 0) * (t >= 2 ? 1 : 0);
  if (jolt) ctx.translate((noise(frame) - 0.5) * 46 * jolt, (noise(frame + 9) - 0.5) * 60 * jolt);
  if (jolt) { ctx.translate(W / 2, H / 2); ctx.scale(1.07, 1.07); ctx.translate(-W / 2, -H / 2); }
  if (t < 2) {
    resolutions(ctx, t, boil);
    const fall = easeIn(span(t, 1.72, 2));
    if (fall > 0) put(ctx, machine('empty', 0, 'y'), W / 2, mix(-500, 1090, fall), 7, { sx: 0.94, sy: 1.08 });
  } else if (t < 6) machineScene(ctx, t, boil);
  else if (t < 10) dares(ctx, t, boil);
  else if (t < 13) book(ctx, t, boil);
  else if (t < 17) roulette(ctx, t, frame, boil);
  else {
    ending(ctx, t, boil);
    const slide = easeInOut(span(t, 19.6, 20));
    if (slide > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, H * (1 - slide), W, H); ctx.clip();
      ctx.translate(0, H * (1 - slide)); resolutions(ctx, 0, boil); ctx.restore();
    }
  }
}
