// The 27 dares the machine starts with. Ids are saved in people's progress, so never change one.
export const SIZES = {
  tiny: { label: 'Tiny', colour: 'm' },
  weekend: { label: 'Weekend', colour: 'y' },
  big: { label: 'Big leap', colour: 'r' },
};

const list = (size, rows) => rows.map(([id, art, name]) => ({ id, art, name, size }));

export const DARES = [
  ...list('tiny', [
    ['mystery-dish', 'bowl', 'Order the dish you can’t pronounce'],
    ['future-letter', 'letter', 'Write to next-year you'],
    ['card-trick', 'card', 'Learn one card trick'],
    ['whole-sunset', 'sunset', 'Watch a whole sunset'],
    ['compliments', 'talk', 'Compliment 3 strangers'],
    ['grow-seed', 'sprout', 'Grow something from a seed'],
    ['constellations', 'moon', 'Find 3 constellations'],
    ['whole-album', 'headphones', 'Hear an album start to finish'],
    ['odd-flavour', 'icecream', 'Try the weirdest ice cream'],
  ]),
  ...list('weekend', [
    ['bus-27', 'bus', 'Ride a bus to stop 27'],
    ['mystery-country', 'pot', 'Cook from a mystery country'],
    ['blanket-fort', 'fort', 'Build a grown-up blanket fort'],
    ['camp-out', 'fire', 'Camp out, garden counts'],
    ['tiny-film', 'film', 'Make a tiny film'],
    ['wild-swim', 'ring', 'Swim somewhere new'],
    ['hill-view', 'mountain', 'Climb a hill for the view'],
    ['no-reason-party', 'cake', 'Throw a party for no reason'],
    ['best-cocoa', 'cup', 'Find the best hot chocolate'],
  ]),
  ...list('big', [
    ['perform', 'mic', 'Perform for a crowd'],
    ['solo-trip', 'bag', 'Take a trip on my own'],
    ['launch', 'rocket', 'Launch a thing I made'],
    ['unlikely-race', 'medal', 'Finish an unlikely race'],
    ['new-language', 'globe', 'Chat in a new language'],
    ['write-story', 'book', 'Write a story, let someone read it'],
    ['play-song', 'piano', 'Learn to play a whole song'],
    ['scary-thing', 'ghost', 'Do the thing that scares me'],
    ['big-kindness', 'gift', 'Do something huge for a friend'],
  ]),
];
