import { expect, test } from 'vitest';
import config from '../../astro.config.mjs';
import { mockQuestions } from '../../src/data/mock/questions/index';
import { topics } from '../../src/data/mock/topics';
import { fingerprint, type Approvals } from '../../src/lib/mock/pool';
import { sitePool } from '../../src/lib/mock/site-pool';

const approve = (qs: typeof mockQuestions): Approvals =>
  Object.fromEntries(qs.map((q) => [q.id, { fingerprint: fingerprint(q), at: '2026-01-01' }]));
/** Twice each topic's per-test number: just enough to open. */
const enough = topics.flatMap((t) =>
  mockQuestions.filter((q) => q.topic === t.id).slice(0, t.perTest * 2));

test('a site with too few approved questions is closed and holds none of them', () => {
  const closed = { open: false, drafts: false, questions: [] };
  expect(sitePool(mockQuestions, {}, false)).toEqual(closed);
  expect(sitePool(mockQuestions, approve(enough.slice(1)), false)).toEqual(closed);
});

test('a site with enough approved questions is open with only those', () => {
  expect(sitePool(mockQuestions, approve(enough), false))
    .toEqual({ open: true, drafts: false, questions: enough });
});

test('a drafts site is open with every question and says so', () => {
  expect(sitePool(mockQuestions, {}, true))
    .toEqual({ open: true, drafts: true, questions: mockQuestions });
});

type Setup = (o: { command: string }) => void;
type Done = (o: { config: { root: URL; outDir: URL } }) => void;

/** Runs the check in astro.config.mjs as Astro would for this command and output folder. */
function configure(drafts: string | undefined, outDir: string, command = 'build') {
  const root = new URL('file:///site/');
  const before = process.env.MOCK_DRAFTS;
  if (drafts === undefined) delete process.env.MOCK_DRAFTS;
  else process.env.MOCK_DRAFTS = drafts;
  try {
    for (const integration of [config.integrations].flat(3)) {
      if (!integration) continue;
      const hooks = integration.hooks as Record<string, unknown>;
      (hooks['astro:config:setup'] as Setup)({ command });
      (hooks['astro:config:done'] as Done)({ config: { root, outDir: new URL(outDir, root) } });
    }
  } finally {
    if (before === undefined) delete process.env.MOCK_DRAFTS;
    else process.env.MOCK_DRAFTS = before;
  }
}

test('a drafts build into dist is stopped', () => {
  for (const folder of ['./dist/', './dist', './dist/preview/', './other/../dist/'])
    expect(() => configure('1', folder), folder).toThrow(/build:drafts/);
});

test('other builds, and the drafts dev server, are not stopped', () => {
  expect(() => configure('1', './dist-drafts/')).not.toThrow();
  expect(() => configure(undefined, './dist/')).not.toThrow();
  expect(() => configure('', './dist/')).not.toThrow();
  expect(() => configure('1', './dist/', 'dev')).not.toThrow();
});
