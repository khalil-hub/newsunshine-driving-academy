import { expect, type Locator, type Page } from '@playwright/test';
import { questions } from '../../src/data/questions';
import { getCopy, type Locale } from '../../src/i18n';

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

/** Answers from the keyboard: the quiz ignores a second mouse click that comes this soon. */
export const answerQuiz = (page: Page, locale: Locale, value: boolean) => {
  const { trueButton, falseButton } = getCopy(locale).quiz;
  return page
    .getByRole('button', { name: value ? trueButton : falseButton, exact: true })
    .press('Enter');
};

/** Answers all the sample questions correctly, from the first. */
export async function finishQuiz(page: Page, locale: Locale) {
  const copy = getCopy(locale).quiz;
  for (const [i, question] of questions.entries()) {
    await answerQuiz(page, locale, question.answer);
    const onward = i + 1 < questions.length ? copy.next : copy.seeResult;
    await page.getByRole('button', { name: onward, exact: true }).press('Enter');
  }
  await expect(page.getByRole('heading', { name: copy.resultHeading, exact: true })).toBeVisible();
}
