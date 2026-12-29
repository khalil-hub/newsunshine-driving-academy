/** Which five scenes a drive meets, which of its two questions each asks, and what the visitor has met. */
import type { Question } from '../data/questions';

type Asked = Pick<Question, 'id' | 'scene' | 'answer'>;

/** What is kept between drives, in the visitor's browser only. */
export type Log = {
  /** The question asked in each scene of the last drive, in order. */
  last: string[];
  /** Every question answered right so far, and every scene met. */
  right: string[];
  met: string[];
};

export const emptyLog: Log = { last: [], right: [], met: [] };
export const perDrive = 5;

const shuffled = <T>(items: T[], random: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** The scene's other question. Its answer is the opposite. */
export const otherOf = <T extends Asked>(pool: T[], q: T): T =>
  pool.find((other) => other.scene === q.scene && other.id !== q.id)!;

/**
 * The next drive. The first meets the first five scenes in their own order. Each later one meets every
 * scene that the last one left out, and two of the last five, which now ask their other question. Two or
 * three of the five answers are True.
 */
export function drawDrive<T extends Asked>(pool: T[], log: Log, random: () => number = Math.random): T[] {
  const scenes = [...new Set(pool.map((q) => q.scene))];
  const last = pool.filter((q) => log.last.includes(q.id));
  const before = new Set(last.map((q) => q.scene));
  const rested = scenes.filter((s) => !before.has(s));
  const fresh = last.length === perDrive ? rested : scenes.slice(0, perDrive);
  const back = last.length === perDrive
    ? shuffled(last, random).slice(0, perDrive - rested.length).map((q) => otherOf(pool, q))
    : [];

  // Every way to pick one question for each fresh scene, in a random order.
  let ways: T[][] = [[]];
  for (const scene of fresh)
    ways = ways.flatMap((way) => pool.filter((q) => q.scene === scene).map((q) => [...way, q]));
  const trues = (way: T[]) => [...way, ...back].filter((q) => q.answer).length;
  const news = (way: T[]) => way.filter((q) => !log.right.includes(q.id)).length;
  const picked = shuffled(ways.filter((way) => trues(way) === 2 || trues(way) === 3), random)
    .sort((a, b) => news(b) - news(a))[0]!;
  if (back.length === 0) return picked;
  // It starts with something that the last drive did not have.
  const [first, ...others] = shuffled(picked, random);
  return [first!, ...shuffled([...others, ...back], random)];
}

/** The log once this question has been answered. */
export function logged(log: Log, drive: Asked[], q: Asked, right: boolean): Log {
  const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);
  return {
    last: drive.map(({ id }) => id),
    met: add(log.met, q.scene),
    right: right ? add(log.right, q.id) : log.right,
  };
}

/** The first log with everything that the other one has met and answered right. */
export const joined = (log: Log, other: Log): Log => ({
  last: log.last,
  met: [...new Set([...log.met, ...other.met])],
  right: [...new Set([...log.right, ...other.right])],
});

/** The scenes whose two questions have both been answered right. */
export const mastered = (pool: Asked[], log: Log): string[] =>
  log.met.filter((scene) => pool.filter((q) => q.scene === scene).every((q) => log.right.includes(q.id)));

/** The drive as one character for each question, its place in the pool in base 36. */
export const packDrive = (pool: Asked[], drive: Asked[]): string =>
  drive.map(({ id }) => pool.findIndex((q) => q.id === id).toString(36)).join('');

/** The drive from its packed text, or null if it is not one: five questions from five scenes. */
export function unpackDrive<T extends Asked>(pool: T[], text: string): T[] | null {
  const drive = [...text].map((char) => pool[parseInt(char, 36)]);
  if (drive.length !== perDrive || drive.some((q) => !q)) return null;
  return new Set(drive.map((q) => q!.scene)).size === perDrive ? (drive as T[]) : null;
}

const key = 'drive-left-japan.met';

/** What the browser has kept, or an empty log: with no storage, everything works for this visit only. */
export function readLog(pool: Asked[]): Log {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof stored !== 'object' || stored === null) return emptyLog;
    const list = (name: keyof Log, known: string[]) => {
      const value: unknown = (stored as Record<string, unknown>)[name];
      return Array.isArray(value) ? known.filter((item) => value.includes(item)) : [];
    };
    const ids = pool.map((q) => q.id);
    return { last: list('last', ids), right: list('right', ids), met: list('met', [...new Set(pool.map((q) => q.scene))]) };
  } catch {
    return emptyLog;
  }
}

export function keepLog(log: Log): void {
  try {
    localStorage.setItem(key, JSON.stringify(log));
  } catch {
    // The browser refuses. It lasts until the page is closed.
  }
}
