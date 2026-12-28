import type { Locator, Page } from '@playwright/test';
import { mockQuestions } from '../../src/data/mock/questions/index.ts';
import { getCopy, localePath, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { draftSite } from './servers';

export const total = 50;
/** Longer than the page ignores further clicks after a press. */
export const settle = 600;
export const minute = 60_000;

export const attemptKey = 'drive-left-japan.mock.attempt';
export const resultsKey = 'drive-left-japan.mock.results';

/** Stops the clock, so that nothing depends on how fast the machine is. */
export async function stopClock(page: Page) {
  await page.clock.install({ time: new Date('2026-05-01T09:00:00Z') });
  await page.clock.pauseAt(new Date('2026-05-01T09:00:01Z'));
}

export const mockUrl = (locale: Locale) => draftSite + localePath(locale, 'mock/');

/** The parts of the mock test as a visitor meets them. */
export function parts(page: Page, locale: Locale) {
  const { mock: copy, quiz } = getCopy(locale);
  const root = page.locator('[data-mock]');
  const button = (name: string) => root.getByRole('button', { name, exact: true });
  const words = { true: quiz.trueButton, false: quiz.falseButton };
  return {
    copy,
    words,
    root,
    heading: (name: string) => root.getByRole('heading', { name, exact: true }),
    text: (text: string) => root.getByText(text, { exact: true }),
    label: root.getByText(copy.draftsLabel, { exact: true }),
    start: button(copy.start.start),
    resume: button(copy.start.resume),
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
    score: (score: number) => root.getByText(fill(copy.result.score, { score, total }), { exact: true }),
    passed: root.getByText(fill(copy.result.passed, { mark: 45 }), { exact: true }),
    below: root.getByText(fill(copy.result.below, { mark: 45 }), { exact: true }),
    reviewed: root.locator('[data-review] > li'),
    again: button(copy.result.again),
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
