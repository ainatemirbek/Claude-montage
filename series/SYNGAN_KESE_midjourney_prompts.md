# «СЫНҒАН КЕСЕ» — промпты для Midjourney (персонажи)

Стиль: мультяшная 3D-карикатура. Крупные головы, большие выразительные глаза, подвижные брови,
мягкий объёмный свет. Мимика читается даже на маленьком экране телефона.
Промпты на английском: Midjourney понимает его лучше всего.

---

## 0. Как добиться, чтобы персонажи не «плыли» от кадра к кадру

1. **Сначала сделайте один стиль-кадр** (промпт 0 ниже). Выберите лучший вариант и скопируйте его ссылку.
   Во всех следующих промптах добавляйте `--sref ССЫЛКА` — так стиль будет одинаковым.
2. **Для каждого персонажа сделайте лист персонажа** (анфас + профиль + полный рост) и лист эмоций.
3. **В сценах ссылайтесь на лицо персонажа:**
   - в V7: `--oref ССЫЛКА_НА_ПЕРСОНАЖА --ow 100` (Omni Reference);
   - в V6: `--cref ССЫЛКА_НА_ПЕРСОНАЖА --cw 100`.
4. Сохраните удачный `--seed` и используйте его повторно.
5. Форматы: листы персонажей `--ar 16:9`, кадры для сериала `--ar 9:16`.

**Общий «хвост» стиля** (добавляйте в конец каждого промпта):
```
stylized 3D animated feature film style, caricature proportions, oversized head, big expressive eyes, highly expressive eyebrows and mouth, soft subsurface skin shading, warm cinematic lighting, clean background, high detail, --v 7 --style raw
```

---

## 0. Стиль-кадр (опорный)
```
a cozy Kazakh apartment kitchen, an elderly Kazakh grandmother in a white headscarf and a young Kazakh woman sitting at a low dastarkhan table with tea bowls, warm evening light, stylized 3D animated feature film style, caricature proportions, oversized heads, big expressive eyes, exaggerated facial expressions, soft subsurface skin shading, cinematic composition --ar 9:16 --v 7 --style raw
```

---

## 1. Зейнеп апа, 72 — ене

**Лист персонажа**
```
character turnaround sheet of a 72-year-old Kazakh grandmother, small and slightly hunched, kind round face with deep smile wrinkles, warm brown tired eyes, soft drooping cheeks, thin gray hair under a white Kazakh headscarf (jaulyq) tied at the back, dark navy velvet kamzol vest with gold ornament trim over a long floral dress, small gold earrings, slightly trembling thin hands, front view, side view, three-quarter view, full body, neutral pose, white background, stylized 3D animated feature film style, caricature proportions, oversized head, big expressive eyes, highly expressive eyebrows, soft subsurface skin shading --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression sheet of the same 72-year-old Kazakh grandmother in a white headscarf, 6 expressions in a grid: gentle loving smile, guilty apologetic look with lowered eyes, quiet tears holding back, hopeful waiting looking out of a window, heartbroken realization, peaceful tired smile, close-up portraits, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

**Руки (крупный план для сцен с пиалой)**
```
close-up of elderly wrinkled trembling hands of a Kazakh grandmother holding a white porcelain tea bowl (kese) with blue Kazakh ornament, tea spilling slightly, dark navy velvet sleeve, warm kitchen light, stylized 3D animated film style, soft shading, shallow depth of field --ar 9:16 --v 7 --style raw
```

---

## 2. Ләззат, 33 — келін

**Лист персонажа**
```
character turnaround sheet of a 33-year-old Kazakh woman, housewife, pretty but visibly tired face, sharp expressive eyebrows, dark almond-shaped eyes with slight dark circles, black hair in a messy bun with loose strands, slim, wearing a comfortable beige home cardigan over a gray t-shirt and dark home trousers, house slippers, front view, side view, three-quarter view, full body, white background, stylized 3D animated feature film style, caricature proportions, oversized head, big expressive eyes, highly expressive eyebrows and mouth, soft subsurface skin shading --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression sheet of the same 33-year-old Kazakh woman with a messy black bun, 6 expressions in a grid: irritated eye roll, shouting in anger, exhausted crying, pale nauseous covering mouth with hand, cold indifferent stare, shocked guilty tears, close-up portraits, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

---

## 3. Дәурен, 37 — ұлы

**Лист персонажа**
```
character turnaround sheet of a 37-year-old Kazakh man, office worker, kind but weak and tired face, soft round cheeks, slightly sad dark eyes, short black hair, light stubble, average build with a small belly, wearing a white shirt with rolled sleeves, loosened dark tie, dark trousers, a winter coat over his arm, front view, side view, three-quarter view, full body, white background, stylized 3D animated feature film style, caricature proportions, oversized head, big expressive eyes, highly expressive eyebrows and mouth, soft subsurface skin shading --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression sheet of the same 37-year-old Kazakh man with short black hair and stubble, 6 expressions in a grid: tired forced smile, avoiding eye contact with guilt, frustrated arguing, frozen in shock, desperate panic, sobbing on his knees, close-up portraits, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

---

## 4. Әлішер, 6 — немересі

**Лист персонажа**
```
character turnaround sheet of a 6-year-old Kazakh boy, round chubby face, very big shiny dark eyes, rosy cheeks, short black hair with a cowlick, small gap in front teeth, wearing blue pajamas with little stars, socks, holding a shoebox, front view, side view, three-quarter view, full body, white background, stylized 3D animated feature film style, caricature proportions, oversized head, huge expressive eyes, highly expressive eyebrows and mouth, soft subsurface skin shading --ar 16:9 --v 7 --style raw
```

**Лист эмоций**
```
facial expression sheet of the same 6-year-old Kazakh boy with a cowlick and big dark eyes, 6 expressions in a grid: happy giggling, scared hiding, lip trembling about to cry, crying loudly, serious innocent look, determined, close-up portraits, white background, stylized 3D animated feature film style, caricature proportions, huge expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

---

## 5. Второстепенные персонажи

**Медбике (медсестра в доме престарелых)**
```
character sheet of a 45-year-old Kazakh nurse, kind tired face, light blue medical uniform, white cardigan, hair in a tight bun, holding a folded notebook letter, front view and three-quarter view, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

**Молодая Зейнеп (флешбэк, 1990-е)**
```
character sheet of a 35-year-old Kazakh woman in the 1990s, gentle warm smile, kind brown eyes, black hair in a low bun with a light floral headscarf, simple 1990s home dress with an apron, front view and three-quarter view, white background, slightly faded warm vintage colors, stylized 3D animated feature film style, caricature proportions, big expressive eyes --ar 16:9 --v 7 --style raw
```

**Маленький Дәурен (флешбэк)**
```
character sheet of a 3-year-old Kazakh toddler boy in the 1990s, chubby cheeks, big dark eyes, messy black hair, knitted sweater, spilled milk on his shirt, giggling, front view and three-quarter view, white background, slightly faded warm vintage colors, stylized 3D animated feature film style, caricature proportions, huge expressive eyes --ar 16:9 --v 7 --style raw
```

---

## 6. Эпилог «30 жылдан кейін»

**Дәурен, 67**
```
character sheet of a 67-year-old Kazakh man, the same face as the 37-year-old Daulen but aged, gray thinning hair, deep wrinkles, sad guilty eyes, trembling hands, wearing a brown knitted vest over a checked shirt, front view, side view, three-quarter view, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```
*(добавьте `--oref` со ссылкой на молодого Дәурена, чтобы лицо узнавалось)*

**Әлішер, 36**
```
character sheet of a 36-year-old Kazakh man, the same boy Alisher grown up, calm serious face, the same big dark eyes and cowlick in short black hair, neat beard, wearing a dark green sweater, front view, side view, three-quarter view, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```
*(добавьте `--oref` со ссылкой на маленького Әлішера)*

**Жена Әлішера, 33**
```
character sheet of a 33-year-old modern Kazakh woman, stylish, straight black hair to the shoulders, slightly impatient expression, wearing a cream sweater, front view and three-quarter view, white background, stylized 3D animated feature film style, caricature proportions, big expressive eyes, highly expressive eyebrows and mouth --ar 16:9 --v 7 --style raw
```

---

## 7. Предмет: синяя пиала
```
product turnaround of a single white porcelain Kazakh tea bowl (kese) with a hand-painted blue Kazakh ornament (oyu) around the rim, a small chip on the edge, front view, top view, side view; second version: the same bowl broken and glued back together by a child, crooked cracks with visible yellowish glue drips, white background, stylized 3D animated film style, soft shading --ar 16:9 --v 7 --style raw
```

---

## Подсказки
- Если мимика слабая, добавьте: `exaggerated facial expression, cartoon acting, emotion clearly readable`.
- Если лицо слишком «кукольное», уберите `oversized head` и уменьшите `--stylize` (например, `--s 100`).
- Если лица выглядят не по-казахски, добавьте: `Central Asian Kazakh facial features`.
- Слова на вывеске («ҚАРТТАР ҮЙІ») Midjourney пишет с ошибками. Добавьте текст потом в монтаже.
