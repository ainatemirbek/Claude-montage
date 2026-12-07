"""Synthesize background music and sound effects (no external assets)."""
import numpy as np, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public")


def save(name, x):
    x = np.clip(x, -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(d):
    return np.arange(int(SR * d)) / SR


def lowpass(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def env(n, att=0.005, dec=0.2):
    tt = np.arange(n) / SR
    return np.minimum(tt / att, 1) * np.exp(-tt / dec)


# pop: quick upward sine sweep
tt = t(0.14)
f = 320 + 1400 * tt / 0.14
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 0.045)
save("pop.wav", pop * 0.7)

# whoosh: band-ish noise swell
tt = t(0.45)
n = np.random.default_rng(1).standard_normal(len(tt))
wh = lowpass(n, 0.12) - lowpass(n, 0.01)
wh *= np.sin(np.pi * tt / 0.45) ** 2
save("whoosh.wav", wh / np.abs(wh).max() * 0.55)

# ding: bright bell (correct answer)
tt = t(1.0)
ding = (np.sin(2 * np.pi * 1318.5 * tt) + 0.6 * np.sin(2 * np.pi * 1975.5 * tt)
        + 0.3 * np.sin(2 * np.pi * 2637 * tt)) * env(len(tt), 0.003, 0.28)
save("ding.wav", ding / np.abs(ding).max() * 0.55)

# buzz: wrong answer
tt = t(0.42)
sq = np.sign(np.sin(2 * np.pi * 130 * tt)) + 0.5 * np.sign(np.sin(2 * np.pi * 138 * tt))
buzz = lowpass(sq, 0.15) * np.minimum(tt / 0.01, 1) * np.clip((0.42 - tt) / 0.06, 0, 1)
save("buzz.wav", buzz / np.abs(buzz).max() * 0.45)

# thunder
tt = t(2.0)
n = np.random.default_rng(7).standard_normal(len(tt))
th = lowpass(n, 0.02) * (np.exp(-tt / 0.6) + 0.4 * np.exp(-((tt - 0.35) / 0.15) ** 2))
save("thunder.wav", th / np.abs(th).max() * 0.6)

# sparkle: rising arpeggio of bells
tt_total = t(0.9); sp = np.zeros(len(tt_total))
for k, fr in enumerate([1568, 1976, 2349, 3136]):
    s = int(k * 0.09 * SR); tt2 = t(0.9)[: len(sp) - s]
    sp[s:] += np.sin(2 * np.pi * fr * tt2) * env(len(tt2), 0.002, 0.18)
save("sparkle.wav", sp / np.abs(sp).max() * 0.4)

# --- music: cheerful pluck loop, 112 bpm, C-G-Am-F ---
bpm = 112; beat = 60 / bpm; dur = 30.0
mus = np.zeros(int(SR * dur))
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)


def pluck(freq, d, amp):
    n = int(SR * d); p = int(SR / freq)
    buf = np.random.default_rng(int(freq)).uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * amp


cache = {}
step = beat / 2; i = 0; pos = 0.0
while pos < dur - 1:
    bar = int(pos // (beat * 4)) % 4
    ch = chords[bar]
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]
    note = ch[pattern[i % 8]] + 12
    key = (note, 'p')
    if key not in cache:
        cache[key] = pluck(mtof(note), 0.6, 0.35)
    s = int(pos * SR); seg = cache[key][: len(mus) - s]
    mus[s:s + len(seg)] += seg
    if i % 4 == 0:  # bass on beats 1 and 3
        b = ch[0] - 12; tb = t(beat * 1.6)
        bs = np.sin(2 * np.pi * mtof(b) * tb) * env(len(tb), 0.01, 0.35) * 0.35
        seg = bs[: len(mus) - s]; mus[s:s + len(seg)] += seg
    if i % 2 == 1:  # soft shaker on off-beats
        tb = t(0.06); sh = np.random.default_rng(i).standard_normal(len(tb)) * env(len(tb), 0.001, 0.015) * 0.05
        seg = sh[: len(mus) - s]; mus[s:s + len(seg)] += seg
    i += 1; pos += step
fade = np.clip((dur - np.arange(len(mus)) / SR) / 1.5, 0, 1)
mus *= fade
save("music.wav", mus / np.abs(mus).max() * 0.8)
print("ok")
