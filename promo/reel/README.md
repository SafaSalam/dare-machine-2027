# Launch reel

A vertical video (1080 x 1920, 30 fps) of the real game being used, in one continuous take.

- `record.mjs`: plays the game with real taps and typing, and films it
- `stage.html`: the backdrop, caption and phone frame around the game
- `sound.py`: the game's own sounds where they happened, over a quiet kalimba
- `POST.md`: caption and alt text

The sticker book starts with sample stickers, and the two dares that come out are chosen in advance. Everything else is the game as it ships.

To make `promo/out/dare-machine-real.mp4` you need ffmpeg, Python with NumPy, and Playwright installed where Node can find it:

```bash
node promo/reel/record.mjs
```
