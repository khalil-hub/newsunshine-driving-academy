import { expect, test } from 'vitest';
import {
  answer, isLast, missed, next, pack, pickSide, playAgain, retry, score, startGame, unpack, type Game,
} from '../../src/lib/quiz';

const items = [
  { id: 'a', answer: false },
  { id: 'b', answer: false },
  { id: 'c', answer: true },
  { id: 'd', answer: false },
  { id: 'e', answer: false },
];
const ids = items.map((q) => q.id);

/** Plays the run on screen to its end with these answers. */
const play = (g: Game, values: boolean[]) => values.reduce((s, v) => next(answer(s, v)), g);
const begin = () => pickSide(startGame(items), 'left');

test('the warm-up lets only the left through, and the right costs nothing', () => {
  const start = startGame(items);
  expect(start).toEqual({ phase: 'side', run: ids, index: 0, answers: {} });
  expect(pickSide(start, 'right')).toEqual(start);
  expect(pickSide(pickSide(start, 'right'), 'left')).toEqual({ ...start, phase: 'question' });
});

test('a side is ignored once the questions have begun, and an answer before', () => {
  expect(answer(startGame(items), true)).toEqual(startGame(items));
  const answered = answer(begin(), true);
  expect(pickSide(answered, 'left')).toEqual(answered);
});

test('a second answer to the same question is ignored', () => {
  const once = answer(begin(), true);
  expect(answer(once, false)).toEqual(once);
});

test('next does nothing before an answer', () => {
  expect(next(begin())).toEqual(begin());
  expect(next(startGame(items))).toEqual(startGame(items));
});

test('an answer shows feedback, and next moves on by one question', () => {
  const answered = answer(begin(), true);
  expect(answered).toEqual({ phase: 'feedback', run: ids, index: 0, answers: { a: true } });
  expect(next(answered)).toEqual({ phase: 'question', run: ids, index: 1, answers: { a: true } });
});

test('runs to done and scores', () => {
  const g = play(begin(), [false, true, true, false, true]);
  expect(g.phase).toBe('done');
  expect(score(g, items)).toBe(3);
  expect(missed(g, items).map((q) => q.id)).toEqual(['b', 'e']);
  expect(answer(g, false)).toEqual(g);
  expect(next(g)).toEqual(g);
});

test('a retry asks only the missed questions and keeps the right answers', () => {
  const done = play(begin(), [false, true, true, false, true]);
  const again = retry(done, items);
  expect(again).toEqual({ phase: 'question', run: ['b', 'e'], index: 0, answers: { a: false, c: true, d: false } });
  expect(isLast(again)).toBe(false);
  const better = play(again, [false, true]);
  expect(better.phase).toBe('done');
  expect(score(better, items)).toBe(4);
  expect(retry(better, items).run).toEqual(['e']);
  expect(isLast(retry(better, items))).toBe(true);
  expect(score(play(retry(better, items), [false]), items)).toBe(5);
});

test('there is no retry in the middle of a run or without mistakes', () => {
  const middle = answer(begin(), true);
  expect(retry(middle, items)).toEqual(middle);
  const perfect = play(begin(), items.map((q) => q.answer));
  expect(retry(perfect, items)).toEqual(perfect);
});

test('playing again asks everything, without the warm-up', () => {
  expect(playAgain(items)).toEqual({ phase: 'question', run: ids, index: 0, answers: {} });
});

test('every state of the game survives packing', () => {
  const states: Game[] = [startGame(items)];
  let g = begin();
  for (const v of [true, true, true, false, false]) states.push(g, (g = answer(g, v)), (g = next(g)));
  g = retry(g, items);
  for (const v of [true, false]) states.push(g, (g = answer(g, v)), (g = next(g)));
  for (const state of states) expect(unpack(pack(state, items), items)).toEqual(state);
});

test('a packed text that no play leads to is refused', () => {
  for (const text of [
    '', 'x', '1-0-01234', '4-0-01234-xxxxx', '1-5-01234-xxxxx', '1-0-01239-xxxxx', '1-0-00123-xxxxx', '1-0-43210-xxxxx',
    '1-0-01234-xxxx', '1-0-01234-txxxx', '1-2-01234-txxxx', '2-0-01234-xxxxx', '3-4-01234-ttttx', '3-0-01234-ttttt',
    '0-0-01-xxttt', '1-0-14-xxttx', '1-0-01234-xxxxx#',
  ]) expect(unpack(text, items), text).toBeNull();
});
