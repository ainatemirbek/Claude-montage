"""Gentle piano bed + soft sound effects, synthesized with numpy.

Writes public/bed.wav (stereo, 44.1 kHz). Timings match the scene plan in src/timeline.ts.
"""
import wave
import numpy as np

SR = 44100
TOTAL = 58.5
rng = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def piano(freq, dur, vel=0.5):
    """Soft felt-piano tone: inharmonic partials, per-partial decay, gentle hammer."""
    length = dur + 2.2
    t = np.arange(int(length * SR)) / SR
    out = np.zeros_like(t)
    B = 0.00035
    for k in range(1, 9):
        fk = k * freq * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        amp = (1 / k ** 1.5) * (0.9 if k > 1 else 1.0)
        dec = 0.55 + 0.45 * k + freq / 900
        detune = 1 + rng.uniform(-0.0006, 0.0006)
        out += amp * np.exp(-t * dec) * np.sin(2 * np.pi * fk * detune * t + rng.uniform(0, 6.28))
    att = np.minimum(1, t / 0.012)
    rel = np.ones_like(t)
    rs = int(dur * SR)
    rel[rs:] = np.exp(-(t[rs:] - dur) / 0.35)
    tone = out * att * rel * vel
    # felt: one-pole lowpass
    a = 0.35
    y = np.empty_like(tone)
    acc = 0.0
    for i in range(0, len(tone), 4096):
        seg = tone[i:i + 4096]
        res = np.empty_like(seg)
        for j, v in enumerate(seg):
            acc = acc + a * (v - acc)
            res[j] = acc
        y[i:i + 4096] = res
    return y


_cache = {}


def note(buf, start, n, dur, vel, pan=0.0):
    key = (n, round(dur, 2))
    if key not in _cache:
        _cache[key] = piano(midi(n), dur)
    s = _cache[key] * vel
    i = int(start * SR)
    j = min(len(buf), i + len(s))
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += s[: j - i] * l
    buf[i:j, 1] += s[: j - i] * r


N = int(TOTAL * SR) + SR * 3
music = np.zeros((N, 2))

# 70 bpm-ish, bar = 3.4 s. Warm F major / D minor progression.
BAR = 3.4
F, C, Dm, Bb, Am, Gm = (
    [41, 48, 53, 57, 60, 64],  # Fmaj7 (F A C E)
    [36, 43, 48, 52, 55, 62],  # Cadd9
    [38, 45, 50, 53, 57, 60],  # Dm7
    [34, 41, 46, 50, 53, 57],  # Bbmaj7
    [33, 40, 45, 48, 52, 55],  # Am7
    [31, 38, 43, 46, 50, 53],  # Gm7
)
prog = [F, Am, Dm, Bb, F, C, Dm, Bb, Gm, Am, Dm, Bb, Gm, C, F, Am, Bb, C, F]
melody_pool = {0: [69, 72, 76, 74], 1: [72, 76, 74, 71], 2: [74, 72, 69, 77], 3: [74, 70, 72, 69]}

for b, ch in enumerate(prog):
    t0 = b * BAR
    if t0 > TOTAL - 1:
        break
    last = b == len(prog) - 1 or t0 + BAR > TOTAL - 1.5
    # left hand: low root + broken chord in eighths (soft)
    note(music, t0, ch[0], BAR * 0.95, 0.30, -0.3)
    pattern = [1, 2, 3, 4, 3, 2, 3, 4] if not last else [1, 2, 3, 4]
    step = BAR / 8 if not last else BAR / 4
    for i, idx in enumerate(pattern):
        note(music, t0 + i * step + rng.uniform(0, 0.015), ch[idx], step * 2.2, 0.16, -0.1)
    # right hand: sparse singing melody from chord tones
    if b >= 1 and not last:
        top = [n for n in ch[3:]] + [ch[3] + 12, ch[4] + 12]
        picks = rng.choice(top, size=2, replace=False)
        note(music, t0 + 0.02, int(picks[0]) + 12, BAR * 0.45, 0.17, 0.25)
        note(music, t0 + BAR * 0.5 + 0.03, int(picks[1]) + 12, BAR * 0.45, 0.14, 0.25)
    if last:
        for k, n in enumerate(ch[1:]):
            note(music, t0 + 0.08 * k, n + 12, 3.5, 0.14, 0.2)
        break

# simple stereo reverb (convolution with decaying noise)
ir_len = int(2.6 * SR)
tt = np.arange(ir_len) / SR
irL = rng.standard_normal(ir_len) * np.exp(-tt / 0.75)
irR = rng.standard_normal(ir_len) * np.exp(-tt / 0.75)
for ir in (irL, irR):
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))


def conv(x, h):
    n = len(x) + len(h)
    nfft = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(h, nfft), nfft)[: len(x)]


wetL, wetR = conv(music[:, 0], irL), conv(music[:, 1], irR)
music[:, 0] = music[:, 0] * 0.75 + wetL * 0.35
music[:, 1] = music[:, 1] * 0.75 + wetR * 0.35

# ---------- SFX ----------
sfx = np.zeros_like(music)


def add(buf, start, sig, gain, pan=0.0):
    i = int(start * SR)
    j = min(len(buf), i + len(sig))
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += sig[: j - i] * gain * l
    buf[i:j, 1] += sig[: j - i] * gain * r


def lowpass(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def bell(freq, dur=2.5):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for ratio, amp, dec in [(1, 1, 1.6), (2.76, 0.35, 3.5), (5.4, 0.15, 6), (8.9, 0.06, 9)]:
        s += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * dec)
    return s * np.minimum(1, t / 0.004)


def chime(start, base=84, n=4, gap=0.09, gain=0.10):
    for k, m in enumerate([0, 4, 7, 12, 16][:n]):
        add(sfx, start + k * gap, bell(midi(base + m)), gain * (1 - 0.1 * k), pan=-0.3 + 0.2 * k)


def whoosh(start, dur=0.9, gain=0.05):
    t = np.arange(int(dur * SR)) / SR
    noise = rng.standard_normal(len(t))
    env = np.sin(np.pi * t / dur) ** 2
    s = lowpass(noise, 0.06) - lowpass(noise, 0.01)
    add(sfx, start, s * env, gain * 4)


def thud(start, gain=0.25):
    t = np.arange(int(0.6 * SR)) / SR
    s = np.sin(2 * np.pi * (95 - 30 * t) * t) * np.exp(-t * 11)
    click = lowpass(rng.standard_normal(len(t)), 0.08) * np.exp(-t * 60)
    add(sfx, start, s + click * 0.6, gain)


def rustle(start, dur=0.9, gain=0.12):
    t = np.arange(int(dur * SR)) / SR
    noise = rng.standard_normal(len(t))
    hp = noise - lowpass(noise, 0.25)
    crackle = np.abs(lowpass(rng.standard_normal(len(t)), 0.002)) * 8
    env = np.sin(np.pi * t / dur) ** 0.7 * (0.5 + 0.5 * np.clip(crackle, 0, 1.5))
    add(sfx, start, hp * env, gain, pan=0.15)


def tick(start, gain=0.035):
    t = np.arange(int(0.05 * SR)) / SR
    s = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 180)
    add(sfx, start, s, gain, pan=0.4)


def pop(start, freq, gain=0.12):
    t = np.arange(int(0.5 * SR)) / SR
    s = np.sin(2 * np.pi * freq * t) * np.exp(-t * 9) + 0.3 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 25)
    add(sfx, start, s * np.minimum(1, t / 0.003), gain)


chime(0.05, base=81, n=4, gain=0.09)              # hook
for ts in [3.7, 8.2, 11.9, 15.6, 19.7, 23.9, 28.2, 31.5, 40.3, 46.5, 51.1]:
    whoosh(ts - 0.45)
thud(14.6)                                         # chest closes
thud(24.6, gain=0.18)                              # chest opens
rustle(26.7, 1.0)                                  # letter slips out
rustle(28.3, 1.1, gain=0.10)                       # letter unfolds
for k in range(15):                                # night clock
    tick(31.8 + k * 1.0)
chime(46.6, base=79, n=5, gap=0.12, gain=0.08)     # warm memory sparkle
pop(53.3, 660)
pop(54.5, 880)
chime(56.0, base=84, n=3, gap=0.1, gain=0.06)

mix = music / np.max(np.abs(music)) * 0.20 + sfx
end = int(TOTAL * SR)
mix = mix[:end]
fade = int(2.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
mix = np.clip(mix, -0.98, 0.98)

with wave.open("public/bed.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", mix.shape[0] / SR, "s, peak", np.max(np.abs(mix)))
