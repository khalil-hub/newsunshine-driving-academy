import { expect, test } from 'vitest';
import { passRates } from '../../src/data/facts';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales } from '../../src/i18n';

const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]);

const texts = (o: object): string[] => Object.values(o).flatMap((v) =>
  v && typeof v === 'object' ? texts(v) : [String(v)]);

const placeholders = (o: object) =>
  texts(o).map((t) => (t.match(/\{\w+\}/g) ?? []).sort());

test('every language has the same keys and no empty text', () => {
  for (const l of locales) {
    expect(keys(getCopy(l)), l).toEqual(keys(getCopy('en')));
    expect(JSON.stringify(getCopy(l)), l).not.toContain('""');
  }
});

test('every language uses the same placeholders', () => {
  for (const l of locales) expect(placeholders(getCopy(l)), l).toEqual(placeholders(getCopy('en')));
});

test('five questions with the approved answers', () => {
  expect(questions.map((q) => q.answer)).toEqual([false, false, true, false, false]);
  for (const q of questions) for (const l of locales)
    for (const f of [q.statement, q.explanation, q.basis]) expect(f[l]).toBeTruthy();
});

test('percentages match the raw counts', () => {
  for (const r of Object.values(passRates))
    expect(Math.round(r.passed / r.attempts * 1000) / 10).toBe(r.after);
});

test('paths stay in the chosen language', () => {
  expect(localePath('en')).toBe('/');
  expect(localePath('ja')).toBe('/ja/');
  expect(localePath('en', 'privacy/')).toBe('/privacy/');
  expect(localePath('ja', '/privacy/')).toBe('/ja/privacy/');
});
