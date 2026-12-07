import voice from "./voice.json";

export const FPS = 30;
const GAP = 0.3; // pause between voice segments (s)
const CTA_TAIL = 2.0; // hold on the final call-to-action (s)

export type SceneKey = "hook" | "problem" | "schedule" | "service" | "benefit" | "cta";
type Word = { w: string; s: number; e: number };
type Seg = { key: SceneKey; text: string; duration: number; words: Word[] };

const segs = voice as Seg[];

export type Scene = Seg & { from: number; frames: number };
export const SCENES: Scene[] = [];
let cursor = 0;
for (const s of segs) {
  const len = s.duration + (s.key === "cta" ? CTA_TAIL : GAP);
  const from = Math.round(cursor * FPS);
  const to = Math.round((cursor + len) * FPS);
  SCENES.push({ ...s, from, frames: to - from });
  cursor += len;
}
export const TOTAL_FRAMES = Math.round(cursor * FPS);
export const scene = (k: SceneKey) => SCENES.find((s) => s.key === k)!;

/** Frame (relative to its scene) at which word #i of scene k starts. */
export const wf = (k: SceneKey, i: number) => Math.round(scene(k).words[i].s * FPS);

// ---------- Subtitles: groups of 2–3 words ----------
export type SubWord = { w: string; start: number; end: number };
export type SubGroup = { words: SubWord[]; start: number; end: number };
export const SUB_GROUPS: SubGroup[] = [];
for (const s of SCENES) {
  const ws: SubWord[] = s.words.map((w) => ({ w: w.w, start: s.from + w.s * FPS, end: s.from + w.e * FPS }));
  let i = 0;
  const groups: SubWord[][] = [];
  while (i < ws.length) {
    const left = ws.length - i;
    let n = 3;
    const len3 = ws.slice(i, i + 3).reduce((a, b) => a + b.w.length, 0);
    if (len3 > 17) n = 2;
    if (left === 4) n = 2; // avoid a lonely last word
    if (left <= 3 && !(left === 3 && len3 > 17)) n = left;
    n = Math.max(1, Math.min(n, left));
    groups.push(ws.slice(i, i + n));
    i += n;
  }
  groups.forEach((g, gi) => {
    const next = groups[gi + 1];
    const end = next ? next[0].start : Math.min(g[g.length - 1].end + 0.4 * FPS, s.from + s.frames);
    SUB_GROUPS.push({ words: g, start: Math.floor(g[0].start), end: Math.floor(end) });
  });
}
