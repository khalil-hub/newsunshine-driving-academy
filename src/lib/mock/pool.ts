// Uses node:crypto: for the build and scripts only, never for a browser script.
import { createHash } from 'node:crypto';
import { topics, type MockQuestion } from '../../data/mock/topics.ts';

/** The founders' decisions, by question id. */
export type Approvals = Record<string, { fingerprint: string; at: string }>;

/** A hash of every field but the id, read in a fixed order so that source key order is ignored. */
export function fingerprint(q: MockQuestion): string {
  const fields = [
    q.topic,
    q.answer,
    q.basis.map((b) => [b.source, b.article, b.paragraph ?? null]),
    [q.statement.en, q.statement.ja],
    [q.explanation.en, q.explanation.ja],
  ];
  return createHash('sha256').update(JSON.stringify(fields)).digest('hex');
}

/** The questions whose approval was given to their current text. */
export function approved(qs: MockQuestion[], a: Approvals): MockQuestion[] {
  return qs.filter((q) => a[q.id]?.fingerprint === fingerprint(q));
}

/** Whether every topic has at least twice its per-test number, enough to open the test. */
export function isReady(pool: MockQuestion[]): boolean {
  return topics.every((t) => pool.filter((q) => q.topic === t.id).length >= t.perTest * 2);
}
