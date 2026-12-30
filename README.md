# Dare machine 2027

[![Play](https://img.shields.io/badge/Play-2EA44F)](https://safasalam.github.io/dare-machine-2027/)
[![CI](https://github.com/SafaSalam/dare-machine-2027/actions/workflows/test.yml/badge.svg)](https://github.com/SafaSalam/dare-machine-2027/actions/workflows/test.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![HTML and CSS](https://img.shields.io/badge/HTML%20and%20CSS-E34F26?logo=html5&logoColor=white)

A bucket list you don't have to think up. Twist the knob on a pixel-art capsule machine, get a dare, and fill a hand-drawn sticker book with your 2027.

**[Play it here](https://safasalam.github.io/dare-machine-2027/)**

![A pixel-art capsule machine next to a page of stickers](docs/screenshots/machine.png)

## How it plays

- Pick a size (tiny, weekend or big leap) and twist the knob. There are 27 dares to start with.
- Say "I'm in" to stick it in your book, or twist again.
- Add dares of your own and they join the capsules.
- When you've done one, tap its sticker, set the date and write one line to remember it by. The sticker fills with colour.
- Save the whole sticker page as a picture to share.

Progress is saved in your browser and goes nowhere else. Use **Back up** and **Restore** to keep it safe or move it to another device.

## Run it

There is nothing to install or build. Serve the folder and open http://localhost:8000:

```bash
npm start
```

Run the tests (Node 22 or newer):

```bash
npm test
```

## Where things are

| File | What it does |
|---|---|
| `js/dares.js` | The 27 starting dares |
| `js/sprites.js` | Pixel stickers, stored as rows of letters |
| `js/machine.js` | Paints the capsule machine |
| `js/store.js` | The game's rules, saving and backups |
| `js/poster.js` | The sticker page picture |
| `js/sound.js` | 8-bit sounds |
| `js/ui/`, `js/app.js` | The page itself |
