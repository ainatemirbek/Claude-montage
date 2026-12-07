// Word timestamps of the chosen ElevenLabs take (Azhar, eleven_v3), seconds.
// Audio-direction tags ([softly] etc.) are already removed.
export type Word = {text: string; start: number; end: number};

export const WORDS: Word[] = [
	{text: 'Бұл', start: 0.147, end: 0.24},
	{text: 'орамалды', start: 0.28, end: 0.96},
	{text: 'анам', start: 1.067, end: 1.52},
	{text: 'күнде', start: 1.56, end: 1.92},
	{text: 'тағып', start: 1.973, end: 2.24},
	{text: 'жүрді…', start: 2.28, end: 3.68},
	{text: 'Мен', start: 3.72, end: 3.92},
	{text: 'оның', start: 3.96, end: 4.32},
	{text: 'не', start: 4.347, end: 4.4},
	{text: 'үшін', start: 4.48, end: 4.64},
	{text: 'сонша', start: 4.7, end: 5.04},
	{text: 'қастерлейтінін', start: 5.119, end: 5.84},
	{text: 'кейін', start: 6.08, end: 6.56},
	{text: 'ғана', start: 6.64, end: 6.88},
	{text: 'түсіндім.', start: 6.9, end: 8.16},
	{text: 'Бала', start: 8.2, end: 8.48},
	{text: 'кезімде', start: 8.52, end: 8.88},
	{text: 'ол', start: 8.96, end: 9.12},
	{text: 'маған', start: 9.173, end: 9.6},
	{text: 'ескі,', start: 9.72, end: 10.48},
	{text: 'түссіз', start: 10.52, end: 10.88},
	{text: 'көрінетін.', start: 10.92, end: 11.6},
	{text: 'Бірде', start: 11.96, end: 12.64},
	{text: 'мен', start: 12.68, end: 12.8},
	{text: 'оны', start: 12.88, end: 13.12},
	{text: 'сандыққа', start: 13.16, end: 13.707},
	{text: 'салып,', start: 13.72, end: 13.96},
	{text: 'ұмытып', start: 14.0, end: 14.24},
	{text: 'кеттім.', start: 14.28, end: 15.44},
	{text: 'Анам', start: 15.52, end: 15.84},
	{text: 'ештеңе', start: 15.88, end: 16.32},
	{text: 'демеді.', start: 16.38, end: 16.88},
	{text: 'Тек', start: 17.24, end: 17.84},
	{text: 'жымиып', start: 18.04, end: 18.64},
	{text: 'қойды.', start: 18.719, end: 19.04},
	{text: 'Жылдар', start: 20.633, end: 20.96},
	{text: 'өтті.', start: 21.04, end: 21.6},
	{text: 'Анам', start: 21.893, end: 22.56},
	{text: 'өмірден', start: 22.64, end: 23.12},
	{text: 'озды.', start: 23.173, end: 23.52},
	{text: 'Сандықты', start: 24.08, end: 25.04},
	{text: 'ашқанда,', start: 25.08, end: 25.6},
	{text: 'орамалдың', start: 25.64, end: 26.16},
	{text: 'ішінен', start: 26.2, end: 26.56},
	{text: 'бір', start: 26.6, end: 26.8},
	{text: 'хат', start: 26.84, end: 27.12},
	{text: 'түсті.', start: 27.16, end: 27.52},
	{text: '«Қызым', start: 29.183, end: 29.52},
	{text: 'бүгін', start: 29.84, end: 30.48},
	{text: 'қатты', start: 30.56, end: 30.88},
	{text: 'ауырды.', start: 30.92, end: 31.36},
	{text: 'Түні', start: 32.16, end: 32.4},
	{text: 'бойы', start: 32.64, end: 32.88},
	{text: 'ұйықтамадым.', start: 32.893, end: 34.12},
	{text: 'Құдайым,', start: 34.72, end: 35.68},
	{text: 'оның', start: 35.76, end: 36.08},
	{text: 'орнына', start: 36.107, end: 36.48},
	{text: 'мені', start: 36.544, end: 36.8},
	{text: 'ауырт.', start: 36.88, end: 37.36},
	{text: 'Тек', start: 37.8, end: 38.48},
	{text: 'балам', start: 38.54, end: 38.88},
	{text: 'аман', start: 38.92, end: 39.2},
	{text: 'болсын.»', start: 39.26, end: 39.68},
	{text: 'Сол', start: 41.352, end: 41.532},
	{text: 'түні', start: 41.612, end: 41.932},
	{text: 'анам', start: 42.039, end: 42.412},
	{text: 'осы', start: 42.492, end: 42.652},
	{text: 'орамалмен', start: 42.732, end: 43.612},
	{text: 'менің', start: 43.724, end: 44.305},
	{text: 'ыстық', start: 44.359, end: 44.732},
	{text: 'маңдайымды', start: 44.759, end: 45.292},
	{text: 'сүрткен', start: 45.332, end: 45.772},
	{text: 'екен.', start: 45.825, end: 46.172},
	{text: 'Енді', start: 46.732, end: 47.452},
	{text: 'бұл', start: 47.492, end: 47.692},
	{text: 'орамал —', start: 47.732, end: 48.572},
	{text: 'менің', start: 48.62, end: 49.092},
	{text: 'ең', start: 49.192, end: 49.412},
	{text: 'қымбат', start: 49.452, end: 49.772},
	{text: 'қазынам.', start: 49.932, end: 50.932},
	{text: 'Анаңды', start: 51.497, end: 51.857},
	{text: 'бүгін', start: 51.897, end: 52.177},
	{text: 'құшақта.', start: 52.257, end: 53.097},
	{text: 'Сақтап', start: 53.277, end: 53.857},
	{text: 'қой.', start: 53.937, end: 54.097},
	{text: 'Досыңа', start: 54.457, end: 55.137},
	{text: 'жібер.', start: 55.177, end: 55.617},
];

export type Chunk = {words: Word[]; start: number; end: number};

const ends = (w: Word) => /[.,…»—!?]$/.test(w.text);

// 2–3 words per line, breaking after punctuation.
export const CHUNKS: Chunk[] = (() => {
	const out: Word[][] = [];
	let cur: Word[] = [];
	WORDS.forEach((w, i) => {
		cur.push(w);
		const next = WORDS[i + 1];
		const long = cur.map((c) => c.text).join(' ').length;
		const breakHere =
			!next ||
			cur.length === 3 ||
			(ends(w) && cur.length >= 1 && !(cur.length === 1 && w.text.length < 5)) ||
			(cur.length === 2 && long + next.text.length > 19);
		if (breakHere) {
			out.push(cur);
			cur = [];
		}
	});
	// merge single short leftovers into neighbours where it keeps ≤3 words
	return out.map((ws, i) => {
		const nextStart = out[i + 1]?.[0].start ?? ws[ws.length - 1].end + 1.2;
		const end = Math.min(nextStart - 0.02, ws[ws.length - 1].end + 0.7);
		return {words: ws, start: ws[0].start - 0.08, end};
	});
})();
