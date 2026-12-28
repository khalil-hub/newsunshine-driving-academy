import { topics, type TopicId } from '../../data/mock/topics.ts';

/** How long one test lasts. */
export const minutes = 30;
/** The number of correct answers needed to pass. */
export const passMark = 45;

const limit = minutes * 60 * 1000;
const maxStudy = 3;

export type Attempt = {
  /** When the test began, in milliseconds since 1970. */
  startedAt: number;
  /** The questions' ids, in the order asked. */
  ids: string[];
  /** One per question; null is unanswered. */
  answers: (boolean | null)[];
  /** One per question: marked to check later. */
  later: boolean[];
  /** The question on screen, counted from 0. */
  index: number;
};

export type Result = {
  /** When the attempt began, which tells one attempt's result from another's. */
  at: number;
  score: number;
  total: number;
  /** The questions asked, so that a retake can leave them out. */
  ids: string[];
  /** The answers scored, so that another tab reviews these and not older ones. */
  answers: (boolean | null)[];
  topics: Partial<Record<TopicId, { right: number; total: number }>>;
};

export function startAttempt(ids: string[], now: number): Attempt {
  return {
    startedAt: now,
    ids: [...ids],
    answers: ids.map(() => null),
    later: ids.map(() => false),
    index: 0,
  };
}

/** Answers the question on screen, replacing any earlier answer. */
export function setAnswer(a: Attempt, value: boolean): Attempt {
  return { ...a, answers: a.answers.map((old, i) => (i === a.index ? value : old)) };
}

/** Marks the question on screen to check later, or takes the mark off. */
export function toggleLater(a: Attempt): Attempt {
  return { ...a, later: a.later.map((old, i) => (i === a.index ? !old : old)) };
}

/** Moves to a question, keeping within the test. */
export function goTo(a: Attempt, index: number): Attempt {
  const whole = Math.trunc(index) || 0;
  return { ...a, index: Math.min(Math.max(whole, 0), a.ids.length - 1) };
}

/** The time left, never more than the test lasts, even if the device's clock went backwards. */
export function remainingMs(a: Attempt, now: number): number {
  return Math.min(Math.max(a.startedAt + limit - now, 0), limit);
}

/** Scores the attempt. An unanswered question counts as wrong. */
export function grade(a: Attempt, key: Map<string, { answer: boolean; topic: TopicId }>): Result {
  const result: Result = {
    at: a.startedAt,
    score: 0,
    total: a.ids.length,
    ids: [...a.ids],
    answers: [...a.answers],
    topics: {},
  };
  a.ids.forEach((id, i) => {
    const question = key.get(id);
    if (!question) return;
    const tally = (result.topics[question.topic] ??= { right: 0, total: 0 });
    tally.total += 1;
    if (a.answers[i] === question.answer) {
      tally.right += 1;
      result.score += 1;
    }
  });
  return result;
}

/** Up to three topics scored below 90%, the weakest first. */
export function studyFirst(r: Result): TopicId[] {
  return topics
    .flatMap(({ id }) => {
      const tally = r.topics[id];
      // In whole numbers, so that exactly 90% is never counted as below it.
      return tally && tally.right * 10 < tally.total * 9
        ? [{ id, share: tally.right / tally.total }]
        : [];
    })
    .sort((x, y) => x.share - y.share)
    .slice(0, maxStudy)
    .map((t) => t.id);
}
