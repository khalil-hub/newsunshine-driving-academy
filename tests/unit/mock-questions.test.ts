import { expect, test } from 'vitest';
import { mockQuestions } from '../../src/data/mock/questions/index';
import { topics } from '../../src/data/mock/topics';
import { questions } from '../../src/data/questions';
import { locales } from '../../src/i18n';

/** Drafted topics. An empty topic is allowed until every batch has been written. */
const drafted = topics.filter((t) => mockQuestions.some((q) => q.topic === t.id));

test('three drafts for every question of a test', () => {
  for (const t of drafted)
    expect(mockQuestions.filter((q) => q.topic === t.id), t.id).toHaveLength(t.perTest * 3);
});

test('40 to 60% of each topic is true', () => {
  for (const t of drafted) {
    const answers = mockQuestions.filter((q) => q.topic === t.id).map((q) => q.answer);
    const share = answers.filter(Boolean).length / answers.length;
    expect(share, t.id).toBeGreaterThanOrEqual(0.4);
    expect(share, t.id).toBeLessThanOrEqual(0.6);
  }
});

test('every id is used once, here and on the landing page', () => {
  const ids = [...mockQuestions, ...questions].map((q) => q.id);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

test('every question has all its texts and a basis', () => {
  for (const q of mockQuestions) {
    expect(q.basis.length, q.id).toBeGreaterThan(0);
    for (const l of locales) for (const f of [q.statement, q.explanation])
      expect(f[l].trim(), q.id).not.toBe('');
  }
});

test('no two statements are the same', () => {
  for (const l of locales) {
    // The invisible line-break marks do not make a statement different.
    const all = [...mockQuestions, ...questions]
      .map((q) => q.statement[l].replace(/[\u2060\u200b]/g, '').toLowerCase());
    expect(all.filter((s, i) => all.indexOf(s) !== i), l).toEqual([]);
  }
});
