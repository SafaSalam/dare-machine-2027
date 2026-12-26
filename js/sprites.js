// Pixel art, stored as rows of letters. Each letter is a colour in INK; '.' is empty.
// A 6-letter row is mirrored to 12 pixels, which keeps symmetrical stickers tidy.
export const INK = {
  k: '#1b2566', r: '#f2452e', o: '#ff9130', y: '#ffd23c', p: '#ff7fb0', m: '#2fb795',
  b: '#4d79ff', d: '#3558d4', w: '#ffffff', s: '#bcd3ff', g: '#e6efff', n: '#a2572f',
};
const GHOST_LINE = '#8f9bdc';

export const ART = {
  bowl: '...s../..s.../...s../....../kkkkkk/kyoyoy/krrrrr/krwrrw/.krrrr/..krrr/...kkk',
  letter: '....../....../kkkkkk/kkwwww/kwkwww/kwwkww/kwwwkr/kwwwrr/kwwwwr/kwwwww/kkkkkk',
  card: '....../.kkkkk/.kwwww/.kwrrw/.krrrr/.krrrr/.kwrrr/.kwwrr/.kwwwr/.kwwww/.kkkkk',
  sunset: '.....y/.y...y/..y.../....oo/...ooo/..oooo/..oooo/.ooooo/bbbbbb/bssbbb/bbbbss/.bbbbb',
  talk: '....../.kkkkk/kwwwww/kwwrrw/kwrrrr/kwwrrr/kwwwrr/kwwwww/.kkkkk/..kwk......./..kk........',
  bus: '....../.kkkkk/.krrrr/kkryyy/k.kkkk/.kssss/.kssss/.krrrr/.kyrrr/.krrrr/.kkkkk/..kk..',
  pot: '...s../..s.../....kk/.kkkkk/.kmmmm/kkkkkk/kkbbbb/.kbbbb/.kbsbb/.kbbbb/.kkkkk',
  fort: '....../.....k/....kp/...kpp/...kyy/..kyyy/..kppk/.kppkk/.kyykk/kyykkk/kkkkkk',
  fire: '.....r/....rr/....ro/...rro/..rroo/..rooy/..royy/..royy/...oyy/nnnnnn/..nnnn/nnn...',
  film: '....../..kk../.kyyk./.kyyk./kkkkkk/kpppkk/kppkss/kppksw/kppkss/kpppkk/kkkkkk/..k...',
  mic: '...kkk/..ksws/..kwsw/..ksws/..kwsw/...kkk/....rr/....rr/....rr/....rr/.....k/...kkk',
  bag: '....kk/...k../.kkkkk/.koooo/.koyoo/.koooo/.kkkky/.koooo/.kopoo/.koooo/.kkkkk/..k...',
  rocket: '.....k/....kr/...krr/...kww/...kwb/...kwb/...kww/..krww/.krrww/.krkkk/.kk.oo/.....y',
  medal: '.rr.../.brr../..brr./...brr/....kk/...kyy/..kyyo/..kyoo/..kyyo/...kyy/....kk',
  globe: '...kkk/..kbbm/.kbmmb/.kmmmb/.kmmbb/.kbmbb/.kbbbm/..kbbm/...kkk/....kk/..nnnn',
  star: '.....k/....ky/....ky/kkkkyy/kyyyyy/.kyykk/..kyyy/..kyyy/.kyyyk/.kyyk./.kkk..',
  egg: '....../....kk/...kww/..kwww/..kwpp/.kwwpp/.kwwww/.kpwww/.kpwww/..kwww/...kkk',
  sprout: '....../.mmm../mmmmm./.mmmmm/...mmm/....km/..kkkk/..oooo/..kkkk/...ooo/...ooo/...kkk',
  moon: '....kkkk..../..kkyyyykk../.kyyyykk..../.kyyyk....../kyyyk......./kyyyk...y.../kyyyk......./.kyyyk....../.kyyyykk..../..kkyyyykk../....kkkk....',
  headphones: '...kkk/..kbbb/.kbkkk/.kbk../kkbk../kppk../kppk../kppk../kppk../.kk...',
  icecream: '...kkk/..kppp/.kpwpp/.kpppp/.kpppp/.kkkkk/..kooo/..kono/...koo/...kno/....ko/.....k',
  ring: '...kkk/.kkrrr/.krrww/kwwkkk/kwwk../krrk../krrk../kwwk../kwwkkk/.krrww/.kkrrr/...kkk',
  mountain: '....../.....k/....kw/...kww/..kwws/..kmwm/.kmmmm/.kmmmm/kmmmmm/kmmmmm/kkkkkk',
  cake: '.....o/.....y/.....w/..kkkk/.kpppp/.kpwpw/.kwwww/kkkkkk/kwwwww/kprprp/kwwwww/kkkkkk',
  cup: '...s../..s.../...s../.kkkkk/.knnnn/.krrrr/.krwrr/.krrrr/.krrrr/..kkkk/kkkkkk',
  book: '....../kkkkk./kwwwwk/kwsswk/kwwwwk/kwsswk/kwwwwk/kwsswk/kwwwwk/kkkkwk/...kkk',
  piano: '....../kkkkkk/krrrrr/kkkkkk/kwkkwk/kwkkwk/kwkkwk/kwwkww/kwwkww/kwwkww/kkkkkk',
  ghost: '...kkk/..kwww/.kwwww/.kwkkw/.kwkkw/.kwwww/.kwwkk/.kwwkk/.kwwww/.kwwww/.kwwkw/..kk.k',
  gift: '..kk../.krrk./..krrk/kkkkkk/krrrry/krrrry/kkkkkk/.krrry/.krrry/.krrry/.krrry/.kkkkk',
};

const CAPSULE = '..kkk../.kwcck./kwcccck/kkkkkkk/kwwwwsk/.kwwsk./..kkk..';

export const rowsOf = art => art.split('/').map(row => (row.length > 6 ? [...row] : [...row, ...[...row].reverse()]));

/** Turn a grid of colour letters into one SVG path per colour. */
export function toPaths(grid) {
  const byColour = {};
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      let n = 1;
      while (x + n < row.length && row[x + n] === c) n++;
      if (c !== '.') byColour[c] = (byColour[c] || '') + `M${x} ${y}h${n}v1h-${n}z`;
      x += n;
    }
  });
  return Object.entries(byColour).map(([c, d]) => ({ d, fill: INK[c] || c }));
}

export const toMarkup = grid => toPaths(grid).map(p => `<path d="${p.d}" fill="${p.fill}"/>`).join('');

/** The grid for a sticker: full colour when done, a pale outline while it is still to do. */
export function stickerGrid(name, done = true) {
  const rows = rowsOf(ART[name] || ART.star);
  return done ? rows : rows.map(r => r.map(c => (c === '.' ? c : c === 'k' ? GHOST_LINE : INK.w)));
}

export const stickerSvg = (name, size, done = true) =>
  `<svg class="px" viewBox="0 0 12 13" width="${size}" height="${size * 13 / 12}" aria-hidden="true">${toMarkup(stickerGrid(name, done))}</svg>`;

export const capsuleSvg = colour =>
  `<svg class="px" viewBox="0 0 7 7" width="28" height="28" aria-hidden="true">${toMarkup(CAPSULE.split('/').map(r => [...r].map(c => (c === 'c' ? colour : c))))}</svg>`;
