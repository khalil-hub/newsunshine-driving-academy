// For the build only: it holds every drafted question. Never import it from a browser script.
import approvals from '../../data/mock/approvals.json';
import { mockQuestions } from '../../data/mock/questions/index.ts';
import type { MockQuestion } from '../../data/mock/topics.ts';
import { approved, isReady, type Approvals } from './pool.ts';

type SitePool = {
  open: boolean;
  /** Whether this build shows questions that nobody has approved. */
  drafts: boolean;
  /** Empty while the test is closed. */
  questions: MockQuestion[];
};

/** The questions a site may show: all of them in a drafts build, otherwise only approved ones. */
export function sitePool(questions: MockQuestion[], decisions: Approvals, drafts: boolean): SitePool {
  if (drafts) return { open: true, drafts, questions };
  const pool = approved(questions, decisions);
  const open = isReady(pool);
  return { open, drafts, questions: open ? pool : [] };
}

export const mock = sitePool(mockQuestions, approvals, process.env.MOCK_DRAFTS === '1');

/**
 * When this build began, in milliseconds since 1970: the same on every page of it. It tells an older
 * page from a newer one, since a browser can hold the two languages from different builds.
 */
export const builtAt = Date.now();
