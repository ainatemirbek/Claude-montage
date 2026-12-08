#!/usr/bin/env python3
"""Сборка эмоционального ролика «Две полоски» из клипов Seedance.

Запуск:  python3 montage/build.py <рабочая_папка> <шрифт.ttf> [long|short]
Результат: montage/dve_poloski.mp4 (long) или montage/dve_poloski_short.mp4 (short)
"""
import os, subprocess, sys, json
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = sys.argv[1]
FONT = sys.argv[2]
VARIANT = sys.argv[3] if len(sys.argv) > 3 else "long"
WORK = os.path.join(WORK, VARIANT)
os.makedirs(WORK, exist_ok=True)
W, H, FPS, SR = 1080, 1920, 30, 48000

C1 = "Aliya Reaches for the Pregnancy Test.mp4"
C2 = "Aliya’s One-Line Pregnancy Test Result.mp4"
C3 = "Aliya’s Positive Test and Tearful Smile.mp4"
C4 = "Aliya’s Pregnancy Test Moment.mp4"
C5 = "Aliya’s Silent Heartbreak.mp4"
BATH = "Винтажная бирюзовая ванная с зеркалом.png"

# grade: "cold" — грусть/ожидание, "warm" — счастье
# (тип, источник, in, out, скорость, грейд, переход в СЛЕДУЮЩИЙ: (тип, длительность))
SHOTS = [
    ("still", BATH, 0, 4.5, 1, "cold", ("fade", 1.0)),
    ("clip", C1, 0.2, 3.5, 1.0, "cold", ("fade", 0.6)),
    ("clip", C1, 5.4, 8.0, 0.75, "cold", ("fade", 0.5)),
    ("clip", C1, 10.0, 14.9, 1.0, "cold", ("fade", 0.5)),
    ("clip", C2, 2.0, 7.4, 1.0, "cold", ("fade", 0.4)),
    ("clip", C2, 8.0, 14.8, 0.85, "cold", ("fadeblack", 0.8)),
    ("clip", C5, 0.0, 5.2, 1.0, "cold", ("fade", 0.6)),
    ("clip", C5, 8.2, 15.0, 1.0, "cold", ("fadeblack", 1.0)),
    ("black", None, 0, 3.2, 1, None, ("fadeblack", 1.0)),
    ("clip", C4, 0.0, 4.8, 1.0, "cold", ("fade", 0.5)),
    ("clip", C4, 5.0, 10.0, 1.0, "cold", ("fade", 0.5)),
    ("clip", C4, 10.0, 14.9, 0.85, "cold", ("fade", 0.3)),
    ("clip", C3, 0.0, 3.9, 0.6, "warm", ("fade", 0.6)),
    ("clip", C3, 4.0, 7.9, 0.8, "warm", ("fade", 0.6)),
    ("clip", C3, 8.0, 13.0, 1.0, "warm", ("fadeblack", 1.2)),
    ("end", C3, 12.9, 6.0, 1, "warm", None),
]

# титры: (номер плана, сдвиг от его начала, длительность, строки)
TITLES = [
    (0, 1.0, 4.0, ["Каждый месяц —", "одна и та же надежда"]),
    (3, 1.2, 3.2, ["Может быть, в этот раз…"]),
    (5, 2.6, 4.0, ["Одна полоска."]),
    (7, 1.2, 4.6, ["Она обещала себе", "больше не ждать…"]),
    (8, 0.6, 2.8, ["Но сердце всё равно ждёт."]),
    (11, 1.0, 3.4, ["Ещё одна попытка."]),
    (12, 3.4, 3.0, ["Две полоски."]),
    (14, 1.0, 3.6, ["Здравствуй, малыш."]),
    (15, 0.8, 5.0, ["Для каждой, кто ждал.", "И для тех, кто ещё ждёт."]),
]

# служебные метки звука/титров для длинной версии
ACT2_END = 8        # план, на котором заканчивается грустная музыка
HB_SHOT = 8         # план, с которого начинается сердцебиение
TENSION_SHOT = 9    # план, с которого тянется напряжённый пэд
REVEAL_SHOT = 12    # план с двумя полосками
CENTER_TITLES = (8, 15)
TITLE_SIZE = 64
OPEN_FADE = 1.2
OUT_NAME = "dve_poloski.mp4"
HOOK_HIT = False

if VARIANT == "short":
    # Короткая версия ~44с: в первую секунду — слёзы (хук), затем история.
    SHOTS = [
        ("clip", C3, 5.6, 7.9, 0.95, "warm", ("fadeblack", 0.5)),   # 0 хук: слеза
        ("clip", C1, 10.0, 13.2, 1.0, "cold", ("fade", 0.4)),       # 1 тянется к тесту
        ("clip", C2, 3.5, 7.4, 1.0, "cold", ("fade", 0.4)),         # 2 смотрит на тест
        ("clip", C2, 9.0, 13.8, 1.0, "cold", ("fade", 0.4)),        # 3 грустное лицо
        ("clip", C5, 2.5, 5.2, 1.0, "cold", ("fade", 0.4)),         # 4 тест в ведро
        ("clip", C5, 9.0, 14.0, 1.0, "cold", ("fadeblack", 0.6)),   # 5 на полу
        ("clip", C4, 0.5, 4.5, 1.0, "cold", ("fade", 0.4)),         # 6 новый тест
        ("clip", C4, 10.5, 14.9, 1.0, "cold", ("fade", 0.25)),      # 7 ждёт, закрыв глаза
        ("clip", C3, 0.0, 3.9, 0.7, "warm", ("fade", 0.4)),         # 8 ДВЕ ПОЛОСКИ
        ("clip", C3, 6.0, 7.9, 0.8, "warm", ("fade", 0.4)),         # 9 слеза (без взгляда в камеру 4–6с)
        ("clip", C3, 8.0, 13.0, 1.0, "warm", ("fadeblack", 0.9)),   # 10 смех
        ("end", C3, 12.9, 3.8, 1, "warm", None),                    # 11 финал
    ]
    TITLES = [
        (0, 0.0, 2.3, ["14 месяцев", "я видела одну полоску"]),
        (1, 0.6, 2.8, ["Каждый месяц —", "одна и та же надежда"]),
        (3, 1.4, 3.2, ["Одна полоска."]),
        (5, 0.8, 3.6, ["И снова.", "И снова."]),
        (6, 0.6, 3.2, ["Но сердце всё равно ждёт."]),
        (8, 2.0, 3.3, ["Две полоски."]),
        (10, 0.8, 3.6, ["Здравствуй, малыш."]),
        (11, 0.4, 3.4, ["Для каждой, кто ждал.", "И для тех, кто ещё ждёт."]),
    ]
    ACT2_END = 6
    HB_SHOT = 6
    TENSION_SHOT = 6
    REVEAL_SHOT = 8
    CENTER_TITLES = (11,)
    TITLE_SIZE = 84
    OPEN_FADE = 0.15
    OUT_NAME = "dve_poloski_short.mp4"
    HOOK_HIT = True

GRADE = {
    "cold": "eq=saturation=0.86:contrast=1.04:brightness=-0.02:gamma=0.97,"
            "colorbalance=bs=0.04:bm=0.02:rh=-0.02",
    "warm": "eq=saturation=1.05:contrast=1.03:brightness=0.02,"
            "colorbalance=rs=0.05:rm=0.04:bm=-0.03:rh=0.03",
}
FINISH = "vignette=angle=PI/5,noise=alls=5:allf=t,format=yuv420p"


def run(cmd):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-3000:]); sys.exit(1)


def shot_dur(s):
    kind, src, a, b, sp = s[:5]
    if kind in ("still", "black", "end"):
        return b
    return round((b - a) / sp, 3)


durs = [shot_dur(s) for s in SHOTS]
starts = [0.0]
for i in range(1, len(SHOTS)):
    starts.append(starts[-1] + durs[i - 1] - SHOTS[i - 1][6][1])
TOTAL = starts[-1] + durs[-1]
print("total", round(TOTAL, 2))

# ---------- 1. планы ----------
SKIP = os.environ.get("SKIP_VIDEO") == "1"
seg = []
for i, s in enumerate(SHOTS):
    if SKIP or (os.environ.get("REUSE_SHOTS") == "1" and os.path.exists(f"{WORK}/v{i:02d}.mp4")):
        a_p = f"{WORK}/a{i:02d}.wav"
        seg.append((f"{WORK}/v{i:02d}.mp4", a_p if s[0] == "clip" else None)); continue
    kind, src, a, b, sp, grade, _ = s
    out_v = f"{WORK}/v{i:02d}.mp4"
    out_a = f"{WORK}/a{i:02d}.wav"
    d = durs[i]
    enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS)]
    if kind == "clip":
        vf = f"trim={a}:{b},setpts=PTS-STARTPTS"
        if sp != 1:
            vf += f",setpts=PTS/{sp},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
        else:
            vf += f",fps={FPS}"
        vf += f",scale={W}:{H}:flags=lanczos,{GRADE[grade]},{FINISH}"
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vf", vf, "-an", *enc, "-t", str(d), out_v])
        af = f"atrim={a}:{b},asetpts=PTS-STARTPTS"
        if sp != 1:
            af += f",asetrate=44100*{sp},aresample={SR}"
        else:
            af += f",aresample={SR}"
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af + f",apad,atrim=0:{d}", "-ac", "2", out_a])
    elif kind == "still":
        n = int(d * FPS)
        vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
              f"zoompan=z='1+0.07*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},"
              f"{GRADE[grade]},{FINISH}")
        run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", src, "-vf", vf, *enc, "-frames:v", str(n), out_v])
        out_a = None
    elif kind == "black":
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=black:s={W}x{H}:r={FPS}:d={d}",
             "-vf", "noise=alls=3:allf=t,format=yuv420p", *enc, out_v])
        out_a = None
    elif kind == "end":
        n = int(d * FPS)
        vf = (f"trim=start={a},setpts=PTS-STARTPTS,select='eq(n,0)',scale={W*2}:{H*2}:flags=lanczos,"
              f"loop=loop={n}:size=1:start=0,setpts=N/{FPS}/TB,"
              f"zoompan=z='1.06-0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
              f"gblur=sigma=14,eq=brightness=-0.16:saturation=0.9,{GRADE[grade]},{FINISH}")
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vf", vf, *enc, "-frames:v", str(n), out_v])
        out_a = None
    seg.append((out_v, out_a))
    print("shot", i, d)

# ---------- 2. склейка видео + титры ----------
inputs = []
for v, _ in seg:
    inputs += ["-i", v]
fc = []
prev = "[0:v]"
acc = durs[0]
for i in range(1, len(seg)):
    tr, xd = SHOTS[i - 1][6]
    off = round(acc - xd, 3)
    lab = f"[x{i}]"
    fc.append(f"{prev}[{i}:v]xfade=transition={tr}:duration={xd}:offset={off}{lab}")
    prev = lab
    acc = acc - xd + durs[i]

esc = lambda t: t.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")
draw = []
for si, off, dur, lines in TITLES:
    t0 = starts[si] + off
    t1 = t0 + dur
    hook = HOOK_HIT and si == 0
    fi, fo = (0.001, 0.5) if hook else (0.8, 0.8)
    alpha = (f"if(lt(t,{t0}),0,if(lt(t,{t0+fi}),(t-{t0})/{fi},"
             f"if(lt(t,{t1-fo}),1,if(lt(t,{t1}),({t1}-t)/{fo},0))))")
    size = TITLE_SIZE + (10 if (HOOK_HIT and si == 0) else 0)
    base_y = int(H * 0.72) if si not in CENTER_TITLES else int(H * 0.47)
    if hook:
        base_y = int(H * 0.15)
    for k, line in enumerate(lines):
        y = base_y + int((k - (len(lines) - 1) / 2) * size * 1.35)
        draw.append(
            f"drawtext=fontfile='{FONT}':text='{esc(line)}':fontsize={size}:fontcolor=white:"
            f"x=(w-text_w)/2:y={y}-text_h/2:shadowcolor=black@0.55:shadowx=0:shadowy=3:"
            f"alpha='{alpha}':enable='between(t,{t0},{t1})'")
fc.append(f"{prev}fade=t=in:st=0:d={OPEN_FADE},fade=t=out:st={TOTAL-1.8}:d=1.8,{','.join(draw)}[vout]")
if not SKIP:
  run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fc), "-map", "[vout]",
     "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "9M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-r", str(FPS),
     f"{WORK}/video.mp4"])
print("video done")

# ---------- 3. звук ----------
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)


def note_f(name):
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    p, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((names[p] + 12 * (o + 1) - 69) / 12)


def piano(f, dur, vel=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 12000:
            break
        decay = (0.9 + 0.55 * k) * (f / 260) ** 0.35
        y += (1 / k ** 1.4) * np.exp(-t * decay) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6))
    att = np.minimum(1, t / 0.006)
    rel = np.minimum(1, (dur - t) / 0.25).clip(0, 1)
    soft = 0.35 + 0.65 * vel
    return y * att * rel * vel * soft


def pad(f, dur, amp=0.05):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * dt * t + rng.uniform(0, 6)) for dt in (0.996, 1.0, 1.004))
    y += 0.3 * sum(np.sin(2 * np.pi * 2 * f * dt * t) for dt in (0.997, 1.003))
    env = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.5).clip(0, 1)
    return y * env * amp / 3


L = np.zeros(N); R = np.zeros(N)
HB = np.zeros(N)   # сердцебиение отдельной дорожкой


def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * (1 - pan) ** 0.5 * 0.9
    R[i:i + len(sig)] += sig * (1 + pan) ** 0.5 * 0.9


def arpeggio(chord, t0, beat, vel, mel=None, pad_amp=0.035):
    """chord: список нот (бас, затем остальные). 8 восьмых на аккорд."""
    bass = chord[0]
    add(piano(note_f(bass), beat * 8 + 1.5, vel * 0.9), t0, -0.2)
    add(pad(note_f(bass) * 2, beat * 8 + 1.2, pad_amp), t0, 0)
    pattern = [1, 2, 3, 2, 1, 2, 3, 2]
    for j, p in enumerate(pattern):
        nt = chord[min(p, len(chord) - 1)]
        add(piano(note_f(nt), 2.2, vel * (0.55 if j % 2 else 0.7)), t0 + j * beat, 0.15 * (p - 2))
    if mel:
        for (pos, nt, ln) in mel:
            add(piano(note_f(nt), ln * beat + 1.5, vel * 1.05), t0 + pos * beat, 0.05)


# Акт 1-2: грусть (A-moll), темп ~ 66 восьмые = 0.45с
beat = 0.45
sad = [
    (["A2", "E3", "A3", "C4"], [(0, "E5", 3), (4, "C5", 2), (6, "D5", 2)]),
    (["F2", "C3", "F3", "A3"], [(0, "C5", 4), (4, "A4", 4)]),
    (["C3", "G3", "C4", "E4"], [(0, "G4", 3), (4, "E5", 2), (6, "D5", 2)]),
    (["G2", "D3", "G3", "B3"], [(0, "B4", 6), (6, "D5", 2)]),
]
act2_end = starts[ACT2_END] + 0.6
t = starts[1] if HOOK_HIT else 0.3
if HOOK_HIT:
    # удар-аккорд на первом кадре: сразу цепляет звуком
    for j, nt in enumerate(["A1", "A2", "E3", "C4", "E4", "A4"]):
        add(piano(note_f(nt), 4, 0.55), 0.02 + j * 0.03, -0.2 + 0.08 * j)
    add(pad(note_f("A3"), 4, 0.04), 0)
k = 0
while t + beat * 8 < act2_end:
    ch, mel = sad[k % 4]
    vel = 0.42 if (k < 4 and not HOOK_HIT) else 0.5
    arpeggio(ch, t, beat, vel, mel if (k >= 2 or HOOK_HIT) else None)
    t += beat * 8
    k += 1
# последний аккорд — тянется в тишину
add(piano(note_f("A2"), 5, 0.4), t, -0.2)
add(piano(note_f("E4"), 5, 0.3), t + 0.02, 0.1)
add(piano(note_f("A4"), 5, 0.3), t + 0.05, 0.2)
add(pad(note_f("A3"), 5, 0.03), t)

# Акт 3: тишина + сердцебиение + тянущийся низкий пэд
reveal = starts[REVEAL_SHOT] + 0.15   # две полоски видны с первого кадра плана


def thump(f0=55, dur=0.18, amp=0.9):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = f0 * (1 + 1.2 * np.exp(-tt * 40))
    ph = 2 * np.cumsum(np.pi * f / SR)
    # основной тон + обертон, чтобы удар был слышен и в динамике телефона
    body = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return body * np.exp(-tt * 22) * np.minimum(1, tt / 0.004) * amp / 1.6


hb_start = starts[HB_SHOT] + 0.4
tt = hb_start
while tt < reveal - 0.15:
    prog = (tt - hb_start) / (reveal - hb_start)
    bpm = 58 + 40 * prog ** 1.6
    g = 0.35 + 0.55 * prog
    for f0, dt, a in ((52, 0, g), (48, 0.26, g * 0.7)):
        th = thump(f0, amp=a)
        add(th, tt + dt)
        i0 = int((tt + dt) * SR)
        HB[i0:i0 + len(th)] += th[: max(0, N - i0)]
    tt += 60 / bpm
# тихий напряжённый тон (E), нарастает
ten_len = reveal - starts[TENSION_SHOT]
add(pad(note_f("E3"), ten_len, 0.03), starts[TENSION_SHOT])
add(pad(note_f("B3"), ten_len, 0.018), starts[TENSION_SHOT] + 1.5)

# Акт 4: свет — C-dur, после секунды тишины
beat2 = 0.42
happy = [
    (["F2", "C3", "F3", "A3"], [(0, "A4", 2), (2, "C5", 2), (4, "F5", 4)]),
    (["G2", "D3", "G3", "B3"], [(0, "G5", 3), (4, "D5", 2), (6, "B4", 2)]),
    (["A2", "E3", "A3", "C4"], [(0, "C5", 2), (2, "E5", 2), (4, "A5", 4)]),
    (["C3", "G3", "C4", "E4"], [(0, "G5", 6), (6, "E5", 2)]),
    (["F2", "C3", "F3", "A3"], [(0, "F5", 4), (4, "A5", 4)]),
    (["G2", "D3", "G3", "B3"], [(0, "G5", 4), (4, "D5", 4)]),
]
t = reveal + 0.9
# одна высокая нота-«вдох» прямо в момент открытия
add(piano(note_f("E6"), 4, 0.35), reveal + 0.15, 0.3)
k = 0
end_music = TOTAL - (3.5 if HOOK_HIT else 4.5)
while t + beat2 * 8 < end_music:
    ch, mel = happy[k % len(happy)]
    vel = min(0.62, 0.42 + 0.04 * k)
    arpeggio(ch, t, beat2, vel, mel if k >= 1 else None, pad_amp=0.05)
    t += beat2 * 8
    k += 1
# финальный аккорд C-dur
for j, nt in enumerate(["C2", "C3", "G3", "C4", "E4", "G4", "C5"]):
    add(piano(note_f(nt), 7, 0.45), t + j * 0.05, -0.3 + 0.1 * j)
add(pad(note_f("C3"), 7, 0.05), t)


# реверберация
def reverb(x, secs=2.8, seed=1):
    n = int(secs * SR)
    r = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 3.0)
    r[: int(0.02 * SR)] = 0
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(r, m), m)[: len(x)]
    return y * (np.sqrt(np.mean(x**2)) / (np.sqrt(np.mean(y**2)) + 1e-12))


wet = 0.35
L2 = L + wet * reverb(L, seed=1)
R2 = R + wet * reverb(R, seed=2)
mus = np.stack([L2, R2], 1)
mus = mus / np.max(np.abs(mus)) * 0.7
mus = mus[: int(TOTAL * SR)]
# fade out
fo = int(2.5 * SR)
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]


def write_wav(path, x):
    import wave
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


write_wav(f"{WORK}/music.wav", mus)
hb = HB[: int(TOTAL * SR)]
hb = hb / (np.max(np.abs(hb)) + 1e-9) * 0.5
write_wav(f"{WORK}/heartbeat.wav", np.stack([hb, hb], 1))

# исходный «живой» звук клипов (шорохи, звон теста в ведре, смех)
amix_in = []
filt = []
idx = 0
for i, (_, a) in enumerate(seg):
    if a:
        amix_in += ["-i", a]
        filt.append(f"[{idx}:a]volume=9dB,afade=t=in:d=0.3,afade=t=out:st={durs[i]-0.4}:d=0.4,"
                    f"adelay={int(starts[i]*1000)}|{int(starts[i]*1000)}[s{idx}]")
        idx += 1
filt.append("".join(f"[s{j}]" for j in range(idx)) + f"amix=inputs={idx}:normalize=0[amb]")
amix_in += ["-i", f"{WORK}/music.wav"]
NO_MUSIC = os.environ.get("NO_MUSIC") == "1"
if NO_MUSIC:
    # только живые звуки клипов (дыхание, всхлипы, смех, шорохи) — под свою музыку
    # только живые звуки клипов + сердцебиение
    filt.append(f"[{idx}:a]anullsink")
    amix_in += ["-i", f"{WORK}/heartbeat.wav"]
    filt.append(f"[amb]highpass=f=60,afftdn=nr=14:nf=-60,volume=4dB[amb2]")
    filt.append(f"[{idx+1}:a]anull[hb]")
    filt.append(f"[amb2][hb]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:{TOTAL}[aout]")
    OUT_NAME = OUT_NAME.replace(".mp4", "_bez_muzyki.mp4")
else:
    filt.append(f"[{idx}:a]volume=1.0[mus]")
    filt.append(f"[mus][amb]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:{TOTAL}[aout]")
run(["ffmpeg", "-y", "-v", "error", *amix_in, "-filter_complex", ";".join(filt), "-map", "[aout]",
     "-ar", str(SR), f"{WORK}/audio.wav"])

out = os.path.join(ROOT, "montage", OUT_NAME)
run(["ffmpeg", "-y", "-v", "error", "-i", f"{WORK}/video.mp4", "-i", f"{WORK}/audio.wav",
     "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
     "-movflags", "+faststart", out])
json.dump({"starts": starts, "durs": durs, "total": TOTAL, "reveal": reveal},
          open(f"{WORK}/timeline.json", "w"), indent=1)
print("done", out)
