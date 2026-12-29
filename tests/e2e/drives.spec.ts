import { expect, test, type Page } from '@playwright/test';
import { questions, sceneIds, type Question } from '../../src/data/questions';
import { getCopy, locales, localePath } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { driveOf, finishGame, firstDrive, gameParts, laterDrive, onSign, openDrive, shortScreens } from './helpers';

const key = 'drive-left-japan.met';
const scenesOf = (asked: Question[]) => asked.map((q) => q.scene);
const five = sceneIds.slice(0, 5);

/** Fails the test if the page throws. */
function errorsOf(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

/**
 * What can be seen of the red 5 metres, read from the picture: how high it is beside the yellow words of
 * its label, in pixels, and whether it goes on to the left and right of the label.
 */
const fiveMetres = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-scene]')!;
    const box = canvas.getBoundingClientRect();
    const scale = canvas.width / box.width;
    const { data, width, height } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    const covers = [...document.querySelectorAll('[data-sign], [data-feedback]')].map((el) => el.getBoundingClientRect());
    const at = (x: number, y: number): [number, number, number] => {
      const [px, py] = [x + box.left, y + box.top];
      if (covers.some((r) => px >= r.left && px <= r.right && py >= r.top && py <= r.bottom)) return [0, 0, 0];
      const i = (Math.round(y * scale) * width + Math.round(x * scale)) * 4;
      return [data[i]!, data[i + 1]!, data[i + 2]!];
    };
    const yellow = ([r, g, b]: number[]) => r! > 235 && g! > 180 && b! < 70;
    const red = ([r, g, b]: number[]) => r! > 150 && r! < 225 && g! < 90 && b! > 40 && b! < 110;
    const [wide, high] = [width / scale, height / scale];
    // The label is the lowest yellow thing in the picture.
    let bottom = 0;
    for (let y = 0; y < high - 1; y++) for (let x = 0; x < wide - 1; x++) if (yellow(at(x, y))) bottom = y;
    let [from, to] = [wide, 0];
    for (let y = bottom - 8; y <= bottom; y++)
      for (let x = 0; x < wide - 1; x++) if (yellow(at(x, y))) [from, to] = [Math.min(from, x), Math.max(to, x)];
    const column = (x: number) => {
      let n = 0;
      for (let y = bottom - 60; y < bottom + 60; y++) if (y > 0 && y < high - 1 && red(at(x, y))) n++;
      return n;
    };
    const [left, right] = [column(from - 16), column(to + 16)];
    return { high: Math.max(left, right), left: left > 0, right: right > 0 };
  });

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
      await expect(g.rings.and(page.locator('.met'))).toHaveCount(5);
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
      await expect(g.rings.and(page.locator('.known'))).toHaveCount(4);
      await start({ last: [], met: sceneIds, right: all });
      await finishGame(page, locale, () => false);
      await expect(g.met).toHaveText(fill(copy.knownAll, { total }));
    });

    test('another drive is a button beside Share, with mistakes and without', async ({ page }) => {
      const g = gameParts(page, locale);
      for (const right of [false, true]) {
        await openDrive(page, locale);
        await finishGame(page, locale, () => right);
        await expect(g.again).toHaveClass(/^button/);
        const [again, share] = await Promise.all([g.again, g.share].map(async (x) => (await x.boundingBox())!));
        expect(again!.y).toBeCloseTo(share!.y, 0);
        expect(again!.width).toBeCloseTo(share!.width, 0);
      }
      await g.again.press('Enter');
      await expect(g.progress(1)).toBeVisible();
    });

    test('the opening shows a returning visitor who they have met, and moves nothing for it', async ({ page }) => {
      const g = gameParts(page, locale);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const boxes = () => Promise.all([g.sign, g.left, g.right].map((x) => x.boundingBox()));
      for (const [width, height] of [[320, 568], [390, 844], [1280, 800], ...shortScreens]) {
        await page.setViewportSize({ width: width!, height: height! });
        await page.goto(localePath(locale));
        await page.evaluate(() => document.fonts.ready.then(() => {}));
        await expect(g.opening).toBeHidden();
        const before = await boxes();
        await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [
          key, JSON.stringify({ last: [], met: ['train', 'cat'], right: driveOf('01').map((q) => q.id) }),
        ]);
        await page.reload();
        await page.evaluate(() => document.fonts.ready.then(() => {}));
        await expect(g.opening).toBeVisible();
        await expect(g.opening).toHaveAccessibleName(fill(copy.met, { n: 2, total }));
        await expect(g.opening.locator('.met')).toHaveCount(2);
        await expect(g.opening.locator('.known')).toHaveCount(1);
        const at = `${width}x${height}`;
        const now = await boxes();
        expect(now, at).toEqual(before);
        // In the sky: below the sign, and above the road, which starts 40% down the gap.
        const rings = (await g.opening.boundingBox())!;
        const [sign] = now;
        const signEnd = sign!.y + sign!.height;
        const cockpit = (await g.root.locator('[data-cockpit]').boundingBox())!;
        expect(rings.y, at).toBeGreaterThan(signEnd);
        expect(rings.y + rings.height, at).toBeLessThanOrEqual(signEnd + (cockpit.y - signEnd) * 0.4 + 14);
        await page.evaluate(() => localStorage.clear());
      }
      await g.left.press('Enter');
      await expect(g.opening).toBeHidden();
    });

    test('two tabs do not take from each other who was met and what was right', async ({ page, context }) => {
      const other = await context.newPage();
      await openDrive(page, locale);
      await openDrive(other, locale, laterDrive);
      await finishGame(page, locale);
      await finishGame(other, locale, () => false);
      await expect(gameParts(other, locale).met).toHaveText(fill(copy.metAll, { n: 0, total }));
      const kept = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
      expect([...kept.met].sort()).toEqual([...sceneIds].sort());
      expect([...kept.right].sort()).toEqual(driveOf(firstDrive).map((q) => q.id).sort());
      expect(kept.last).toEqual(driveOf(laterDrive).map((q) => q.id));
    });

    test('a jump that the browser cancels does not freeze the game', async ({ page }) => {
      const errors = errorsOf(page);
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await finishGame(page, locale);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => {
        const { animate } = Element.prototype;
        Element.prototype.animate = function (...args) {
          const animation = animate.apply(this, args);
          setTimeout(() => animation.cancel(), 20);
          return animation;
        };
      });
      await g.member(0).press('Enter');
      await expect(g.card).toBeVisible();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      await g.again.press('Enter');
      await expect(g.progress(1)).toBeVisible();
      expect(errors).toEqual([]);
    });

    for (const right of [true, false])
      test(`the 5 metres stay in sight with their label on them after a ${right ? 'right' : 'wrong'} answer`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const g = gameParts(page, locale);
        for (const [width, height] of [[390, 844], [320, 568], [1280, 800], ...shortScreens]) {
          for (const drive of [firstDrive, '13579']) {
            await page.setViewportSize({ width: width!, height: height! });
            await openDrive(page, locale, drive, '', '1-1-01234-fxxxx-1-x');
            await page.evaluate(() => document.fonts.ready.then(() => {}));
            await expect(page.locator('[data-scene].ready')).toHaveCount(1);
            const { answer } = driveOf(drive)[1]!;
            await g.answer(right ? answer : !answer).press('Enter');
            await expect(g.feedback).toBeVisible();
            // The picture comes a frame after the words.
            await expect(async () => {
              const zone = await fiveMetres(page);
              expect(zone.high, `${width}x${height}`).toBeGreaterThanOrEqual(12);
              expect([zone.left, zone.right], `${width}x${height}`).toEqual([true, true]);
            }).toPass({ timeout: 3000 });
          }
        }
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
