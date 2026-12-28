/**
 * Writes the private page on which the founders check the questions.
 *
 *   node scripts/export-review.ts <folder>
 *
 * The folder gets index.html and questions.json. Publish both together, as a private Claude artifact:
 * the page is not part of the site.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { basisText, basisUrl } from '../src/data/mock/basis.ts';
import { mockQuestions } from '../src/data/mock/questions/index.ts';
import { topics, type Basis } from '../src/data/mock/topics.ts';
import { questions as landingQuestions, type Question } from '../src/data/questions.ts';
import type { Locale } from '../src/i18n/types';
import { fingerprint, needed } from '../src/lib/mock/pool.ts';

export type ReviewQuestion = {
  id: string;
  /** A topic of the mock test, or 'landing'. */
  topic: string;
  answer: boolean;
  statement: Record<Locale, string>;
  explanation: Record<Locale, string>;
  basis: (Record<Locale, string> & { url: string })[];
  fingerprint: string;
};

export type Review = {
  /** `needed` is null for the landing page, whose questions do not count toward the mock test. */
  topics: { id: string; name: string; needed: number | null }[];
  questions: ReviewQuestion[];
};

/** Where to read the official text of each landing page question, which names its law only in words. */
const landingLinks: Record<string, Basis> = {
  'railway-crossing': { source: 'act', article: '33' },
  'stopping-near-intersection': { source: 'act', article: '44' },
  'pedestrian-at-crosswalk': { source: 'act', article: '38', paragraph: 1 },
  'stopped-car-at-crosswalk': { source: 'act', article: '38', paragraph: 2 },
  'unmarked-road-speed-limit': { source: 'order', article: '11' },
};

/** A hash of every field but the id. The Record type makes a new field an error until it is added. */
export function landingFingerprint(q: Question): string {
  const both = (t: Record<Locale, string>) => ({ en: t.en, ja: t.ja });
  const fields: Record<Exclude<keyof Question, 'id'>, unknown> = {
    answer: q.answer,
    basis: both(q.basis),
    statement: both(q.statement),
    explanation: both(q.explanation),
  };
  return createHash('sha256').update(JSON.stringify(fields)).digest('hex');
}

/** Everything the review page shows, in the order it shows it. */
export function reviewQuestions(): Review {
  return {
    topics: [
      ...topics.map((t) => ({ id: t.id, name: t.name.en, needed: needed(t) })),
      { id: 'landing', name: 'Landing page', needed: null },
    ],
    questions: [
      ...mockQuestions.map((q) => ({
        id: q.id,
        topic: q.topic,
        answer: q.answer,
        statement: q.statement,
        explanation: q.explanation,
        basis: q.basis.map((b) => ({ en: basisText(b, 'en'), ja: basisText(b, 'ja'), url: basisUrl(b) })),
        fingerprint: fingerprint(q),
      })),
      ...landingQuestions.map((q) => {
        const link = landingLinks[q.id];
        if (!link) throw new Error(`Add the landing page question ${q.id} to landingLinks`);
        return {
          id: `landing-${q.id}`,
          topic: 'landing',
          answer: q.answer,
          statement: q.statement,
          explanation: q.explanation,
          basis: [{ ...q.basis, url: basisUrl(link) }],
          fingerprint: landingFingerprint(q),
        };
      }),
    ],
  };
}

export function exportReview(folder: string): void {
  const { topics, questions } = reviewQuestions();
  mkdirSync(folder, { recursive: true });
  copyFileSync(fileURLToPath(new URL('../review/index.html', import.meta.url)), join(folder, 'index.html'));
  // One question per line, so that a change is easy to find.
  writeFileSync(join(folder, 'questions.json'), `{"topics":${JSON.stringify(topics)},"questions":[\n${
    questions.map((q) => JSON.stringify(q)).join(',\n')}\n]}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = process.argv[2];
  if (!folder) throw new Error('Usage: node scripts/export-review.ts <folder>');
  exportReview(folder);
  console.log(`Wrote ${join(folder, 'index.html')} and ${join(folder, 'questions.json')}`);
}
