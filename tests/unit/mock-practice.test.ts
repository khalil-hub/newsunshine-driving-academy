import { expect, test } from 'vitest';
import type { Result } from '../../src/lib/mock/attempt';
import { answerPractice, missedIds, nextPractice, startPractice } from '../../src/lib/mock/practice';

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

test('asks one at a time, takes the first answer, and ends after the last', () => {
  const start = startPractice(['a', 'c'])!;
  expect(start).toEqual({ ids: ['a', 'c'], index: 0, answer: null });
  expect(nextPractice(start)).toEqual(start);
  const answered = answerPractice(start, false);
  expect(answerPractice(answered, true)).toEqual(answered);
  const second = nextPractice(answered)!;
  expect(second).toEqual({ ids: ['a', 'c'], index: 1, answer: null });
  expect(nextPractice(answerPractice(second, true))).toBeNull();
});

test('there is nothing to practise without mistakes, and the result stays as it was', () => {
  expect(startPractice([])).toBeNull();
  const before = structuredClone(result);
  answerPractice(startPractice(missedIds(result, new Map([['a', '1']])))!, true);
  expect(result).toEqual(before);
});
