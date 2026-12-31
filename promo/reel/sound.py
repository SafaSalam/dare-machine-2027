"""Soundtrack for the recording: the game's own sounds where they happened, soft key taps, and a quiet
kalimba underneath. Usage: python3 sound.py events.json out.wav"""
import json
import sys
import wave

import numpy as np

RATE = 48000
events = json.load(open(sys.argv[1]))
N = int(events['seconds'] * RATE)
out = np.zeros(N)
rng = np.random.default_rng(7)


def add(at, sound, volume):
    i = int(at * RATE)
    sound = sound[: max(0, N - i)]
    out[i:i + len(sound)] += sound * volume


def time(seconds):
    return np.arange(int(seconds * RATE)) / RATE


for tone in events['tones']:  # the same square waves and fades as js/sound.js
    t = time(tone['length'])
    freq = tone['from'] * (tone['to'] / tone['from']) ** (t / tone['length'])
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    square = sum(np.sin(k * phase) / k for k in range(1, 26, 2)) * 4 / np.pi
    add(tone['at'] + tone['start'], square * (0.0001 / tone['volume']) ** (t / tone['length']), tone['volume'] * 2.6)

for at in events['keys']:
    t = time(0.03)
    add(at, np.convolve(rng.standard_normal(len(t)), np.ones(7) / 7, 'same') * np.exp(-170 * t), 0.09)
for at in events['taps']:
    t = time(0.05)
    add(at, np.sin(2 * np.pi * 190 * t) * np.exp(-90 * t), 0.10)


def kalimba(midi):
    t, f = time(1.8), 440 * 2 ** ((midi - 69) / 12)
    return (np.sin(2 * np.pi * f * t) * np.exp(-3.2 * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-7 * t)
            + 0.08 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-28 * t)) * np.minimum(1, t / 0.004)


# 84 beats a minute, eight half-beats a bar. None is a rest.
BARS = [[48, 64, 67, None, 72, None, 67, 64], [45, 60, 64, None, 69, None, 64, None],
        [41, 60, 65, None, 69, 72, None, 65], [43, 59, 62, None, 67, None, 71, None]]
HALF = 60 / 84 / 2
for i in range(int(events['seconds'] / HALF)):
    note = BARS[i // 8 % 4][i % 8]
    if note:
        add(i * HALF + rng.uniform(0, 0.012), kalimba(note), 0.075 * rng.uniform(0.8, 1.1))

fade = int(0.8 * RATE)
out[-fade:] *= np.linspace(1, 0, fade)
with wave.open(sys.argv[2], 'wb') as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((out / np.abs(out).max() * 0.85 * 32767).astype('<i2').tobytes())
