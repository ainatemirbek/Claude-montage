# «СЫНҒАН КЕСЕ» — 1-бөлім: кадры для Midjourney → Wan 3.0

Схема для каждого кадра:
1. **MJ** — промпт первого кадра в Midjourney (`--ar 9:16`, с `--oref` на портрет героя и `--sref` на стиль-кадр).
2. **WAN** — промпт движения для Wan 3.0 (image-to-video). Описываем только то, что **двигается**, мимику, камеру и звук.

## Настройки Wan 3.0
- Режим: **image-to-video**, формат 9:16, 1080p.
- Длительность: 4–8 сек на кадр. Длинные кадры (больше 10 сек) чаще «плывут».
- Звук: включён, но **только фоновые звуки** (кухня, ложка, звон пиалы). Казахские реплики лучше озвучить отдельно, см. ниже.
- Пишите промпт коротко и конкретно: Wan 3 сам переписывает промпт перед генерацией, длинные описания размываются.
- В каждом промпте: `keep the face, clothes and composition unchanged`, чтобы лицо не менялось.

## Озвучка на казахском
Wan 3 генерирует речь по репликам в кавычках, но казахское произношение у него, скорее всего, будет с ошибками. Порядок такой:
1. Сделайте **один тестовый кадр** с короткой казахской репликой в кавычках. Если звучит нормально — оставляйте.
2. Если нет — генерируйте видео **без реплики**, но с действием `she is speaking angrily, mouth moving` и озвучивайте отдельно (живой голос или ElevenLabs), затем подгоняйте губы в инструменте lip-sync.
3. Хитрость монтажа: реплику можно дать **за кадром**, а в кадре показать лицо того, кто слушает. Для драмы это даже сильнее.

---

## КАДР 1 — Хук: трясущаяся ложка (0–3 сек)
**MJ:**
```
extreme close-up of an elderly Kazakh grandmother's trembling wrinkled hand holding a spoon of hot sorpa soup above a bowl, a few drops falling on a white embroidered tablecloth, dark navy velvet sleeve, Kazakh apartment kitchen, daylight from the window, photorealistic cinematic film still, shallow depth of field, muted warm color grading --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The elderly hand trembles strongly, the spoon shakes and soup spills onto the white tablecloth, a stain spreads. Slow push-in on the spoon. Keep the hand, sleeve and composition unchanged. Audio: quiet kitchen ambience, clock ticking, soft drip of soup.
```

## КАДР 2 — Ләззат бросает ложку
**MJ:**
```
medium close-up of a tired 33-year-old Kazakh woman with a messy black bun and beige cardigan sitting at a dastarkhan table, glaring across the table, irritated expression, Kazakh kitchen, daylight, photorealistic cinematic film still, 50mm lens, muted warm color grading --oref [ссылка_Ләззат] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The woman throws her spoon onto the table, her eyebrows snap together, she exhales sharply and speaks angrily across the table, her mouth moving fast. Static camera, slight handheld shake. Keep her face and clothes unchanged. Audio: spoon clatters on a plate.
```
Реплика (озвучка): **«Апа, ну тағы!! Дастарханды жаңа ғана ауыстырдым ғой!»**

## КАДР 3 — Апа виновато вытирает пятно
**MJ:**
```
medium shot of a 72-year-old Kazakh grandmother in a white headscarf and navy velvet kamzol at a dastarkhan table, looking down guiltily at a soup stain on the tablecloth, Kazakh kitchen, daylight, photorealistic cinematic film still, 50mm lens --oref [ссылка_апа] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The grandmother lowers her eyes in shame and wipes the stain with her sleeve, her hands trembling, the stain gets bigger. She quietly says something apologetic without looking up. Slow push-in on her face. Keep her face, headscarf and clothes unchanged. Audio: quiet kitchen ambience.
```
Реплика: **«Кешір, қызым… Қолым ғой, өзі дірілдей береді…»**

## КАДР 4 — Ләззат забирает тарелку
**MJ:**
```
over-the-shoulder shot from behind an elderly Kazakh grandmother in a white headscarf, a young Kazakh woman with a messy bun reaching across the table to take the soup bowl away, annoyed face, Kazakh kitchen, photorealistic cinematic film still, 35mm lens --oref [ссылка_Ләззат] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The young woman sharply pulls the soup bowl away from the grandmother and sets a white tea bowl with a blue ornament in front of her, rolling her eyes and speaking irritably. Static camera. Keep faces and composition unchanged. Audio: bowl scraping on the table, tea pouring.
```
Реплика: **«"Қолым, қолым"… Күнде бір нәрсе! Ең болмаса шайды дұрыстап ішіңізші.»**

## КАДР 5 — Пиала падает (ключевой кадр)
**MJ:**
```
close-up of elderly trembling hands of a Kazakh grandmother lifting a white porcelain tea bowl with a blue Kazakh ornament with both hands, tea rippling, Kazakh kitchen table, daylight, photorealistic cinematic film still, shallow depth of field --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The hands tremble more and more, the tea bowl slips from her fingers and falls out of frame. Slow motion. Camera tilts down following the bowl. Keep the hands and bowl unchanged. Audio: tense silence, then porcelain shattering on the floor.
```

## КАДР 6 — Осколки на полу
**MJ:**
```
top-down shot of a shattered white porcelain tea bowl with a blue Kazakh ornament on a kitchen floor, spilled tea, an elderly woman's feet in wool socks at the edge of the frame, photorealistic cinematic film still --ar 9:16 --v 7 --style raw
```
**WAN:**
```
Spilled tea slowly spreads between the shards, a small shard is still spinning to a stop. Static camera. Audio: last tinkle of porcelain, then silence, clock ticking.
```

## КАДР 7 — Әлішер замер
**MJ:**
```
close-up of a 6-year-old Kazakh boy with a cowlick and big dark eyes sitting at a kitchen table, spoon frozen near his mouth, shocked wide eyes, daylight, photorealistic cinematic film still, 85mm lens, shallow depth of field --oref [ссылка_Әлішер] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The boy freezes with the spoon near his open mouth, his eyes widen and slowly move from his mother to his grandmother, he swallows nervously. Very slow push-in. Keep his face unchanged. Audio: silence, clock ticking.
```

## КАДР 8 — Ләззат сквозь зубы
**MJ:**
```
close-up of a 33-year-old Kazakh woman with a messy bun, cold furious stare, clenched jaw, Kazakh kitchen, daylight, photorealistic cinematic film still, 85mm lens --oref [ссылка_Ләззат] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The woman slowly shakes her head, clenches her jaw and says something quietly through her teeth with a bitter sarcastic smile. Static camera. Keep her face unchanged. Audio: quiet room tone.
```
Реплика: **«Всё. Молодец. Енді жақсы ма?»**

## КАДР 9 — Апа нагибается, Ләззат тошнит
**MJ:**
```
medium shot of a Kazakh kitchen, an elderly grandmother in a white headscarf bending down to pick up porcelain shards from the floor, in the background a young woman with a messy bun turning pale and covering her mouth with her hand, daylight, photorealistic cinematic film still, 35mm lens --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The grandmother slowly bends down and picks up shards with trembling hands. In the background the young woman suddenly turns pale, covers her mouth and runs out of the kitchen. The grandmother looks up after her, worried. Static camera. Keep faces and clothes unchanged. Audio: hurried footsteps, a door bangs.
```
Реплики: апа — **«Қызым, саған не болды? Түрің бозарып кетті ғой…»**, Ләззат за кадром — **«Сіздің шаруаңыз жоқ!»**

## КАДР 10 — 18:00, апа у двери
**MJ:**
```
narrow hallway of a Kazakh apartment in the evening, an elderly grandmother in a white headscarf standing at the front door with a warm hopeful smile, warm lamp light, wall clock showing 6:00, photorealistic cinematic film still, 35mm lens --oref [ссылка_апа] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
A key turns in the lock, the door opens, the grandmother's face lights up with a warm smile and she reaches out to greet someone entering. Static camera. Keep her face unchanged. Audio: key turning in the lock, door opening, street noise.
```
Реплики: апа — **«Келдің бе, балам? Шаршадың ба? Ас дайын.»**, Дәурен — **«Нормально, апа. Өзіңіз қалайсыз?»**, апа — **«Бәрі жақсы, ұлым. Бәрі жақсы.»**

## КАДР 11 — Спальня: Ләззат срывается на мужа
**MJ:**
```
dim bedroom in a Kazakh apartment at night, a young Kazakh woman with a messy bun standing with tears in her eyes, shouting at her tired husband in a white shirt and loosened tie sitting on the bed, warm bedside lamp, photorealistic cinematic film still, 35mm lens --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The woman shouts emotionally, gesturing toward the door, tears running down her face. The husband rubs his face with his hands, tired, and answers quietly. Slow handheld camera. Keep faces and clothes unchanged. Audio: muffled TV from another room.
```
Реплики: Ләззат — **«"Бәрі жақсы", иә? Сен күні бойы жұмыстасың, ештеңе көрмейсің!…»**, Дәурен — **«Ләззат, ну ол қарт адам ғой… Сен менен не қалайсың?»**, Ләззат — **«Мені бір рет болса да естігеніңді қалаймын.»**
*(Длинный монолог озвучивайте поверх нескольких кадров: крупный Ләззат → крупный Дәурен → общий.)*

## КАДР 12 — Ночь: Әлішер прячет осколки (финальный)
**MJ:**
```
dark kitchen at night, a 6-year-old Kazakh boy in blue star pajamas crouching by a trash bin, carefully taking out porcelain shards with a blue ornament, moonlight from the window, photorealistic cinematic film still, 35mm lens --oref [ссылка_Әлішер] --ow 100 --ar 9:16 --v 7 --style raw
```
**WAN:**
```
The boy looks around to check nobody sees him, then carefully takes shards of the broken tea bowl out of the trash bin and puts them into a shoebox, holding his breath. Slow push-in. Keep his face and pajamas unchanged. Audio: night silence, soft clink of porcelain, distant dog barking.
```
**Титр в монтаже:** «Ол бұл сынықтарды не үшін жинады?…»
