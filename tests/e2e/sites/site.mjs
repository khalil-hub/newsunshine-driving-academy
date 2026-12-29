import site from '../../../astro.config.mjs';
import { mockQuestions } from '../../../src/data/mock/questions/index.ts';
import { topics } from '../../../src/data/mock/topics.ts';
import { fingerprint } from '../../../src/lib/mock/pool.ts';

/**
 * The questions approved on the test site whose mock test is open: 100, just enough to open it. They
 * are the last ones of each topic, so that taking the first ones by mistake would show.
 */
export const approvedQuestions = topics.flatMap((t) =>
  mockQuestions.filter((q) => q.topic === t.id).slice(-2 * t.perTest));

/**
 * The site's own config with these questions approved, whatever approvals.json says. Only the config
 * files beside this one use it, and Astro reads those only when named with --config: a normal build
 * and .env files cannot reach it.
 * @param {string} outDir
 * @param {import('../../../src/data/mock/topics.ts').MockQuestion[]} questions
 */
export const testSite = (outDir, questions) => {
  const approvals = Object.fromEntries(
    questions.map((q) => [q.id, { fingerprint: fingerprint(q), at: '2026-01-01T00:00:00.000Z' }]));
  return {
    ...site,
    outDir,
    vite: {
      ...site.vite,
      plugins: [{
        name: 'fixed-approvals',
        /** @param {string} id */
        load: (id) => (id.endsWith('/src/data/mock/approvals.json') ? JSON.stringify(approvals) : undefined),
      }],
    },
  };
};
