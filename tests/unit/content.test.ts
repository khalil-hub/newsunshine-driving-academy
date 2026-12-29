import { expect, test } from 'vitest';
import { passRates } from '../../src/data/facts';
import { questions, sceneIds } from '../../src/data/questions';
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

test('every scene has a true and a false question, and the first five false ones keep their answers', () => {
  for (const id of sceneIds)
    expect(questions.filter((q) => q.scene === id).map((q) => q.answer).sort()).toEqual([false, true]);
  expect(questions.filter((_, i) => i < 10 && i % 2 === 0).map((q) => q.answer)).toEqual([false, false, true, false, false]);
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

test('the game has something met on the road in every scene', () => {
  for (const l of locales) expect(Object.keys(getCopy(l).game.found), l).toEqual([...sceneIds]);
});

test('no text gives a number of the written test itself: they come from facts.ts', () => {
  for (const l of locales) {
    const { faq, game, guess } = getCopy(l);
    const rates = Object.values(passRates).flatMap((r) => [r.before, r.after]);
    for (const text of [...texts(faq), ...texts(guess), game.realTest]) {
      for (const rate of rates) expect(text).not.toContain(String(rate));
      expect(text, l).not.toMatch(/\d\s?(%|questions)/);
    }
  }
});

test('the mock test is not among the features to come, and the privacy notice has a text for each state of the site', () => {
  for (const l of locales) {
    const { mock, privacy, soon } = getCopy(l);
    expect(soon.features).not.toContain(mock.start.heading);
    const [section, ...more] = privacy.sections.filter((s) => s.mockClosedBody);
    expect(more).toEqual([]);
    // Both say how much is kept. Only an open site has the button.
    for (const text of [section!.body, section!.mockClosedBody!]) expect(text).toContain('10');
    expect(section!.body).toContain(mock.start.clear.button);
    expect(section!.mockClosedBody).not.toContain(mock.start.clear.button);
  }
});
