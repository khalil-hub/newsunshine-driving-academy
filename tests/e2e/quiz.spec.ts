import { expect, test, type Page } from '@playwright/test';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';

const total = questions.length;

/** The parts of the quiz as a visitor meets them. */
function parts(page: Page, locale: Locale) {
  const copy = getCopy(locale).quiz;
  const quiz = page.locator('[data-quiz]');
  const button = (name: string) => quiz.getByRole('button', { name, exact: true });
  return {
    copy,
    quiz,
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
    await q.answer(value).click();
    await (i + 1 < total ? q.next : q.seeResult).click();
  }
}

for (const locale of locales) {
  test.describe(`quiz (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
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
      await expect(q.quiz.getByText(q.copy.noScript)).toHaveCount(0);
    });

    test('says in words whether each answer is right, with the reason and the rule', async ({ page }) => {
      const q = parts(page, locale);
      // Wrong, right, wrong, right, wrong.
      for (const [i, question] of questions.entries()) {
        const right = i % 2 === 1;
        await expect(q.progress(i + 1)).toBeVisible();
        await expect(q.question).toContainText(question.statement[locale]);
        await q.answer(right ? question.answer : !question.answer).click();
        await expect(
          q.feedback.getByText(right ? q.copy.correct : q.copy.incorrect, { exact: true }),
        ).toBeVisible();
        await expect(
          q.feedback.getByText(right ? q.copy.incorrect : q.copy.correct, { exact: true }),
        ).toBeHidden();
        await expect(q.feedback).toContainText(question.explanation[locale]);
        await expect(q.feedback).toContainText(q.copy.basisLabel);
        await expect(q.feedback).toContainText(question.basis[locale]);
        await (i + 1 < total ? q.next : q.seeResult).click();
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

    test('starts again at question 1 with a clean score', async ({ page }) => {
      const q = parts(page, locale);
      await finish(page, locale, questions.map((x) => !x.answer));
      await expect(q.quiz.getByText(fill(q.copy.score, { score: 0, total }))).toBeVisible();
      await q.tryAgain.click();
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

      await q.next.dblclick();
      await expect(q.progress(2)).toBeVisible();
      await expect(q.feedback).toBeHidden();

      await finish(page, locale, [true, true, true]);
      await q.answer(false).click();
      await q.seeResult.dblclick();
      await expect(q.result).toBeVisible();
    });

    test('a double-click on Next does not answer the question that appears under it', async ({ page }) => {
      const q = parts(page, locale);
      // Puts both buttons in one spot, as can happen when the page scrolls between the two clicks.
      await page.addStyleTag({
        content: '[data-next], [data-true] { position: fixed; top: 0; left: 0; margin: 0; }',
      });
      await q.answer(true).click();
      await expect(q.next).toBeVisible();
      await page.waitForTimeout(600); // Longer than the double-click interval.
      await page.mouse.dblclick(20, 20);
      await expect(q.progress(2)).toBeVisible();
      await expect(q.answer(true)).toBeEnabled();
      await expect(q.feedback).toBeHidden();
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
        await q.answer(true).evaluate((el: HTMLElement) => {
          el.scrollIntoView({ block: 'end', behavior: 'instant' });
          el.click();
        });
        await expect(q.feedback).toBeInViewport({ ratio: 1 });
        const onward = i + 1 < total ? q.next : q.seeResult;
        await expect(onward).toBeInViewport({ ratio: 1 });
        await onward.click();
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

  test.describe(`quiz without JavaScript (${locale})`, () => {
    test.use({ javaScriptEnabled: false });

    test('shows the notice and no dead buttons', async ({ page }) => {
      await page.goto(localePath(locale));
      const q = parts(page, locale);
      const notice = q.quiz.locator('noscript p');
      await expect(notice).toBeVisible();
      await expect(notice).toHaveText(q.copy.noScript);
      await expect(q.question).toContainText(questions[0].statement[locale]);
      await expect(q.quiz.getByRole('button')).toHaveCount(0);
      await expect(q.result).toBeHidden();
    });
  });
}
