"""Original chiptune soundtrack for the reel: 20 seconds at 120 BPM, with sounds cut to the picture.
Usage: python3 music.py out.wav"""
import sys
import wave

import numpy as np

RATE, LENGTH, BEAT = 48000, 20.0, 0.5
N = int(RATE * LENGTH)
rng = np.random.default_rng(27)
music, drums, effects = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def add(bus, at, sound, volume=1.0, pan=0.0):
    i = int(at * RATE)
    sound = sound[: max(0, N - i)]
    bus[i:i + len(sound), 0] += sound * volume * min(1, 1 - pan)
    bus[i:i + len(sound), 1] += sound * volume * min(1, 1 + pan)


def pulse(freq, seconds, duty=0.5, attack=0.003, decay=6.0, vibrato=0.0):
    """Band-limited pulse wave, so high notes stay smooth instead of harsh."""
    t = np.arange(int(seconds * RATE)) / RATE
    phase = 2 * np.pi * freq * t + vibrato * np.sin(2 * np.pi * 5.5 * t)
    out = np.zeros_like(t)
    for k in range(1, min(24, int(9000 / freq)) + 1):
        out += np.sin(np.pi * k * duty) / k * np.cos(k * phase)
    release = np.minimum(1, (seconds - t) / 0.01)
    return out * np.minimum(1, t / attack) * np.exp(-decay * t) * release


def sweep(start, end, seconds, decay=8.0):
    t = np.arange(int(seconds * RATE)) / RATE
    freq = start * (end / start) ** (t / seconds)
    return np.sin(2 * np.pi * np.cumsum(freq) / RATE) * np.exp(-decay * t) * np.minimum(1, (seconds - t) / 0.005)


def hiss(seconds, decay, smooth=1, bright=False):
    x = rng.standard_normal(int(seconds * RATE))
    if smooth > 1:
        x = np.convolve(x, np.ones(smooth) / smooth, 'same') * smooth ** 0.5
    if bright:
        x = np.diff(x, prepend=0)
    t = np.arange(len(x)) / RATE
    return x * np.exp(-decay * t)


KICK = sweep(170, 45, 0.28, 11)
CLAP = hiss(0.18, 24, 3, True) + np.roll(hiss(0.18, 30, 3, True), int(0.011 * RATE))
HAT, OPEN_HAT = hiss(0.05, 90, 1, True), hiss(0.16, 24, 1, True)

# One bar is four beats. C, G, A minor, F: bright, familiar, easy to loop.
CHORDS = [[48, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 60, 65, 69]]
TUNE = [  # (beat in bar, midi note, beats long), one line per bar of the loop
    [(0, 79, .5), (.5, 76, .5), (1, 79, .5), (1.75, 84, .75), (2.5, 83, .5), (3, 79, .5), (3.5, 76, .5)],
    [(0, 74, .5), (.5, 79, .5), (1, 83, .5), (1.75, 86, .75), (2.5, 83, .5), (3, 79, 1)],
    [(0, 81, .5), (.5, 84, .5), (1, 88, .5), (1.75, 86, .75), (2.5, 84, .5), (3, 81, .5), (3.5, 79, .5)],
    [(0, 77, .5), (.5, 81, .5), (1, 84, .5), (1.75, 81, .75), (2.5, 79, .5), (3, 83, 1)],
]


def bar(start, i, tune=True, full=True):
    chord = CHORDS[i % 4]
    for b in range(4):
        at = start + b * BEAT
        if full:
            add(drums, at, KICK, 0.95)
            if b % 2:
                add(drums, at, CLAP, 0.16)
            add(drums, at + BEAT / 2, OPEN_HAT, 0.05, 0.2)
        for q in range(4):
            add(drums, at + q * BEAT / 4, HAT, 0.035 if q % 2 else 0.05, -0.25)
        for h in (0, 1):
            add(music, at + h * BEAT / 2, pulse(hz(chord[0] - 12 * (1 - h)), 0.23, 0.5, decay=5), 0.30)
        for q in range(4):
            note = chord[1 + (b * 4 + q) % 3] + (12 if q == 3 else 0)
            add(music, at + q * BEAT / 4, pulse(hz(note), 0.12, 0.25, decay=16), 0.10, 0.45 if q % 2 else -0.45)
    if tune:
        for beat, note, length in TUNE[i % 4]:
            sound = pulse(hz(note), length * BEAT * 0.95, 0.25, decay=2.6, vibrato=0.12)
            add(music, start + beat * BEAT, sound, 0.17)
            add(music, start + beat * BEAT + 0.1875, sound, 0.045, 0.6)


# 0 to 2 s: a sulky little plod while the resolutions get scribbled out
for b, note in enumerate([60, 59, 57]):
    add(music, b * BEAT, pulse(hz(note), 0.3, 0.5, decay=7), 0.28)
    add(music, b * BEAT, pulse(hz(note - 24), 0.35, 0.5, decay=6), 0.3)
for i in range(3):
    for z in range(6):
        add(effects, 0.5 + i * 0.4 + z * 0.042, hiss(0.045, 45, 5), 0.13, -0.2 if z % 2 else 0.2)
add(effects, 1.6, sweep(1500, 180, 0.4, 0.5), 0.16)  # the machine falls

# 2 s: impact, and the tune drops
add(effects, 2.0, sweep(120, 32, 0.7, 5), 0.95)
add(effects, 2.0, hiss(0.4, 12, 12), 0.35)
for i in range(4):  # four bars from 2 s to 10 s
    bar(2 + i * 2, i, tune=i != 1)
for f in range(1, 9):  # knob clunks, on the frames where it turns
    add(effects, 4.35 + f * 1.2 / 11, sweep(420, 150, 0.06, 30), 0.34)
add(effects, 5.45, sweep(700, 240, 0.12, 14), 0.4)
add(effects, 5.7, sweep(200, 1400, 0.3, 0.2), 0.16)
for i, note in enumerate([72, 76, 79, 84]):  # each dare lands a step higher
    add(effects, 6 + i, sweep(260, 900, 0.09, 6), 0.3)
    for k, step in enumerate([0, 4, 7]):
        add(effects, 6 + i + 0.05 * k, pulse(hz(note + step), 0.3, 0.125, decay=9), 0.12)

# 10 to 13 s: a sticker stamps down every half beat
bar(10, 0)
bar(12, 1, tune=False)
for i in range(9):
    at = 10.25 + i * 0.25
    add(effects, at + 0.1, sweep(300, 90, 0.08, 20), 0.42)
    add(effects, at + 0.15, pulse(hz([72, 74, 76, 77, 79, 81, 83, 84, 88][i]), 0.16, 0.125, decay=14), 0.12)

# 13 to 17 s: the roulette. Drums fall away, ticks speed along, tension climbs.
music[int(13 * RATE):int(14 * RATE)] *= 0.25
drums[int(13 * RATE):int(14 * RATE)] *= 0.25
for i in range(40):
    add(effects, 13 + i * 0.1, sweep(1500 + 14 * i, 900, 0.025, 60), 0.15, 0.3 if i % 2 else -0.3)
for b in range(8):
    add(drums, 13 + b * BEAT, KICK, 0.6)
    add(music, 13 + b * BEAT, pulse(hz(43 - 12), 0.4, 0.5, decay=4), 0.28)
for i in range(16):
    add(music, 15 + i * 0.125, pulse(hz(67 + i), 0.11, 0.25, decay=8), 0.05 + i * 0.006)
    add(drums, 15 + i * 0.125, hiss(0.06, 50, 2, True), 0.03 + i * 0.006)

# 17 to 20 s: the finish, ending on the chord that leads back to the start
add(effects, 17, sweep(120, 34, 0.6, 5), 0.8)
add(effects, 17, hiss(0.9, 5, 1, True), 0.06)
bar(17, 0)
for k, note in enumerate([72, 76, 79, 84, 88]):
    add(effects, 17.75 + k * 0.04, pulse(hz(note), 0.4, 0.125, decay=7), 0.09)
for b in range(2):
    add(drums, 19 + b * BEAT, KICK, 0.9)
for beat, note in [(0, 79), (.5, 83), (1, 86)]:
    add(music, 19 + beat * BEAT, pulse(hz(note), 0.3, 0.25, decay=5), 0.18)
    add(music, 19 + beat * BEAT, pulse(hz(43), 0.22, 0.5, decay=6), 0.28)
swish = hiss(0.4, 0, 6)
add(effects, 19.6, swish * np.linspace(0, 1, len(swish)) ** 2, 0.13)  # the page slides back

# Duck the tune a little under every kick so the beat breathes
duck = np.ones(N)
dip = 1 - 0.45 * np.exp(-np.arange(int(0.2 * RATE)) / RATE * 18)
for at in np.concatenate([np.arange(2, 13, BEAT), np.arange(17, 20, BEAT)]):
    i = int(at * RATE)
    duck[i:i + len(dip)] = dip[: N - i]
mix = np.tanh((music * duck[:, None] + drums + effects) * 1.05)
mix[-240:] *= np.linspace(1, 0, 240)[:, None]
with wave.open(sys.argv[1], 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((mix / np.abs(mix).max() * 0.9 * 32767).astype('<i2').tobytes())
