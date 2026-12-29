import { afterEach, describe, expect, test, vi } from 'vitest';
import { setAnswer, startAttempt, type Result } from '../../src/lib/mock/attempt';
import {
  addResult, clearSaved, hasSaved, loadAttempt, loadResults, openStore, parseAttempt, saveAttempt, type Store,
} from '../../src/lib/mock/storage';

const attemptKey = 'drive-left-japan.mock.attempt';
const resultsKey = 'drive-left-japan.mock.results';

function memory(initial: Record<string, string> = {}): Store & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const refuse = () => {
  throw new Error('refused');
};
const broken: Store = { getItem: refuse, setItem: refuse, removeItem: refuse };

const known = new Set(['a', 'b']);
const attempt = setAnswer(startAttempt(['a', 'b'], 1000), true);
const result = (at: number): Result => ({
  at, score: 1, total: 2, ids: ['a', 'b'], answers: [true, null], topics: { signs: { right: 1, total: 2 } },
});

afterEach(() => vi.unstubAllGlobals());

describe('openStore', () => {
  test('gives the browser storage and leaves nothing in it', () => {
    const store = memory();
    const write = vi.spyOn(store, 'setItem');
    vi.stubGlobal('localStorage', store);
    expect(openStore()).toBe(store);
    expect(write).toHaveBeenCalled();
    expect(store.data.size).toBe(0);
  });

  test('is null when writing is refused', () => {
    vi.stubGlobal('localStorage', { ...memory(), setItem: refuse });
    expect(openStore()).toBeNull();
  });

  test('is null without storage', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(openStore()).toBeNull();
  });

  test('is null when reading the property itself throws', () => {
    vi.stubGlobal('localStorage', undefined);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: refuse });
    expect(openStore()).toBeNull();
  });
});

describe('the attempt', () => {
  test('is saved and loaded again', () => {
    const s = memory();
    expect(saveAttempt(s, attempt)).toBe(true);
    expect(s.data.has(attemptKey)).toBe(true);
    expect(loadAttempt(s, known)).toEqual(attempt);
  });

  test('is removed by saving null', () => {
    const s = memory();
    saveAttempt(s, attempt);
    expect(saveAttempt(s, null)).toBe(true);
    expect(s.data.size).toBe(0);
    expect(loadAttempt(s, known)).toBeNull();
  });

  test('with an unknown question is outdated', () => {
    const s = memory();
    saveAttempt(s, attempt);
    expect(loadAttempt(s, new Set(['a']))).toBe('outdated');
  });

  const damaged: [string, unknown][] = [
    ['not an object', 5],
    ['null', null],
    ['a list', []],
    ['another shape', { theme: 'dark' }],
    ['a missing start', { ...attempt, startedAt: undefined }],
    ['a start that is text', { ...attempt, startedAt: '1000' }],
    ['no questions', { ...attempt, ids: [], answers: [], later: [] }],
    ['a question asked twice', { ...attempt, ids: ['a', 'a'] }],
    ['ids that are not text', { ...attempt, ids: [1, 2] }],
    ['too few answers', { ...attempt, answers: [true] }],
    ['an answer that is text', { ...attempt, answers: ['true', null] }],
    ['too many marks', { ...attempt, later: [false, false, false] }],
    ['a mark that is a number', { ...attempt, later: [0, 0] }],
    ['an index past the end', { ...attempt, index: 2 }],
    ['a negative index', { ...attempt, index: -1 }],
    ['a fractional index', { ...attempt, index: 0.5 }],
  ];

  test.each(damaged)('loads as null with %s', (_, value) => {
    const s = memory({ [attemptKey]: JSON.stringify(value) });
    expect(loadAttempt(s, known)).toBeNull();
  });

  test('loads as null when it is not JSON or the number is not finite', () => {
    expect(loadAttempt(memory({ [attemptKey]: '{oops' }), known)).toBeNull();
    const endless = JSON.stringify(attempt).replace('"startedAt":1000', '"startedAt":1e999');
    expect(loadAttempt(memory({ [attemptKey]: endless }), known)).toBeNull();
  });

  test('can be read from stored text, as a storage event gives it', () => {
    expect(parseAttempt(JSON.stringify(attempt), known)).toEqual(attempt);
    expect(parseAttempt(JSON.stringify(attempt), new Set(['a']))).toBe('outdated');
    expect(parseAttempt(null, known)).toBeNull();
    expect(parseAttempt('{oops', known)).toBeNull();
  });

  test('is null or false with a store that throws', () => {
    expect(loadAttempt(broken, known)).toBeNull();
    expect(saveAttempt(broken, attempt)).toBe(false);
    expect(saveAttempt(broken, null)).toBe(false);
  });
});

describe('the results', () => {
  test('are kept newest first, and an 11th pushes out the oldest', () => {
    const s = memory();
    for (let at = 1; at <= 11; at++) expect(addResult(s, result(at))).toBe(true);
    expect(loadResults(s).map((r) => r.at)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
    expect(s.data.has(resultsKey)).toBe(true);
  });

  test('are read as 10 at most, however many are stored', () => {
    const many = Array.from({ length: 12 }, (_, i) => result(12 - i));
    const s = memory({ [resultsKey]: JSON.stringify(many) });
    expect(loadResults(s)).toEqual(many.slice(0, 10));
  });

  test('keep the good entries and drop the malformed ones', () => {
    const bad = [
      null,
      7,
      { ...result(1), at: 'today' },
      { ...result(1), score: 3 },
      { ...result(1), total: null },
      { ...result(1), topics: [] },
      { ...result(1), ids: undefined },
      { ...result(1), ids: 'ab' },
      { ...result(1), ids: ['a', 2] },
      { ...result(1), ids: ['a'] },
      { ...result(1), answers: undefined },
      { ...result(1), answers: [true] },
      { ...result(1), answers: ['true', null] },
      { ...result(1), topics: { cooking: { right: 1, total: 2 } } },
      { ...result(1), topics: { signs: { right: 3, total: 2 } } },
      { ...result(1), topics: { signs: null } },
    ];
    const s = memory({ [resultsKey]: JSON.stringify([result(2), ...bad, result(1)]) });
    expect(loadResults(s)).toEqual([result(2), result(1)]);
  });

  test('keep a result whose questions are no longer on the site', () => {
    const gone = { ...result(1), ids: ['removed', 'also-removed'] };
    expect(loadResults(memory({ [resultsKey]: JSON.stringify([gone]) }))).toEqual([gone]);
  });

  test('take one entry per attempt, keeping the first one stored', () => {
    const s = memory();
    addResult(s, result(1));
    addResult(s, result(2));
    expect(addResult(s, { ...result(1), score: 2 })).toBe(true);
    expect(loadResults(s)).toEqual([result(2), result(1)]);
  });

  test('are empty when the stored data is not a list', () => {
    expect(loadResults(memory())).toEqual([]);
    expect(loadResults(memory({ [resultsKey]: '{}' }))).toEqual([]);
    expect(loadResults(memory({ [resultsKey]: 'oops' }))).toEqual([]);
  });

  test('are empty or not added with a store that throws', () => {
    expect(loadResults(broken)).toEqual([]);
    expect(addResult(broken, result(1))).toBe(false);
  });
});

describe('clearing', () => {
  test('knows whether anything is saved, even if it is damaged', () => {
    expect(hasSaved(memory({ other: 'mine' }))).toBe(false);
    expect(hasSaved(memory({ [attemptKey]: '{' }))).toBe(true);
    expect(hasSaved(memory({ [resultsKey]: '{' }))).toBe(true);
  });

  test('empties both keys and nothing else', () => {
    const store = memory({ [attemptKey]: '{}', [resultsKey]: '[]', other: 'mine' });
    expect(clearSaved(store)).toBe(true);
    expect([...store.data]).toEqual([['other', 'mine']]);
  });

  test('says so if the browser refuses', () => {
    expect(clearSaved(broken)).toBe(false);
  });
});
