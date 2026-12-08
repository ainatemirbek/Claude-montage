# OIL BOX — рекламный ролик из реальной съёмки (Remotion)

Готовое видео: `out/oilbox-promo.mp4` — 1080×1920 (9:16), 30 fps, H.264 + AAC, 31.9 с.

Номер машины (и надписи модели на багажнике) размыты с трекингом (OpenCV CSRT) в клипах c01 и c24;
клипы, где номер крупно в кадре (c14, c18, c19, c22, c23), в монтаж не вошли.

## Пайплайн
1. `tools/blur_plate.py <in.mp4> <out.mp4> '[x,y,w,h]' ['[[extra boxes]]']` — трекинг и размытие номера
2. `tools/cut.sh ../src_clips <blurred_dir> public/clips` — нарезка сегментов 1080×1920
3. `python3 scripts/sfx.py public/audio` — музыка и звуки (синтез, без сторонних сэмплов)
4. `npm install && npm run render`

Сцены и подписи — `src/timeline.ts`, оформление — `src/Main.tsx`.
