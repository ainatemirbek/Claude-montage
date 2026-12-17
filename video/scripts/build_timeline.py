"""Builds timeline.json (voice timing, subtitles, walk kinematics, signs) and the full audio mix."""
import json, math, subprocess, numpy as np
FPS, SR = 30, 48000
D = json.load(open("scripts/vo_words.json"))
GAP_AFTER = [0.95, 0.55, 0.6, 0.7, 1.15, 1.2, 1.3, 0.9, 0.8, 1.7, 2.1]
SIGNS = {1: "КҮТУЛЕР", 2: "«ИӘ» ДЕУ", 3: "ҮНСІЗДІК", 4: "ЖОҒАЛУ", 5: "ТОҚТАУ", 8: "ШЕКАРА", 9: "АДАЛДЫҚ"}

def tokens(text):
    out = []
    for tok in text.split():
        if tok in ("—", "–") and out: out[-1] += " —"
        else: out.append(tok)
    return out

lines, t = [], 0.4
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
    if signs: wx = max(wx, signs[-1]["wx"] + (470 if li == 5 else 640))
    signs.append({"n": k + 1, "label": name, "wx": round(wx, 1)})

W8 = L(8)["words"]
appear = [0.25, 0.7, L(1)["words"][1]["s"], L(1)["words"][3]["s"], L(2)["words"][1]["s"], L(2)["words"][4]["s"],
          L(3)["words"][0]["s"], L(3)["words"][2]["s"]]
snapw = [0, 0, 2, 3, 4, 5, 6, 6]
snap = [W8[k]["s"] + (0.18 if j > 0 and snapw[j - 1] == k else 0) for j, k in enumerate(snapw)]
strings = [{"a": round(a_, 3), "b": round(b_, 3)} for a_, b_ in zip(appear, snap)]
heartA = L(6)["start"] - 0.3
tl = {"strings": strings, "heartA": heartA, "fps": FPS, "frames": NF, "total": TOTAL, "lines": [{k: v for k, v in l.items() if k != "clipStart"} for l in lines],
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
    g = np.exp(-((np.log(np.maximum(fr, 1) / math.sqrt(lo * hi))) / (math.log(hi / lo) / 2)) ** 2)
    return np.fft.irfft(X_ * g, len(x))
def env(t, a, b, c, d):
    return np.clip((t - a) / max(b - a, 1e-6), 0, 1) * np.clip((d - t) / max(d - c, 1e-6), 0, 1)
def sm(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def place(buf, t0, sig):
    i0 = int(t0 * SR)
    if i0 >= N: return
    n = min(len(sig), N - i0); buf[i0:i0 + n] += sig[:n]
def seg(dur): return np.arange(int(dur * SR)) / SR

def boom(amp=1.0, dur=2.2):
    s_ = seg(dur); f = 38 + 40 * np.exp(-s_ * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-s_ * 2.2)
    nz = rng.standard_normal(len(s_)) * np.exp(-s_ * 9) * 0.3
    return amp * (body + nz) * (1 - np.exp(-s_ * 400))
def riser(dur):
    s_ = seg(dur); n = rng.standard_normal(len(s_))
    lo = fft_filter(n, 400, 2500); hi = fft_filter(n, 2500, 9000)
    k = (s_ / dur) ** 2
    return (lo * (1 - k) + hi * k) * k * 1.4
def pluck(f, dur=0.9, bright=0.5):
    s_ = seg(dur)
    w = np.sin(2 * np.pi * f * s_) + bright * 0.5 * np.sin(4 * np.pi * f * s_) + bright * 0.25 * np.sin(6 * np.pi * f * s_)
    return w * np.exp(-s_ * 5) * (1 - np.exp(-s_ * 600))
def thump(f=52, dur=0.35):
    s_ = seg(dur); fr = f + 30 * np.exp(-s_ * 25)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-s_ * 14) * (1 - np.exp(-s_ * 800))
def ping(f=1760):
    s_ = seg(1.6); fr = f * (1 - 0.08 * (1 - np.exp(-s_ * 8)))
    w = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-s_ * 3.2)
    w += 0.4 * np.sin(2 * np.pi * np.cumsum(fr * 2.01) / SR) * np.exp(-s_ * 6)
    click = rng.standard_normal(len(s_)) * np.exp(-s_ * 120) * 0.6
    return (w + click) * (1 - np.exp(-s_ * 2000))

stopT = L(5)["start"] - 0.5      # music cuts here
resumeT = L(7)["end"] + 0.3
finalT = tl["finalAt"]

# --- pads
def pad(freqs, start, end, amp):
    out = np.zeros(N); m = (tt >= start - 0.1) & (tt <= end + 3)
    tm = tt[m]; e = env(tm, start, start + 1.5, end, end + 2.5)
    for fq in freqs:
        for det in (-0.15, 0.0, 0.16):
            p0 = rng.uniform(0, 6.28)
            out[m] += (np.sin(2 * np.pi * (fq + det) * tm + p0) + 0.3 * np.sin(4 * np.pi * (fq + det) * tm + p0)) * e * amp / len(freqs)
    return out
chords = [
    (0.0, [73.42, 146.83, 174.61, 220.0, 293.66]),
    (L(1)["start"], [58.27, 116.54, 174.61, 233.08, 293.66]),
    (L(3)["start"], [65.41, 130.81, 196.0, 261.63, 311.13]),
    (L(4)["start"], [55.0, 110.0, 164.81, 207.65, 261.63]),
    (resumeT, [58.27, 116.54, 174.61, 233.08, 349.23]),
    (L(9)["start"], [87.31, 130.81, 174.61, 220.0, 261.63]),
    (finalT - 0.4, [73.42, 146.83, 220.0, 293.66, 369.99, 440.0]),
]
music = np.zeros(N)
for k, (st, fr_) in enumerate(chords):
    en = chords[k + 1][0] if k + 1 < len(chords) else TOTAL
    if st < stopT < en: en = stopT
    if en <= st: continue
    music += pad(fr_, st, en, 0.5 if st < finalT - 1 else 0.75)
music = fft_filter(music, 55, 1600)

# --- tension ostinato (pleasing everyone): muted plucks, 84 bpm eighths, growing
osti = np.zeros(N); beat = 60 / 84 / 2
seq = [146.83, 220.0, 174.61, 220.0]
tb = L(1)["start"]; k = 0
while tb < stopT - 0.05:
    g = 0.25 + 0.75 * float(sm(L(1)["start"], L(4)["end"], tb))
    place(osti, tb, pluck(seq[k % 4] * (2 if k % 8 == 7 else 1), 0.5, 0.3) * g)
    tb += beat; k += 1
osti = fft_filter(osti, 120, 3000)

# --- resolution groove after resume: soft kick + bright arpeggio
groove = np.zeros(N); kick = np.zeros(N); beat2 = 60 / 80
arp = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99]
tb = resumeT + 0.4; k = 0
while tb < L(10)["start"] + 0.2:
    g = 0.45 + 0.55 * float(sm(resumeT, finalT, tb))
    if k % 2 == 0: place(kick, tb, thump(50, 0.4) * g)
    place(groove, tb, pluck(arp[k % 6], 0.8, 0.6) * g * 0.8)
    tb += beat2 / 2; k += 1
groove = fft_filter(groove, 200, 5000)

# --- bells
bell = np.zeros(N); notes = [587.33, 698.46, 880.0, 1046.5, 783.99]
bt = 1.5
while bt < TOTAL - 1:
    if not (stopT < bt < resumeT):
        s_ = seg(3); place(bell, bt, 0.06 * np.sin(2 * np.pi * notes[rng.integers(5)] * s_) * np.exp(-s_ * 1.6) * (1 - np.exp(-s_ * 80)))
    bt += rng.uniform(2.5, 4)

def reverb(x, mix=0.35):
    y = x.copy()
    for d, g in ((0.031, .5), (0.047, .45), (0.071, .4), (0.113, .35), (0.167, .3), (0.241, .25), (0.37, .2), (0.53, .15), (0.77, .1)):
        k_ = int(d * SR); y[k_:] += g * x[:-k_]
    return (1 - mix) * x + mix * fft_filter(y, 150, 5000) * 0.6

mgain = np.clip(0.75 + 0.25 * sm(0, L(4)["end"], tt), 0, 1) * (1 - sm(stopT - 0.05, stopT + 0.35, tt)) + sm(resumeT - 0.3, resumeT + 1.5, tt) * (0.9 + 0.35 * sm(L(9)["start"], finalT, tt))
music_bus = reverb(music * 0.9 + osti * 0.55 + groove * 0.45 + bell, 0.4) * mgain + kick * 0.5 * mgain
music_bus /= np.max(np.abs(music_bus)) + 1e-9

# --- FX: hook boom + riser + second hit, heartbeat, string snaps, final bloom
fx = np.zeros(N)
place(fx, 0.0, boom(1.0, 2.6))
r = riser(L(0)["words"][3]["s"] - 0.6); place(fx, 0.6, r * 0.35)
place(fx, L(0)["words"][3]["s"] - 0.05, boom(0.7, 2.0))
place(fx, stopT + 0.25, boom(0.55, 2.4))  # the stop
hb = np.zeros(N); tb = L(5)["start"] + 0.2
while tb < L(8)["start"] + 0.6:
    g = 0.5 + 0.5 * float(sm(L(5)["start"], L(7)["start"], tb))
    if tb > L(8)["start"] - 0.4: g *= 0.6
    place(hb, tb, thump(48, 0.35) * g); place(hb, tb + 0.2, thump(44, 0.35) * g * 0.7)
    tb += 60 / 62
fx += hb * 0.9
for j, s_ in enumerate(tl["strings"]):
    place(fx, s_["b"], ping([1760, 1568, 1975, 1318, 2093, 1661, 1480, 2349][j]) * 0.22)
place(fx, finalT - 0.4, boom(0.6, 3.0))
fx /= np.max(np.abs(fx)) + 1e-9

# wind
wind = fft_filter(rng.standard_normal(N), 250, 1800) * 0.6 + fft_filter(rng.standard_normal(N), 900, 4000) * 0.25
gust = 0.55 + 0.3 * np.sin(2 * np.pi * tt / 7.3) + 0.15 * np.sin(2 * np.pi * tt / 3.1 + 1)
wind = wind / (np.max(np.abs(wind)) + 1e-9) * gust * (1 + 0.8 * sm(stopT, stopT + 0.5, tt) * (1 - sm(resumeT, resumeT + 1, tt)))
# footsteps
fs = np.zeros(N)
for st in steps:
    n = int(0.16 * SR); s_ = np.arange(n) / SR
    place(fs, st["t"] + 0.01, rng.standard_normal(n) * (1 - np.exp(-s_ * 300)) * np.exp(-s_ * 26) * st["g"] * rng.uniform(0.8, 1.05))
fs = fft_filter(fs, 300, 3500); fs /= np.max(np.abs(fs)) + 1e-9
# voice
voice = np.zeros(N)
for ln in lines:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"public/vo_{ln['i']}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    c0 = int(ln["clipStart"] * SR); c1 = int((ln["words"][-1]["e"] - ln["start"] + ln["clipStart"] + 0.25) * SR)
    a = a[c0:c1]; fade = np.ones(len(a)); k_ = min(len(a), int(0.12 * SR)); fade[-k_:] = np.linspace(1, 0, k_)
    place(voice, ln["start"], a * fade)
voice /= np.max(np.abs(voice)) + 1e-9
voice_rev = reverb(voice, 0.14)
vact = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode="same")
duck = 1 - 0.4 * np.clip(vact / (np.max(vact) * 0.25), 0, 1)
master_env = env(tt, 0, 0.02, TOTAL - 1.6, TOTAL)
mix = (0.95 * voice_rev + 0.36 * music_bus * duck + 0.30 * fx * (0.6 + 0.4 * duck) + 0.08 * wind * duck + 0.10 * fs) * master_env
mix = mix[: int(TOTAL * SR)]
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
mix = mix / np.max(np.abs(mix)) * 0.89
stereo = np.stack([mix, mix], 1)
d = int(0.012 * SR); stereo[d:, 1] = 0.85 * mix[d:] + 0.15 * mix[:-d]
stereo.astype(np.float32).tofile("scripts/mix.f32")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "scripts/mix.f32", "-c:a", "pcm_s16le", "public/soundtrack.wav"], check=True)
print("audio ok")
