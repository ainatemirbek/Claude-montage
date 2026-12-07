// Word timings from the ElevenLabs generation (seconds).
export type Word = {text: string; start: number; end: number};

export const WORDS: Word[] = [
  {text: 'Тоқта!', start: 0.069, end: 0.72},
  {text: 'Табалдырықтан', start: 0.773, end: 1.28},
  {text: 'амандаспа!', start: 1.36, end: 2.24},
  {text: 'Қонақ', start: 2.28, end: 2.56},
  {text: 'келді.', start: 2.64, end: 3.28},
  {text: 'Есік', start: 3.36, end: 3.6},
  {text: 'ашылды.', start: 3.68, end: 4.32},
  {text: 'Ол', start: 4.36, end: 4.48},
  {text: 'табалдырықтың', start: 4.56, end: 5.12},
  {text: 'үстінен', start: 5.16, end: 5.52},
  {text: 'қол', start: 5.56, end: 5.76},
  {text: 'созды.', start: 5.8, end: 6.48},
  {text: 'Бірақ', start: 6.56, end: 6.88},
  {text: 'апа', start: 6.96, end: 7.2},
  {text: 'бірден', start: 7.24, end: 7.52},
  {text: 'тоқтатты.', start: 7.56, end: 8.4},
  {text: 'Себебі', start: 8.48, end: 8.88},
  {text: 'қазақ', start: 9.2, end: 9.52},
  {text: 'үшін', start: 9.56, end: 9.76},
  {text: 'табалдырық –', start: 9.813, end: 10.347},
  {text: 'үйдің', start: 10.373, end: 10.64},
  {text: 'шекарасы.', start: 10.72, end: 11.6},
  {text: 'Шекарада', start: 11.64, end: 12.053},
  {text: 'амандассаң,', start: 12.107, end: 12.88},
  {text: 'араздасып', start: 12.92, end: 13.44},
  {text: 'қаласыңдар', start: 13.48, end: 13.92},
  {text: 'деген', start: 13.947, end: 14.16},
  {text: 'ырым', start: 14.24, end: 14.48},
  {text: 'бар.', start: 14.56, end: 14.96},
  {text: 'Ал', start: 15.04, end: 15.2},
  {text: 'дұрысы', start: 15.28, end: 15.52},
  {text: 'қалай?', start: 15.56, end: 16.16},
  {text: 'Қонақты', start: 16.2, end: 16.64},
  {text: 'үйге', start: 16.68, end: 16.88},
  {text: 'кіргіз', start: 16.96, end: 17.36},
  {text: 'немесе', start: 17.44, end: 17.76},
  {text: 'өзің', start: 17.84, end: 18.08},
  {text: 'далаға', start: 18.16, end: 18.4},
  {text: 'шық.', start: 18.44, end: 18.96},
  {text: 'Содан', start: 19.013, end: 19.2},
  {text: 'кейін', start: 19.28, end: 19.52},
  {text: 'бір', start: 19.54, end: 19.6},
  {text: 'жақта', start: 19.68, end: 20},
  {text: 'тұрып,', start: 20.04, end: 20.32},
  {text: 'қол', start: 20.4, end: 20.64},
  {text: 'беріп', start: 20.68, end: 20.84},
  {text: 'амандас.', start: 20.88, end: 21.68},
  {text: 'Сонда', start: 21.733, end: 22},
  {text: 'сыйластық', start: 22.053, end: 22.56},
  {text: 'та,', start: 22.64, end: 22.88},
  {text: 'бірлік', start: 22.907, end: 23.2},
  {text: 'те', start: 23.24, end: 23.28},
  {text: 'сақталады.', start: 23.36, end: 24.24},
  {text: 'Бұл', start: 24.267, end: 24.4},
  {text: 'видеоны', start: 24.453, end: 24.72},
  {text: 'сақтап', start: 24.8, end: 25.12},
  {text: 'қой,', start: 25.16, end: 25.52},
  {text: 'досыңа', start: 25.573, end: 25.84},
  {text: 'жібер!', start: 25.92, end: 26.48},
];

// Subtitle chunks: number of words per line (2–3 words, hook words stand alone).
const CHUNK_SIZES = [1, 2, 2, 2, 3, 2, 2, 2, 3, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2, 3, 3, 3, 3, 2, 2, 2];

export type Chunk = {words: Word[]; start: number; end: number};

export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let i = 0;
  for (const n of CHUNK_SIZES) {
    const words = WORDS.slice(i, i + n);
    i += n;
    out.push({words, start: words[0].start, end: words[words.length - 1].end});
  }
  if (i !== WORDS.length) throw new Error(`chunk sizes cover ${i} of ${WORDS.length} words`);
  return out;
})();

export const FPS = 30;
export const TOTAL_SEC = 28.5;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS);
export const VOICE_OFFSET = 0.0;
