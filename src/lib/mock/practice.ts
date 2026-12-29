import type { Result } from './attempt.ts';

/** The questions missed in a test, asked again one at a time. Nothing of it is scored or kept. */
export type Practice = {
  ids: string[];
  /** The question on screen, counted from 0. */
  index: number;
  /** The answer to it, or null before there is one. */
  answer: boolean | null;
};

/** The questions missed in a test that this page still has as they were asked, in that order. */
export function missedIds(r: Result, versions: Map<string, string>): string[] {
  return r.ids.filter((id, i) => !r.right[i] && versions.get(id) === r.versions[i]);
}

/** Null if there is nothing to practise. */
export function startPractice(ids: string[]): Practice | null {
  return ids.length ? { ids: [...ids], index: 0, answer: null } : null;
}

/** Answers the question on screen. Only the first answer counts, as the right one shows at once. */
export function answerPractice(p: Practice, value: boolean): Practice {
  return p.answer === null ? { ...p, answer: value } : p;
}

/** The next question, or null after the last. Ignored before an answer. */
export function nextPractice(p: Practice): Practice | null {
  if (p.answer === null) return p;
  return p.index + 1 < p.ids.length ? { ...p, index: p.index + 1, answer: null } : null;
}
