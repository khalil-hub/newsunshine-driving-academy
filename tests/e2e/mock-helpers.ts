import type { Locator, Page } from '@playwright/test';
import { mockQuestions } from '../../src/data/mock/questions/index.ts';
import { topics } from '../../src/data/mock/topics.ts';
import { getCopy, localePath, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import type { MockContent } from '../../src/scripts/mock-ui';
import { draftSite } from './servers';

export const total = 50;
/** Longer than the page ignores further clicks after a press. */
export const settle = 600;
/** Longer than an answer is ignored after a press near it. */
export const readTime = 1000;
export const minute = 60_000;

export const attemptKey = 'drive-left-japan.mock.attempt';
export const resultsKey = 'drive-left-japan.mock.results';

/** Stops the clock, so that nothing depends on how fast the machine is. */
export async function stopClock(page: Page) {
  await page.clock.install({ time: new Date('2026-05-01T09:00:00Z') });
  await page.clock.pauseAt(new Date('2026-05-01T09:00:01Z'));
}

/** The mock test, unless told otherwise the one with every draft. */
export const mockUrl = (locale: Locale, site = draftSite) => site + localePath(locale, 'mock/');

/** The parts of the mock test as a visitor meets them. */
export function parts(page: Page, locale: Locale) {
  const { mock: copy, answers } = getCopy(locale);
  const root = page.locator('[data-mock]');
  const button = (name: string | RegExp) => root.getByRole('button', { name, exact: true });
  const saved = root.locator('[data-saved]');
  const words = { true: answers.true, false: answers.false };
  return {
    copy,
    words,
    root,
    heading: (name: string) => root.getByRole('heading', { name, exact: true }),
    text: (text: string) => root.getByText(text, { exact: true }),
    label: root.getByText(copy.draftsLabel, { exact: true }),
    start: button(copy.start.start),
    resume: button(new RegExp(`^${fill(copy.start.resume, { n: '\\d+', time: '\\d+:\\d\\d' })}$`)),
    /** Opens the fold with the recent results and the button that clears them, unless it is open. */
    openSaved: async () => {
      if (!(await saved.evaluate((el: HTMLDetailsElement) => el.open))) await saved.locator('summary').press('Enter');
    },
    statement: root.locator('[data-statement]'),
    unsaved: root.getByText(copy.messages.unsaved, { exact: true }).filter({ visible: true }),
    question: root.locator('[data-question]'),
    clock: root.getByRole('timer'),
    progress: (n: number) =>
      root.getByText(fill(copy.test.progress, { n, total }), { exact: true }).and(root.locator('[data-progress]')),
    left: (time: string) => root.getByText(fill(copy.test.timeLeft, { time }), { exact: true }),
    answer: (value: boolean) => button(value ? words.true : words.false),
    later: root.getByRole('checkbox', { name: copy.test.later, exact: true }),
    previous: button(copy.test.previous),
    next: button(copy.test.next),
    all: button(copy.test.all),
    finish: button(copy.test.finish),
    confirm: button(copy.confirm.finish),
    cancel: button(copy.confirm.back),
    back: button(copy.list.back),
    item: (n: number, answered: boolean, later = false) => {
      const item = fill(answered ? copy.list.answeredItem : copy.list.unansweredItem, { n });
      return button(later ? fill(copy.list.laterItem, { item }) : item);
    },
    score: (score: number) => 
      root.getByText(fill(copy.result.score, { score, total }), { exact: true }).and(root.locator('[data-score]')),
    passed: root.getByText(fill(copy.result.passed, { mark: 45 }), { exact: true }),
    below: root.getByText(fill(copy.result.below, { mark: 45 }), { exact: true }),
    reviewed: root.locator('[data-review] > li'),
    showAll: root.locator('[data-show-all]'),
    again: button(copy.result.again),
    practise: root.locator('[data-practise]'),
    practice: root.locator('[data-screen="practice"]'),
    /** The way back above a result opened again, and the one below every review. */
    homeTop: button(copy.result.home).first(),
    home: button(copy.result.home).last(),
    openResult: button(copy.start.openResult),
    clear: button(copy.start.clear.button),
    clearing: root.getByRole('group', { name: copy.start.clear.heading, exact: true }),
    clearAll: button(copy.start.clear.confirm),
    keep: button(copy.start.clear.cancel),
  };
}

/** The question on screen, found by its statement. */
export async function current(page: Page, locale: Locale) {
  const statement = await parts(page, locale).statement.textContent();
  const question = mockQuestions.find((q) => q.statement[locale] === statement?.trim());
  if (!question) throw new Error(`No question says: ${statement}`);
  return question;
}

/** Clicks once the previous press has settled. */
export async function press(page: Page, target: Locator) {
  await page.clock.runFor(settle);
  await target.click();
}

/**
 * Answers every question from the first one, by keyboard, and gives the questions in the order asked.
 * `right` says whether to answer question n correctly; null leaves it out.
 */
export async function answerAll(page: Page, locale: Locale, right: (n: number) => boolean | null) {
  const q = parts(page, locale);
  const asked = [];
  for (let n = 1; n <= total; n++) {
    await q.progress(n).waitFor();
    const question = await current(page, locale);
    asked.push(question);
    const correct = right(n);
    if (correct !== null)
      await q.answer(correct ? question.answer : !question.answer).press('Enter');
    if (n < total) await q.next.press('Enter');
  }
  return asked;
}

/** Makes a page load as if from another build: `change` edits what it hands to its script. */
export async function loadVersion(page: Page, change: (content: MockContent) => void) {
  await page.route('**/mock/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(<script type="application\/json"[^>]*>)(.*?)(<\/script>)/s,
      (_, open: string, json: string, close: string) => {
        const content: MockContent = JSON.parse(json);
        change(content);
        return open + JSON.stringify(content).replaceAll('<', '\\u003c') + close;
      },
    );
    await route.fulfill({ response, body });
  });
}

/** Makes a page load as it was before an update: with only twice each topic's per-test number. */
export const loadOlderVersion = (page: Page) =>
  loadVersion(page, (content) => {
    const seen: Record<string, number> = {};
    content.builtAt -= 1;
    content.questions = content.questions.filter((q) => {
      seen[q.topic] = (seen[q.topic] ?? 0) + 1;
      return seen[q.topic]! <= topics.find((t) => t.id === q.topic)!.perTest * 2;
    });
  });

/** Makes a page load after an update that corrected one question, turning its answer round, and removed others. */
export const loadNewerVersion = (page: Page, corrected: string, removed: string[] = []) =>
  loadVersion(page, (content) => {
    content.builtAt += 1;
    content.questions = content.questions.filter((q) => !removed.includes(q.id));
    const question = content.questions.find((q) => q.id === corrected)!;
    Object.assign(question, { version: 'corrected', statement: correctedText, answer: !question.answer });
  });
export const correctedText = 'The corrected statement.';
