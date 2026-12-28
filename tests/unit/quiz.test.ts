import { expect, test } from 'vitest';
import { answer, next, score, startQuiz } from '../../src/lib/quiz';

test('a second answer to the same question is ignored', () => {
  const once = answer(startQuiz(), true);
  expect(answer(once, false)).toEqual(once);
});

test('next does nothing before an answer', () => {
  expect(next(startQuiz(), 5)).toEqual(startQuiz());
});

test('an answer shows feedback, and next moves on by one question', () => {
  const answered = answer(startQuiz(), true);
  expect(answered).toEqual({ index: 0, answers: [true], phase: 'feedback' });
  expect(next(answered, 5)).toEqual({ index: 1, answers: [true], phase: 'question' });
});

test('runs to done and scores', () => {
  let s = startQuiz();
  for (const v of [false, true, true, false, true]) s = next(answer(s, v), 5);
  expect(s.phase).toBe('done');
  expect(score(s, [false, false, true, false, false])).toBe(3);
});

test('nothing changes once the quiz is done', () => {
  const done = next(answer(startQuiz(), true), 1);
  expect(answer(done, false)).toEqual(done);
  expect(next(done, 1)).toEqual(done);
});
