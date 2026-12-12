# «СЫНҒАН КЕСЕ» — промпты для Midjourney (персонажи) · реалистичный стиль

Обновлено под финальную версию сценария: эмоции подобраны под конкретные сцены, жена взрослого Әлішера убрана (в эпилоге её больше нет).

Стиль: кинематографичный реализм, как кадр из казахстанского драматического фильма.
Живая кожа, морщины, слёзы, микромимика. Мягкий естественный свет.
Промпты на английском: Midjourney понимает его лучше всего.

---

## 0. Как добиться, чтобы персонажи не «плыли» от кадра к кадру

1. **Сначала сделайте один стиль-кадр** (промпт 0 ниже). Выберите лучший вариант и скопируйте его ссылку.
   Во всех следующих промптах добавляйте `--sref ССЫЛКА` — так цвет и свет будут одинаковыми.
2. **Для каждого персонажа сделайте лист персонажа** и лист эмоций.
3. **Лучшее лицо вырежьте отдельно крупным портретом** и используйте его как ссылку в сценах:
   - в V7: `--oref ССЫЛКА_НА_ПОРТРЕТ --ow 100` (Omni Reference);
   - в V6: `--cref ССЫЛКА_НА_ПОРТРЕТ --cw 100`.
4. Сохраните удачный `--seed` и используйте его повторно.
5. Форматы: листы персонажей `--ar 16:9`, портреты `--ar 4:5`, кадры для сериала `--ar 9:16`.

**Общий «хвост» стиля** (добавляйте в конец каждого промпта):
```
photorealistic cinematic film still, Kazakh drama film, natural skin texture with pores and wrinkles, realistic subtle facial expression, soft natural window light, shot on ARRI Alexa, 85mm lens, shallow depth of field, muted warm color grading --v 7 --style raw
```

---

## 0. Стиль-кадр (опорный)
```
a modest Kazakh apartment kitchen in Almaty, an elderly Kazakh grandmother in a white headscarf and a tired young Kazakh woman sitting at a low dastarkhan table with tea bowls and a bowl of sorpa, tense silence, daylight from the window, photorealistic cinematic film still, Kazakh drama film, natural skin texture, realistic facial expressions, shot on ARRI Alexa, 35mm lens, muted warm color grading --ar 9:16 --v 7 --style raw
```

---

## 1. Зейнеп апа, 72 — ене

**Портрет (главная ссылка на лицо)**
```
close-up portrait of a 72-year-old Kazakh grandmother, kind round face with deep wrinkles and smile lines, warm brown tired eyes, soft drooping cheeks, gray hair under a white Kazakh headscarf tied at the back, small gold earrings, dark navy velvet kamzol vest with gold trim, gentle sad smile, looking at camera, photorealistic cinematic film still, natural skin texture with pores and age spots, soft natural window light, shot on ARRI Alexa, 85mm lens, shallow depth of field, muted warm color grading --ar 4:5 --v 7 --style raw
```

**Лист персонажа**
```
character reference sheet of the same 72-year-old Kazakh grandmother, small and slightly hunched, white headscarf, dark navy velvet kamzol vest with gold trim over a long floral dress, warm wool socks, front view, side view, three-quarter view, full body, neutral gray studio background, photorealistic, natural skin texture, soft even studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression reference sheet of the same 72-year-old Kazakh grandmother in a white headscarf, 6 close-up portraits in a grid: gentle loving smile, guilty apologetic look with lowered eyes, quiet realization reading a sign, hopeful waiting looking out of a window in a coat, heartbroken watching a car leave, tender smile looking at her son in a mirror, neutral gray background, photorealistic, natural skin texture with wrinkles, realistic subtle emotions, soft studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

**Руки (крупный план для сцен с пиалой)**
```
extreme close-up of elderly wrinkled trembling hands of a Kazakh grandmother holding a white porcelain tea bowl (kese) with a blue Kazakh ornament, tea spilling over the edge onto a tablecloth, dark navy velvet sleeve, warm kitchen daylight, photorealistic cinematic film still, macro detail of skin, shallow depth of field --ar 9:16 --v 7 --style raw
```

---

## 2. Ләззат, 33 — келін

**Портрет**
```
close-up portrait of a 33-year-old Kazakh woman, housewife, slightly plump and full-figured, soft round full face with chubby cheeks, small double chin, Central Asian Kazakh facial features, narrow dark eyes under heavy brows drawn together, stern displeased expression, pressed full lips with downturned corners, tired skin with faint dark circles, no makeup, black hair in a messy low bun, oversized beige knitted cardigan over a gray t-shirt, arms crossed, standing in a modest Kazakh apartment kitchen, soft natural daylight, warm muted colors, gentle contrast, photorealistic cinematic film still, natural skin texture, 85mm lens, shallow depth of field --ar 4:5 --v 7 --style raw
```

**Лист персонажа**
```
character reference sheet of the same stern slightly plump 33-year-old Kazakh woman with a messy low black bun, beige home cardigan over a gray t-shirt, dark home trousers, house slippers, front view, side view, three-quarter view, full body, neutral gray studio background, photorealistic, natural skin texture, soft even studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression reference sheet of the same stern slightly plump 33-year-old Kazakh woman with a messy low black bun, 6 close-up portraits in a grid: sharp irritated outburst, cold disapproving stare with pressed lips, exhausted waiting for an answer, scared protective mother, pale and nauseous covering her mouth with her hand, quiet tears holding knitted baby booties, neutral gray background, photorealistic, natural skin texture, realistic emotions, soft studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

---

## 3. Дәурен, 37 — ұлы

**Портрет**
```
close-up portrait of a 37-year-old Kazakh man, office worker, kind but weak and tired face, soft round cheeks, sad dark eyes with bags under them, short black hair, light stubble, white shirt with loosened dark tie, avoiding eye contact, photorealistic cinematic film still, natural skin texture, soft evening window light, shot on ARRI Alexa, 85mm lens, shallow depth of field, muted warm color grading --ar 4:5 --v 7 --style raw
```

**Лист персонажа**
```
character reference sheet of the same 37-year-old Kazakh man with short black hair and stubble, average build with a small belly, white shirt with rolled sleeves, loosened dark tie, dark trousers, dark winter coat, front view, side view, three-quarter view, full body, neutral gray studio background, photorealistic, natural skin texture, soft even studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression reference sheet of the same 37-year-old Kazakh man with short black hair and stubble, 6 close-up portraits in a grid: tired forced smile, guilty look avoiding eye contact in a mirror, frustrated arguing, frozen speechless after his son's question, hesitating in a car hand on the door handle, numb grief standing in a doorway, neutral gray background, photorealistic, natural skin texture, realistic emotions, soft studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

---

## 4. Әлішер, 6 — немересі

**Портрет**
```
close-up portrait of a 6-year-old Kazakh boy, round chubby face, big shiny dark eyes, rosy cheeks, short black hair with a cowlick, small gap in his front teeth, blue pajamas with little stars, serious innocent look, photorealistic cinematic film still, natural skin texture, soft natural window light, shot on ARRI Alexa, 85mm lens, shallow depth of field, muted warm color grading --ar 4:5 --v 7 --style raw
```

**Лист персонажа**
```
character reference sheet of the same 6-year-old Kazakh boy with a cowlick, blue pajamas with little stars, socks, holding a shoebox, front view, side view, three-quarter view, full body, neutral gray studio background, photorealistic, natural skin texture, soft even studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression reference sheet of the same 6-year-old Kazakh boy with a cowlick and big dark eyes, 6 close-up portraits in a grid: happy giggling, scared hiding behind a door, lip trembling about to cry, crying loudly with tears, serious innocent look, determined, neutral gray background, photorealistic, natural skin texture, realistic emotions, soft studio lighting, 85mm lens --ar 16:9 --v 7 --style raw
```

---

## 5. Второстепенные персонажи

**Медбике (медсестра в доме престарелых)**
```
portrait of a 45-year-old Kazakh nurse in a nursing home, kind tired face, light blue medical uniform, white cardigan, hair in a tight bun, holding a folded notebook letter, cold gray-blue hallway light, photorealistic cinematic film still, natural skin texture, 85mm lens, shallow depth of field --ar 4:5 --v 7 --style raw
```

**Молодая Зейнеп (флешбэк, 1990-е)**
```
portrait of a 35-year-old Kazakh woman in the 1990s, gentle warm smile, kind brown eyes, black hair in a low bun with a light floral headscarf, simple 1990s home dress with an apron, Soviet-era apartment kitchen, faded warm vintage film colors, film grain, photorealistic cinematic film still, 85mm lens --ar 4:5 --v 7 --style raw
```

**Маленький Дәурен (флешбэк)**
```
portrait of a 3-year-old Kazakh toddler boy in the 1990s, chubby cheeks, big dark eyes, messy black hair, knitted sweater, milk spilled on his shirt, giggling, Soviet-era kitchen, faded warm vintage film colors, film grain, photorealistic cinematic film still, 85mm lens --ar 4:5 --v 7 --style raw
```

---

## 6. Эпилог «30 жылдан кейін»

**Дәурен, 67**
```
close-up portrait of a 67-year-old Kazakh man, the same face as the 37-year-old Dauren but aged, gray thinning hair, deep wrinkles, sad guilty eyes, brown knitted vest over a checked shirt, trembling hands, photorealistic cinematic film still, natural skin texture with age spots, soft natural window light, 85mm lens, shallow depth of field --ar 4:5 --v 7 --style raw
```
*(добавьте `--oref` со ссылкой на портрет молодого Дәурена, чтобы лицо узнавалось)*

**Әлішер, 36**
```
close-up portrait of a 36-year-old Kazakh man, the boy Alisher grown up, calm serious face, the same big dark eyes, short black hair with a cowlick, neat short beard, dark green sweater, photorealistic cinematic film still, natural skin texture, soft natural window light, 85mm lens, shallow depth of field --ar 4:5 --v 7 --style raw
```
*(добавьте `--oref` со ссылкой на портрет маленького Әлішера)*

---

## 7. Предмет: синяя пиала
```
product photo of a single white porcelain Kazakh tea bowl (kese) with a hand-painted blue Kazakh ornament (oyu) around the rim and a small chip on the edge, front view, top view, side view; second version: the same bowl broken and clumsily glued back together by a child, crooked cracks with visible yellowish glue drips, neutral gray background, photorealistic, soft studio lighting, macro detail --ar 16:9 --v 7 --style raw
```

---

## Подсказки
- **Мимика слабая:** добавьте `intense emotional expression, visible tears, trembling lips, furrowed brows`.
- **Слишком «глянцево», как реклама:** добавьте `no makeup, imperfect skin, unretouched` и уменьшите `--stylize` (например, `--s 50`).
- **Лица выглядят не по-казахски:** добавьте `Central Asian Kazakh facial features`.
- **Кадр слишком тёмный в доме престарелых:** `cold overcast daylight` вместо ночного света.
- Слова на вывеске («ҚАРТТАР ҮЙІ») Midjourney пишет с ошибками. Добавьте текст потом в монтаже.
- Для оживления кадров в видео (Kling, Runway, Veo) лучше подходят портреты `--ar 9:16`, где лицо занимает не меньше трети кадра.

---

## Обновление: Ләззат для обеспеченной семьи (Nano Banana)

Лицо берём с утверждённой картинки (кардиган, руки скрещены). Прикрепите её и, если готова, новую кухню.

**Основной образ (дома):**
```
Keep exactly the same woman from the attached image: same face, same slightly plump figure, same stern displeased expression, same hairstyle. Change only her clothes and surroundings. She is the wife of a successful businessman: well-groomed, wearing a stylish soft knit home suit in muted beige or dusty rose, small gold earrings, a thin gold bracelet, neat manicure, hair in a tidy low bun. Arms crossed. Background: a spacious modern kitchen-dining room in a well-off Kazakh apartment, soft winter daylight. Photorealistic cinematic film still, natural skin texture, warm muted colors. Vertical 9:16 frame.
```

**Если прикрепили новую кухню:** допишите `Place her in the kitchen from the second attached image.`

**Вечерний образ (4–5 серии):**
```
Keep exactly the same woman from the attached image: same face, figure and hairstyle. She wears a long cream cardigan over a soft gray home dress, small gold earrings, standing in the hallway of a modern apartment in the evening, tired and worried expression. Photorealistic cinematic film still, warm muted colors. Vertical 9:16 frame.
```

---

## Обновление 2: Ләззат — холодная, статная, в достатке (Nano Banana, новое лицо)

Старые картинки Ләззат НЕ прикрепляйте. Для света можно прикрепить портрет Зейнеп.

**Основной образ:**
```
Photorealistic portrait of a 34-year-old Kazakh woman, the wife of a wealthy businessman. Tall and stately, perfectly straight posture, chin slightly raised. Beautiful but cold face with Central Asian Kazakh features, high cheekbones, well-groomed skin, light natural makeup, sleek black hair pulled back into a smooth low bun. Cold, detached, judging gaze looking slightly down at someone off camera, lips pressed in a thin line, no smile. She wears an elegant expensive home outfit: a cream silk pajama-style set with long sleeves, small diamond stud earrings, a thin gold bracelet and a wedding ring, neat nude manicure. Arms crossed. Background: a spacious modern kitchen-dining room in a luxurious Kazakh apartment, soft winter daylight from a large window. Cinematic film still, natural skin texture, warm muted colors, 85mm lens, shallow depth of field. Vertical 9:16 frame.
```

**Вариант с кашемиром:**
```
Same woman, wearing a long camel-colored cashmere cardigan over a fitted black knit home dress, standing tall in the hallway of a luxurious modern apartment, holding a phone, cold indifferent expression. Photorealistic cinematic film still, warm muted colors. Vertical 9:16 frame.
```

---

## Обновление: Дәурен — деловой человек, мягкие черты, вечно спешит (Nano Banana, новое лицо)

Старую картинку Дәурена НЕ прикрепляйте. Прикрепите портрет Зейнеп (сходство матери и сына) и Ләззат (чтобы смотрелись парой).

**Основной портрет:**
```
Photorealistic portrait of a 38-year-old Kazakh man, a successful businessman. He is the son of the elderly woman in the first attached image: same warm brown eyes and the same soft round face shape. Soft, kind facial features, gentle eyes, slightly full cheeks, clean-shaven, short neat black hair. Well-groomed and well-dressed: a tailored navy blazer over a white shirt with the top button open, an expensive wristwatch. He looks rushed and distracted: holding a smartphone, glancing at the screen, slightly tense brows, no time to stop. Background: the hallway of a luxurious modern apartment, soft winter daylight. He should look like a natural husband for the woman in the second attached image, the same social level and style. Cinematic film still, natural skin texture, warm muted colors, 85mm lens, shallow depth of field. Vertical 9:16 frame.
```

**Вариант «вечно спешит» (в движении):**
```
Same man, putting on a dark wool coat on the way out of the apartment, phone pressed between his ear and shoulder, car keys in hand, glancing at his wristwatch, hurried and preoccupied expression. Photorealistic cinematic film still, warm muted colors. Vertical 9:16 frame.
```
