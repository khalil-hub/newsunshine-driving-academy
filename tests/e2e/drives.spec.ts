import { expect, test, type Page } from '@playwright/test';
import { questions, sceneIds, type Question } from '../../src/data/questions';
import { getCopy, locales, localePath } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { driveOf, finishGame, firstDrive, gameParts, laterDrive, onSign, openDrive } from './helpers';

const key = 'drive-left-japan.met';
const scenesOf = (asked: Question[]) => asked.map((q) => q.scene);
const five = sceneIds.slice(0, 5);

/** Fails the test if the page throws. */
function errorsOf(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

for (const locale of locales) {
  const { game: copy, answers } = getCopy(locale);
  const total = sceneIds.length;

  test.describe(`drives (${locale})`, () => {
    test('the first meets the first five, and no later one repeats a question of the last, also after a new visit', async ({ page }) => {
      test.slow();
      await page.goto(localePath(locale));
      const g = gameParts(page, locale);
      let before = await finishGame(page, locale);
      expect(scenesOf(before)).toEqual(five);
      await expect(g.met).toHaveText(fill(copy.met, { n: 5, total }));
      await expect(page.locator('[data-met].met')).toHaveCount(5);
      for (let n = 2; n <= 5; n++) {
        if (n === 3) await page.reload();
        else await g.again.press('Enter');
        const now = await finishGame(page, locale, undefined, n === 3);
        for (const q of now) expect(before).not.toContainEqual(q);
        expect(new Set([...scenesOf(before), ...scenesOf(now)]).size).toBe(total);
        expect(scenesOf(before)).not.toContain(now[0]!.scene);
        for (const [i, q] of now.entries())
          await expect(g.member(i)).toHaveAccessibleName(`${copy.found[q.scene].name}: ${answers.correct}`);
        before = now;
      }
    });

    test('the album tells who was met and whose two answers are known', async ({ page }) => {
      const all = questions.map((q) => q.id);
      const start = async (log: object) => {
        await page.goto(localePath(locale));
        await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [key, JSON.stringify(log)]);
        await page.goto('about:blank');
        await openDrive(page, locale);
      };
      const g = gameParts(page, locale);
      // All met, and one of the two answers known of each: the five of this drive get their second.
      await start({ last: [], met: sceneIds, right: driveOf('13579').map((q) => q.id) });
      await finishGame(page, locale, (i) => i > 0);
      await expect(g.met).toHaveText(fill(copy.metAll, { n: 4, total }));
      await expect(page.locator('[data-met].known')).toHaveCount(4);
      await start({ last: [], met: sceneIds, right: all });
      await finishGame(page, locale, () => false);
      await expect(g.met).toHaveText(copy.knownAll);
    });

    test('with nothing to retry, another drive is a full button', async ({ page }) => {
      const g = gameParts(page, locale);
      await openDrive(page, locale);
      await finishGame(page, locale, (i) => i > 0);
      await expect(g.again).toHaveClass('link-button');
      await openDrive(page, locale);
      await finishGame(page, locale);
      await expect(g.again).toHaveClass('button');
      await g.again.press('Enter');
      await expect(g.progress(1)).toBeVisible();
    });

    test('a switch of the language and back keeps the drive, from the warm-up to the result', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openDrive(page, locale, laterDrive);
      const other = locale === 'en' ? 'ja' : 'en';
      const thereAndBack = async () => {
        for (const to of [other, locale] as const) {
          await page.getByRole('link', { name: getCopy(to).nav.languages[to], exact: true }).click();
          await expect(page.locator('html')).toHaveAttribute('lang', to);
        }
      };
      const g = gameParts(page, locale);
      await thereAndBack();
      await g.left.press('Enter');
      for (const q of driveOf(laterDrive)) {
        await expect(g.statement).toHaveText(q.statement[locale]);
        await thereAndBack();
        await g.answer(!q.answer).press('Enter');
        await expect(g.feedback).toContainText(copy.found[q.scene].line);
        await g.next.press('Enter');
      }
      await thereAndBack();
      await expect(g.score(0)).toBeVisible();
      // The retry asks the other questions, and they come along too.
      await g.retry.press('Enter');
      const q = await onSign(page, locale);
      expect(q).toEqual(driveOf('bdf59')[0]);
      await thereAndBack();
      await expect(g.statement).toHaveText(q.statement[locale]);
    });

    for (const right of [true, false])
      test(`every scene ends as it should after a ${right ? 'right' : 'wrong'} answer, and waits`, async ({ page }) => {
        test.slow();
        const errors = errorsOf(page);
        await page.clock.install();
        const g = gameParts(page, locale);
        const picture = () => g.scene.evaluate((el: HTMLCanvasElement) => el.toDataURL());
        for (const drive of [firstDrive, laterDrive]) {
          await openDrive(page, locale, drive);
          await expect(page.locator('[data-scene].ready')).toHaveCount(1);
          await g.left.press('Enter');
          await page.clock.runFor(3600);
          for (const q of driveOf(drive)) {
            await expect(g.statement).toHaveText(q.statement[locale]);
            const before = await picture();
            await g.answer(right ? q.answer : !q.answer).press('Enter');
            await page.clock.runFor(2000);
            await expect(g.feedback).toContainText(copy.found[q.scene].line);
            await expect(g.feedback.locator('.verdict').filter({ visible: true }))
              .toHaveText(right ? answers.correct : answers.incorrect);
            // Once at rest, it stays so until the visitor drives on.
            await page.clock.runFor(9000);
            const rest = await picture();
            expect(rest).not.toBe(before);
            await page.clock.runFor(2000);
            expect(await picture(), q.id).toBe(rest);
            await g.next.press('Enter');
            // Less than a second to clear the road, and the drive.
            await page.clock.runFor(3100);
          }
          await expect(g.score(right ? 5 : 0)).toBeVisible();
        }
        expect(errors).toEqual([]);
      });

    /** Ways for the browser to refuse, and things that no longer make sense. */
    const refusals: Record<string, () => void> = {
      refused: () => Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('refused'); } }),
      full: () => { Storage.prototype.setItem = () => { throw new Error('full'); }; },
    };
    for (const [name, refuse] of Object.entries(refusals))
      test(`everything works for this visit when storage is ${name}`, async ({ page }) => {
        const errors = errorsOf(page);
        await page.addInitScript(refuse);
        await page.goto(localePath(locale));
        const g = gameParts(page, locale);
        const before = await finishGame(page, locale);
        expect(scenesOf(before)).toEqual(five);
        await g.again.press('Enter');
        const now = await finishGame(page, locale, undefined, false);
        for (const q of now) expect(before).not.toContainEqual(q);
        await expect(g.met).toHaveText(new RegExp(`^${fill(copy.metAll, { n: '@', total }).split('@')[0]}`));
        await page.reload();
        expect(scenesOf(await finishGame(page, locale))).toEqual(five);
        expect(errors).toEqual([]);
      });

    test('damaged or old data in the browser starts the drives again', async ({ page }) => {
      test.slow();
      const errors = errorsOf(page);
      const g = gameParts(page, locale);
      const ids = questions.map((q) => q.id);
      for (const stored of [
        '{', 'null', '7', '"met"', '[]', '{"last":5,"met":{},"right":null}',
        JSON.stringify({ last: ['gone', 'also-gone'], met: ['nobody', 7], right: ['gone', null] }),
        JSON.stringify({ last: ids.slice(0, 3), met: [], right: [] }),
        JSON.stringify({ last: ids, met: [], right: [] }),
      ]) {
        await page.goto(localePath(locale));
        await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [key, stored]);
        await page.reload();
        expect(scenesOf(await finishGame(page, locale)), stored).toEqual(five);
        await expect(g.met, stored).toHaveText(fill(copy.met, { n: 5, total }));
        expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).met, key), stored).toEqual(five);
      }
      expect(errors).toEqual([]);
    });
  });
}
