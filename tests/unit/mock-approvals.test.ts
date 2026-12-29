import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { exportReview, landingFingerprint, reviewQuestions } from '../../scripts/export-review';
import { counts, parseDecisions, summary, toApprovals, type Decision } from '../../scripts/import-approvals';
import { mockQuestions } from '../../src/data/mock/questions/index';
import { topics } from '../../src/data/mock/topics';
import { questions as landingQuestions } from '../../src/data/questions';
import { fingerprint, needed } from '../../src/lib/mock/pool';

const [first, second] = mockQuestions;
const at = '2026-12-28T01:02:03.000Z';
const decide = (q: { fingerprint: string }, change: Partial<Decision> = {}): Decision =>
  ({ fingerprint: q.fingerprint, decision: 'approve', note: 'PRIVATE NOTE', by: 'u_private', at, ...change });
const current = { fingerprint: fingerprint(first!) };

test('keeps an approval of the current text, without who gave it or the note', () => {
  expect(toApprovals({ [first!.id]: decide(current) }, mockQuestions))
    .toEqual({ [first!.id]: { fingerprint: fingerprint(first!), at } });
});

test('drops an approval of older text', () => {
  expect(toApprovals({ [first!.id]: decide({ fingerprint: 'old' }) }, mockQuestions)).toEqual({});
});

test.each(['fix', 'reject'] as const)('drops the decision "%s"', (decision) => {
  expect(toApprovals({ [first!.id]: decide(current, { decision }) }, mockQuestions)).toEqual({});
});

test('writes approvals in the order of the questions', () => {
  const decisions = {
    [second!.id]: decide({ fingerprint: fingerprint(second!) }),
    [first!.id]: decide(current),
  };
  expect(Object.keys(toApprovals(decisions, mockQuestions))).toEqual([first!.id, second!.id]);
});

test('ignores decisions on landing page questions and on unknown ids', () => {
  const landing = reviewQuestions().questions.find((q) => q.topic === 'landing')!;
  expect(toApprovals({ [landing.id]: decide(landing), nobody: decide(current) }, mockQuestions)).toEqual({});
});

const line = (id: string, data: unknown) => JSON.stringify({ id, data, version: 1, updatedAt: at });

test('reads decisions as a JSON list, and as the database tool prints them', () => {
  const decision = decide(current);
  const expected = { [first!.id]: decision };
  expect(parseDecisions(`[${line(first!.id, decision)}]`)).toEqual(expected);
  expect(parseDecisions([
    '{"count":1,"nextCursor":null}', '<untrusted-document-1>', line(first!.id, decision),
    '</untrusted-document-1>', 'A reminder.',
  ].join('\n'))).toEqual(expected);
});

test('refuses a list that is not whole, so that no approval is lost unseen', () => {
  const doc = line(first!.id, decide(current));
  expect(() => parseDecisions(`{"count":1,"nextCursor":"abc"}\n${doc}`)).toThrow(/more pages/);
  expect(() => parseDecisions(`{"count":2}\n${doc}`)).toThrow(/2 decisions/);
  expect(() => parseDecisions('[]')).toThrow(/No decisions/);
});

test('reads the lines of the real database tool', () => {
  const decision = decide(current);
  const real = (id: string) => JSON.stringify({
    notice: 'Written by others.', data: decision, id, updatedAt: at, version: 3,
  });
  expect(parseDecisions(`${JSON.stringify({ notice: 'x', count: 2, nextCursor: null })}\n${
    real(first!.id)}\n${real(second!.id)}`)).toEqual({ [first!.id]: decision, [second!.id]: decision });
  expect(parseDecisions(`${real(first!.id)}\n`)).toEqual({ [first!.id]: decision });
});

test('refuses an entry without an id, and an id that is there twice', () => {
  const doc = line(first!.id, decide(current));
  for (const entry of ['{}', '"x"', JSON.stringify({ id: 7, data: decide(current) })])
    expect(() => parseDecisions(`[${doc},${entry}]`)).toThrow(/no id/);
  expect(() => parseDecisions(`[${doc},${doc}]`)).toThrow(/twice/);
});

test('refuses a decision it cannot read', () => {
  for (const change of [{ at: 'Aya Tanaka' }, { decision: 'yes' }, { fingerprint: 1 }])
    expect(() => parseDecisions(`[${line('x', { ...decide(current), ...change })}]`)).toThrow(/x/);
});

test('the summary lists fixes, rejections and outdated approvals, and landing page questions too', () => {
  const landing = reviewQuestions().questions.find((q) => q.topic === 'landing')!;
  const lines = summary({
    [first!.id]: decide(current, { decision: 'fix', note: 'Wrong\u001b[2J sign' }),
    [second!.id]: decide({ fingerprint: 'old' }),
    [landing.id]: decide(landing, { decision: 'reject', note: '' }),
  });
  expect(lines).toContain(`Needs a fix: ${first!.id}: Wrong[2J sign`);
  expect(lines).toContain(`Checked before its text changed: ${second!.id} (approve)`);
  expect(lines).toContain(`Rejected: ${landing.id}`);
});

test('the counts tell how many mock and landing page questions are approved as they are now', () => {
  const [landing, other] = reviewQuestions().questions.filter((q) => q.topic === 'landing');
  const n = { mock: mockQuestions.length, landing: landingQuestions.length };
  expect(counts({
    [first!.id]: decide(current),
    [second!.id]: decide({ fingerprint: 'old' }),
    [landing!.id]: decide(landing!),
    [other!.id]: decide({ fingerprint: 'old' }),
  })).toEqual([
    `1 of ${n.mock} mock questions approved`,
    `1 of ${n.landing} landing page questions approved`,
  ]);
  expect(counts({ [landing!.id]: decide(landing!, { decision: 'fix' }) })[1])
    .toBe(`0 of ${n.landing} landing page questions approved`);
});

const review = reviewQuestions();

test('the review holds every question, with landing page questions last', () => {
  expect(review.topics.map((t) => t.id)).toEqual([...topics.map((t) => t.id), 'landing']);
  expect(review.topics.map((t) => t.needed)).toEqual([...topics.map(needed), null]);
  expect(review.questions).toHaveLength(mockQuestions.length + landingQuestions.length);
  for (const q of mockQuestions)
    expect(review.questions.find((r) => r.id === q.id)?.fingerprint, q.id).toBe(fingerprint(q));
});

test('every question has its own id that can name a document, and a link to the official text', () => {
  expect(new Set(review.questions.map((q) => q.id)).size).toBe(review.questions.length);
  for (const q of review.questions) {
    expect(q.id).toMatch(/^[a-z0-9-]+$/);
    expect(q.id.startsWith('landing-')).toBe(q.topic === 'landing');
    expect(q.basis.length, q.id).toBeGreaterThan(0);
    for (const b of q.basis) expect(b.url, q.id).toMatch(/^https:\/\//);
  }
});

test('the fingerprint of a landing page question follows everything a founder reads', () => {
  const q = landingQuestions[0]!;
  const other = { en: 'x', ja: 'x' };
  for (const change of [{ answer: !q.answer }, { basis: other }, { statement: other }, { explanation: other }])
    expect(landingFingerprint({ ...q, ...change })).not.toBe(landingFingerprint(q));
});

test('invisible line-break marks in a landing page question do not count', () => {
  const bare = (t: { en: string; ja: string }) => ({ en: t.en, ja: t.ja.replace(/[\u2060\u200b]/g, '') });
  for (const q of landingQuestions)
    expect(landingFingerprint({
      ...q, basis: bare(q.basis), statement: bare(q.statement), explanation: bare(q.explanation),
    }), q.id).toBe(landingFingerprint(q));
});

const folder = mkdtempSync(join(tmpdir(), 'review-'));
afterAll(() => rmSync(folder, { recursive: true }));

test('the export writes the page and its questions, and nothing else', () => {
  exportReview(join(folder, 'new'));
  expect(readdirSync(join(folder, 'new')).sort()).toEqual(['index.html', 'questions.json']);
  expect(JSON.parse(readFileSync(join(folder, 'new/questions.json'), 'utf8'))).toEqual(review);
});
