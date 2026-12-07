# Generates Kazakh voiceover segments + word timings (edge-tts, kk-KZ-DauletNeural)
import asyncio, json, subprocess, sys
import os, ssl
import edge_tts, edge_tts.communicate as _ec
if os.environ.get("SSL_CERT_FILE"):
    _ec.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])

VOICE = "kk-KZ-DauletNeural"
SEGMENTS = [
    ("hook",     "Тоқта! Моторың ескі маймен жүр ме?"),
    ("problem",  "Ескі май қоюланып, қозғалтқышты қорғай алмайды. Үйкеліс пен қызу артады."),
    ("schedule", "Майды нұсқаулықтағы мерзімде ауыстыр. Көбіне әр жеті-он мың шақырым сайын."),
    ("service",  "Біз бәрін бір сапарда жасаймыз: ескі майды ағызамыз, сүзгіні ауыстырамыз, жаңа май құямыз, деңгейді тексереміз."),
    ("benefit",  "Нәтижесі: мотор тыныш, жүріс тегіс, көлігің сенімді."),
    ("cta",      "Қазір тапсырыс бер! Досыңа да жібер, оның көлігі де күтімді қажет етеді."),
]
OUT = sys.argv[1]

async def gen(key, text):
    c = edge_tts.Communicate(text, VOICE, rate="+6%", pitch="-4Hz", boundary="WordBoundary")
    words, audio = [], bytearray()
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    mp3 = f"{OUT}/{key}.mp3"
    open(mp3, "wb").write(audio)
    # Broadcast-style voice chain: rumble cut, de-mud, presence boost, compression, loudness normalisation.
    wav = f"{OUT}/{key}.wav"
    chain = ("highpass=f=85,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=2800:t=q:w=1.4:g=4,"
             "equalizer=f=6000:t=q:w=1.5:g=2,acompressor=threshold=-22dB:ratio=4:attack=4:release=90:makeup=5,"
             "loudnorm=I=-13:TP=-1.2:LRA=6,aresample=48000")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", chain, "-ac", "2", wav])
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    return {"key": key, "text": text, "duration": dur, "words": words}

async def main():
    res = [await gen(k, t) for k, t in SEGMENTS]
    json.dump(res, open(f"{OUT}/../../src/voice.json", "w"), ensure_ascii=False, indent=1)
    for r in res: print(r["key"], round(r["duration"], 2), len(r["words"]), [w["w"] for w in r["words"]][:6])
asyncio.run(main())
