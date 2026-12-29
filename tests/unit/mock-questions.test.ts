import { expect, test } from 'vitest';
import { mockQuestions } from '../../src/data/mock/questions/index';
import { topics } from '../../src/data/mock/topics';
import { questions } from '../../src/data/questions';
import { locales } from '../../src/i18n';
import { needed } from '../../src/lib/mock/pool';

test('every topic has at least twice the questions that one test uses', () => {
  for (const t of topics)
    expect(mockQuestions.filter((q) => q.topic === t.id).length, t.id).toBeGreaterThanOrEqual(needed(t));
});

test('40 to 60% of each topic is true', () => {
  for (const t of topics) {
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
