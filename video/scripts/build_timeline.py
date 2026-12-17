"""Builds timeline.json (voice timing, subtitles, walk kinematics, signs) and the full audio mix."""
import json, math, subprocess, numpy as np
FPS, SR = 30, 48000
D = json.load(open("scripts/vo_words.json"))
GAP_AFTER = [0.8, 0.75, 0.75, 0.8, 1.0, 0.75, 0.85, 1.1, 0.85, 2.2, 1.6]
SIGNS = {1: "КҮТУЛЕР", 2: "«ИӘ» ДЕУ", 3: "ҮНСІЗДІК", 4: "ЖОҒАЛУ", 5: "ТОҚТАУ", 8: "ШЕКАРА", 9: "АДАЛДЫҚ"}

def tokens(text):
    out = []
    for tok in text.split():
        if tok in ("—", "–") and out: out[-1] += " —"
        else: out.append(tok)
    return out

lines, t = [], 0.15
for i, l in enumerate(D):
    toks, bw = tokens(l["text"]), l["words"]
    assert len(toks) == len(bw), (toks, [w["w"] for w in bw])
    lead = bw[0]["t"] - 0.04
    words = [{"w": tk, "s": round(t + w["t"] - lead, 3), "e": round(t + w["t"] + w["d"] - lead, 3)} for tk, w in zip(toks, bw)]
    end = words[-1]["e"]
    lines.append({"i": i, "start": t, "end": end, "clipStart": lead, "words": words, "text": l["text"]})
    t = end + GAP_AFTER[i]
TOTAL = round(t, 2)
NF = int(math.ceil(TOTAL * FPS))
L = lambda i: lines[i]

# subtitle chunks: 2-3 words, <=22 chars, break after punctuation
MAXC = 28
def is_p(w): return w.rstrip("»").endswith((".", ",", "?", ":", "—"))
def part(ws):
    n = len(ws); best = {n: (0, [])}
    for i in range(n - 1, -1, -1):
        opts = []
        for sz in (1, 2, 3):
            j = i + sz
            if j > n or j not in best: continue
            txt = " ".join(w["w"] for w in ws[i:j])
            if len(txt) > MAXC and sz > 1: continue
            c = 1 + best[j][0] - (0.4 if is_p(ws[j - 1]["w"]) else 0) + (0.3 if sz == 2 else 0) + (1.6 if sz == 1 and n > 1 else 0)
            opts.append((c, [ws[i:j]] + best[j][1]))
        if opts: best[i] = min(opts, key=lambda o: o[0])
    return best[0][1]
chunks = []
for ln in lines:
    sent = []
    for w in ln["words"]:
        sent.append(w)
        if w["w"].rstrip("»").endswith((".", "?", ":")):
            chunks += part(sent); sent = []
    if sent: chunks += part(sent)
sub = [{"words": c} for c in chunks]
for k, c in enumerate(sub):
    c["s"] = c["words"][0]["s"] - 0.08
    nxt = sub[k + 1]["words"][0]["s"] - 0.08 if k + 1 < len(sub) else 1e9
    c["e"] = min(nxt, c["words"][-1]["e"] + 0.45)

# ---- walk control curves ----
def smooth(a, b, x):
    if x <= a: return 0.0
    if x >= b: return 1.0
    u = (x - a) / (b - a); return u * u * (3 - 2 * u)
stopA, stopB = L(5)["start"] - 0.9, L(5)["start"] + 0.15
goA, goB = L(7)["end"] + 0.1, L(7)["end"] + 1.4
endA, endB = L(10)["start"] - 1.2, L(10)["start"] + 0.6
def s_of(t):  # walk intensity 0..1
    base = 0.86 - 0.12 * smooth(L(3)["start"], L(4)["end"], t)
    s = base * (1 - smooth(stopA, stopB, t))
    s += 1.0 * smooth(goA, goB, t)
    return s * (1 - smooth(endA, endB, t))
def posture(t):  # 0 burdened -> 1 free
    return 0.15 * smooth(0, 3, t) * 0 + smooth(L(6)["start"], L(7)["end"] + 0.4, t)
def lost(t):
    return 0.55 * smooth(L(3)["start"], L(4)["end"], t) * (1 - smooth(L(6)["start"], L(7)["end"] + 0.6, t))

A0 = math.radians(21); LEG = 232.0; T0 = 1.28  # full gait cycle seconds at s=1
phase, X, S, P, LO, steps = [], [], [], [], [], []
ph, x = 0.12, 0.0
for f in range(NF):
    tt = f / FPS
    s = s_of(tt)
    S.append(round(s, 4)); P.append(round(posture(tt), 4)); LO.append(round(lost(tt), 4))
    phase.append(round(ph % 1.0, 5)); X.append(round(x, 2))
    cad = (0.55 + 0.45 * s) / T0 if s > 0.01 else 0.0
    A = A0 * s
    v = 2 * LEG * math.sin(A) / (0.6 / cad) if cad > 0 else 0.0
    nph = ph + cad / FPS
    for off in (0.0, 0.5):  # heel strikes of both legs (p crosses 0)
        if math.floor(nph + off) > math.floor(ph + off) and s > 0.05:
            steps.append({"t": round((f + 1) / FPS, 3), "g": round(s, 3)})
    ph = nph; x += v / FPS

signs = []
for k, (li, name) in enumerate(SIGNS.items()):
    ts = L(li)["start"] + 0.25
    fx = X[min(NF - 1, int(ts * FPS))]
    target = 700 if li != 5 else 600
    wx = fx + target
    if signs: wx = max(wx, signs[-1]["wx"] + 640)
    signs.append({"n": k + 1, "label": name, "wx": round(wx, 1)})

tl = {"fps": FPS, "frames": NF, "total": TOTAL, "lines": [{k: v for k, v in l.items() if k != "clipStart"} for l in lines],
      "subs": sub, "signs": signs, "phase": phase, "X": X, "s": S, "posture": P, "lost": LO,
      "finalAt": L(9)["end"] + 0.25, "ctaAt": L(10)["start"] - 0.2, "endA": endA}
json.dump(tl, open("src/timeline.json", "w"), ensure_ascii=False)
print("total", TOTAL, "frames", NF, "steps", len(steps))

# ---------------- AUDIO ----------------
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)
tt = np.arange(N) / SR
def fft_filter(x, lo, hi):
    X_ = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.exp(-0.5 * ((np.log(np.maximum(fr, 1) / math.sqrt(lo * hi))) / (math.log(hi / lo) / 2)) ** 2 * 2)
    return np.fft.irfft(X_ * g, len(x))
def env(t, a, b, c, d):
    return np.clip((t - a) / max(b - a, 1e-6), 0, 1) * np.clip((d - t) / max(d - c, 1e-6), 0, 1)

# music: slow evolving pad in D minor-ish with gentle shimmer
def pad(freqs, start, end, amp):
    out = np.zeros(N); m = (tt >= start - 0.1) & (tt <= end + 3)
    tm = tt[m]; e = env(tm, start, start + 2.5, end, end + 3)
    for fq in freqs:
        for det in (-0.12, 0.0, 0.13):
            ph0 = rng.uniform(0, 6.28)
            w = np.sin(2 * np.pi * (fq + det) * tm + ph0) + 0.35 * np.sin(2 * np.pi * 2 * (fq + det) * tm + ph0 * 1.3)
            out[m] += w * e * amp / len(freqs)
    return out
chords = [  # (start, freqs)
    (0.0, [73.42, 146.83, 174.61, 220.0, 293.66]),       # Dm
    (8.0, [58.27, 116.54, 174.61, 233.08, 293.66]),      # Bb
    (16.0, [65.41, 130.81, 196.0, 261.63, 329.63]),      # C (lost)
    (L(5)["start"] - 0.5, [55.0, 110.0, 164.81, 220.0, 261.63]),  # Am (stop)
    (L(7)["end"], [58.27, 116.54, 174.61, 233.08, 349.23]),        # Bbmaj
    (L(9)["start"], [87.31, 130.81, 174.61, 220.0, 261.63]),       # F (resolution)
    (L(10)["start"], [73.42, 146.83, 220.0, 293.66, 369.99]),      # D major glow
]
music = np.zeros(N)
for k, (st, fr_) in enumerate(chords):
    en = chords[k + 1][0] if k + 1 < len(chords) else TOTAL
    music += pad(fr_, st, en, 0.5)
music = fft_filter(music, 60, 1400)
# soft shimmer bells (sparse), pentatonic
bell = np.zeros(N)
notes = [587.33, 698.46, 880.0, 1046.5, 783.99, 659.25]
bt = 1.2
while bt < TOTAL - 1:
    fq = notes[rng.integers(len(notes))]; i0 = int(bt * SR); n = int(3.5 * SR)
    seg = np.arange(min(n, N - i0)) / SR
    bell[i0:i0 + len(seg)] += 0.06 * np.sin(2 * np.pi * fq * seg) * np.exp(-seg * 1.6) * (1 - np.exp(-seg * 80))
    bt += rng.uniform(2.6, 4.2)
# simple reverb: multi-tap feedback delays
def reverb(x, mix=0.35):
    y = x.copy()
    for d, g in ((0.031, .5), (0.047, .45), (0.071, .4), (0.113, .35), (0.167, .3), (0.241, .25), (0.37, .2), (0.53, .15)):
        k = int(d * SR); y[k:] += g * x[:-k]
    return (1 - mix) * x + mix * fft_filter(y, 150, 5000) * 0.6
music = reverb(music + bell, 0.45)
music /= np.max(np.abs(music)) + 1e-9
# wind: band-limited noise with slow gusts
wn = rng.standard_normal(N)
wind = fft_filter(wn, 250, 1800) * 0.6 + fft_filter(rng.standard_normal(N), 900, 4000) * 0.25
gust = 0.55 + 0.3 * np.sin(2 * np.pi * tt / 7.3) + 0.15 * np.sin(2 * np.pi * tt / 3.1 + 1)
wind = wind / (np.max(np.abs(wind)) + 1e-9) * gust
# footsteps on sand: short filtered noise crunches
fs = np.zeros(N)
for st in steps:
    i0 = int((st["t"] + 0.01) * SR); n = int(0.16 * SR)
    if i0 + n >= N: continue
    seg = np.arange(n) / SR
    nz = rng.standard_normal(n)
    e = (1 - np.exp(-seg * 300)) * np.exp(-seg * 26)
    crunch = nz * e
    fs[i0:i0 + n] += crunch * st["g"] * rng.uniform(0.8, 1.05)
fs = fft_filter(fs, 300, 3500)
fs = fs / (np.max(np.abs(fs)) + 1e-9)
# voice
voice = np.zeros(N)
for ln in lines:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"public/vo_{ln['i']}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    c0 = int(ln["clipStart"] * SR); c1 = int((ln["words"][-1]["e"] - ln["start"] + ln["clipStart"] + 0.25) * SR)
    a = a[c0:c1]
    fade = np.ones(len(a)); k = min(len(a), int(0.12 * SR)); fade[-k:] = np.linspace(1, 0, k)
    i0 = int(ln["start"] * SR); voice[i0:i0 + len(a)] += a[:N - i0] * fade[:N - i0]
voice = voice / (np.max(np.abs(voice)) + 1e-9)
voice_rev = reverb(voice, 0.12)
# ducking under voice
vact = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode="same")
duck = 1 - 0.45 * np.clip(vact / (np.max(vact) * 0.25), 0, 1)
master_env = env(tt, 0, 0.25, TOTAL - 1.6, TOTAL)
mix = (0.92 * voice_rev + 0.30 * music * duck + 0.085 * wind * duck + 0.11 * fs) * master_env
mix = mix[: int(TOTAL * SR)]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.89
stereo = np.stack([mix, mix], 1)
# slight stereo width for wind/music
d = int(0.012 * SR); stereo[d:, 1] = 0.85 * mix[d:] + 0.15 * mix[:-d]
(stereo.astype(np.float32)).tofile("scripts/mix.f32")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "scripts/mix.f32", "-c:a", "pcm_s16le", "public/soundtrack.wav"], check=True)
print("audio ok")
