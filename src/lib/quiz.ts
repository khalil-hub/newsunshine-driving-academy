export type QuizState = {
  /** The question on screen, counted from 0. */
  index: number;
  /** The visitor's answers so far, in question order. */
  answers: boolean[];
  phase: 'question' | 'feedback' | 'done';
};

export function startQuiz(): QuizState {
  return { index: 0, answers: [], phase: 'question' };
}

/** Records an answer. Ignored unless a question is waiting for one. */
export function answer(s: QuizState, value: boolean): QuizState {
  if (s.phase !== 'question') return s;
  return { ...s, answers: [...s.answers, value], phase: 'feedback' };
}

/** Moves on from the feedback to the next of `total` questions, or to the end. */
export function next(s: QuizState, total: number): QuizState {
  if (s.phase !== 'feedback') return s;
  if (s.index + 1 >= total) return { ...s, phase: 'done' };
  return { ...s, index: s.index + 1, phase: 'question' };
}

/** How many answers match the key. */
export function score(s: QuizState, key: boolean[]): number {
  return s.answers.filter((value, i) => value === key[i]).length;
}
