import certifi, asyncio, json, sys
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
LINES = [
 "Бәрінің көңілінен шықтың. Ал өзің бақыттысың ба?",
 "Жол басқалардың күтуінен басталады.",
 "Әркімге «иә» дейсің, ішіңнен «жоқ» деп тұрсаң да.",
 "Ренжітпейін деп үндемейсің. Дауысың бірте-бірте өшеді.",
 "Бір күні байқайсың: бәріне ұнадың, бірақ өзіңді жоғалттың.",
 "Тоқта.",
 "Тыңда.",
 "Өз жүрегіңнің үнін есті.",
 "«Жоқ» деу — қатыгездік емес. Бұл — өзіңді құрметтеу.",
 "Бәріне жағу — міндет емес. Ең бастысы — өзіңе адал болу.",
 "Сақтап қой. Досыңа жібер — оған да осы сөз керек шығар.",
]
VOICE = sys.argv[1] if len(sys.argv)>1 else "kk-KZ-AigulNeural"
async def gen(i, text):
    c = edge_tts.Communicate(text, VOICE, rate="-10%", boundary="WordBoundary")
    words = []
    with open(f"public/vo_{i}.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"]/1e7, "d": ch["duration"]/1e7, "w": ch["text"]})
    return {"text": text, "words": words}
async def main():
    out = [await gen(i, t) for i, t in enumerate(LINES)]
    json.dump(out, open("scripts/vo_words.json", "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
