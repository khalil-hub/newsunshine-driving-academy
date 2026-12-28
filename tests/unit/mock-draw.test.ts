import { expect, test } from 'vitest';
import { topics, type MockQuestion } from '../../src/data/mock/topics';
import { drawTest } from '../../src/lib/mock/draw';

const pool = (times: number): MockQuestion[] => topics.flatMap((t) =>
  Array.from({ length: t.perTest * times }, (_, i) => ({
    id: `${t.id}-${i}`,
    topic: t.id,
    answer: true,
    basis: [{ source: 'act' as const, article: '1' }],
    statement: { en: 'Statement', ja: '問題文' },
    explanation: { en: 'Explanation', ja: '解説' },
  })));

/** A small seeded generator (mulberry32), so a draw can be repeated. */
function seeded(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const topicOf = (id: string) => id.slice(0, id.lastIndexOf('-'));

test('draws 50 different questions, the per-test number from each topic', () => {
  const ids = drawTest(pool(3), [], seeded(1));
  expect(ids).toHaveLength(50);
  expect(new Set(ids).size).toBe(50);
  for (const t of topics)
    expect(ids.filter((id) => topicOf(id) === t.id), t.id).toHaveLength(t.perTest);
});

test('leaves out the previous questions where enough others exist', () => {
  const first = drawTest(pool(2), [], seeded(1));
  const second = drawTest(pool(2), first, seeded(2));
  expect(second).toHaveLength(50);
  expect(second.filter((id) => first.includes(id))).toEqual([]);
});

test('repeats previous questions when there are no others', () => {
  const first = drawTest(pool(1), [], seeded(1));
  expect(drawTest(pool(1), first, seeded(2))).toHaveLength(50);
});

test('the same random numbers give the same draw', () => {
  expect(drawTest(pool(3), [], seeded(7))).toEqual(drawTest(pool(3), [], seeded(7)));
  expect(drawTest(pool(3), [], seeded(8))).not.toEqual(drawTest(pool(3), [], seeded(7)));
});

test('topics are mixed, not in blocks', () => {
  const order = drawTest(pool(2), [], seeded(1)).map(topicOf);
  const blocks = order.filter((t, i) => t !== order[i - 1]).length;
  expect(blocks).toBeGreaterThan(topics.length * 2);
});
