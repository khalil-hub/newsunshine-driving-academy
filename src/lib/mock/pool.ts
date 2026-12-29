// Uses node:crypto: for the build and scripts only, never for a browser script.
import { createHash } from 'node:crypto';
import { topics, type Basis, type MockQuestion } from '../../data/mock/topics.ts';
import type { Locale } from '../../i18n/types';

/** The founders' decisions, by question id. */
export type Approvals = Record<string, { fingerprint: string; at: string }>;

/**
 * What a fingerprint covers. The Record types name every field, so a field added to MockQuestion or
 * Basis is a type error here until it is included.
 */
const basisFields = (b: Basis): Record<keyof Basis, unknown> => ({
  source: b.source,
  article: b.article,
  paragraph: b.paragraph ?? null,
  item: b.item ?? null,
});
/**
 * Both texts without the marks that only steer line breaks (see src/data/questions.ts). Nobody sees
 * them, so a line-break fix does not undo an approval.
 */
export const textFields = (t: Record<Locale, string>): Record<Locale, string> => {
  const seen = (text: string) => text.replace(/[\u2060\u200b]/g, '');
  return { en: seen(t.en), ja: seen(t.ja) };
};
const questionFields = (q: MockQuestion): Record<Exclude<keyof MockQuestion, 'id'>, unknown> => ({
  topic: q.topic,
  answer: q.answer,
  basis: q.basis.map(basisFields),
  statement: textFields(q.statement),
  explanation: textFields(q.explanation),
});

/** A hash of every field but the id, read in a fixed order so that source key order is ignored. */
export function fingerprint(q: MockQuestion): string {
  return createHash('sha256').update(JSON.stringify(questionFields(q))).digest('hex');
}

/**
 * Tells one version of what a question asks from another: its statement in both languages, so that it
 * is the same on every page, and its answer. A stored test keeps it, to notice a question corrected
 * since. The explanation and the basis are left out, as a better one makes no answer wrong.
 */
export function askedVersion(q: MockQuestion): string {
  return createHash('sha256').update(JSON.stringify([q.answer, textFields(q.statement)])).digest('hex').slice(0, 16);
}

/** The questions whose approval was given to their current text. */
export function approved(qs: MockQuestion[], a: Approvals): MockQuestion[] {
  return qs.filter((q) => a[q.id]?.fingerprint === fingerprint(q));
}

/** How many approved questions a topic needs before the test can open: twice its per-test number. */
export const needed = (topic: { perTest: number }): number => topic.perTest * 2;

/** Whether every topic has enough approved questions to open the test. */
export function isReady(pool: MockQuestion[]): boolean {
  return topics.every((t) => pool.filter((q) => q.topic === t.id).length >= needed(t));
}
