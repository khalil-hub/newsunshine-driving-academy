import { expect, type Locator, type Page } from '@playwright/test';
import { questions, type Question } from '../../src/data/questions';
import { getCopy, localePath, type Locale } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { perDrive } from '../../src/lib/drive';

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

/** Holds every script file back until the returned function is called, as on a slow connection. */
export async function holdScripts(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') await held;
    return route.fallback();
  });
  return release;
}

/** Fails unless every one of these can be used without scrolling. */
export async function expectInView(page: Page, targets: Locator[]) {
  const { width, height } = page.viewportSize()!;
  for (const target of targets)
    await expect(async () => {
      const box = (await target.boundingBox())!;
      const at = `${(await target.getAttribute('aria-label')) ?? (await target.textContent())} at ${width}x${height}`;
      expect(box.x, at).toBeGreaterThanOrEqual(0);
      expect(box.y, at).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, at).toBeLessThanOrEqual(width + 0.5);
      expect(box.y + box.height, at).toBeLessThanOrEqual(height + 0.5);
    }).toPass({ timeout: 3000 });
}

/** Phones held sideways, and short windows on a laptop. */
export const shortScreens = [[667, 375], [844, 390], [1280, 580], [1280, 650]] as const;

/** The first five scenes with the questions they began with, and a drive that starts with the three others. */
export const firstDrive = '02468';
export const laterDrive = 'ace48';
/** The questions of a drive as its link names them, by their place in questions.ts in base 36. */
export const driveOf = (drive: string) => [...drive].map((char) => questions[parseInt(char, 36)]!);

/** Opens the home page with this drive, which is otherwise drawn at random, through the link that the languages use. */
export async function openDrive(
  page: Page, locale: Locale, drive = firstDrive, site = '', state = '0-0-01234-xxxxx-1-x',
) {
  // From the page itself, a link that differs only after the "#" would not load it again.
  await page.goto('about:blank');
  await page.goto(`${site}${localePath(locale)}#drive=${drive}.${state}`);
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
    progress: (n: number) => root.getByText(fill(copy.progress, { n, total: perDrive }), { exact: true }),
    feedback: root.locator('[data-feedback]'),
    next: root.locator('[data-next]'),
    result: root.locator('[data-result]'),
    score: (n: number) =>
      root.getByRole('heading', { name: fill(copy.score, { n, total: perDrive }), exact: true }),
    retry: root.locator('[data-retry]'),
    again: button(copy.again),
    share: root.locator('[data-share]'),
    sky: button(copy.firework),
    /** The one met at question i of the drive, from 0. */
    member: (i: number) => root.locator('[data-member]').filter({ visible: true }).nth(i),
    met: root.locator('[data-met-count]'),
    rings: root.locator('[data-result] [data-met]'),
    opening: root.locator('[data-seen]'),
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

/** The question on the sign, whichever it is. */
export async function onSign(page: Page, locale: Locale) {
  const text = await gameParts(page, locale).statement.textContent();
  return questions.find((q) => q.statement[locale] === text)!;
}

/**
 * Plays from the start to the result, and returns what was asked. `right` says whether to answer question i,
 * from 0, correctly. `fromStart` is false if question 1 is already there.
 */
export async function finishGame(page: Page, locale: Locale, right: (i: number) => boolean = () => true, fromStart = true) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const g = gameParts(page, locale);
  if (fromStart) await g.left.press('Enter');
  const asked: Question[] = [];
  for (let i = 0; i < perDrive; i++) {
    await expect(g.progress(i + 1)).toBeVisible();
    const q = await onSign(page, locale);
    asked.push(q);
    await g.answer(right(i) ? q.answer : !q.answer).press('Enter');
    await g.next.press('Enter');
  }
  await expect(g.result).toBeVisible();
  return asked;
}
