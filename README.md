# Майды ауыстыру — Dynamic Promo Motion (Remotion)

Дайын видео: `out/oil-change-promo.mp4` — 1080×1920, 9:16, 30 FPS, H.264 + AAC, 34.4 с.

## Құрылым
- `scripts/tts.py` — қазақша диктор (edge-tts, `kk-KZ-DauletNeural`) + сөз уақыттары → `src/voice.json`
- `scripts/sfx.py` — фондық музыка мен pop / click / stamp / whoosh / ding дыбыстарын синтездейді
- `src/scenes.tsx` — 6 сахна: хук → мәселе → мерзім → сервис чегі → нәтиже → CTA
- `src/Main.tsx` — фон, өтпелер, субтитрлер (2–3 сөз, айтылып жатқан сөз сары), аудио
- Шрифт: Montserrat 900 (cyrillic + cyrillic-ext, барлық қазақ әріптері)

## Қайта жасау
```bash
npm install
SSL_CERT_FILE=/path/to/ca.crt python3 scripts/tts.py public/audio   # міндетті емес: дауыс дайын тұр
python3 scripts/sfx.py public/audio
npm run render
```
