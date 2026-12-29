import { expect, type Locator, type Page } from '@playwright/test';
import { questions } from '../../src/data/questions';
import { getCopy, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';

/** Makes every script file fail to load. Returns the addresses that were blocked. */
export async function blockScripts(page: Page) {
  const blocked: string[] = [];
  await page.route('**/*', (route) => {
    if (route.request().resourceType() !== 'script') return route.fallback();
    blocked.push(route.request().url());
    return route.abort();
  });
  return blocked;
}

/** Everything the site has saved in this browser. */
export async function storedData(page: Page) {
  const stored = await page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
  }));
  return { ...stored, cookies: await page.context().cookies() };
}

/** Whether the late notice shows, and the height of what is around it, at a moment after the page opened. */
export function noticeAt(notice: Locator, ms: number) {
  return notice.evaluate((el: HTMLElement, ms) => {
    // Start the delay again, so that the result never depends on how fast the page loaded.
    el.style.animationName = 'none';
    void el.offsetHeight;
    el.style.animationName = '';
    for (const animation of el.getAnimations()) {
      animation.pause();
      animation.currentTime = ms;
    }
    const around = el.parentElement!;
    const height = around.offsetHeight;
    const shown = el.checkVisibility({ visibilityProperty: true });
    el.style.display = 'none';
    const gap = height - around.offsetHeight;
    el.style.display = '';
    return { shown, gap };
  }, ms);
}

/** The parts of the home page's game as a visitor meets them. */
export function gameParts(page: Page, locale: Locale) {
  const { answers, game: copy } = getCopy(locale);
  const root = page.locator('[data-game]');
  const button = (name: string) => root.getByRole('button', { name, exact: true });
  return {
    copy,
    answers,
    root,
    sign: root.locator('[data-sign]'),
    left: button(copy.left),
    right: button(copy.right),
    answer: (value: boolean) => button(value ? answers.true : answers.false),
    question: root.getByRole('group'),
    statement: root.locator('[data-statement]'),
    progress: (n: number) => root.getByText(fill(copy.progress, { n, total: questions.length }), { exact: true }),
    feedback: root.locator('[data-feedback]'),
    next: root.locator('[data-next]'),
    result: root.locator('[data-result]'),
    score: (n: number) =>
      root.getByRole('heading', { name: fill(copy.score, { n, total: questions.length }), exact: true }),
    retry: root.locator('[data-retry]'),
    again: button(copy.again),
    share: root.locator('[data-share]'),
    firework: button(copy.firework),
    member: (i: number) => root.locator(`[data-member="${i}"]`),
    card: root.getByRole('dialog'),
    wheel: root.locator('[data-wheel]'),
    scene: root.locator('[data-scene]'),
    live: root.locator('[data-live]'),
  };
}

/** Answers the warm-up and question 1 without the drive between them. */
export async function answerFirst(page: Page, locale: Locale, value: boolean) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const g = gameParts(page, locale);
  await g.left.press('Enter');
  await g.answer(value).press('Enter');
  await expect(g.next).toBeVisible();
}

/** Plays from the start to the result. `right` says whether to answer question i, from 0, correctly. */
export async function finishGame(page: Page, locale: Locale, right: (i: number) => boolean = () => true) {
  const g = gameParts(page, locale);
  for (const [i, { answer }] of questions.entries()) {
    if (i === 0) await answerFirst(page, locale, right(0) ? answer : !answer);
    else await g.answer(right(i) ? answer : !answer).press('Enter');
    await g.next.press('Enter');
  }
  await expect(g.result).toBeVisible();
}
