/** The rules of the home page's game: which side to drive on, then the questions, then the result. */

export type Side = 'left' | 'right';

/** A question as the rules see it. */
export type Item = { id: string; answer: boolean };

export type Game = {
  phase: 'side' | 'question' | 'feedback' | 'done';
  /** The ids of the questions in this run, in order: all of them, or only those missed before. */
  run: string[];
  /** The question on screen, counted from 0 within the run. */
  index: number;
  /** The latest answer to each question, by its id. A question to be asked again has none. */
  answers: Record<string, boolean>;
  /** 1 for the drive through every question, 2 for the first retry, and so on. */
  go: number;
  /** The score of the first go, once there is a second. */
  first: number | null;
};

export function startGame(items: Item[]): Game {
  return { phase: 'side', run: items.map((q) => q.id), index: 0, answers: {}, go: 1, first: null };
}

/** The warm-up. Only the left leads on; the right costs nothing and can be corrected. */
export function pickSide(g: Game, side: Side): Game {
  return g.phase === 'side' && side === 'left' ? { ...g, phase: 'question' } : g;
}

/** Records an answer to the question on screen. Ignored unless a question is waiting for one. */
export function answer(g: Game, value: boolean): Game {
  if (g.phase !== 'question') return g;
  return { ...g, answers: { ...g.answers, [g.run[g.index]!]: value }, phase: 'feedback' };
}

/** Moves on from the feedback to the next question of the run, or to the end. */
export function next(g: Game): Game {
  if (g.phase !== 'feedback') return g;
  if (isLast(g)) return { ...g, phase: 'done' };
  return { ...g, index: g.index + 1, phase: 'question' };
}

/** Whether the question on screen is the last of the run. */
export const isLast = (g: Game): boolean => g.index + 1 >= g.run.length;

/** The questions with a wrong answer or none. */
export function missed(g: Game, items: Item[]): Item[] {
  return items.filter((q) => g.answers[q.id] !== q.answer);
}

/** How many of all the questions are right, counting answers from earlier runs that still stand. */
export function score(g: Game, items: Item[]): number {
  return items.length - missed(g, items).length;
}

/** A run over only the questions missed. The right answers stand. Ignored if there is nothing to retry. */
export function retry(g: Game, items: Item[]): Game {
  const again = missed(g, items).map((q) => q.id);
  if (g.phase !== 'done' || again.length === 0) return g;
  const kept = Object.entries(g.answers).filter(([id]) => !again.includes(id));
  return {
    phase: 'question', run: again, index: 0, answers: Object.fromEntries(kept), go: g.go + 1, first: g.first ?? score(g, items),
  };
}

/** Every question again, without the warm-up. */
export function playAgain(items: Item[]): Game {
  return { ...startGame(items), phase: 'question' };
}

const phases = ['side', 'question', 'feedback', 'done'] as const;

/**
 * The game as a short text for the address of the page in the other language, so that switching does
 * not lose it: the phase, the place in the run, the run, one mark for each question, the go and the first score.
 */
export function pack(g: Game, items: Item[]): string {
  const run = g.run.map((id) => items.findIndex((q) => q.id === id)).join('');
  const marks = items.map((q) => (q.id in g.answers ? (g.answers[q.id] ? 't' : 'f') : 'x')).join('');
  return [phases.indexOf(g.phase), g.index, run, marks, g.go, g.first ?? 'x'].join('-');
}

/** The game from its packed text, or null if no play could have led to it. */
export function unpack(text: string, items: Item[]): Game | null {
  const parts = /^([0-3])-(\d)-(\d+)-([tfx]+)-([1-9]\d{0,3})-(\d|x)$/.exec(text);
  if (!parts) return null;
  const [, phaseText, indexText, runText, marks, goText, firstText] = parts as unknown as string[];
  const phase = phases[Number(phaseText)]!;
  const index = Number(indexText);
  const run = [...runText!].map(Number);
  const inOrder = run.every((n, i) => n < items.length && (i === 0 || n > run[i - 1]!));
  if (!inOrder || index >= run.length || marks!.length !== items.length) return null;
  // Answered: everything outside the run, and the run as far as it has come.
  const come = phase === 'done' ? run.length : phase === 'feedback' ? index + 1 : index;
  if (phase === 'done' && index !== run.length - 1) return null;
  const go = Number(goText);
  const first = firstText === 'x' ? null : Number(firstText);
  // Only the first go has no score before it, and it asks everything. What was right then still is.
  if (go === 1 ? first !== null || run.length !== items.length : first === null || first > items.length - run.length)
    return null;
  if (phase === 'side' && (index > 0 || go > 1)) return null;
  const fits = [...marks!].every((mark, n) => (mark !== 'x') === (!run.includes(n) || run.indexOf(n) < come));
  if (!fits) return null;
  return {
    phase,
    index,
    run: run.map((n) => items[n]!.id),
    answers: Object.fromEntries(items.flatMap((q, n) => (marks![n] === 'x' ? [] : [[q.id, marks![n] === 't']]))),
    go,
    first,
  };
}
