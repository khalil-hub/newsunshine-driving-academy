import { expect, test, type Locator, type Page } from '@playwright/test';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { blockScripts, noticeAt, storedData } from './helpers';

const total = questions.length;
/** Longer than the quiz ignores further clicks after a press. */
const settle = 600;

/** The parts of the quiz as a visitor meets them. */
function parts(page: Page, locale: Locale) {
  const copy = getCopy(locale).quiz;
  const quiz = page.locator('[data-quiz]');
  /** Clicks once the previous press has settled. */
  const press = async (target: Locator) => {
    await page.clock.runFor(settle);
    await target.click();
  };
  const button = (name: string) => quiz.getByRole('button', { name, exact: true });
  return {
    copy,
    quiz,
    press,
    progress: (n: number) => quiz.getByText(fill(copy.progress, { n, total }), { exact: true }),
    question: quiz.locator('[data-question]'),
    feedback: quiz.locator('[data-feedback]'),
    result: quiz.getByRole('heading', { name: copy.resultHeading, exact: true }),
    answer: (value: boolean) => button(value ? copy.trueButton : copy.falseButton),
    next: button(copy.next),
    seeResult: button(copy.seeResult),
    tryAgain: button(copy.tryAgain),
  };
}

async function finish(page: Page, locale: Locale, answers: boolean[]) {
  const q = parts(page, locale);
  for (const [i, value] of answers.entries()) {
    await q.press(q.answer(value));
    await q.press(i + 1 < total ? q.next : q.seeResult);
  }
}

for (const locale of locales) {
  test.describe(`quiz (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      // A stopped clock, so that the time between two presses never depends on the machine.
      await page.clock.install({ time: 0 });
      await page.clock.pauseAt(1000);
      await page.goto(localePath(locale));
    });

    test('starts at question 1 with two answers and nothing given away', async ({ page }) => {
      const q = parts(page, locale);
      await expect(q.progress(1)).toBeVisible();
      await expect(q.question).toContainText(questions[0].statement[locale]);
      await expect(q.answer(true)).toBeEnabled();
      await expect(q.answer(false)).toBeEnabled();
      await expect(q.quiz.getByRole('button')).toHaveCount(2);
      await expect(q.feedback).toBeHidden();
      await expect(q.quiz.getByText(q.copy.noScript)).toBeHidden();
    });

    test('says in words whether each answer is right, with the reason and the rule', async ({ page }) => {
      const q = parts(page, locale);
      // Wrong, right, wrong, right, wrong.
      for (const [i, question] of questions.entries()) {
        const right = i % 2 === 1;
        await expect(q.progress(i + 1)).toBeVisible();
        await expect(q.question).toContainText(question.statement[locale]);
        await q.press(q.answer(right ? question.answer : !question.answer));
        await expect(
          q.feedback.getByText(right ? q.copy.correct : q.copy.incorrect, { exact: true }),
        ).toBeVisible();
        await expect(
          q.feedback.getByText(right ? q.copy.incorrect : q.copy.correct, { exact: true }),
        ).toBeHidden();
        await expect(q.feedback).toContainText(question.explanation[locale]);
        await expect(q.feedback).toContainText(q.copy.basisLabel);
        await expect(q.feedback).toContainText(question.basis[locale]);
        await q.press(i + 1 < total ? q.next : q.seeResult);
      }
      await expect(q.quiz.getByText(fill(q.copy.score, { score: 2, total }))).toBeVisible();
    });

    test('announces feedback through a live region that is there from the start', async ({ page }) => {
      const q = parts(page, locale);
      const live = q.quiz.locator('[aria-live="polite"]');
      await expect(live).toHaveCount(1);
      await expect(live).toHaveJSProperty('innerText', '');
      await q.answer(true).click();
      await expect(live).toContainText(questions[0].explanation[locale]);
    });

    test('ends with the score, the real test and a way to the waitlist', async ({ page }) => {
      const q = parts(page, locale);
      await finish(page, locale, [false, true, true, false, true]);
      await expect(q.result).toBeFocused();
      await expect(q.quiz.getByText(fill(q.copy.score, { score: 3, total }))).toBeVisible();
      await expect(q.quiz.getByText(q.copy.realTestNote)).toBeVisible();
      await expect(
        q.quiz.getByRole('link', { name: q.copy.waitlistLink, exact: true }),
      ).toHaveAttribute('href', '#waitlist');
      await expect(q.question).toBeHidden();
      await expect(q.feedback).toBeHidden();
    });

    test('stores nothing in the browser', async ({ page }) => {
      const q = parts(page, locale);
      await finish(page, locale, questions.map((x) => x.answer));
      await expect(q.result).toBeVisible();
      expect(await storedData(page)).toEqual({ local: {}, session: {}, cookies: [] });
    });

    test('starts again at question 1 with a clean score', async ({ page }) => {
      const q = parts(page, locale);
      await finish(page, locale, questions.map((x) => !x.answer));
      await expect(q.quiz.getByText(fill(q.copy.score, { score: 0, total }))).toBeVisible();
      await q.press(q.tryAgain);
      await expect(q.progress(1)).toBeVisible();
      await expect(q.question).toBeFocused();
      await expect(q.result).toBeHidden();
      await expect(q.answer(true)).toBeEnabled();
      await finish(page, locale, questions.map((x) => x.answer));
      await expect(q.quiz.getByText(fill(q.copy.score, { score: total, total }))).toBeVisible();
    });

    test('a double-click counts once, wherever it lands', async ({ page }) => {
      const q = parts(page, locale);
      await q.answer(true).dblclick();
      await expect(q.progress(1)).toBeVisible();
      await expect(q.feedback).toBeVisible();

      await page.clock.runFor(settle);
      await q.next.dblclick();
      await expect(q.progress(2)).toBeVisible();
      await expect(q.feedback).toBeHidden();

      await finish(page, locale, [true, true, true]);
      await q.press(q.answer(false));
      await page.clock.runFor(settle);
      await q.seeResult.dblclick();
      await expect(q.result).toBeVisible();
    });

    test('a second click soon after the first does not press the button that took its place', async ({ page }) => {
      const q = parts(page, locale);
      // Puts both buttons in one spot, as happens when the page scrolls between the two clicks.
      await page.addStyleTag({
        content: '[data-next], [data-true] { position: fixed; top: 0; left: 0; margin: 0; }',
      });
      // Two separate clicks, not a double-click: each one reports a click count of 1.
      const click = () => page.mouse.click(20, 20);

      await click();
      await expect(q.next).toBeVisible();
      await page.clock.runFor(400);
      await click();
      await expect(q.progress(1)).toBeVisible();
      await expect(q.feedback).toBeVisible();

      await page.clock.runFor(settle);
      await click();
      await expect(q.progress(2)).toBeVisible();
      await page.clock.runFor(400);
      await click();
      await expect(q.answer(true)).toBeEnabled();
      await expect(q.feedback).toBeHidden();
    });

    test('a slow double-tap on an answer does not skip its feedback', async ({ page, hasTouch }) => {
      test.skip(!hasTouch, 'needs a touch screen');
      await page.emulateMedia({ reducedMotion: 'reduce' }); // Scrolls at once.
      const q = parts(page, locale);
      // With True near the bottom of the screen, the page scrolls Next to where the finger is.
      await q.answer(true).evaluate((el: HTMLElement) => {
        el.style.scrollMarginBottom = '32px';
        el.scrollIntoView({ block: 'end', behavior: 'instant' });
      });
      const box = (await q.answer(true).boundingBox())!;
      const tap = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      // The browser counts taps by real time, whatever the page's clock says. After a real pause
      // of 400 ms it reports the next tap as a first one.
      const pause = async (ms: number) => {
        await page.waitForTimeout(400);
        await page.clock.runFor(ms);
      };
      const underFinger = () =>
        q.next.evaluate(
          (el, [x, y]) => document.elementFromPoint(x, y) === el,
          [box.x + box.width / 2, box.y + box.height / 2],
        );

      await tap();
      await expect.poll(underFinger).toBe(true);
      await pause(400);
      await tap();
      await expect(q.progress(1)).toBeVisible();
      await expect(q.feedback).toBeVisible();

      await pause(settle);
      await tap();
      await expect(q.progress(2)).toBeVisible();
    });

    test('the drawing beside the card stays put when feedback appears', async ({ page }) => {
      test.skip(page.viewportSize()!.width < 960, 'the drawing is below the card');
      const q = parts(page, locale);
      const top = async (selector: string) => (await page.locator(selector).boundingBox())!.y;
      const place = async () => (await top('#quiz .length svg')) - (await top('#quiz .card'));
      const before = await place();
      await q.answer(true).click();
      await expect(q.feedback).toBeVisible();
      expect(await place()).toBeCloseTo(before, 0);
      expect(before).toBeCloseTo(0, 0);
    });

    test('works from start to end with Tab and Enter', async ({ page }) => {
      const q = parts(page, locale);
      const focused = (target: ReturnType<typeof q.answer>) =>
        target.evaluate((el) => el === document.activeElement);
      for (let i = 0; i < 20 && !(await focused(q.answer(true))); i++)
        await page.keyboard.press('Tab');

      for (let n = 1; n <= total; n++) {
        if (n > 1) {
          await expect(q.question).toBeFocused();
          await expect(q.progress(n)).toBeVisible();
          await page.keyboard.press('Tab');
        }
        await expect(q.answer(true)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(q.answer(false)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(q.feedback).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(n < total ? q.next : q.seeResult).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await expect(q.result).toBeFocused();
      await expect(q.quiz.getByText(fill(q.copy.score, { score: 4, total }))).toBeVisible();
    });

    test('keeps the feedback and the next button on screen after each answer', async ({ page }) => {
      const q = parts(page, locale);
      for (let i = 0; i < total; i++) {
        // The worst case: the answer buttons sit at the very bottom of the screen.
        await page.clock.runFor(settle);
        await q.answer(true).evaluate((el: HTMLElement) => {
          el.scrollIntoView({ block: 'end', behavior: 'instant' });
          el.click();
        });
        await expect(q.feedback).toBeInViewport({ ratio: 1 });
        const onward = i + 1 < total ? q.next : q.seeResult;
        await expect(onward).toBeInViewport({ ratio: 1 });
        await q.press(onward);
        if (i + 1 < total) await expect(q.question).toBeInViewport({ ratio: 1 });
      }
    });

    test('puts only this language in the page', async ({ page }) => {
      const other = locale === 'en' ? 'ja' : 'en';
      const html = await page.content();
      expect(html).toContain(questions[4].explanation[locale]);
      expect(html).not.toContain(questions[4].explanation[other]);
    });
  });

  const showsNotice = async (page: Page) => {
    await page.goto(localePath(locale));
    const q = parts(page, locale);
    await expect(q.quiz.getByText(q.copy.noScript, { exact: true })).toBeVisible();
    await expect(q.question).toContainText(questions[0].statement[locale]);
    await expect(q.quiz.getByRole('button')).toHaveCount(0);
    await expect(q.result).toBeHidden();
    // Not in the first moments, when the script may still be on its way.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const notice = q.quiz.locator('[data-notice]');
    expect(await noticeAt(notice, 1900)).toEqual({ shown: false, gap: 0 });
    expect((await noticeAt(notice, 2100)).shown).toBe(true);
  };

  test(`shows the notice and no dead buttons when the script fails to load (${locale})`, async ({ page }) => {
    const blocked = await blockScripts(page);
    await showsNotice(page);
    expect(blocked.length).toBeGreaterThan(0);
  });

  test.describe(`quiz without JavaScript (${locale})`, () => {
    test.use({ javaScriptEnabled: false });

    test('shows the notice and no dead buttons', ({ page }) => showsNotice(page));
  });
}
