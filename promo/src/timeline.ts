// Cuts are snapped to the 126 BPM music grid.
export const FPS = 30;
export const BEAT = (60 / 126) * FPS; // 14.2857 frames

export type Scene = {
  clip: string;
  beats: number;
  lines: string[];        // caption lines (2nd line highlighted)
  step?: string;          // small step chip, e.g. "ШАГ 1"
  sfx?: "whoosh" | "stamp" | "pop" | "ding" | "hit";
  hook?: boolean;         // big centred title
};

export const SCENES: Scene[] = [
  { clip: "s01_car", beats: 4, lines: ["Пора менять", "масло?"], hook: true, sfx: "hit" },
  { clip: "s02_sign", beats: 5, lines: ["Приезжайте", "в OIL BOX"], sfx: "whoosh" },
  { clip: "s03_box", beats: 3, lines: ["Просторные", "боксы"], sfx: "whoosh" },
  { clip: "s04_oils", beats: 4, lines: ["Большой выбор", "масел"], sfx: "pop" },
  { clip: "s05_filters", beats: 3, lines: ["Фильтры", "в наличии"], sfx: "pop" },
  { clip: "s06_gun", beats: 6, lines: ["Снимаем", "поддон"], step: "ШАГ 1", sfx: "stamp" },
  { clip: "s07_pan", beats: 6, lines: ["Сливаем", "старое масло"], step: "ШАГ 2", sfx: "stamp" },
  { clip: "s08_valve", beats: 5, lines: ["Аккуратно", "и по регламенту"], sfx: "whoosh" },
  { clip: "s09_hose", beats: 4, lines: ["Откачиваем", "остатки"], step: "ШАГ 3", sfx: "stamp" },
  { clip: "s10_machine", beats: 5, lines: ["Профессиональное", "оборудование"], sfx: "whoosh" },
  { clip: "s11_pour", beats: 6, lines: ["Заливаем", "новое масло"], step: "ШАГ 4", sfx: "stamp" },
  { clip: "s12_pour2", beats: 4, lines: ["Двигатель", "и АКПП"], sfx: "pop" },
  { clip: "s13_cap", beats: 4, lines: ["Готово!", "Можно ехать"], sfx: "ding" },
];
export const END_BEATS = 10;

const f = (b: number) => Math.round(b * BEAT);
let acc = 0;
export const TIMED = SCENES.map((s) => {
  const from = f(acc);
  acc += s.beats;
  return { ...s, from, dur: f(acc) - from };
});
export const END_FROM = f(acc);
export const TOTAL_FRAMES = f(acc + END_BEATS);
