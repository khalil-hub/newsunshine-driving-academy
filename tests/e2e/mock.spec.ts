import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { basisText, basisUrl } from '../../src/data/mock/basis.ts';
import { mockQuestions } from '../../src/data/mock/questions/index.ts';
import { topics } from '../../src/data/mock/topics.ts';
import { getCopy, localePath, locales } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { blockScripts, expectInView, holdScripts, shortScreens, storedData } from './helpers';
import { cutsWord } from './japanese-lines';
import {
  answerAll, attemptKey, correctedText, current, loadNewerVersion, loadOlderVersion, loadVersion, minute, mockUrl, parts, press, resultsKey, readTime, settle, stopClock, total,
} from './mock-helpers';
import { closedSite, draftSite, openSite } from './servers';
import { approvedQuestions } from './sites/site.mjs';

const stored = async (page: Page, key: string) =>
  JSON.parse((await page.evaluate((k) => localStorage.getItem(k), key)) ?? 'null');

/** Everything a build put in its folder, as text. */
function built(folder: string): string {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && /\.(html|js|css|json|txt|xml|svg|map)$/.test(f.name))
    .map((f) => readFileSync(join(f.parentPath, f.name), 'utf8'))
    .join('\n');
}

/** The longest part of a text that no format writes differently. */
const plain = (text: string) =>
  text.split(/[^\p{L}\p{N} .,、。]/u).reduce((a, b) => (b.length > a.length ? b : a));

test('the closed site holds no question, the open one only approved ones, the drafts site all', () => {
  const texts = (qs: typeof mockQuestions) =>
    qs.flatMap((q) => [q.id, ...locales.flatMap((l) => [plain(q.statement[l]), plain(q.explanation[l])])]);
  const found = (folder: string) => {
    const site = built(folder);
    return texts(mockQuestions).filter((text) => site.includes(text));
  };
  expect(approvedQuestions).toHaveLength(100);
  expect(found('dist-e2e-closed')).toEqual([]);
  expect(found('dist-e2e')).toEqual(texts(approvedQuestions));
  expect(found('dist-e2e-drafts')).toEqual(texts(mockQuestions));
});

for (const locale of locales) {
  const { mock: copy } = getCopy(locale);
  const other = locale === 'en' ? 'ja' : 'en';

  test(`the closed site says the test is coming soon (${locale})`, async ({ page }) => {
    await page.goto(closedSite + localePath(locale, 'mock/'));
    await expect(page.getByRole('heading', { level: 1 })).toContainText(copy.start.heading);
    await expect(page.getByText(copy.closed.status, { exact: true })).toBeVisible();
    await expect(page.locator('main').getByRole('button')).toHaveCount(0);
    await expect(page.getByText(copy.draftsLabel)).toHaveCount(0);
    await page.getByRole('link', { name: copy.closed.quizLink, exact: true }).click();
    await expect(page).toHaveURL(closedSite + localePath(locale));
  });

  test(`the open site asks only approved questions, and nothing says they are unchecked (${locale})`, async ({ page }) => {
    test.slow();
    await page.goto(mockUrl(locale, openSite));
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const q = parts(page, locale);
    const ids = new Set(approvedQuestions.map(({ id }) => id));
    await q.start.press('Enter');
    // A retake draws from the other half of the approved questions.
    const asked = new Set<string>();
    for (const score of [total, 0]) {
      for (const { id } of await answerAll(page, locale, () => score > 0)) asked.add(id);
      await expect(q.label).toHaveCount(0);
      await q.finish.press('Enter');
      await q.confirm.press('Enter');
      await expect(q.score(score)).toBeVisible();
      await expect(q.reviewed).toHaveCount(total - score);
      await expect(q.label).toHaveCount(0);
      await q.again.press('Enter');
    }
    expect(asked).toEqual(ids);
  });

  test.describe(`mock test (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await stopClock(page);
      await page.goto(mockUrl(locale));
    });

    test('labels every screen as unchecked and keeps out of search engines', async ({ page }) => {
      const q = parts(page, locale);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(q.heading(copy.start.heading)).toBeVisible();
      await expect(q.label).toBeVisible();
      await press(page, q.start);
      await expect(q.progress(1)).toBeVisible();
      await expect(q.label).toBeVisible();
      await press(page, q.all);
      await expect(q.heading(copy.list.heading)).toBeVisible();
      await expect(q.label).toBeVisible();
      await press(page, q.finish);
      await expect(q.heading(copy.confirm.heading)).toBeVisible();
      await expect(q.label).toBeVisible();
      await press(page, q.confirm);
      await expect(q.score(0)).toBeVisible();
      await expect(q.label).toBeVisible();
    });

    test('puts only this language in the page', async ({ page }) => {
      const html = await page.content();
      expect(html).toContain(plain(mockQuestions[0]!.statement[locale]));
      expect(mockQuestions.filter((q) => html.includes(plain(q.statement[other])))).toEqual([]);
    });

    test('can be taken with Tab and Enter alone: all correct is 50 of 50 and passed', async ({ page }) => {
      test.slow();
      const q = parts(page, locale);
      const tabTo = async (target: typeof q.next) => {
        const there = () => target.evaluate((el) => el === document.activeElement);
        for (let i = 0; i < 20 && !(await there()); i++) await page.keyboard.press('Tab');
        await expect(target).toBeFocused();
      };
      await tabTo(q.start);
      await page.keyboard.press('Enter');
      for (let n = 1; n <= total; n++) {
        await expect(q.progress(n)).toBeVisible();
        await expect(q.question).toBeFocused();
        await tabTo(q.answer((await current(page, locale)).answer));
        await page.keyboard.press('Enter');
        await tabTo(n < total ? q.next : q.finish);
        await page.keyboard.press('Enter');
      }
      await expect(q.heading(copy.confirm.heading)).toBeFocused();
      await expect(q.text(fill(copy.confirm.none, { total }))).toBeVisible();
      await tabTo(q.confirm);
      await page.keyboard.press('Enter');
      await expect(q.root.getByRole('heading', { level: 1 })).toBeFocused();
      await expect(q.score(50)).toBeVisible();
      await expect(q.passed).toBeVisible();
      await expect(q.below).toBeHidden();
      await expect(q.text(copy.result.noMistakes)).toBeVisible();
      await expect(q.reviewed).toHaveCount(0);
      await expect(q.text(copy.result.practice)).toBeVisible();
      await expect(q.heading(copy.result.studyHeading)).toBeHidden();
    });

    test('6 mistakes are 44 of 50, below the pass mark, and are the 6 reviewed', async ({ page }) => {
      test.slow();
      const q = parts(page, locale);
      const wrong = [3, 10, 11, 25, 40];
      const missed = 50;
      await q.start.press('Enter');
      const asked = await answerAll(page, locale, (n) => (n === missed ? null : !wrong.includes(n)));
      // Nothing so far says what is right.
      await expect(q.text(copy.result.rightAnswer)).toHaveCount(0);
      await q.finish.press('Enter');
      await expect(q.text(fill(copy.confirm.one, { n: 1 }))).toBeVisible();
      await q.confirm.press('Enter');

      await expect(q.score(44)).toBeVisible();
      await expect(q.below).toBeVisible();
      await expect(q.passed).toBeHidden();
      await expect(q.reviewed).toHaveCount(6);
      // The first three, folded, and the rest when asked for. The focus goes on to the first new one.
      await expect(q.reviewed.filter({ visible: true })).toHaveCount(3);
      await expect(q.showAll).toHaveText(fill(copy.result.showAll, { n: 6 }));
      await q.showAll.press('Enter');
      await expect(q.showAll).toBeHidden();
      await expect(q.reviewed.filter({ visible: true })).toHaveCount(6);
      await expect(q.reviewed.nth(3).locator('summary')).toBeFocused();
      for (const [i, n] of [...wrong, missed].entries()) {
        const question = asked[n - 1]!;
        const item = q.reviewed.nth(i);
        const word = (value: boolean) => (value ? q.words.true : q.words.false);
        await expect(item.locator('[data-why]')).toBeHidden();
        await item.locator('summary').press('Enter');
        await expect(item.locator('[data-why]')).toBeVisible();
        await expect(item).toContainText(`${n}.`);
        await expect(item).toContainText(question.statement[locale]);
        await expect(item).toContainText(question.explanation[locale]);
        await expect(item.locator('[data-given]'))
          .toHaveText(n === missed ? copy.result.notAnswered : word(!question.answer));
        await expect(item.locator('[data-right]')).toHaveText(word(question.answer));
        const links = item.getByRole('link');
        await expect(links).toHaveCount(question.basis.length);
        for (const [k, basis] of question.basis.entries()) {
          await expect(links.nth(k)).toHaveText(basisText(basis, locale));
          await expect(links.nth(k)).toHaveAttribute('href', basisUrl(basis));
          // Leaving this tab would lose the review.
          await expect(links.nth(k)).toHaveAttribute('target', '_blank');
        }
      }

      // Each topic's tally, and the weakest topics.
      const share = (id: string) => {
        const mine = asked.map((x, i) => ({ x, n: i + 1 })).filter(({ x }) => x.topic === id);
        return { right: mine.filter(({ n }) => ![...wrong, missed].includes(n)).length, total: mine.length };
      };
      for (const t of topics)
        await expect(q.root.locator('[data-topics] > li').filter({ hasText: t.name[locale] }))
          .toContainText(fill(copy.result.tally, share(t.id)));
      const weak = topics.filter((t) => share(t.id).right / share(t.id).total < 0.9);
      await expect(q.root.locator('[data-study] > li')).toHaveCount(Math.min(weak.length, 3));
    });

    test('gives no sign of right or wrong before the end', async ({ page }) => {
      const q = parts(page, locale);
      // By keyboard, so that no button is under the mouse.
      await q.start.press('Enter');
      const { answer } = await current(page, locale);
      const look = (value: boolean) =>
        q.answer(value).evaluate((el) => {
          const s = getComputedStyle(el);
          return [s.color, s.backgroundColor, s.borderColor, s.boxShadow, el.childElementCount].join();
        });
      await q.answer(answer).press('Enter');
      await expect(q.answer(answer)).toHaveAttribute('aria-pressed', 'true');
      const right = await look(answer);
      await q.answer(!answer).press('Enter');
      await expect(q.answer(!answer)).toHaveAttribute('aria-pressed', 'true');
      await expect(q.answer(answer)).toHaveAttribute('aria-pressed', 'false');
      expect(await look(!answer)).toBe(right);
      await expect(q.root.getByRole('status')).toHaveText('');
    });

    test('Finish says how many are unanswered and can be cancelled', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await press(page, q.next);
      await press(page, q.finish);
      await expect(q.heading(copy.confirm.heading)).toBeFocused();
      await expect(q.text(fill(copy.confirm.many, { n: 49 }))).toBeVisible();
      await expect(q.statement).toBeHidden();
      await press(page, q.cancel);
      await expect(q.progress(2)).toBeVisible();
      await expect(q.finish).toBeFocused();
      expect(await stored(page, resultsKey)).toBeNull();
    });

    test('the question list says what is unanswered or to check later, and goes there', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await press(page, q.next);
      await press(page, q.later);
      await expect(q.later).toBeChecked();
      await press(page, q.next);
      await expect(q.later).not.toBeChecked();
      await press(page, q.answer(false));
      await press(page, q.later);
      await press(page, q.all);
      await expect(q.heading(copy.list.heading)).toBeFocused();
      await expect(q.item(1, true)).toBeVisible();
      await expect(q.item(2, false, true)).toBeVisible();
      await expect(q.item(3, true, true)).toHaveAttribute('aria-current', 'true');
      await expect(q.item(4, false)).toBeVisible();
      await expect(q.root.locator('[data-items] button')).toHaveCount(total);
      await expect(q.text(fill(copy.test.answered, { n: 2, total })).first()).toBeVisible();
      await press(page, q.item(50, false));
      await expect(q.progress(50)).toBeVisible();
      await expect(q.question).toBeFocused();
      await expect(q.next).toBeDisabled();
      await press(page, q.all);
      await press(page, q.back);
      await expect(q.progress(50)).toBeVisible();
      await expect(q.question).toBeFocused();
    });

    test('a reload after 12 minutes keeps the question, answers and clock', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await expect(q.left('30:00')).toBeVisible();
      const first = await q.statement.textContent();
      await press(page, q.answer(false));
      await press(page, q.next);
      const second = await q.statement.textContent();
      const { startedAt } = await stored(page, attemptKey);
      await page.clock.pauseAt(startedAt + 12 * minute);
      await page.reload();
      await expect(q.start).toBeHidden();
      await expect(q.text(fill(copy.start.resume, { n: 2, time: '18:00' }))).toBeVisible();
      await press(page, q.resume);
      await expect(q.progress(2)).toBeVisible();
      await expect(q.statement).toHaveText(second!);
      await press(page, q.previous);
      await expect(q.statement).toHaveText(first!);
      await expect(q.answer(false)).toHaveAttribute('aria-pressed', 'true');
      await expect(q.left('17:59')).toBeVisible();
    });

    test('a page opened after the deadline scores the test once, as it stood', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const { answer } = await current(page, locale);
      await press(page, q.answer(answer));
      const { startedAt } = await stored(page, attemptKey);
      await page.goto('about:blank');
      await page.clock.fastForward(31 * minute);
      await page.goto(mockUrl(locale));
      await expect(q.score(1)).toBeVisible();
      await expect(q.text(copy.result.timeUp)).toBeVisible();
      // Read out with the heading, which has the focus.
      const heading = q.root.getByRole('heading', { level: 1 });
      await expect(heading).toBeFocused();
      await expect(heading).toHaveAccessibleDescription(copy.result.timeUp);
      await expect(q.reviewed).toHaveCount(49);
      expect(await stored(page, attemptKey)).toBeNull();
      expect(await stored(page, resultsKey)).toMatchObject([{ at: startedAt, score: 1 }]);

      // After a reload the result stays in the list, by the day it started.
      await page.reload();
      await expect(q.start).toBeVisible();
      await q.openSaved();
      await expect(q.text(fill(copy.start.recentBelow, { score: 1, total }))).toBeVisible();
      await expect(q.root.locator('time')).toHaveAttribute('datetime', new Date(startedAt).toISOString());
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      await expect(parts(second, locale).start).toBeVisible();
      expect(await stored(page, resultsKey)).toHaveLength(1);
    });

    test('ends at zero on any screen, however long the device slept', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.finish);
      const { startedAt } = await stored(page, attemptKey);
      await page.clock.pauseAt(startedAt + 30 * minute - 1000);
      await expect(q.left('0:01')).toBeVisible();
      await page.clock.fastForward(90 * minute);
      await expect(q.score(0)).toBeVisible();
      await expect(q.text(copy.result.timeUp)).toBeVisible();
      await expect(q.root.getByRole('heading', { level: 1 })).toBeFocused();
      expect(await stored(page, resultsKey)).toHaveLength(1);
    });

    test('an answer given after the deadline does not count', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const { answer } = await current(page, locale);
      const { startedAt } = await stored(page, attemptKey);
      // As when a device wakes: the time has moved on, but the page's timers have not run yet.
      await page.clock.setSystemTime(startedAt + 31 * minute);
      await q.answer(answer).press('Enter');
      await expect(q.score(0)).toBeVisible();
    });

    test('never shows more than the full time if the device clock goes back', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.clock.setSystemTime(new Date('2020-01-01T00:00:00Z'));
      await page.clock.runFor(2000);
      await expect(q.left('30:00')).toBeVisible();
    });

    test('an answer in one tab appears in the other and is not overwritten', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await press(second, p.resume);
      await press(second, p.answer(true));
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'true');
      await press(second, p.next);
      await press(second, p.answer(false));
      await expect(q.progress(1)).toBeVisible();
      await press(page, q.later);
      expect((await stored(page, attemptKey)).answers.slice(0, 3)).toEqual([true, false, null]);
    });

    test('a test finished in one tab moves the other to the same result, once', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await press(second, p.resume);
      const { answer } = await current(second, locale);
      await press(second, p.answer(answer));
      await press(second, p.finish);
      await press(second, p.confirm);
      await expect(p.score(1)).toBeVisible();
      await expect(q.score(1)).toBeVisible();
      await expect(q.reviewed).toHaveCount(49);
      expect(await stored(page, resultsKey)).toHaveLength(1);
      expect(await stored(page, attemptKey)).toBeNull();

      // Starting again in one tab leaves the other's result alone.
      await press(second, p.again);
      await expect(p.progress(1)).toBeVisible();
      await expect(q.score(1)).toBeVisible();
      await page.clock.runFor(minute);
      await expect(q.score(1)).toBeVisible();
      expect(await stored(page, attemptKey)).not.toBeNull();
    });

    test('two tabs that reach zero together save one result', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await press(second, p.resume);
      await page.clock.fastForward(31 * minute);
      await expect(q.score(0)).toBeVisible();
      await expect(p.score(0)).toBeVisible();
      expect(await stored(page, resultsKey)).toHaveLength(1);
    });

    test('a start screen left open continues the test begun in another tab', async ({ page, context }) => {
      const q = parts(page, locale);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      await press(second, parts(second, locale).start);
      await expect(q.start).toBeHidden();
      await press(page, q.resume);
      await expect(q.statement).toHaveText((await parts(second, locale).statement.textContent())!);
    });

    test('a test already in the results is not continued or scored again', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const attempt = await page.evaluate((k) => localStorage.getItem(k)!, attemptKey);
      await press(page, q.finish);
      await press(page, q.confirm);
      // As if the page had closed between saving the result and clearing the attempt.
      await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [attemptKey, attempt]);
      await page.reload();
      await expect(q.start).toBeVisible();
      await expect(q.resume).toBeHidden();
      expect(await stored(page, resultsKey)).toHaveLength(1);
    });

    test('a test whose data is cleared ends with a message', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      await second.evaluate(() => localStorage.clear());
      await expect(q.text(copy.messages.gone)).toBeVisible();
      await expect(q.heading(copy.start.heading)).toBeFocused();
      await expect(q.start).toBeVisible();
    });

    test('Clear my results empties both keys after asking once, and says so', async ({ page }) => {
      const q = parts(page, locale);
      await expect(q.clear).toBeHidden();
      await press(page, q.start);
      await press(page, q.finish);
      await press(page, q.confirm);
      await page.evaluate(() => localStorage.setItem('other', 'mine'));
      await page.reload();
      await q.openSaved();
      await expect(q.root.locator('time')).toBeVisible();

      // By keyboard, and changing one's mind first.
      await q.clear.press('Enter');
      await expect(q.clearing).toBeFocused();
      await expect(q.clearing).toHaveAccessibleDescription(copy.start.clear.body);
      await expect(q.clear).toBeHidden();
      await expect(q.text(copy.start.clear.underWay)).toBeHidden();
      await q.keep.press('Enter');
      await expect(q.clearing).toBeHidden();
      await expect(q.clear).toBeFocused();
      expect(await stored(page, resultsKey)).toHaveLength(1);

      await q.clear.press('Enter');
      await q.clearAll.press('Enter');
      // The message takes the focus, so a screen reader reads it.
      await expect(q.text(copy.messages.cleared)).toBeFocused();
      await expect(q.text(copy.messages.cleared)).toBeInViewport();
      await expect(q.root.locator('time')).toHaveCount(0);
      await expect(q.clear).toBeHidden();
      await expect(q.clearing).toBeHidden();
      expect((await storedData(page)).local).toEqual({ other: 'mine' });
      await page.keyboard.press('Tab');
      await expect(q.start).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(q.progress(1)).toBeVisible();
      await page.reload();
      await expect(q.text(copy.messages.cleared)).toBeHidden();
    });

    test('clearing says that a test under way goes too, and another tab with it ends', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await p.openSaved();
      await press(second, p.clear);
      await expect(p.text(copy.start.clear.underWay)).toBeVisible();
      await expect(p.clearing).toHaveAccessibleDescription(
        `${copy.start.clear.body} ${copy.start.clear.underWay}`);
      // The answers go on in the first tab while the question stands.
      await press(page, q.answer(true));
      await expect(p.clearing).toBeVisible();
      await press(second, p.clearAll);
      await expect(p.text(copy.messages.cleared)).toBeFocused();
      await expect(p.start).toBeVisible();
      await expect(p.resume).toBeHidden();
      expect((await storedData(second)).local).toEqual({});

      await expect(q.text(copy.messages.gone)).toBeVisible();
      await expect(q.heading(copy.start.heading)).toBeFocused();
      await press(page, q.start);
      await expect(q.progress(1)).toBeVisible();
      // The other tab offers the new test, and no longer says that nothing is saved.
      await expect(p.resume).toBeVisible();
      await expect(p.text(copy.messages.cleared)).toBeHidden();
    });

    test('a tab that has not heard of the clearing brings nothing back', async ({ page, context }) => {
      await page.addInitScript(() => {
        window.addEventListener('storage', (event) => event.stopImmediatePropagation(), true);
      });
      await page.reload();
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await p.openSaved();
      await press(second, p.clear);
      await press(second, p.clearAll);
      await expect(p.text(copy.messages.cleared)).toBeVisible();
      await press(page, q.answer(true));
      await expect(q.text(copy.messages.gone)).toBeVisible();
      expect((await storedData(page)).local).toEqual({});
    });

    test('the question about clearing closes if another tab has cleared, and keeps the focus', async ({ page, context }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.reload();
      await q.openSaved();
      await q.clear.press('Enter');
      await expect(q.clearing).toBeFocused();
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      await second.evaluate(() => localStorage.clear());
      await expect(q.clearing).toBeHidden();
      await expect(q.heading(copy.start.heading)).toBeFocused();
    });

    test('a test that ends while the question about clearing stands shows its result', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.reload();
      await q.openSaved();
      await press(page, q.clear);
      await page.clock.fastForward(31 * minute);
      await expect(q.score(0)).toBeVisible();
      await press(page, q.again);
      await page.reload();
      await q.openSaved();
      await expect(q.clear).toBeVisible();
      await expect(q.clearing).toBeHidden();
    });

    test('an attempt with a question no longer on the site is removed with a message', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const attempt = await stored(page, attemptKey);
      attempt.ids[7] = 'removed-question';
      await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [attemptKey, JSON.stringify(attempt)]);
      await page.reload();
      await expect(q.text(copy.messages.outdated)).toBeVisible();
      await expect(q.resume).toBeHidden();
      expect(await stored(page, attemptKey)).toBeNull();
      await press(page, q.start);
      await expect(q.progress(1)).toBeVisible();
      await expect(q.text(copy.messages.outdated)).toBeHidden();
    });

    test('a page from before an update never removes a newer test, whichever language opens it', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      const running = await stored(page, attemptKey);
      await loadOlderVersion(page);
      await page.getByRole('link', { name: getCopy(locale).nav.languages[other], exact: true }).click();
      const p = parts(page, other);
      await expect(p.text(p.copy.messages.reload)).toBeVisible();
      await expect(p.start).toBeHidden();
      await page.reload();
      await expect(p.text(p.copy.messages.reload)).toBeVisible();
      expect(await stored(page, attemptKey)).toEqual(running);
      await page.unroute('**/mock/');
      await page.reload();
      await press(page, p.resume);
      await expect(p.answer(true)).toHaveAttribute('aria-pressed', 'true');
    });

    test('a question corrected during a test loses its answer, and the visitor is told', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const first = await current(page, locale);
      await press(page, q.answer(first.answer));
      await press(page, q.next);
      const second = await current(page, locale);
      await press(page, q.answer(second.answer));
      await loadNewerVersion(page, first.id);
      await page.reload();
      const notice = q.text(fill(copy.messages.corrected, { list: 1 }));
      await expect(notice).toBeVisible();
      await expect(q.heading(copy.start.heading)).toHaveAccessibleDescription(fill(copy.messages.corrected, { list: 1 }));
      expect((await stored(page, attemptKey)).answers.slice(0, 2)).toEqual([null, second.answer]);
      // Until it is answered again.
      await page.reload();
      await expect(notice).toBeVisible();
      await press(page, q.resume);
      await expect(q.text(copy.test.corrected)).toBeHidden();
      await expect(q.question).toHaveAccessibleDescription('');
      await press(page, q.previous);
      await expect(q.statement).toHaveText(correctedText);
      await expect(q.text(copy.test.corrected)).toBeVisible();
      await expect(q.question).toHaveAccessibleDescription(copy.test.corrected);
      for (const value of [true, false]) await expect(q.answer(value)).toHaveAttribute('aria-pressed', 'false');
      // The right answer is now the other one.
      await press(page, q.answer(!first.answer));
      await press(page, q.next);
      await press(page, q.previous);
      await expect(q.text(copy.test.corrected)).toBeHidden();
      await press(page, q.finish);
      await press(page, q.confirm);
      await expect(q.score(2)).toBeVisible();
      await expect(q.root.locator('[data-not-used]')).toBeHidden();
    });

    test('a test that ran out before an update is scored without the answers that no longer fit', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const asked = [];
      for (let n = 1; n <= 3; n++) {
        asked.push(await current(page, locale));
        await press(page, q.answer(asked.at(-1)!.answer));
        await press(page, q.next);
      }
      const [first, second] = asked;
      await page.goto('about:blank');
      await page.clock.fastForward(31 * minute);
      await loadNewerVersion(page, first!.id, [second!.id]);
      await page.goto(mockUrl(locale));
      await expect(q.score(1)).toBeVisible();
      const list = new Intl.ListFormat(locale).format(['1', '2']);
      await expect(q.root.getByRole('heading', { level: 1 }))
        .toHaveAccessibleDescription(`${copy.result.timeUp} ${fill(copy.result.corrected, { list })}`);
      await expect(q.reviewed).toHaveCount(49);
      await expect(q.reviewed.nth(0)).toContainText(correctedText);
      await expect(q.reviewed.nth(0).locator('[data-given]')).toHaveText(copy.result.notAnswered);
      await expect(q.reviewed.nth(1)).toContainText(copy.result.changed);
      expect(await stored(page, attemptKey)).toBeNull();
      expect(await stored(page, resultsKey)).toHaveLength(1);
    });

    test('a start screen open since an update leaves a test in an older tab alone until asked', async ({ page, context }) => {
      const second = await context.newPage();
      await loadVersion(second, (content) => {
        content.builtAt += 1;
        for (const q of content.questions) q.version = 'corrected';
      });
      await second.goto(mockUrl(locale));
      const [q, p] = [parts(page, locale), parts(second, locale)];
      await expect(p.start).toBeVisible();
      await press(page, q.start);
      await p.openSaved();
      await expect(p.clear).toBeVisible();
      await second.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await press(page, q.answer(true));
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'true');
      expect((await stored(page, attemptKey)).answers[0]).toBe(true);
      // Asked for a test, the newer page takes this one over, and both say so.
      await press(second, p.start);
      await expect(p.text(fill(copy.messages.corrected, { list: 1 }))).toBeVisible();
      await expect(p.resume).toBeVisible();
      await expect(q.text(copy.messages.reload)).toBeVisible();
      await press(second, p.resume);
      await expect(p.text(copy.test.corrected)).toBeVisible();
    });

    test('a recent result opens its full review again, by keyboard, and goes back to its button', async ({ page }) => {
      const q = parts(page, locale);
      for (const wrong of [[2, 5], [7]]) {
        if (wrong.length > 1) await q.start.press('Enter');
        else await q.again.press('Enter');
        await answerAll(page, locale, (n) => !wrong.includes(n));
        await q.finish.press('Enter');
        await q.confirm.press('Enter');
        await expect(q.reviewed).toHaveCount(wrong.length);
        await page.clock.fastForward(minute);
      }
      const latest = await q.root.locator('[data-review]').textContent();
      const started = (await stored(page, resultsKey)).map((r: { at: number }) => r.at);
      await q.home.press('Enter');
      await expect(q.heading(copy.start.heading)).toBeFocused();
      await page.reload();
      await q.openSaved();
      await expect(q.openResult).toHaveCount(2);
      const date = new Intl.DateTimeFormat(locale === 'ja' ? 'ja-JP' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
      const begun = (i: number) => fill(copy.start.started, { date: date.format(started[i]) });
      await q.openSaved();
      await expect(q.openResult.nth(1)).toHaveAccessibleDescription(
        `${fill(copy.start.recentPassed, { score: 48, total })} ${begun(1)}`);

      await q.openResult.nth(1).press('Enter');
      const heading = q.root.getByRole('heading', { level: 1 });
      await expect(heading).toBeFocused();
      await expect(heading).toHaveAccessibleDescription(begun(1));
      await expect(q.score(48)).toBeVisible();
      await expect(q.reviewed).toHaveCount(2);
      await expect(q.heading(copy.result.studyHeading)).toBeVisible();
      await page.keyboard.press('Shift+Tab');
      await expect(q.homeTop).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(q.openResult.nth(1)).toBeFocused();
      await expect(q.openResult.nth(1)).toBeInViewport();

      await q.openResult.nth(0).press('Enter');
      expect(await q.root.locator('[data-review]').textContent()).toBe(latest);
      await q.home.press('Enter');
      await expect(q.openResult.nth(0)).toBeFocused();
      // The list is drawn again when the visitor returns to the tab.
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await expect(q.openResult.nth(0)).toBeFocused();
    });

    test('a recent result says which mistakes it can no longer show', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      // The corrected question was a mistake; with its new answer it would look right.
      const asked = await answerAll(page, locale, (n) => n > 3);
      await q.finish.press('Enter');
      await q.confirm.press('Enter');
      await expect(q.reviewed).toHaveCount(3);
      await loadNewerVersion(page, asked[0]!.id, [asked[1]!.id, asked[9]!.id]);
      await page.reload();
      await q.openSaved();
      await q.openResult.press('Enter');
      await expect(q.score(47)).toBeVisible();
      await expect(q.reviewed).toHaveCount(3);
      for (const [i, n] of [1, 2].entries()) {
        await expect(q.reviewed.nth(i)).toContainText(`${n}.`);
        await expect(q.reviewed.nth(i)).toContainText(copy.result.changed);
        await expect(q.reviewed.nth(i).locator('[data-given]')).toHaveCount(0);
      }
      await expect(q.reviewed.nth(2)).toContainText(asked[2]!.statement[locale]);
    });

    test('a recent result opened during a test leads back to that test', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.finish);
      await press(page, q.confirm);
      await press(page, q.again);
      await page.reload();
      await q.openSaved();
      await press(page, q.openResult);
      await expect(q.score(0)).toBeVisible();
      await expect(q.again).toBeHidden();
      // Its time runs out behind the review.
      await page.clock.fastForward(31 * minute);
      await expect(q.root.getByRole('heading', { level: 1 })).toBeFocused();
      await press(page, q.homeTop);
      await expect(q.text(copy.result.timeUp)).toBeVisible();
      await expect(q.again).toBeVisible();
      await expect(q.homeTop).not.toBeFocused();
      expect(await stored(page, resultsKey)).toHaveLength(2);
    });

    test('stored data in an unknown shape does not break the page', async ({ page }) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      const q = parts(page, locale);
      const values = ['{', '7', '[]', '[null, {"at": 1}]', '{"startedAt": 1, "ids": ["a"]}', '{"builtAt": 1, "questions": {}}'];
      for (const value of values) {
        await page.evaluate(([a, r, v]) => {
          localStorage.setItem(a!, v!);
          localStorage.setItem(r!, v!);
        }, [attemptKey, resultsKey, value]);
        await page.reload();
        await expect(q.start).toBeVisible();
        await press(page, q.start);
        await press(page, q.finish);
        await press(page, q.confirm);
        await expect(q.score(0)).toBeVisible();
        await press(page, q.home);
        await q.openSaved();
        await expect(q.openResult).toHaveCount(1);
      }
      // From a newer page, it is left alone.
      const newer = JSON.stringify({ builtAt: 8.64e15, questions: {} });
      await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [attemptKey, newer]);
      await page.reload();
      await expect(q.text(copy.messages.reload)).toBeVisible();
      await q.openSaved();
      await expect(q.clear).toBeVisible();
      expect(await page.evaluate((k) => localStorage.getItem(k), attemptKey)).toBe(newer);
      expect(errors).toEqual([]);
    });

    test('says so if the browser refuses to clear', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.reload();
      await page.evaluate(() => {
        Storage.prototype.removeItem = () => {
          throw new DOMException('refused', 'SecurityError');
        };
      });
      await q.openSaved();
      await q.clear.press('Enter');
      await q.clearAll.press('Enter');
      await expect(q.text(copy.messages.notCleared)).toBeFocused();
      await expect(q.text(copy.messages.notCleared)).toBeInViewport();
      await expect(q.clearing).toBeHidden();
      await expect(q.resume).toBeVisible();
      await q.clear.press('Enter');
      await expect(q.text(copy.messages.notCleared)).toBeHidden();
    });

    test('what is stored can be read and cleared even when nothing more fits', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.finish);
      await press(page, q.confirm);
      await page.addInitScript(() => {
        const { setItem } = Storage.prototype;
        Storage.prototype.setItem = function (key, value) {
          if (this.length) throw new DOMException('full', 'QuotaExceededError');
          setItem.call(this, key, value);
        };
      });
      await page.reload();
      await expect(q.unsaved).toBeVisible();
      await q.openSaved();
      await expect(q.openResult).toHaveCount(1);
      await q.openSaved();
      await q.clear.press('Enter');
      await q.clearAll.press('Enter');
      await expect(q.text(copy.messages.cleared)).toBeFocused();
      expect((await storedData(page)).local).toEqual({});
      // Now there is room.
      await expect(q.unsaved).toHaveCount(0);
    });

    test('without storage the last result can still be opened again', async ({ page }) => {
      await page.addInitScript(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('refused', 'QuotaExceededError');
        };
      });
      await page.reload();
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.finish);
      await press(page, q.confirm);
      await press(page, q.home);
      await q.openSaved();
      await press(page, q.openResult);
      await expect(q.score(0)).toBeVisible();
      await expect(q.reviewed).toHaveCount(total);
    });

    test('a result that does not fit is not lost with the test, and the page says it is not saved', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.evaluate((k) => {
        const { setItem } = Storage.prototype;
        Storage.prototype.setItem = function (key, value) {
          if (key === k) throw new DOMException('full', 'QuotaExceededError');
          setItem.call(this, key, value);
        };
      }, resultsKey);
      await press(page, q.finish);
      await press(page, q.confirm);
      await press(page, q.home);
      await expect(q.unsaved).toBeVisible();
      await q.openSaved();
      await press(page, q.openResult);
      await expect(q.reviewed).toHaveCount(total);
    });

    test('a tab open since before an update leaves a newer test alone', async ({ page, context }) => {
      const old = parts(page, locale);
      await loadOlderVersion(page);
      await page.goto(mockUrl(locale));
      await expect(old.start).toBeVisible();

      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const q = parts(second, locale);
      await press(second, q.start);
      await expect(q.progress(1)).toBeVisible();
      // The old tab says what to do, and offers nothing that would replace the running test.
      await expect(old.text(copy.messages.reload)).toBeVisible();
      await expect(old.start).toBeHidden();
      await expect(old.resume).toBeHidden();
      await press(second, q.answer(true));
      await page.evaluate(() => {
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      });
      await page.clock.runFor(minute);
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'true');
      expect((await stored(second, attemptKey)).answers[0]).toBe(true);

      // A reload brings the new version, which can go on with the test.
      await page.unroute('**/mock/');
      await page.reload();
      await press(page, old.resume);
      await expect(old.answer(true)).toHaveAttribute('aria-pressed', 'true');
      await press(second, q.finish);
      await press(second, q.confirm);
      await expect(q.root.locator('[data-screen="result"]')).toBeVisible();
      expect(await stored(second, resultsKey)).toHaveLength(1);
    });

    test('Start and Try another test in an old tab do not replace a newer test', async ({ page, context }) => {
      // An old tab that has not heard of the newer test yet.
      await page.addInitScript(() => {
        window.addEventListener('storage', (event) => event.stopImmediatePropagation(), true);
      });
      await loadOlderVersion(page);
      await page.goto(mockUrl(locale));
      const old = parts(page, locale);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const q = parts(second, locale);

      await press(page, old.start);
      await press(page, old.finish);
      await press(page, old.confirm);
      await expect(old.score(0)).toBeVisible();
      await press(second, q.start);
      const running = await stored(second, attemptKey);
      await press(page, old.again);
      await expect(old.text(copy.messages.reload)).toBeVisible();
      await expect(old.heading(copy.start.heading)).toBeFocused();
      expect(await stored(second, attemptKey)).toEqual(running);

      // Once that test is over, the old tab can be used again.
      await press(second, q.finish);
      await press(second, q.confirm);
      await expect(q.score(0)).toBeVisible();
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await expect(old.start).toBeVisible();
      await expect(old.text(copy.messages.reload)).toBeHidden();
      // Still on the start screen, but behind the times again.
      await press(second, q.again);
      const next = await stored(second, attemptKey);
      await press(page, old.start);
      await expect(old.text(copy.messages.reload)).toBeVisible();
      expect(await stored(second, attemptKey)).toEqual(next);
    });

    test('a tab that slept through the end reviews the answers that were scored', async ({ page, context }) => {
      await page.addInitScript(() => {
        window.addEventListener('storage', (event) => event.stopImmediatePropagation(), true);
      });
      await page.reload();
      const q = parts(page, locale);
      await press(page, q.start);
      const second = await context.newPage();
      await second.goto(mockUrl(locale));
      const p = parts(second, locale);
      await press(second, p.resume);
      // A wrong answer scores the same as none.
      const { answer } = await current(second, locale);
      await press(second, p.answer(!answer));
      await press(second, p.finish);
      await press(second, p.confirm);
      await expect(p.score(0)).toBeVisible();
      await page.clock.fastForward(60 * minute);
      await expect(q.score(0)).toBeVisible();
      await expect(q.reviewed.first().locator('[data-given]'))
        .toHaveText(answer ? q.words.false : q.words.true);
      // It was finished by hand, however late this tab woke.
      await expect(q.text(copy.result.timeUp)).toBeHidden();
    });

    test('the disabled Next keeps its look under the mouse', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.all);
      await press(page, q.item(50, false));
      await expect(q.next).toBeDisabled();
      const look = () => q.next.evaluate((el) => {
        const s = getComputedStyle(el);
        return [s.color, s.backgroundColor, s.borderColor];
      });
      await page.mouse.move(0, 0);
      const before = await look();
      const box = (await q.next.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      expect(await q.next.evaluate((el) => el.matches(':hover'))).toBe(true);
      expect(await look()).toEqual(before);
    });

    test('a long run of quick taps on Next keeps moving', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.clock.runFor(settle);
      // One run of clicks, 350 ms apart: the browser counts them 1 to 6.
      const box = (await q.next.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      for (let clickCount = 1; clickCount <= 6; clickCount++) {
        await page.mouse.down({ clickCount });
        await page.mouse.up({ clickCount });
        await page.clock.runFor(350);
      }
      await expect(q.progress(4)).toBeVisible();
    });

    test('says what is chosen in a browser without ARIA properties', async ({ page }) => {
      await page.addInitScript(() => {
        for (const name of ['ariaPressed', 'ariaChecked', 'ariaLabel', 'ariaCurrent'])
          Reflect.deleteProperty(Element.prototype, name);
      });
      await page.reload();
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'true');
      await press(page, q.later);
      await expect(q.later).toBeChecked();
      await press(page, q.all);
      await expect(q.item(1, true, true)).toHaveAttribute('aria-current', 'true');
      await press(page, q.item(2, false));
      await press(page, q.all);
      await expect(q.root.locator('[aria-current]').filter({ visible: true })).toHaveCount(1);
    });

    test('without storage it says so and can still be finished', async ({ page }) => {
      const q = parts(page, locale);
      await expect(q.unsaved).toHaveCount(0);
      await page.addInitScript(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('refused', 'QuotaExceededError');
        };
      });
      await page.reload();
      await expect(q.unsaved).toBeVisible();
      await press(page, q.start);
      const { answer } = await current(page, locale);
      await press(page, q.answer(answer));
      await press(page, q.next);
      await press(page, q.previous);
      await expect(q.answer(answer)).toHaveAttribute('aria-pressed', 'true');
      await press(page, q.finish);
      await press(page, q.confirm);
      await expect(q.score(1)).toBeVisible();
      expect((await storedData(page)).local).toEqual({});
    });

    test('storage that fails during the test loses no answer and says so', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.evaluate(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('full', 'QuotaExceededError');
        };
      });
      const { answer } = await current(page, locale);
      await press(page, q.answer(answer));
      await expect(q.unsaved).toBeVisible();
      await press(page, q.next);
      await press(page, q.finish);
      await press(page, q.confirm);
      await expect(q.score(1)).toBeVisible();
    });

    test('switching language keeps the question, answers and time', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await press(page, q.next);
      const { id } = await current(page, locale);
      const { startedAt } = await stored(page, attemptKey);
      await page.clock.pauseAt(startedAt + 5 * minute - settle);
      await page.getByRole('link', { name: getCopy(locale).nav.languages[other], exact: true }).click();
      await expect(page).toHaveURL(mockUrl(other));
      const p = parts(page, other);
      await press(page, p.resume);
      await expect(p.progress(2)).toBeVisible();
      await expect(p.left('25:00')).toBeVisible();
      expect((await current(page, other)).id).toBe(id);
      await press(page, p.previous);
      await expect(p.answer(true)).toHaveAttribute('aria-pressed', 'true');
    });

    test('a retake repeats no question from the test before', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      const { ids: before } = await stored(page, attemptKey);
      await press(page, q.finish);
      await press(page, q.confirm);
      await press(page, q.again);
      await expect(q.progress(1)).toBeVisible();
      await expect(q.question).toBeFocused();
      const { ids: after } = await stored(page, attemptKey);
      expect(after).toHaveLength(total);
      expect(after.filter((id: string) => before.includes(id))).toEqual([]);
    });

    test('announces the time at 5 minutes and 1 minute only', async ({ page }) => {
      const q = parts(page, locale);
      const live = q.root.locator('[role="status"], [role="alert"], [aria-live]:not([aria-live="off"])');
      await expect(live).toHaveCount(1);
      await press(page, q.start);
      await page.evaluate(() => {
        const heard: string[] = [];
        Object.assign(window, { heard });
        new MutationObserver(() => {
          const text = document.querySelector('[data-mock] [role="status"]')!.textContent!.trim();
          if (text) heard.push(text);
        }).observe(document.querySelector('[data-mock] [role="status"]')!, {
          childList: true, characterData: true, subtree: true,
        });
      });
      const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
      const { startedAt } = await stored(page, attemptKey);
      const focused = q.question;
      await page.clock.pauseAt(startedAt + 25 * minute - 1000);
      expect(await heard()).toEqual([]);
      const five = fill(copy.test.minutesLeft, { n: 5 });
      await page.clock.pauseAt(startedAt + 25 * minute + 1000);
      await expect.poll(heard).toEqual([five]);
      await page.clock.pauseAt(startedAt + 29 * minute - 1000);
      expect(await heard()).toEqual([five]);
      await page.clock.pauseAt(startedAt + 29 * minute + 1000);
      await expect.poll(heard).toEqual([five, copy.test.minuteLeft]);
      await page.clock.pauseAt(startedAt + 30 * minute - 1000);
      expect(await heard()).toEqual([five, copy.test.minuteLeft]);
      await expect(focused).toBeFocused();
    });

    test('the second click of a double-click does nothing', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await page.clock.runFor(settle);
      await q.next.dblclick();
      await expect(q.progress(2)).toBeVisible();
      await page.clock.runFor(settle);
      await q.later.dblclick();
      await expect(q.later).toBeChecked();
    });

    test('a slow double-tap on True or Next acts once', async ({ page }) => {
      const q = parts(page, locale);
      // Separate clicks in one place, whatever has moved there: each reports a click count of 1.
      const twice = async (target: typeof q.next) => {
        await page.clock.runFor(settle);
        await target.scrollIntoViewIfNeeded();
        const box = (await target.boundingBox())!;
        const click = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await click();
        await page.clock.runFor(400);
        await page.waitForTimeout(600); // The browser counts clicks by real time.
        await click();
      };
      const saved = () => stored(page, attemptKey);
      await twice(q.start);
      await expect(q.progress(1)).toBeVisible();
      expect((await saved()).answers.filter((a: unknown) => a !== null)).toEqual([]);
      await twice(q.answer(true));
      await twice(q.next);
      await expect(q.progress(2)).toBeVisible();
      expect((await saved()).answers.slice(0, 3)).toEqual([true, null, null]);
    });

    test('a quick True and then Next both count', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await press(page, q.answer(true));
      await page.clock.runFor(100);
      await q.next.click();
      await expect(q.progress(2)).toBeVisible();
    });

    test('keeps every button in one place on the screen, however long the question', async ({ page }) => {
      test.slow();
      const q = parts(page, locale);
      const text = (lines: number) => (locale === 'en' ? 'A car is waiting here. ' : '車が止まっています。').repeat(lines);
      await q.start.press('Enter');
      const buttons = [q.answer(true), q.answer(false), q.previous, q.next, q.later, q.all, q.finish];
      const sizes = [[390, 844], [320, 568], [375, 667], ...shortScreens, [1280, 800], [1920, 1080]] as const;
      await q.next.press('Enter');
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.scrollTo(0, 0));
        const places = new Set<string>();
        for (const lines of [1, 5, 13]) {
          // Longer than any question there is, in the last case.
          await q.statement.evaluate((el, t) => { el.textContent = t; }, text(lines));
          await expectInView(page, buttons);
          places.add(JSON.stringify(await Promise.all(buttons.map((b) => b.boundingBox()))));
        }
        expect(places.size, `${width}x${height}`).toBe(1);
      }
    });

    test('a second tap on Next never answers the question that comes', async ({ page }) => {
      const q = parts(page, locale);
      await press(page, q.start);
      await page.clock.runFor(readTime);
      // As if the question had moved True under the finger.
      await page.addStyleTag({ content: '[data-answer="true"] { position: fixed; z-index: 9; inset: 40% 20%; }' });
      const yes = q.root.locator('[data-answer="true"]');
      const box = (await yes.boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await yes.evaluate((el) => { el.style.display = 'none'; });
      await page.addStyleTag({ content: '[data-next] { position: fixed; z-index: 8; inset: 40% 20%; }' });
      await page.mouse.click(x, y);
      await expect(q.progress(2)).toBeVisible();
      await yes.evaluate((el) => { el.style.display = ''; });
      await page.clock.runFor(800);
      await page.mouse.click(x, y);
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'false');
      await page.clock.runFor(readTime);
      await page.mouse.click(x, y);
      await expect(q.answer(true)).toHaveAttribute('aria-pressed', 'true');
    });

    test('the buttons keep clear of the edges of the phone, and let go when the text is very large', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34, left: 40, right: 40 } });
      await page.setViewportSize({ width: 390, height: 844 });
      const box = (await q.finish.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(844 - 34);
      expect((await q.answer(true).boundingBox())!.x).toBeGreaterThanOrEqual(40);
      await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await page.setViewportSize({ width: 390, height: 600 });
      const actions = q.question.locator('[data-actions]');
      await expect(actions).toHaveCSS('position', 'static');
      const [read, below] = await Promise.all([q.statement, actions].map((x) => x.boundingBox()));
      expect(below!.y).toBeGreaterThanOrEqual(read!.y + read!.height);
    });

    test('the start and the end of a test are on a short screen without scrolling', async ({ page }) => {
      const q = parts(page, locale);
      for (const [width, height] of shortScreens) {
        await page.setViewportSize({ width, height });
        await page.reload();
        await expectInView(page, [q.heading(copy.start.heading), q.start.or(q.resume)]);
        await q.start.or(q.resume).press('Enter');
        await q.finish.press('Enter');
        await expectInView(page, [q.confirm, q.cancel]);
        await q.cancel.press('Enter');
      }
    });

    test('Finish names the open questions, and each leads to it', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      await answerAll(page, locale, (n) => (n === 7 || n === 31 ? null : true));
      await q.later.press('Enter');
      await q.finish.press('Enter');
      const numbers = (name: string) => q.root.getByRole('group', { name, exact: true }).getByRole('button');
      await expect(numbers(copy.list.unanswered)).toHaveText(['7', '31']);
      await expect(numbers(copy.list.later)).toHaveText(['50']);
      await q.item(31, false).press('Enter');
      await expect(q.progress(31)).toBeVisible();
      await expect(q.question).toBeFocused();
      await q.answer(true).press('Enter');
      await q.finish.press('Enter');
      await expect(numbers(copy.list.unanswered)).toHaveText(['7']);
      await q.item(7, false).press('Enter');
      await q.answer(true).press('Enter');
      await q.finish.press('Enter');
      await expect(q.root.getByRole('group', { name: copy.list.unanswered, exact: true })).toBeHidden();
      await q.item(50, true, true).press('Enter');
      await expect(q.progress(50)).toBeVisible();
    });

    test('a topic of the result leads to its mistakes, opened', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      const asked = await answerAll(page, locale, (n) => n > 20);
      await q.finish.press('Enter');
      await q.confirm.press('Enter');
      const wrong = asked.slice(0, 20);
      for (const list of ['[data-study]', '[data-topics]']) {
        const link = q.root.locator(`${list} button`).first();
        const name = (await link.textContent())!;
        const mine = wrong.filter((x) => x.topic === topics.find((t) => t.name[locale] === name)!.id);
        await link.press('Enter');
        await expect(q.heading(fill(copy.result.reviewTopic, { topic: name }))).toBeFocused();
        const visible = q.reviewed.filter({ visible: true });
        await expect(visible).toHaveCount(mine.length);
        for (const [i, x] of mine.entries()) {
          await expect(visible.nth(i)).toContainText(x.statement[locale]);
          await expect(visible.nth(i).locator('[data-why]')).toBeVisible();
        }
      }
      // A topic without a mistake leads nowhere.
      const clean = topics.filter((t) => !wrong.some((x) => x.topic === t.id));
      for (const t of clean) await expect(q.root.getByRole('button', { name: t.name[locale], exact: true })).toHaveCount(0);
      await q.showAll.press('Enter');
      await expect(q.reviewed.filter({ visible: true })).toHaveCount(20);
      await expect(q.heading(copy.result.reviewHeading)).toBeVisible();
    });

    test('the missed questions can be practised, with the answer at once, and nothing is kept of it', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      const wrong = [4, 9];
      const asked = await answerAll(page, locale, (n) => (n === 30 ? null : !wrong.includes(n)));
      await q.finish.press('Enter');
      await q.confirm.press('Enter');
      await expect(q.practise).toHaveText(fill(copy.result.practiseSome, { n: 3 }));
      const kept = await storedData(page);
      await q.practise.press('Enter');
      const practice = q.practice;
      const next = practice.locator('[data-practice-next]');
      for (const [i, n] of [...wrong, 30].entries()) {
        const x = asked[n - 1]!;
        await expect(practice.getByText(fill(copy.practice.progress, { n: i + 1, total: 3 }), { exact: true })).toBeVisible();
        await expect(practice.getByRole('group')).toBeFocused();
        await expect(practice.locator('[data-practice-statement]')).toHaveText(x.statement[locale]);
        await expect(practice.locator('[data-practice-reply]')).toBeHidden();
        await expect(next).toBeDisabled();
        await expect(q.clock).toBeHidden();
        const right = i !== 1;
        await q.answer(right ? x.answer : !x.answer).press('Enter');
        const { correct, incorrect, is } = getCopy(locale).answers;
        await expect(practice.locator('.verdict')).toContainText(right ? correct : incorrect);
        await expect(practice.locator('.verdict')).toContainText(
          fill(is, { answer: x.answer ? q.words.true : q.words.false }));
        await expect(practice.locator('[data-practice-why]')).toHaveText(x.explanation[locale]);
        await expect(q.root.getByRole('status')).toContainText(x.explanation[locale]);
        await expect(practice.getByRole('link')).toHaveText(x.basis.map((b) => basisText(b, locale)));
        // The answer given stays.
        await q.answer(right ? !x.answer : x.answer).press('Enter');
        await expect(practice.locator('.verdict')).toContainText(right ? correct : incorrect);
        await expect(next).toHaveText(copy.practice.next);
        await next.press('Enter');
      }
      // The end says how it went, and offers the one that is still missed.
      const score = practice.locator('[data-practice-score]');
      const more = practice.locator('[data-practice-more]');
      await expect(score).toHaveText(fill(copy.practice.score, { n: 2, total: 3 }));
      await expect(score).toBeFocused();
      await expect(practice.getByRole('group')).toBeHidden();
      await expect(more).toHaveText(copy.practice.moreOne);
      await more.press('Enter');
      const still = asked[wrong[1]! - 1]!;
      await expect(practice.locator('[data-practice-statement]')).toHaveText(still.statement[locale]);
      await q.answer(still.answer).press('Enter');
      await next.press('Enter');
      await expect(score).toHaveText(fill(copy.practice.score, { n: 1, total: 1 }));
      await expect(more).toBeHidden();
      await practice.locator('[data-practice-done]').press('Enter');
      await expect(q.score(47)).toBeVisible();
      await expect(q.practise).toBeFocused();
      expect(await storedData(page)).toEqual(kept);
      // It can be left at any time, and starts again from the first.
      await q.practise.press('Enter');
      await practice.locator('[data-practice-back]').press('Enter');
      await expect(q.score(47)).toBeVisible();
      await page.reload();
      await expect(q.start).toBeVisible();
      expect(await storedData(page)).toEqual(kept);
    });

    test('nothing to practise after a test without mistakes', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      await answerAll(page, locale, () => true);
      await q.finish.press('Enter');
      await q.confirm.press('Enter');
      await expect(q.score(total)).toBeVisible();
      await expect(q.practise).toBeHidden();
    });

    test('with only a test under way, the fold says there are no results yet', async ({ page }) => {
      const q = parts(page, locale);
      await q.start.press('Enter');
      await page.reload();
      await expect(q.text(copy.start.recentHeading)).toHaveCount(0);
      await expect(q.root.locator('[data-saved] summary')).toHaveText(copy.start.savedHeading);
      await q.openSaved();
      await expect(q.text(copy.start.savedOnly)).toBeVisible();
      await expect(q.clear).toBeVisible();
    });

    test('the car keeps to the left lane', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const at = await page.evaluate(() => {
        const box = (name: string) => document.querySelector(`[data-strip] ${name}`)!.getBoundingClientRect();
        return { wheels: box('.car').bottom, road: box('.road') };
      });
      // It goes right, so its left is the far half of the road.
      expect(at.wheels).toBeGreaterThan(at.road.top);
      expect(at.wheels).toBeLessThan(at.road.top + at.road.height / 2);
    });
  });

  const showsNotice = async (page: Page) => {
    await page.goto(mockUrl(locale));
    const q = parts(page, locale);
    await expect(q.text(copy.start.noScript)).toBeVisible();
    await expect(q.heading(copy.start.heading)).toBeVisible();
    await expect(q.root.getByRole('button')).toHaveCount(0);
  };

  test(`shows the notice and no dead buttons when the script fails to load (${locale})`, async ({ page }) => {
    const blocked = await blockScripts(page);
    await showsNotice(page);
    expect(blocked.length).toBeGreaterThan(0);
  });

  test(`a slow script brings the test, and until then nothing says it is missing (${locale})`, async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto(mockUrl(locale), { waitUntil: 'commit' });
    const q = parts(page, locale);
    await expect(q.heading(copy.start.heading)).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(q.text(copy.start.noScript)).toBeHidden();
    release();
    await expect(q.start).toBeVisible();
    await expect(q.text(copy.start.noScript)).toBeHidden();
  });

  test.describe(`mock test without JavaScript (${locale})`, () => {
    test.use({ javaScriptEnabled: false });
    test('shows the notice and no dead buttons', ({ page }) => showsNotice(page));
  });
}

test('the drafts site keeps every page out of search engines, and the other sites none', async ({ page }) => {
  for (const path of ['', 'privacy/', 'mock/']) {
    await page.goto(`${draftSite}/${path}`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    for (const site of [closedSite, openSite]) {
      await page.goto(`${site}/${path}`);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    }
  }
});

test('Japanese questions and explanations do not break inside words', async ({ page }) => {
  test.slow();
  const texts = mockQuestions.flatMap((q) => [
    { text: q.statement.ja, places: ['[data-statement]', '[data-review] [data-text]'] },
    { text: q.explanation.ja, places: ['[data-review] [data-why]'] },
  ]);
  await page.goto(mockUrl('ja'));
  // The question card and the review show at once, so that both can be measured.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-screen], [data-view="question"]'))
      el.hidden = false;
    const mistake = document.querySelector<HTMLTemplateElement>('template[data-mistake]')!;
    document.querySelector('[data-review]')!.append(mistake.content.cloneNode(true));
    document.querySelector<HTMLDetailsElement>('[data-review] details')!.open = true;
  });
  /** The place in the text at the start of every line but the first. */
  const lineStarts = () => page.evaluate((texts) => texts.map(({ text, places }) => {
    const starts = new Set<number>();
    for (const place of places) {
      const el = document.querySelector(place)!;
      el.textContent = text;
      const range = document.createRange();
      let line: number | undefined;
      for (let i = 0; i < text.length; i++) {
        if ('\u2060\u200b'.includes(text[i]!)) continue;
        range.setStart(el.firstChild!, i);
        range.setEnd(el.firstChild!, i + 1);
        const { top } = range.getBoundingClientRect();
        if (line !== undefined && top - line > 4) starts.add(i);
        line = top;
      }
    }
    return [...starts];
  }), texts);
  // The first round asks for the fonts of every character.
  await lineStarts();
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  const bare = (text: string) => text.replace(/[\u2060\u200b]/g, '');
  for (const width of [320, 324, 327, 354, 375, 390, 460, 480, 520, 820, 900, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const all = await lineStarts();
    expect(all.flat().length).toBeGreaterThan(texts.length);
    const broken = all.flatMap((starts, n) => starts.flatMap((i) => {
      const [before, after] = [texts[n]!.text.slice(0, i), texts[n]!.text.slice(i)];
      if (before.endsWith('\u200b')) return [];
      return before.endsWith('\u2060') || cutsWord(bare(before), bare(after))
        ? [`${bare(before).slice(-8)}/${bare(after).slice(0, 8)}`] : [];
    }));
    expect.soft([...new Set(broken)], `at ${width}px`).toEqual([]);
  }
});
