import { expect, test } from 'vitest';
import type { Result } from '../../src/lib/mock/attempt';
import { answerPractice, isOver, missedIds, nextPractice, startPractice } from '../../src/lib/mock/practice';

const result: Result = {
  at: 1, score: 1, total: 4, ids: ['a', 'b', 'c', 'd'], answers: [false, true, null, true],
  right: [false, true, false, false], versions: ['1', '1', '1', '1'], corrected: [false, false, false, false], topics: {},
};

test('practises what was missed or left out, as long as the page still has the same question', () => {
  const versions = new Map([['a', '1'], ['b', '1'], ['c', '1'], ['d', '1']]);
  expect(missedIds(result, versions)).toEqual(['a', 'c', 'd']);
  versions.set('a', '2').delete('d');
  expect(missedIds(result, versions)).toEqual(['c']);
});

test('asks one at a time, takes the first answer, and counts what is still missed', () => {
  const start = startPractice(['a', 'c'])!;
  expect(start).toEqual({ ids: ['a', 'c'], index: 0, answer: null, missed: [] });
  expect(nextPractice(start)).toEqual(start);
  const answered = answerPractice(start, false, false);
  expect(answered.missed).toEqual(['a']);
  expect(answerPractice(answered, true, true)).toEqual(answered);
  const second = nextPractice(answered);
  expect(second).toEqual({ ids: ['a', 'c'], index: 1, answer: null, missed: ['a'] });
  expect(isOver(second)).toBe(false);
  const end = nextPractice(answerPractice(second, true, true));
  expect(isOver(end)).toBe(true);
  expect(end.missed).toEqual(['a']);
  // Again with those only.
  expect(startPractice(end.missed)!.ids).toEqual(['a']);
});

test('there is nothing to practise without mistakes, and the result stays as it was', () => {
  expect(startPractice([])).toBeNull();
  const before = structuredClone(result);
  answerPractice(startPractice(missedIds(result, new Map([['a', '1']])))!, true, false);
  expect(result).toEqual(before);
});
