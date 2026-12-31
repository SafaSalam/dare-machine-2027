# Launch reel

A 20-second vertical video (1080 x 1920, 30 fps) drawn from the game's own art. Everything, music included, is made in code.

- `reel.js`: the story, scene by scene
- `kit.js`: easing, captions and wobbly lines
- `music.py`: the soundtrack, 120 BPM, cut to the picture
- `POST.md`: caption, first comment and alt text

Open `promo/reel/` while `npm start` is running for a silent preview. To render `promo/out/dare-machine-reel.mp4` you need ffmpeg, Python with NumPy, and Playwright installed where Node can find it:

```bash
node promo/reel/render.mjs
```

Add frame numbers to render only those as stills.
