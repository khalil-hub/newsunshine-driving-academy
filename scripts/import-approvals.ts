/**
 * Copies the founders' approvals into src/data/mock/approvals.json, and prints what they want changed.
 * Approvals of the landing page questions are only counted, because the site shows these either way.
 *
 *   node scripts/import-approvals.ts <decisions.json>
 *
 * The file holds the whole `decisions` collection of the review page: a JSON list of { id, data }, or
 * the text the db_list tool prints (ask it for 1000 documents, so that they fit on one page). The
 * approvals are replaced, not added to: a decision that is not in the file no longer counts.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mockQuestions } from '../src/data/mock/questions/index.ts';
import type { MockQuestion } from '../src/data/mock/topics.ts';
import { approved, type Approvals } from '../src/lib/mock/pool.ts';
import { reviewQuestions } from './export-review.ts';

/** A document `decisions/<question id>` of the review page. */
export type Decision = {
  fingerprint: string;
  decision: 'approve' | 'fix' | 'reject';
  note: string;
  /** The founder's id on the review page. Neither this nor the note goes into the repository. */
  by: string;
  at: string;
};
export type Decisions = Record<string, Decision>;

const object = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};

function toDecision(id: string, data: unknown): Decision {
  const { fingerprint, decision, note, by, at } = object(data);
  const time = typeof at === 'string' ? new Date(at) : undefined;
  if (typeof fingerprint !== 'string' || !time || Number.isNaN(time.getTime())
    || (decision !== 'approve' && decision !== 'fix' && decision !== 'reject'))
    throw new Error(`The decision on ${id} cannot be read`);
  return {
    fingerprint, decision, at: time.toISOString(),
    note: typeof note === 'string' ? note : '', by: typeof by === 'string' ? by : '',
  };
}

/** Reads the exported collection. It throws rather than lose an approval without a word. */
export function parseDecisions(text: string): Decisions {
  let records: unknown[];
  try {
    records = [JSON.parse(text)].flat();
  } catch {
    records = text.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l) as unknown);
  }
  const docs: [string, unknown][] = [];
  let count: unknown;
  for (const record of records.map(object)) {
    if (typeof record.id === 'string') docs.push([record.id, record.data]);
    else if (record.nextCursor) throw new Error('The list has more pages: export it whole');
    else if ('count' in record) count = record.count;
    else throw new Error('An entry in the list has no id');
  }
  if (typeof count === 'number' && count !== docs.length)
    throw new Error(`The list should have ${count} decisions but has ${docs.length}`);
  const ids = docs.map(([id]) => id);
  const repeated = ids.find((id, i) => ids.indexOf(id) !== i);
  if (repeated) throw new Error(`The decision on ${repeated} is in the list twice`);
  if (!docs.length) throw new Error('No decisions in the file');
  return Object.fromEntries(docs.map(([id, data]) => [id, toDecision(id, data)]));
}

/** The approvals given to the current text of a mock question. */
export function toApprovals(decisions: Decisions, questions: MockQuestion[]): Approvals {
  const given: Approvals = Object.fromEntries(Object.entries(decisions)
    .filter(([, d]) => d.decision === 'approve')
    .map(([id, { fingerprint, at }]) => [id, { fingerprint, at }]));
  return Object.fromEntries(approved(questions, given).map(({ id }) => [id, given[id]!]));
}

/** What is left to do, one line for each question. */
export function summary(decisions: Decisions): string[] {
  const current = new Map(reviewQuestions().questions.map((q) => [q.id, q.fingerprint]));
  const lines: string[] = [];
  for (const [id, { decision, fingerprint, note }] of Object.entries(decisions)) {
    // A note is typed by a person: keep control characters away from the terminal.
    const about = note ? `${id}: ${note.replace(/\s+/g, ' ').replace(/\p{Cc}/gu, '')}` : id;
    if (!current.has(id)) lines.push(`No such question any more: ${id}`);
    else if (current.get(id) !== fingerprint) lines.push(`Checked before its text changed: ${id} (${decision})`);
    else if (decision === 'fix') lines.push(`Needs a fix: ${about}`);
    else if (decision === 'reject') lines.push(`Rejected: ${about}`);
  }
  return lines.sort();
}

/** How many questions are approved in their current text. The mock test's opening rests on the first line only. */
export function counts(decisions: Decisions): string[] {
  const landing = reviewQuestions().questions.filter((q) => q.topic === 'landing');
  const isApproved = ({ id, fingerprint }: { id: string; fingerprint: string }) =>
    decisions[id]?.decision === 'approve' && decisions[id].fingerprint === fingerprint;
  return [
    `${Object.keys(toApprovals(decisions, mockQuestions)).length} of ${mockQuestions.length} mock questions approved`,
    `${landing.filter(isApproved).length} of ${landing.length} landing page questions approved`,
  ];
}

function main([file]: string[]): void {
  if (!file) throw new Error('Usage: node scripts/import-approvals.ts <decisions.json>');
  const decisions = parseDecisions(readFileSync(file, 'utf8'));
  const approvals = toApprovals(decisions, mockQuestions);
  writeFileSync(
    fileURLToPath(new URL('../src/data/mock/approvals.json', import.meta.url)),
    `${JSON.stringify(approvals, null, 2)}\n`,
  );
  for (const line of [...summary(decisions), ...counts(decisions)]) console.log(line);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2));
