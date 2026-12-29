import { expect, test } from 'vitest';
import { basisText, basisUrl } from '../../src/data/mock/basis';
import { topics, type MockQuestion } from '../../src/data/mock/topics';
import { approved, askedVersion, fingerprint, isReady, type Approvals } from '../../src/lib/mock/pool';

const question: MockQuestion = {
  id: 'q1',
  topic: 'pedestrians',
  answer: true,
  basis: [{ source: 'act', article: '38', paragraph: 1 }],
  statement: { en: 'Statement', ja: '問題文' },
  explanation: { en: 'Explanation', ja: '解説' },
};

const approve = (q: MockQuestion): Approvals =>
  ({ [q.id]: { fingerprint: fingerprint(q), at: '2026-12-28T00:00:00Z' } });

test('every topic has a name in both languages', () => {
  for (const t of topics) {
    expect(t.name.en, t.id).toBeTruthy();
    expect(t.name.ja, t.id).toBeTruthy();
  }
});

test('the per-test numbers add up to 50', () => {
  expect(topics.reduce((n, t) => n + t.perTest, 0)).toBe(50);
});

test('keeps a question whose approval matches its text', () => {
  expect(approved([question], approve(question))).toEqual([question]);
});

test('drops a question with no approval', () => {
  expect(approved([question], {})).toEqual([]);
});

const changes: [string, Partial<MockQuestion>][] = [
  ['answer', { answer: false }],
  ['topic', { topic: 'speed' }],
  ['basis source', { basis: [{ source: 'order', article: '38', paragraph: 1 }] }],
  ['basis article', { basis: [{ source: 'act', article: '38-2', paragraph: 1 }] }],
  ['basis paragraph', { basis: [{ source: 'act', article: '38', paragraph: 2 }] }],
  ['basis item', { basis: [{ source: 'act', article: '38', paragraph: 1, item: '330' }] }],
  ['English statement', { statement: { ...question.statement, en: 'Other' } }],
  ['Japanese statement', { statement: { ...question.statement, ja: '別' } }],
  ['English explanation', { explanation: { ...question.explanation, en: 'Other' } }],
  ['Japanese explanation', { explanation: { ...question.explanation, ja: '別' } }],
];

test.each(changes)('drops a question after its %s changes', (_, change) => {
  expect(approved([{ ...question, ...change }], approve(question))).toEqual([]);
});

test('key order in the source does not change the fingerprint', () => {
  const reordered: MockQuestion = {
    explanation: { ja: '解説', en: 'Explanation' },
    statement: { ja: '問題文', en: 'Statement' },
    basis: [{ paragraph: 1, article: '38', source: 'act' }],
    answer: true,
    topic: 'pedestrians',
    id: 'q1',
  };
  expect(fingerprint(reordered)).toBe(fingerprint(question));
  expect(fingerprint(question)).toMatch(/^[0-9a-f]{64}$/);
});

test('the fingerprint of a question stays the same from one version of this code to the next', () => {
  // A new value here means that every approval given so far is lost.
  expect(fingerprint(question)).toBe('b62ab5e0f3cf858309647e9091e8e50f4ec81415d82d39a907d43b58ee8eb4c1');
});

test.each(['statement', 'explanation'] as const)('invisible line-break marks in the %s do not count', (part) => {
  const withText = (en: string, ja: string) => fingerprint({ ...question, [part]: { en, ja } });
  const plain = withText('60 km/h', '時速60キロ');
  expect(withText('60\u2060 km/h', '時速\u206060キロ')).toBe(plain);
  expect(withText('60 \u200bkm/h', '\u2060時速60\u200bキロ\u2060')).toBe(plain);
  // Everything else does, however small, other spaces included.
  for (const [en, ja] of [
    ['60  km/h', '時速60キロ'], ['60\u00a0km/h', '時速60キロ'], ['60 km/h.', '時速60キロ'],
    ['60 km/h', '時速6０キロ'], ['60 km/h', '時速60キロ。'], ['60 km/h', '時速\u200d60キロ'],
  ] as const) expect(withText(en, ja), `${en} ${ja}`).not.toBe(plain);
});

const poolWithout = (short?: string): MockQuestion[] => topics.flatMap((t) =>
  Array.from({ length: t.perTest * 2 - (t.id === short ? 1 : 0) },
    (_, i) => ({ ...question, id: `${t.id}-${i}`, topic: t.id })));

test('ready at exactly twice the per-test number in every topic', () => {
  expect(isReady(poolWithout())).toBe(true);
});

test.each(topics.map((t) => t.id))('not ready with one question fewer in %s', (id) => {
  expect(isReady(poolWithout(id))).toBe(false);
});

test('names the law and article in each language', () => {
  const b = { source: 'act', article: '38', paragraph: 1 } as const;
  expect(basisText(b, 'en')).toBe('Road Traffic Act Art. 38(1)');
  expect(basisText(b, 'ja')).toBe('道路交通法 第\u206038条第1項');
});

test('names branch articles and guide sections', () => {
  expect(basisText({ source: 'act', article: '71-4' }, 'en')).toBe('Road Traffic Act Art. 71-4');
  expect(basisText({ source: 'act', article: '71-4' }, 'ja')).toBe('道路交通法 第\u206071条の4');
  expect(basisText({ source: 'guide', article: '5-3' }, 'en')).toBe('Rules of the Road Ch. 5, Sec. 3');
  expect(basisText({ source: 'guide', article: '5-3' }, 'ja')).toBe('交通の方法に関する教則 第\u20605章第3節');
});

test('names the item of a guide section', () => {
  const b = { source: 'guide', article: '1-2', paragraph: 1 } as const;
  expect(basisText(b, 'en')).toBe('Rules of the Road Ch. 1, Sec. 2, item 1');
  expect(basisText(b, 'ja')).toBe('交通の方法に関する教則 第\u20601章第2節の項目1');
});

test('names a table of the signs order, with or without an item', () => {
  const b = { source: 'signs', article: 'table-1', item: '327-4-2' } as const;
  expect(basisText(b, 'en')).toBe('Order on Road Signs Table 1, No. 327-4-2');
  expect(basisText(b, 'ja'))
    .toBe('道路標識、区画線及び道路\u2060標示に関する命令 別表\u2060第一（327の4の2）');
  expect(basisText({ source: 'signs', article: 'table-5' }, 'en')).toBe('Order on Road Signs Table 5');
  expect(basisText({ source: 'signs', article: 'table-5' }, 'ja'))
    .toBe('道路標識、区画線及び道路\u2060標示に関する命令 別表\u2060第五');
});

test('links to the official text', () => {
  expect(basisUrl({ source: 'act', article: '38', paragraph: 2 }))
    .toBe('https://laws.e-gov.go.jp/law/335AC0000000105#Mp-At_38-Pr_2');
  expect(basisUrl({ source: 'order', article: '11' }))
    .toBe('https://laws.e-gov.go.jp/law/335CO0000000270#Mp-At_11');
  expect(basisUrl({ source: 'signs', article: '3-2' }))
    .toBe('https://laws.e-gov.go.jp/law/335M50004002003#Mp-At_3_2');
  expect(basisUrl({ source: 'signs', article: 'table-1', item: '330' }))
    .toBe('https://laws.e-gov.go.jp/law/335M50004002003#Mpat_1');
  expect(basisUrl({ source: 'guide', article: '5-3' }))
    .toBe('https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf');
});

test('the version of what a question asks follows its statement and answer, not the rest', () => {
  const version = askedVersion(question);
  expect(version).toMatch(/^[0-9a-f]{16}$/);
  for (const [name, change] of changes)
    if (/answer|statement/.test(name)) expect(askedVersion({ ...question, ...change }), name).not.toBe(version);
    else expect(askedVersion({ ...question, ...change }), name).toBe(version);
  const marked = { en: 'State\u200bment', ja: '問\u2060題文' };
  expect(askedVersion({ ...question, statement: marked })).toBe(version);
});
