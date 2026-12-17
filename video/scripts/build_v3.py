"""v3: one continuous emotional VO take (ElevenLabs) with pauses inserted only inside silences.
Builds src/v3/v3.json (words, subtitles, scenes, footsteps) and public/v3/soundtrack.wav."""
import json, math, subprocess, re
import numpy as np

SR = 48000
FPS = 30
PRE = 0.35
# (cut point inside a silence of the raw take, seconds of extra silence)
INSERTS = [(4.15, 0.6), (10.69, 0.35), (15.02, 0.5), (19.86, 1.1), (20.92, 0.7), (21.95, 0.6), (23.97, 0.7), (27.9, 0.3), (32.4, 1.6)]
TAIL = 2.2

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "public/v3/vo_raw.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
vo = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
RAWDUR = len(vo) / SR

# silence intervals for snapping word edges
det = subprocess.run(["ffmpeg", "-i", "public/v3/vo_raw.mp3", "-af", "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", det)]
en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", det)]
SIL = list(zip(st, en))

def shift(t):
    s = PRE
    for c, g in INSERTS:
        if t >= c: s += g
    return t + s

words = []
for w, s, e in json.load(open("scripts/vo_words_v3.json")):
    for a, b in SIL:
        if a <= s < b: s = b
        if a < e <= b: e = a
    if e <= s: e = s + 0.12
    words.append({"w": w, "s": round(shift(s), 3), "e": round(shift(e), 3)})
assert all(words[i]["s"] < words[i + 1]["s"] for i in range(len(words) - 1))

# assemble VO with inserted silences (cuts are inside silence -> nothing is truncated)
parts, prev = [np.zeros(int(PRE * SR))], 0
for c, g in INSERTS:
    i = int(c * SR); parts += [vo[prev:i], np.zeros(int(g * SR))]; prev = i
parts.append(vo[prev:])
voice = np.concatenate(parts)
TOTAL = round(len(voice) / SR + TAIL, 2)
NF = int(math.ceil(TOTAL * FPS))

def W(txt, nth=0):
    hits = [w for w in words if w["w"].startswith(txt)]
    return hits[nth]

# ---------- subtitles: sentence-aware groups of 2-3 words ----------
def is_end(w): return w.rstrip("»").endswith((".", "?", ":", "...")) or w.endswith("..")
def part(ws):
    n = len(ws); best = {n: (0, [])}
    for i in range(n - 1, -1, -1):
        opts = []
        for sz in (1, 2, 3):
            j = i + sz
            if j > n or j not in best: continue
            txt = " ".join(x["w"] for x in ws[i:j])
            if len(txt) > 28 and sz > 1: continue
            c = 1 + best[j][0] - (0.4 if ws[j - 1]["w"].endswith((",", "—", "...")) else 0) + (0.3 if sz == 2 else 0) + (1.6 if sz == 1 and n > 1 else 0)
            opts.append((c, [ws[i:j]] + best[j][1]))
        best[i] = min(opts, key=lambda o: o[0])
    return best[0][1]
chunks, sent = [], []
for w in words:
    sent.append(w)
    if is_end(w["w"]): chunks += part(sent); sent = []
if sent: chunks += part(sent)
subs = []
for k, c in enumerate(chunks):
    s = c[0]["s"] - 0.08
    nxt = chunks[k + 1][0]["s"] - 0.08 if k + 1 < len(chunks) else 1e9
    subs.append({"s": round(s, 3), "e": round(min(nxt, c[-1]["e"] + 0.5), 3), "words": c})

# ---------- scenes ----------
cut = lambda t_raw, g=0: round(shift(t_raw) - g * 0.5, 3)
S = {
    "A": 0.0,
    "B": round(W("Жол")["s"] - 0.3, 3),
    "C": round(W("Әркімге")["s"] - 0.12, 3),
    "D": round(W("Ренжітпейін")["s"] - 0.3, 3),
    "E": round(W("Бір")["s"] - 0.3, 3),
    "F": round(W("Тоқта")["s"] - 0.35, 3),
    "G": round(W("«Жоқ»")["s"] - 0.06, 3),
    "H": round(W("Бәріне")["s"] - 0.2, 3),
    "I": round(W("болу")["e"] + 0.45, 3),
}
order = list(S.keys())
scenes = [{"id": k, "s": S[k], "e": (S[order[i + 1]] if i + 1 < len(order) else TOTAL)} for i, k in enumerate(order)]
walk = {"B": 0.8, "C": 0.75, "D": 0.6, "E": 0.45, "H": 1.12}

steps = []
for sc in scenes:
    s = walk.get(sc["id"])
    if not s: continue
    cad = (0.55 + 0.45 * s) / 1.28
    t = sc["s"]; ph = 0.1
    end = sc["e"] if sc["id"] != "E" else W("бірақ")["s"]
    while t < end:
        nph = ph + cad / FPS
        for off in (0.0, 0.5):
            if math.floor(nph + off) > math.floor(ph + off):
                steps.append({"t": round(t, 3), "g": min(1.0, s)})
        ph = nph; t += 1 / FPS

data = {"fps": FPS, "frames": NF, "total": TOTAL, "words": words, "subs": subs, "scenes": scenes, "walk": walk,
        "W": {k: W(k)["s"] for k in ["Бәрінің", "Ал", "бақыттысың", "Жол", "«иә»", "«жоқ»", "Дауысың", "бірақ", "жоғалттың", "Тоқта", "Тыңда", "Өз", "есті",
                                     "«Жоқ»", "Бұл", "құрметтеу", "Ең", "өзіңе", "Сақтап", "Досыңа"]},
        "WE": {k: W(k)["e"] for k in ["жоғалттың", "есті", "құрметтеу", "болу", "өшеді"]}}
json.dump(data, open("src/v3/v3.json", "w"), ensure_ascii=False)
print("total", TOTAL, "frames", NF)
for sc in scenes: print(sc)

# ================= AUDIO =================
N = int(TOTAL * SR)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
rng = np.random.default_rng(11)
tt = np.arange(N) / SR
def fft_filter(x, lo, hi):
    X_ = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.exp(-((np.log(np.maximum(fr, 1) / math.sqrt(lo * hi))) / (math.log(hi / lo) / 2)) ** 2)
    return np.fft.irfft(X_ * g, len(x))
def sm(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def place(buf, t0, sig):
    i0 = int(t0 * SR)
    if i0 >= N or i0 < 0: return
    n = min(len(sig), N - i0); buf[i0:i0 + n] += sig[:n]
def seg(d): return np.arange(int(d * SR)) / SR
def boom(amp=1.0, dur=2.4, f0=36):
    s_ = seg(dur); f = f0 + 45 * np.exp(-s_ * 6)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-s_ * 2.0)
    nz = fft_filter(rng.standard_normal(len(s_)), 60, 900) * np.exp(-s_ * 7) * 0.5
    return amp * (body + nz) * (1 - np.exp(-s_ * 500))
def whoosh(dur=0.7, amp=1.0):
    s_ = seg(dur); n = rng.standard_normal(len(s_))
    e = np.sin(np.pi * s_ / dur) ** 2
    return amp * (fft_filter(n, 300, 2500) * (1 - s_ / dur) + fft_filter(n, 1500, 7000) * (s_ / dur)) * e
def riser(dur):
    s_ = seg(dur); n = rng.standard_normal(len(s_)); k = (s_ / dur) ** 2
    return (fft_filter(n, 400, 2500) * (1 - k) + fft_filter(n, 2500, 9000) * k) * k
def pluck(f, dur=0.9, bright=0.5, dec=5):
    s_ = seg(dur)
    w = np.sin(2 * np.pi * f * s_) + bright * 0.5 * np.sin(4 * np.pi * f * s_) + bright * 0.25 * np.sin(6 * np.pi * f * s_)
    return w * np.exp(-s_ * dec) * (1 - np.exp(-s_ * 600))
def thump(f=50, dur=0.35):
    s_ = seg(dur); fr = f + 30 * np.exp(-s_ * 25)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-s_ * 13) * (1 - np.exp(-s_ * 800))
def shimmer(dur, notes, amp=0.2):
    out = np.zeros(int(dur * SR)); s_ = seg(dur)
    for k, f in enumerate(notes):
        out += np.sin(2 * np.pi * f * s_ + k) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k) * s_))
    return out * amp * np.sin(np.pi * s_ / dur) / len(notes)
def pad(freqs, a, b, amp, att=1.2, rel=2.0):
    out = np.zeros(N); m = (tt >= a - 0.05) & (tt <= b + rel)
    tm = tt[m]; e = np.clip((tm - a) / att, 0, 1) * np.clip((b + rel - tm) / rel, 0, 1)
    for f in freqs:
        for det in (-0.18, 0.0, 0.17):
            p0 = rng.uniform(0, 6.28)
            out[m] += (np.sin(2 * np.pi * (f + det) * tm + p0) + 0.35 * np.sin(4 * np.pi * (f + det) * tm + p0)) * e * amp / len(freqs)
    return out

sc = {s_["id"]: s_ for s_ in scenes}
Dm = [73.42, 146.83, 174.61, 220.0, 293.66]
Bb = [58.27, 116.54, 174.61, 233.08, 293.66]
Gm = [49.0, 98.0, 146.83, 196.0, 233.08]
Adim = [55.0, 110.0, 155.56, 207.65, 261.63]
Fmaj = [87.31, 130.81, 174.61, 220.0, 261.63, 349.23]
Dmaj = [73.42, 146.83, 220.0, 293.66, 369.99, 440.0]
music = np.zeros(N)
music += pad(Dm, 0.3, sc["B"]["s"], 0.55)
music += pad(Bb, sc["B"]["s"], sc["D"]["s"], 0.6)
music += pad(Gm, sc["D"]["s"], sc["E"]["s"], 0.6)
music += pad(Adim, sc["E"]["s"], sc["F"]["s"] - 0.3, 0.7, rel=0.6)
music += pad([36.71, 73.42], sc["F"]["s"] + 0.5, sc["G"]["s"] - 0.2, 0.35, att=3, rel=0.3)  # sub drone in the dark
music += pad(Fmaj, sc["G"]["s"], sc["H"]["s"], 0.75, att=0.05)
music += pad(Bb + [349.23], sc["H"]["s"], sc["I"]["s"], 0.75)
music += pad(Dmaj, sc["I"]["s"] - 0.2, TOTAL, 0.9, att=0.8)
music = fft_filter(music, 50, 1800)

# tension ostinato B..E (accelerating feel: eighths 84 -> sixteenths in E)
osti = np.zeros(N)
seq = [146.83, 220.0, 174.61, 220.0, 146.83, 233.08, 174.61, 220.0]
t0 = sc["B"]["s"]; k = 0
while t0 < sc["F"]["s"] - 0.4:
    g = 0.3 + 0.7 * float(sm(sc["B"]["s"], sc["F"]["s"], t0))
    place(osti, t0, pluck(seq[k % 8], 0.45, 0.35) * g)
    t0 += (60 / 84 / 2) if t0 < sc["E"]["s"] else (60 / 84 / 3); k += 1
osti = fft_filter(osti, 120, 3500)
# groove G..I : kick + arpeggio
groove = np.zeros(N); kick = np.zeros(N)
arp = [293.66, 440.0, 587.33, 698.46, 587.33, 440.0, 349.23, 523.25]
t0 = sc["G"]["s"] + 1.2; k = 0; b = 60 / 92
while t0 < sc["I"]["s"] + 0.1:
    g = 0.5 + 0.5 * float(sm(sc["G"]["s"], sc["I"]["s"], t0))
    if k % 2 == 0: place(kick, t0, thump(48, 0.45) * g)
    place(groove, t0, pluck(arp[k % 8], 0.7, 0.7, 4) * g)
    t0 += b / 2; k += 1
groove = fft_filter(groove, 200, 6000)

def reverb(x, mix=0.35):
    y = x.copy()
    for d, g in ((0.031, .5), (0.047, .45), (0.071, .4), (0.113, .35), (0.167, .3), (0.241, .25), (0.37, .2), (0.53, .15), (0.77, .1), (1.1, .07)):
        kk = int(d * SR); y[kk:] += g * x[:-kk]
    return (1 - mix) * x + mix * fft_filter(y, 150, 6000) * 0.6
mus = reverb(music + 0.5 * osti + 0.45 * groove, 0.4) + 0.55 * kick
mus /= np.max(np.abs(mus)) + 1e-9

# FX
fx = np.zeros(N)
place(fx, 0.0, boom(1.0, 3.0))
place(fx, 0.5, riser(W("Ал")["s"] - 0.5) * 0.35)
place(fx, W("Ал")["s"] - 0.04, boom(0.6, 2.0, 44))
for k in ["B", "C", "D", "E", "H", "I"]:
    place(fx, sc[k]["s"] - 0.35, whoosh(0.7, 0.5))
place(fx, W("жоғалттың")["s"], whoosh(2.2, 0.55))                   # sand dissolve wind
place(fx, sc["F"]["s"], boom(0.9, 3.2, 30))                          # darkness falls
hb0 = W("Тыңда")["s"] - 0.25
t0 = hb0
while t0 < sc["G"]["s"] - 0.1:
    g = 0.55 + 0.45 * float(sm(hb0, W("есті")["s"], t0))
    place(fx, t0, thump(50, 0.35) * g); place(fx, t0 + 0.2, thump(45, 0.35) * g * 0.7)
    t0 += 60 / 64
place(fx, W("Өз")["s"], shimmer(sc["G"]["s"] - W("Өз")["s"], [880, 1174.7, 1318.5, 1760], 0.5))  # reassembly
place(fx, sc["G"]["s"] - 0.35, riser(0.35) * 0.6)
place(fx, sc["G"]["s"], boom(1.0, 3.2, 40))                          # "ЖОҚ" shockwave
s_ = seg(2.5); place(fx, sc["G"]["s"], 0.25 * np.sin(2 * np.pi * 1760 * s_) * np.exp(-s_ * 2.5))
place(fx, sc["I"]["s"], boom(0.7, 3.5, 36))
fx /= np.max(np.abs(fx)) + 1e-9
# wind & steps
wind = fft_filter(rng.standard_normal(N), 250, 1800) * 0.6 + fft_filter(rng.standard_normal(N), 900, 4500) * 0.25
wind = wind / (np.max(np.abs(wind)) + 1e-9) * (0.55 + 0.3 * np.sin(2 * np.pi * tt / 6.3) + 0.15 * np.sin(2 * np.pi * tt / 2.7))
wind *= 1 + 1.2 * sm(W("бірақ")["s"], W("жоғалттың")["s"] + 0.5, tt) * (1 - sm(sc["F"]["s"] + 0.5, sc["F"]["s"] + 2, tt))
fs = np.zeros(N)
for stp in steps:
    n = int(0.16 * SR); q = np.arange(n) / SR
    place(fs, stp["t"], rng.standard_normal(n) * (1 - np.exp(-q * 300)) * np.exp(-q * 24) * stp["g"] * rng.uniform(0.8, 1.05))
fs = fft_filter(fs, 300, 3500); fs /= np.max(np.abs(fs)) + 1e-9

voice = voice / (np.max(np.abs(voice)) + 1e-9)
vrev = reverb(voice, 0.12)
vact = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode="same")
duck = 1 - 0.42 * np.clip(vact / (np.max(vact) * 0.25), 0, 1)
fade = np.clip((TOTAL - tt) / 1.5, 0, 1)
mix = (1.0 * vrev + 0.38 * mus * duck + 0.34 * fx * (0.6 + 0.4 * duck) + 0.07 * wind * duck + 0.09 * fs) * fade
# limiter: soft, applied gently (peak-normalise first so voice is not saturated)
mix = mix / np.max(np.abs(mix)) * 0.95
mix = np.tanh(mix * 1.05) / np.tanh(1.05) * 0.9
st = np.stack([mix, mix], 1); d = int(0.011 * SR); st[d:, 1] = 0.88 * mix[d:] + 0.12 * mix[:-d]
st.astype(np.float32).tofile("scripts/mix.f32")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "scripts/mix.f32", "-c:a", "pcm_s16le", "public/v3/soundtrack.wav"], check=True)
print("audio ok", round(RAWDUR, 2))
