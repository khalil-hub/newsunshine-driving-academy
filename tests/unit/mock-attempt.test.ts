import { describe, expect, test } from 'vitest';
import { topics, type TopicId } from '../../src/data/mock/topics';
import {
  goTo, grade, minutes, passMark, remainingMs, setAnswer, startAttempt, studyFirst, toggleLater,
  type Result,
} from '../../src/lib/mock/attempt';

const full = 30 * 60 * 1000;
const ids = Array.from({ length: 50 }, (_, i) => `q${i}`);
const key = new Map(ids.map((id, i) => [
  id,
  { answer: i % 2 === 0, topic: (i < 8 ? 'signs' : 'signals') as TopicId },
]));

/** An attempt with the first `right` questions answered correctly and the rest wrongly. */
function answered(right: number) {
  let a = startAttempt(ids, 1000);
  ids.forEach((id, i) => {
    const correct = key.get(id)!.answer;
    a = setAnswer(goTo(a, i), i < right ? correct : !correct);
  });
  return a;
}

const result = (shares: Partial<Record<TopicId, [number, number]>>): Result => ({
  at: 0,
  score: 0,
  total: 50,
  ids,
  answers: ids.map(() => null),
  topics: Object.fromEntries(
    Object.entries(shares).map(([id, [right, total]]) => [id, { right, total }]),
  ),
});

test('the test lasts 30 minutes and 45 passes', () => {
  expect(minutes).toBe(30);
  expect(passMark).toBe(45);
});

test('a new attempt has nothing answered or marked and starts at the first question', () => {
  const given = ['a', 'b'];
  const a = startAttempt(given, 1000);
  expect(a).toEqual({
    startedAt: 1000, ids: ['a', 'b'], answers: [null, null], later: [false, false], index: 0,
  });
  expect(a.ids).not.toBe(given);
});

test('an answer can be changed, and the earlier attempt is left as it was', () => {
  const start = startAttempt(['a', 'b'], 0);
  const first = setAnswer(goTo(start, 1), true);
  const second = setAnswer(first, false);
  expect(first.answers).toEqual([null, true]);
  expect(second.answers).toEqual([null, false]);
  expect(start.answers).toEqual([null, null]);
  expect(start.index).toBe(0);
});

test('the mark for later toggles on the current question only', () => {
  const start = goTo(startAttempt(['a', 'b'], 0), 1);
  const marked = toggleLater(start);
  expect(marked.later).toEqual([false, true]);
  expect(toggleLater(marked).later).toEqual([false, false]);
  expect(start.later).toEqual([false, false]);
});

test('moving is kept inside the test', () => {
  const a = startAttempt(['a', 'b', 'c'], 0);
  expect(goTo(a, 2).index).toBe(2);
  expect(goTo(a, -1).index).toBe(0);
  expect(goTo(a, 3).index).toBe(2);
  expect(goTo(a, Number.NaN).index).toBe(0);
});

describe('remainingMs', () => {
  const a = startAttempt(['a'], 1_000_000);

  test('counts down from the start time', () => {
    expect(remainingMs(a, 1_000_000)).toBe(full);
    expect(remainingMs(a, 1_060_000)).toBe(full - 60_000);
  });

  test('is never more than 30:00 when the clock went backwards', () => {
    expect(remainingMs(a, 0)).toBe(full);
  });

  test('is 0 at the end and long after it', () => {
    expect(remainingMs(a, 1_000_000 + full)).toBe(0);
    expect(remainingMs(a, 1_000_000 + full * 100)).toBe(0);
  });
});

describe('grade', () => {
  test('45 passes and 44 does not', () => {
    expect(grade(answered(45), key).score).toBeGreaterThanOrEqual(passMark);
    expect(grade(answered(44), key).score).toBeLessThan(passMark);
  });

  test('gives the total and each topic, dated by the start of the attempt', () => {
    expect(grade(answered(45), key)).toEqual({
      at: 1000,
      score: 45,
      total: 50,
      ids,
      answers: answered(45).answers,
      topics: { signs: { right: 8, total: 8 }, signals: { right: 37, total: 42 } },
    });
  });

  test('keeps the ids asked, as a copy, for a retake to leave out', () => {
    const a = answered(45);
    const r = grade(a, key);
    expect(r.ids).toEqual(ids);
    expect(r.ids).not.toBe(a.ids);
  });

  test('counts an unanswered question as wrong, whichever its answer is', () => {
    const r = grade(startAttempt(ids, 0), key);
    expect(r.score).toBe(0);
    expect(r.total).toBe(50);
  });
});

describe('studyFirst', () => {
  test('is empty at full marks', () => {
    const shares = Object.fromEntries(topics.map((t) => [t.id, [t.perTest, t.perTest]]));
    expect(studyFirst(result(shares))).toEqual([]);
  });

  test('leaves out a topic at 90% and keeps one just below', () => {
    expect(studyFirst(result({ signs: [9, 10], lanes: [8, 9] }))).toEqual(['lanes']);
  });

  test('lists the weakest first, ties in the order of the topics, at most 3', () => {
    const r = result({
      duties: [0, 3], stopping: [3, 6], signs: [4, 8], lanes: [5, 6], speed: [4, 5],
    });
    expect(studyFirst(r)).toEqual(['duties', 'signs', 'stopping']);
  });
});
