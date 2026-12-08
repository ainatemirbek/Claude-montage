# Procedurally synthesizes background music + SFX (no third-party samples).
import numpy as np, wave, sys
SR = 44100
OUT = sys.argv[1]
rng = np.random.default_rng(7)

def save(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.002, d=0.2):
    tt = np.arange(n) / SR
    return np.minimum(tt / a, 1) * np.exp(-tt / d)
def lp(x, k):  # simple one-pole lowpass, k in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s += k * (x[i] - s); y[i] = s
    return y

# ---------- SFX ----------
tt = t(0.16); f = 1400 * np.exp(-tt * 18) + 300
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.04))
tt = t(0.06)
save("click", (np.sin(2*np.pi*3200*tt)*0.6 + rng.normal(0,1,len(tt))*0.4) * env(len(tt), 0.0005, 0.008))
tt = t(0.5); f = 120 * np.exp(-tt * 9) + 45
thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.12)
crack = lp(rng.normal(0, 1, len(tt)), 0.35) * env(len(tt), 0.0005, 0.03)
save("stamp", thump * 1.0 + crack * 0.8)
tt = t(0.45); n = rng.normal(0, 1, len(tt)); k = 0.02 + 0.5 * np.sin(np.pi * tt / 0.45) ** 2
y = np.zeros_like(n); s = 0
for i in range(len(n)): s += k[i] * (n[i] - s); y[i] = s
save("whoosh", y * np.sin(np.pi * tt / 0.45) ** 1.5)
tt = t(1.2)
save("ding", sum(np.sin(2*np.pi*fr*tt)*a for fr, a in [(1318.5,1),(2637,0.35),(1975.5,0.4)]) * env(len(tt), 0.002, 0.35))
tt = t(0.9)
save("hit", (np.sin(2*np.pi*np.cumsum(70*np.exp(-tt*4)+35)/SR)*env(len(tt),0.001,0.3)
             + lp(rng.normal(0,1,len(tt)),0.5)*env(len(tt),0.001,0.08)*0.6))

# ---------- MUSIC: 126 BPM, A minor, energetic pop/house ----------
BPM = 126; beat = 60 / BPM; DUR = 38.0
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
def add(buf, x, start):
    i = int(start * SR); j = min(N, i + len(x))
    if i < N: buf[i:j] += x[: j - i]
kt = t(0.35); kick = np.sin(2*np.pi*np.cumsum(55+130*np.exp(-kt*30))/SR) * env(len(kt),0.001,0.12)
ht = t(0.05); hat = np.diff(rng.normal(0,1,len(ht)+1)) * env(len(ht),0.0005,0.012)
ct = t(0.2); clap = lp(rng.normal(0,1,len(ct)),0.6) * env(len(ct),0.001,0.05)
def saw(fr, d):
    tt = t(d); ph = (fr * tt) % 1.0
    return (2 * ph - 1)
def note(m): return 440 * 2 ** ((m - 69) / 12)
prog = [(57, [57,60,64]), (53, [53,57,60]), (48, [48,52,55]), (55, [55,59,62])]  # Am F C G
nbeats = int(DUR / beat)
duck = np.ones(N)
for b in range(nbeats):
    st = b * beat; bar = b // 4; root, chord = prog[bar % 4]
    intro = b < 4
    add(L, kick*1.0, st); add(R, kick*1.0, st)
    i = int(st*SR); dl = int(0.18*SR)
    if i < N: duck[i:i+dl] = np.minimum(duck[i:i+dl], 0.35 + 0.65*np.linspace(0,1,min(dl,N-i)))
    if b % 2 == 1: add(L, clap*0.55, st); add(R, clap*0.55, st)
    for s16 in range(4):
        if not intro or s16 % 2 == 0:
            a = 0.22 if s16 % 2 else 0.12
            add(L, hat*a, st + s16*beat/4); add(R, hat*a*0.8, st + s16*beat/4 + 0.004)
    # offbeat bass
    bd = beat/2*0.9; bt = t(bd)
    bass = lp(saw(note(root-12), bd), 0.08) * env(len(bt), 0.003, 0.15)
    add(L, bass*0.8, st + beat/2); add(R, bass*0.8, st + beat/2)
    # pluck chord stabs on 16th pattern
    if not intro:
        for off in ([0.75, 1.5] if b % 2 == 0 else [0.5]):
            pd = 0.3
            pl = sum(lp(saw(note(m+12), pd), 0.25) for m in chord) * env(int(pd*SR), 0.002, 0.09)
            add(L, pl*0.18, st + off*beat/1.0*0.5); add(R, pl*0.18, st + off*beat*0.5 + 0.008)
# pad
for bar in range(int(nbeats/4)+1):
    root, chord = prog[bar % 4]; st = bar*4*beat; d = 4*beat
    pad = sum(lp(saw(note(m)*1.003, d) + saw(note(m)*0.997, d), 0.03) for m in chord)
    e = np.minimum(t(d)/0.3, 1) * np.minimum((d - t(d))/0.3, 1)
    add(L, pad*e*0.05, st); add(R, pad*e*0.05, st)
L *= duck**0.5; R *= duck**0.5
fade = np.minimum(1, (DUR - np.arange(N)/SR) / 1.5)
save("music", np.stack([L*fade, R*fade], 1))
print("ok")
