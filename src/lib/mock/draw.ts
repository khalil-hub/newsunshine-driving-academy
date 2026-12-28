import { topics, type MockQuestion } from '../../data/mock/topics.ts';

/** Fisher-Yates, on a copy. */
function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * The ids of one test, in the order asked: each topic's number drawn at random, using the previous
 * test's questions only where the others run out.
 */
export function drawTest(
  pool: Pick<MockQuestion, 'id' | 'topic'>[],
  previous: string[],
  random: () => number = Math.random,
): string[] {
  const seen = new Set(previous);
  const drawn = topics.flatMap((t) => {
    const ids = pool.filter((q) => q.topic === t.id).map((q) => q.id);
    const fresh = shuffle(ids.filter((id) => !seen.has(id)), random);
    const old = shuffle(ids.filter((id) => seen.has(id)), random);
    return [...fresh, ...old].slice(0, t.perTest);
  });
  return shuffle(drawn, random);
}
