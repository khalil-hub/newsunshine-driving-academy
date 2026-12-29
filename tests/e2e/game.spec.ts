import { expect, test, type Locator, type Page } from '@playwright/test';
import { questions as pool } from '../../src/data/questions';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { otherOf } from '../../src/lib/drive';
import {
  answerFirst, blockScripts, driveOf, expectInView, finishGame, firstDrive, gameParts, holdScripts, laterDrive, openDrive,
  shortScreens, storedData,
} from './helpers';

/** Every test here drives past the same five questions, unless it says otherwise. */
const questions = driveOf(firstDrive);
const last = questions.length - 1;
/** More than the time of a drive, and of a reveal. */
const drive = 3100;
const reveal = 2000;
/** Longer than the page ignores further clicks after a press. */
const settle = 600;

type Game = ReturnType<typeof gameParts>;

/** Opens the page with its clock stopped, so that nothing depends on how fast the machine is. */
async function openGame(page: Page, locale: Locale): Promise<Game> {
  await page.clock.install();
  await openDrive(page, locale);
  await expect(page.locator('[data-scene].ready')).toHaveCount(1);
  return gameParts(page, locale);
}

const centre = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
};

/** Drags the wheel round its hub by this many degrees. */
async function turnWheel(page: Page, g: Game, degrees: number) {
  const { x, y, width } = await centre(g.wheel);
  const at = (angle: number) => {
    const a = ((angle - 90) * Math.PI) / 180;
    return [x + Math.cos(a) * width * 0.4, y + Math.sin(a) * width * 0.4] as const;
  };
  await page.mouse.move(...at(0));
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(...at((degrees * i) / 6));
  await page.mouse.up();
}

async function swipe(page: Page, g: Game, pixels: number) {
  const { x } = await centre(g.scene);
  const y = (await g.sign.boundingBox())!;
  const from = y.y + y.height + 60;
  await page.mouse.move(x, from);
  await page.mouse.down();
  await page.mouse.move(x + pixels, from, { steps: 5 });
  await page.mouse.up();
}

/** The ways to go left (True) or right (False). */
const ways: Record<string, (page: Page, g: Game, value: boolean) => Promise<unknown>> = {
  button: (_, g, value) => ((value ? g.left : g.right).or(g.answer(value))).click(),
  wheel: (page, g, value) => turnWheel(page, g, value ? -80 : 80),
  swipe: (page, g, value) => swipe(page, g, value ? -100 : 100),
  'arrow keys': (page, _, value) => page.keyboard.press(value ? 'ArrowLeft' : 'ArrowRight'),
};

for (const locale of locales) {
  const { game: copy, answers } = getCopy(locale);
  const other = locale === 'en' ? 'ja' : 'en';
  const total = questions.length;

  test.describe(`game (${locale})`, () => {
    test('opens with the side of the road, and gives nothing away', async ({ page, isMobile }) => {
      const g = await openGame(page, locale);
      await expect(g.root.getByRole('heading', { level: 1 })).toHaveText(copy.heading);
      await expect(g.root.getByText(copy.audience, { exact: true })).toBeVisible();
      await expect(g.root.getByText(copy.hint.wheel, { exact: true })).toBeVisible();
      // The keys are for a machine that has them.
      await expect(g.root.getByText(copy.hint.keys, { exact: true })).toBeVisible({ visible: !isMobile });
      await expect(g.root.getByRole('button')).toHaveCount(2);
      for (const button of [g.left, g.right]) await expect(button).toBeInViewport({ ratio: 1 });
      for (const hidden of [g.question, g.feedback, g.result]) await expect(hidden).toBeHidden();
      await expect(page.locator('body')).toBeFocused();
    });

    for (const [name, steer] of Object.entries(ways))
      test(`can be played from start to end by ${name}`, async ({ page }) => {
        test.slow();
        const g = await openGame(page, locale);
        await steer(page, g, true);
        await expect(g.live).toHaveText(copy.leftYes);
        await page.clock.runFor(500 + drive);
        for (const [i, q] of questions.entries()) {
          await expect(g.progress(i + 1)).toBeVisible();
          await expect(g.statement).toHaveText(q.statement[locale]);
          await expect(g.question).toBeFocused();
          await expect(g.feedback).toBeHidden();
          // The second one wrong.
          const right = i !== 1;
          await steer(page, g, right ? q.answer : !q.answer);
          await page.clock.runFor(reveal);
          await expect(g.feedback).toBeVisible();
          const verdict = right ? answers.correct : answers.incorrect;
          const truth = fill(answers.is, { answer: q.answer ? answers.true : answers.false });
          await expect(g.feedback.locator('.verdict').filter({ visible: true })).toHaveText(verdict);
          await expect(g.feedback.getByText(truth, { exact: true })).toBeVisible();
          await expect(g.feedback).toContainText(copy.found[questions[i]!.scene].line);
          await expect(g.feedback).toContainText(q.explanation[locale]);
          await expect(g.feedback).toContainText(q.basis[locale]);
          await expect(g.live).toHaveText(`${verdict} ${truth} ${copy.found[questions[i]!.scene].line} ${q.explanation[locale]}`);
          await expect(g.next).toHaveText(i < last ? copy.next : copy.seeResult);
          await expect(g.next).toBeFocused();
          await expect(g.next).toBeInViewport({ ratio: 1 });
          if (name === 'arrow keys') await page.keyboard.press('Enter');
          else await g.next.click();
          await page.clock.runFor(drive);
        }
        await expect(g.score(4)).toBeFocused();
        await expect(g.sign).toContainText(copy.missedOne);
        await expect(g.result).toContainText(copy.mockSoon);
        await expect(g.retry).toHaveText(copy.retryOne);
        for (const i of questions.keys())
          await expect(g.member(i)).toHaveAccessibleName(
            `${copy.found[questions[i]!.scene].name}: ${i === 1 ? answers.incorrect : answers.correct}`);
        // Who was met, what was right and what was asked, and nothing more.
        const { local, ...elsewhere } = await storedData(page);
        expect(elsewhere).toEqual({ session: {}, cookies: [] });
        expect(Object.keys(local)).toEqual(['drive-left-japan.met']);
        expect(JSON.parse(local['drive-left-japan.met']!)).toEqual({
          last: questions.map((q) => q.id),
          met: questions.map((q) => q.scene),
          right: questions.filter((_, i) => i !== 1).map((q) => q.id),
        });
      });

    test('can be played with Tab and Enter alone', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      const press = async (target: Locator) => {
        for (let i = 0; i < 10 && !(await target.evaluate((el) => el === document.activeElement)); i++)
          await page.keyboard.press('Tab');
        await expect(target).toBeFocused();
        await page.keyboard.press('Enter');
      };
      await press(g.left);
      for (const q of questions) {
        await press(g.answer(q.answer));
        await press(g.next);
      }
      await expect(g.score(total)).toBeFocused();
      await expect(g.sign).toContainText(copy.missedNone);
      await expect(g.retry).toBeHidden();
    });

    test('the other side of the road is put right, and the visitor chooses again', async ({ page }) => {
      const g = await openGame(page, locale);
      await g.right.click();
      await expect(g.sign.getByText(copy.rightNo, { exact: true })).toBeVisible();
      await expect(g.sign.getByText(copy.turnLeft, { exact: true })).toBeVisible();
      await expect(g.live).toHaveText(`${copy.rightNo} ${copy.turnLeft}`);
      await page.clock.runFor(drive);
      // The button to press says so too, until it is.
      await expect(g.left).toHaveClass(/glow/);
      await expect(g.right).not.toHaveClass(/glow/);
      await expect(g.question).toBeHidden();
      await g.left.click();
      await page.clock.runFor(500 + drive);
      await expect(g.progress(1)).toBeVisible();
    });

    test('a small turn of the wheel, a short swipe or a tap on the road answers nothing', async ({ page }) => {
      const g = await openGame(page, locale);
      await turnWheel(page, g, -40);
      await swipe(page, g, -50);
      await swipe(page, g, 0);
      await page.clock.runFor(drive);
      await expect(g.question).toBeHidden();
      await expect(g.live).toHaveText('');
      await expect(g.root.locator('[data-rim]')).toHaveAttribute('transform', /^rotate\(-?0\.0 /);
    });

    test('retries only the scenes missed, each with its other question, and keeps the others', async ({ page }) => {
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      const wrong = [0, 3];
      await finishGame(page, locale, (i) => !wrong.includes(i));
      await expect(g.score(3)).toBeVisible();
      await expect(g.sign).toContainText(fill(copy.missedSome, { n: 2 }));
      await expect(g.retry).toHaveText(fill(copy.retrySome, { n: 2 }));
      await g.retry.press('Enter');
      for (const i of wrong) {
        await expect(g.progress(i + 1)).toBeVisible();
        const other = otherOf(pool, questions[i]!);
        await expect(g.statement).toHaveText(other.statement[locale]);
        await g.answer(other.answer).press('Enter');
        await expect(g.next).toHaveText(i === 3 ? copy.seeResult : copy.next);
        await g.next.press('Enter');
      }
      await expect(g.score(total)).toBeVisible();
      await expect(g.sign).toContainText(fill(copy.secondGo, { first: 3, total }));
      await expect(g.retry).toBeHidden();
      await g.again.press('Enter');
      await expect(g.progress(1)).toBeVisible();
      await expect(g.root.locator('[data-dot].right, [data-dot].wrong')).toHaveCount(0);
    });

    test('all missed says so, and drives back to question 1 to retry them', async ({ page }) => {
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await finishGame(page, locale, () => false);
      await expect(g.score(0)).toBeVisible();
      await expect(g.sign).toContainText(copy.missedAll);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await g.retry.press('Enter');
      await expect(g.progress(1)).toBeVisible();
      await expect(g.question).toBeFocused();
    });

    test('each one met on the road opens its question, and closes in three ways', async ({ page }) => {
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await finishGame(page, locale, (i) => i !== 1);
      for (const [i, q] of questions.entries()) {
        await g.member(i).press('Enter');
        await expect(g.card).toHaveAccessibleName(copy.found[questions[i]!.scene].line);
        for (const text of [q.statement, q.explanation, q.basis]) await expect(g.card).toContainText(text[locale]);
        await expect(g.card.locator('.verdict').filter({ visible: true }))
          .toHaveText(i === 1 ? answers.incorrect : answers.correct);
        await expect(g.card)
          .toContainText(fill(answers.is, { answer: q.answer ? answers.true : answers.false }));
        if (i === 0) await page.keyboard.press('Escape');
        else if (i === 1) await page.mouse.click(5, 5);
        else await g.card.getByRole('button', { name: copy.close, exact: true }).press('Enter');
        await expect(g.card).toBeHidden();
        await expect(g.member(i)).toBeFocused();
      }
    });

    test('shares the score', async ({ page }) => {
      await page.addInitScript(() => {
        const copied: string[] = [];
        Object.assign(window, { copied });
        Object.defineProperty(navigator, 'share', { value: undefined });
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => void copied.push(t) } });
      });
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await finishGame(page, locale, (i) => i > 0);
      await g.share.press('Enter');
      await expect(g.share).toHaveText(copy.copied);
      expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied))
        .toEqual([`${fill(copy.shareText, { n: 4, total })} ${page.url()}`]);
      // After a retry it tells the first go too.
      await g.retry.press('Enter');
      await g.answer(!questions[0]!.answer).press('Enter');
      await g.next.press('Enter');
      await g.share.press('Enter');
      await expect.poll(() => page.evaluate(() => (window as unknown as { copied: string[] }).copied[1]))
        .toBe(`${fill(copy.shareAgain, { first: 4, n: total, total })} ${page.url()}`);
    });

    test('gives the text to copy by hand when the browser refuses', async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: undefined });
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error()) } });
      });
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await finishGame(page, locale, () => true);
      await g.share.press('Enter');
      await expect(g.result.getByText(copy.shareFailed)).toBeVisible();
      await expect(g.result).toContainText(`${fill(copy.shareText, { n: total, total })} ${page.url()}`);
      await expect(g.share).not.toHaveText(copy.copied);
      await g.again.press('Enter');
      await finishGame(page, locale, () => true, false);
      await expect(g.result.getByText(copy.shareFailed)).toBeHidden();
    });

    for (const road of [firstDrive, laterDrive]) test(`everything to play with is on a short screen without scrolling (${road})`, async ({ page }) => {
      test.slow();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const [width, height] of shortScreens) {
        await page.setViewportSize({ width, height });
        await openDrive(page, locale, road);
        await page.evaluate(() => document.fonts.ready.then(() => {}));
        const g = gameParts(page, locale);
        const apart = async (below: Locator) => {
          const [sign, other] = await Promise.all([g.sign, below].map(async (x) => (await x.boundingBox())!));
          // The two are apart, one above the other or side by side.
          expect(other!.y >= sign!.y + sign!.height || other!.x >= sign!.x + sign!.width).toBe(true);
        };
        await expectInView(page, [g.sign, g.left, g.right]);
        const wheel = await g.wheel.isVisible();
        await expect(g.root.getByText(copy.hint.wheel, { exact: true })).toBeVisible({ visible: wheel });
        await expect(g.root.getByText(copy.hint.swipe, { exact: true })).toBeVisible({ visible: !wheel });
        await g.left.press('Enter');
        for (const [i, q] of driveOf(road).entries()) {
          await expect(g.progress(i + 1)).toBeVisible();
          await expectInView(page, [g.sign, g.answer(true), g.answer(false)]);
          await apart(g.answer(true));
          await g.answer(i === 0 ? !q.answer : q.answer).press('Enter');
          await expectInView(page, [g.sign, g.feedback, g.next]);
          await apart(g.feedback);
          await g.next.press('Enter');
        }
        await expectInView(page, [g.sign, g.retry, g.share, g.again, ...questions.map((_, i) => g.member(i))]);
        await apart(g.result);
      }
    });

    test('a double tap counts once, wherever it lands', async ({ page }) => {
      const g = await openGame(page, locale);
      const twice = async (target: Locator, gap: number) => {
        await page.clock.runFor(settle);
        const { x, y } = await centre(target);
        await page.mouse.click(x, y);
        await page.clock.runFor(gap);
        await page.mouse.click(x, y);
      };
      await twice(g.left, 200);
      await page.clock.runFor(500 + drive);
      await expect(g.progress(1)).toBeVisible();
      await expect(g.feedback).toBeHidden();
      await twice(g.answer(false), 300);
      await page.clock.runFor(reveal);
      await expect(g.feedback).toBeVisible();
      await twice(g.next, 300);
      await page.clock.runFor(drive);
      await expect(g.progress(2)).toBeVisible();
      await expect(g.feedback).toBeHidden();
      // Nor do both buttons, or a key held down.
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 5; i++) await page.keyboard.down('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      await page.clock.runFor(reveal);
      await expect(g.root.locator('[data-correct]')).toBeVisible();
      await page.keyboard.up('ArrowRight');
    });

    test('with reduced motion, every step is there at once and nothing moves', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await countFrames(page);
      const g = await openGame(page, locale);
      await g.right.press('Enter');
      await expect(g.sign.getByText(copy.rightNo, { exact: true })).toBeVisible();
      await g.left.press('Enter');
      await expect(g.progress(1)).toBeVisible();
      await g.answer(false).press('Enter');
      await expect(g.feedback).toBeVisible();
      await page.clock.runFor(100);
      const before = await frames(page);
      await page.clock.runFor(1000);
      expect(await frames(page) - before).toBe(0);
      expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    });

    test('draws only while something moves and the game is on screen', async ({ page }) => {
      await countFrames(page);
      const g = await openGame(page, locale);
      const drawn = async (ms: number) => {
        const before = await frames(page);
        await page.clock.runFor(ms);
        return (await frames(page)) - before;
      };
      await page.clock.runFor(1000);
      expect(await drawn(1000)).toBe(0);
      await g.left.press('Enter');
      expect(await drawn(1000)).toBeGreaterThan(20);
      // Away in the middle of the drive: it stops, and goes on where it was.
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await page.waitForTimeout(200);
      await page.clock.runFor(100);
      expect(await drawn(5000)).toBe(0);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await expect.poll(async () => {
        await page.clock.runFor(300);
        return g.question.evaluate((el) => el === document.activeElement);
      }).toBe(true);
      await page.clock.runFor(1000);
      expect(await drawn(1000)).toBe(0);
    });

    test('arrow keys stay with the slider, the dialog and the rest of the page', async ({ page }) => {
      const g = await openGame(page, locale);
      await page.locator('[data-slider]').focus();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.keyboard.press('ArrowRight');
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: 'instant' }));
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Control+ArrowLeft');
      await page.clock.runFor(drive);
      await expect(g.live).toHaveText('');
      await expect(page.locator('[data-slider]')).toHaveValue('71');
    });

    test('leaves a visitor who has moved on where they are', async ({ page }) => {
      const g = await openGame(page, locale);
      await g.left.click();
      const elsewhere = page.locator('footer summary');
      await elsewhere.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
      await page.clock.runFor(500 + drive);
      await expect(g.progress(1)).toBeVisible();
      await expect(elsewhere).toBeFocused();
    });

    test('switching the language keeps the game where it is', async ({ page }) => {
      await openDrive(page, locale);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      let g = gameParts(page, locale);
      const change = async (to: Locale) => {
        await page.getByRole('link', { name: getCopy(to).nav.languages[to], exact: true }).click();
        await expect(page.locator('html')).toHaveAttribute('lang', to);
        // Nothing is left in the address, so a reload starts afresh.
        await expect(page).toHaveURL(new RegExp(`${localePath(to)}$`));
        g = gameParts(page, to);
      };
      await change(other);
      await expect(g.left).toBeVisible();
      await g.left.press('Enter');
      await g.answer(true).press('Enter');
      await expect(g.feedback).toBeVisible();
      await change(locale);
      await expect(g.feedback).toContainText(questions[0]!.explanation[locale]);
      await expect(g.root.locator('[data-incorrect]')).toBeVisible();
      await g.next.press('Enter');
      await change(other);
      await expect(g.progress(2)).toBeVisible();
      await expect(g.root.locator('[data-dot].wrong')).toHaveCount(1);
      for (const q of questions.slice(1)) {
        await g.answer(q.answer).press('Enter');
        await g.next.press('Enter');
      }
      await change(locale);
      await expect(g.score(4)).toBeVisible();
      await expect(g.retry).toHaveText(copy.retryOne);
      await page.reload();
      await expect(g.left).toBeVisible();
    });

    test('goes on after the visitor leaves the page and comes back', async ({ page }) => {
      await openDrive(page, locale);
      const g = gameParts(page, locale);
      await answerFirst(page, locale, true);
      await g.next.press('Enter');
      await page.goto(localePath(locale, 'privacy/'));
      await page.goBack();
      // The browser may have kept the page as it was. If not, the game starts again.
      await expect(g.progress(2).or(g.left)).toBeVisible();
      await (await g.left.isVisible() ? g.left : g.answer(true)).press('Enter');
      await expect(g.progress(1).or(g.feedback).filter({ visible: true }).first()).toBeVisible();
    });

    test('puts only this language in the page', async ({ page }) => {
      await openDrive(page, locale);
      const html = await page.content();
      for (const q of pool) {
        expect(html).toContain(q.statement[locale]);
        for (const text of [q.statement, q.explanation]) expect(html).not.toContain(text[other]);
      }
    });

    for (const road of [firstDrive, laterDrive]) test(`keeps the road in sight and every button in reach on small, short and wide screens (${road})`, async ({ page }) => {
      test.slow();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const g = gameParts(page, locale);
      const sizes = [[320, 568], [360, 640], [375, 667], [390, 664], [1280, 800], [1920, 1080]] as const;
      await openDrive(page, locale, road);
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      /** The room between the sign and what is below it, at every size, changed while this shows. */
      const checkAll = async (panel: Locator, least: number, button: Locator) => {
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          await expect(async () => {
            const [sign, below, game] = await Promise.all([g.sign, panel, g.root].map((x) => x.boundingBox()));
            expect(below!.y - sign!.y - sign!.height, `${width}x${height}`).toBeGreaterThanOrEqual(least);
            expect(below!.y + below!.height).toBeLessThanOrEqual(game!.y + game!.height + 1);
            const box = (await button.boundingBox())!;
            expect(box.y + box.height).toBeLessThanOrEqual(game!.y + game!.height);
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(width);
          }).toPass({ timeout: 3000 });
        }
      };
      const cockpit = g.root.locator('[data-cockpit]');
      await checkAll(cockpit, 80, g.left);
      await g.left.press('Enter');
      for (const [i, q] of driveOf(road).entries()) {
        await checkAll(cockpit, 80, g.answer(true));
        await g.answer(!q.answer).press('Enter');
        await checkAll(g.feedback, 80, g.next);
        await g.next.press('Enter');
        if (i < last) await expect(g.progress(i + 2)).toBeVisible();
      }
      await checkAll(g.result, 100, g.retry);
      // The smallest phone shows every way on without scrolling.
      await page.setViewportSize({ width: 320, height: 568 });
      await expectInView(page, [g.sign, g.retry, g.again, g.share, g.met]);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await expect(async () => {
          const sign = (await g.sign.boundingBox())!;
          const member = (await g.member(3).boundingBox())!;
          expect(member.y).toBeGreaterThan(sign.y + sign.height);
          expect(member.y + member.height).toBeLessThan((await g.result.boundingBox())!.y);
        }).toPass({ timeout: 3000 });
      }
    });

    test('very large text makes the page longer, and covers nothing', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openDrive(page, locale);
      await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await answerFirst(page, locale, true);
      const g = gameParts(page, locale);
      await expect(async () => {
        const [sign, sheet] = await Promise.all([g.sign, g.feedback].map((x) => x.boundingBox()));
        expect(sheet!.y).toBeGreaterThan(sign!.y + sign!.height + 80);
      }).toPass();
      await expect(g.next).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(page.viewportSize()!.width);
    });

    test('resizing in the middle of a question or a drive loses nothing', async ({ page }) => {
      const g = await openGame(page, locale);
      await g.left.click();
      await page.clock.runFor(1200);
      await page.setViewportSize({ width: 700, height: 600 });
      await page.clock.runFor(500 + drive);
      await expect(g.progress(1)).toBeVisible();
      await page.setViewportSize({ width: 360, height: 700 });
      await page.clock.runFor(1000);
      await expect(g.statement).toHaveText(questions[0]!.statement[locale]);
      const canvas = await g.scene.evaluate((el: HTMLCanvasElement) => ({
        ratio: el.width / el.height, box: el.clientWidth / el.clientHeight,
      }));
      expect(canvas.ratio).toBeCloseTo(canvas.box, 1);
      await g.answer(false).click();
      await page.clock.runFor(reveal);
      await expect(g.root.locator('[data-correct]')).toBeVisible();
    });
  });

  /** A still picture with the question, and what is missing. */
  const showsPicture = async (page: Page) => {
    await openDrive(page, locale);
    const g = gameParts(page, locale);
    await expect(g.root.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(g.root.locator('.poster')).toBeVisible();
    await expect(page.locator('main').getByRole('button').filter({ visible: true })).toHaveCount(0);
    await expect(page.getByRole('slider')).toHaveCount(0);
    await expect(g.root.locator('[data-hint]')).toBeHidden();
    await expect(g.root.getByText(copy.noScript, { exact: true })).toBeVisible();
    // The rest of the page can be read: the pass rates, the folds and the links.
    await expect(page.getByText(fill(getCopy(locale).guess.answer, { after: 42.8 }), { exact: true })).toBeVisible();
    const fold = page.locator('#faq details').first();
    await fold.locator('summary').click();
    await expect(fold.locator('.fold')).toBeVisible();
  };

  test(`shows a picture and a notice when the script fails to load (${locale})`, async ({ page }) => {
    const blocked = await blockScripts(page);
    await showsPicture(page);
    expect(blocked.length).toBeGreaterThan(0);
  });

  test(`a slow script brings the game, and until then nothing says it is missing (${locale})`, async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto(localePath(locale), { waitUntil: 'commit' });
    const g = gameParts(page, locale);
    await expect(g.root.locator('.poster')).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(g.root.getByText(copy.noScript, { exact: true })).toBeHidden();
    release();
    await expect(g.left).toBeVisible();
    await expect(g.root.getByText(copy.noScript, { exact: true })).toBeHidden();
  });

  test.describe(`game without JavaScript (${locale})`, () => {
    test.use({ javaScriptEnabled: false });
    test('shows a picture and a notice', ({ page }) => showsPicture(page));
  });
}

test('the page scrolls with a finger on the road, and that answers nothing', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'needs a touch screen');
  await page.goto('/');
  await expect(page.locator('[data-scene].ready')).toHaveCount(1);
  const session = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove', y: number) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: 195, y }] });
  await touch('touchStart', 420);
  for (let y = 410; y > 120; y -= 15) await touch('touchMove', y);
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150);
  await page.waitForTimeout(500);
  await expect(page.locator('[data-live]')).toHaveText('');
});

test('one more firework for a tap or a key on the sky, which is a button', async ({ page }) => {
  await page.goto('/');
  const g = gameParts(page, 'en');
  await expect(g.sky).toBeHidden();
  await finishGame(page, 'en');
  await page.waitForTimeout(200);
  const sky = (await g.sky.boundingBox())!;
  for (const light of [() => g.sky.press('Enter'), () => page.mouse.click(40, sky.y + 30)]) {
    const picture = () => g.scene.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    const before = await picture();
    await light();
    await expect.poll(picture).not.toBe(before);
  }
  // From the last button of the result, the next Tab brings it, with a frame that can be seen.
  await g.share.focus();
  await page.keyboard.press('Tab');
  await expect(g.sky).toBeFocused();
  expect(await g.sky.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  await g.again.press('Enter');
  await expect(g.sky).toBeHidden();
});

/** Counts the pictures drawn in the scene. Every frame has some. */
const countFrames = (page: Page) =>
  page.addInitScript(() => {
    Object.assign(window, { drawn: 0 });
    const { drawImage } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.drawImage = function (...args: unknown[]) {
      (window as unknown as { drawn: number }).drawn++;
      return Reflect.apply(drawImage, this, args);
    };
  });
const frames = (page: Page) => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
