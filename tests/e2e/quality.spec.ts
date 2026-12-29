import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sceneIds, questions } from '../../src/data/questions';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { answerFirst, driveOf, finishGame, firstDrive, gameParts, openDrive } from './helpers';
import { answerAll, current, loadNewerVersion, mockUrl, parts, resultsKey } from './mock-helpers';
import { closedSite, draftSite, openSite } from './servers';

/** Every page, and the states a visitor can bring a page into. */
const views: { name: string; open: (page: Page, locale: Locale) => Promise<unknown> }[] = [
  { name: 'home page', open: (page, locale) => page.goto(closedSite + localePath(locale)) },
  {
    name: 'privacy page',
    open: (page, locale) => page.goto(closedSite + localePath(locale, 'privacy/')),
  },
  {
    name: 'wrong answer in the game',
    open: async (page, locale) => {
      await openDrive(page, locale, firstDrive, closedSite);
      await answerFirst(page, locale, !driveOf(firstDrive)[0]!.answer);
      await expect(page.locator('[data-incorrect]')).toBeVisible();
    },
  },
  {
    name: 'game result',
    open: async (page, locale) => {
      await page.goto(closedSite + localePath(locale));
      await finishGame(page, locale, (i) => i > 1);
    },
  },
  {
    name: 'game result with everyone met',
    open: async (page, locale) => {
      const log = { last: [], met: sceneIds, right: questions.map((q) => q.id) };
      await page.goto(closedSite + localePath(locale));
      await page.evaluate((l) => localStorage.setItem('drive-left-japan.met', l), JSON.stringify(log));
      await page.reload();
      await finishGame(page, locale);
      await expect(page.locator('[data-result] .known')).toHaveCount(sceneIds.length);
    },
  },
  {
    name: 'question in the game',
    open: async (page, locale) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(closedSite + localePath(locale));
      await gameParts(page, locale).left.press('Enter');
      await expect(gameParts(page, locale).question).toBeVisible();
    },
  },
  {
    name: 'card of a question in the result',
    open: async (page, locale) => {
      await page.goto(closedSite + localePath(locale));
      await finishGame(page, locale, (i) => i > 1);
      await gameParts(page, locale).member(0).press('Enter');
      await expect(gameParts(page, locale).card).toBeVisible();
    },
  },
  {
    name: 'home page with the pass rate shown and everything unfolded',
    open: async (page, locale) => {
      await page.goto(openSite + localePath(locale));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.locator('[data-show]').press('Enter');
      await expect(page.locator('[data-guess] [data-truth]')).toBeVisible();
      for (const summary of await page.locator('summary').all()) await summary.press('Enter');
    },
  },
  {
    name: 'open waitlist with an invalid email',
    open: async (page, locale) => {
      const copy = getCopy(locale).waitlist;
      await page.goto(openSite + localePath(locale));
      await page.locator('#waitlist > summary').press('Enter');
      await page.getByLabel(copy.emailLabel, { exact: true }).fill('a@b');
      await page.getByRole('button', { name: copy.submit, exact: true }).click();
      await expect(page.getByText(copy.invalidEmail, { exact: true })).toBeVisible();
    },
  },
  {
    name: 'closed mock test',
    open: (page, locale) => page.goto(closedSite + localePath(locale, 'mock/')),
  },
  { name: 'mock test start', open: (page, locale) => page.goto(mockUrl(locale)) },
  { name: 'mock test question', open: startMock },
  {
    name: 'mock test question list',
    open: async (page, locale) => {
      const q = await startMock(page, locale);
      await q.answer(true).press('Enter');
      await q.next.press('Enter');
      await q.later.press('Enter');
      await q.all.press('Enter');
      await expect(q.item(2, false, true)).toBeVisible();
    },
  },
  {
    name: 'mock test confirmation',
    open: async (page, locale) => {
      const q = await startMock(page, locale);
      await q.later.press('Enter');
      await q.finish.press('Enter');
      await expect(q.confirm).toBeVisible();
    },
  },
  { name: 'mock test result', open: finishMock },
  {
    name: 'practice of a missed question',
    open: async (page, locale) => {
      const q = await finishMock(page, locale);
      await q.practise.press('Enter');
      await q.answer(true).press('Enter');
      await expect(q.practice.locator('.verdict')).toBeVisible();
    },
  },
  {
    name: 'end of the practice',
    open: async (page, locale) => {
      const q = await finishMock(page, locale);
      await q.practise.press('Enter');
      for (let n = 0; n < 25; n++) {
        await q.answer(true).press('Enter');
        await q.practice.locator('[data-practice-next]').press('Enter');
      }
      await expect(q.practice.locator('[data-practice-score]')).toBeVisible();
    },
  },
  {
    name: 'home page of a visitor who has played before',
    open: async (page, locale) => {
      await page.goto(closedSite + localePath(locale));
      await page.evaluate((l) => localStorage.setItem('drive-left-japan.met', l),
        JSON.stringify({ last: [], met: sceneIds, right: questions.map((q) => q.id) }));
      await page.reload();
      await expect(page.locator('[data-seen]')).toBeVisible();
    },
  },
  {
    name: 'mock test start with a result and a test under way',
    open: async (page, locale) => {
      const q = await finishMock(page, locale);
      await q.again.press('Enter');
      await page.reload();
      await expect(q.resume).toBeVisible();
      await q.openSaved();
      await expect(q.root.locator('time')).toBeVisible();
    },
  },
  {
    name: 'mock test result opened again',
    open: async (page, locale) => {
      const q = await finishMock(page, locale);
      const { ids } = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!)[0], resultsKey);
      await loadNewerVersion(page, ids[0]);
      await page.reload();
      await q.openSaved();
      await q.openResult.press('Enter');
      await expect(q.score(25)).toBeVisible();
      await expect(q.reviewed.first()).toContainText(q.copy.result.changed);
    },
  },
  {
    name: 'mock test with a corrected question',
    open: async (page, locale) => {
      const q = await startMock(page, locale);
      const { id } = await current(page, locale);
      await q.answer(true).press('Enter');
      await loadNewerVersion(page, id);
      await page.reload();
      await q.resume.press('Enter');
      await expect(q.text(q.copy.test.corrected)).toBeVisible();
    },
  },
  {
    name: 'mock test question about clearing',
    open: async (page, locale) => {
      const q = await startMock(page, locale);
      await page.reload();
      await q.openSaved();
      await q.clear.press('Enter');
      await expect(q.clearing).toBeVisible();
    },
  },
  { name: 'home page with the mock test open', open: (page, locale) => page.goto(openSite + localePath(locale)) },
  {
    name: 'game result with the mock test open',
    open: async (page, locale) => {
      await page.goto(openSite + localePath(locale));
      await finishGame(page, locale);
    },
  },
];

async function startMock(page: Page, locale: Locale) {
  const q = parts(page, locale);
  await page.goto(mockUrl(locale));
  await q.start.press('Enter');
  await expect(q.progress(1)).toBeVisible();
  return q;
}

/** Ends a mock test with half the answers wrong. */
async function finishMock(page: Page, locale: Locale) {
  const q = await startMock(page, locale);
  await answerAll(page, locale, (n) => n % 2 === 0);
  await q.finish.press('Enter');
  await q.confirm.press('Enter');
  await expect(q.score(25)).toBeVisible();
  await q.showAll.press('Enter');
  for (const summary of await q.reviewed.locator('summary').all()) await summary.press('Enter');
  return q;
}

/** Collects every request the page makes to another site, whether or not it gets an answer. */
function requestsElsewhere(page: Page, site: string) {
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.protocol !== 'blob:' && url.origin !== site)
      elsewhere.push(request.url());
  });
  return elsewhere;
}

const loadFonts = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => {}));

for (const locale of locales) {
  for (const { name, open } of views) {
    test(`${name} has no serious accessibility problems (${locale})`, async ({ page }) => {
      await open(page, locale);
      const { violations, passes } = await new AxeBuilder({ page }).analyze();
      expect(passes.length).toBeGreaterThan(0);
      const serious = violations
        .filter(({ impact }) => impact === 'serious' || impact === 'critical')
        .map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(' ')) }));
      expect(serious).toEqual([]);
    });

    test(`${name} fits a 320 px screen (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await open(page, locale);
      await loadFonts(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }

  for (const [state, site] of [['closed', closedSite], ['open', openSite]])
    test(`requests nothing from other sites with sign-ups ${state} (${locale})`, async ({ page }) => {
      const elsewhere = requestsElsewhere(page, site);
      await page.goto(site + localePath(locale, 'privacy/'), { waitUntil: 'networkidle' });
      await page.goto(site + localePath(locale), { waitUntil: 'networkidle' });
      // Show the hidden text too: it can need more font files.
      for (const summary of await page.locator('summary').all()) await summary.press('Enter');
      await finishGame(page, locale);
      await loadFonts(page);
      expect(elsewhere).toEqual([]);
      const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length);
      expect(fonts).toBeGreaterThan(0);
    });

  test(`the mock test requests nothing from other sites (${locale})`, async ({ page }) => {
    const elsewhere = requestsElsewhere(page, draftSite);
    await finishMock(page, locale);
    await loadFonts(page);
    await page.waitForLoadState('networkidle');
    expect(elsewhere).toEqual([]);
  });
}

test('the check for other sites notices a font and a script', async ({ page }) => {
  const elsewhere = requestsElsewhere(page, closedSite);
  await page.route('https://*.test/**', (route) => route.abort());
  await page.route(`${closedSite}/`, async (route) => {
    const response = await route.fetch();
    const extra = `
      <script src="https://scripts.test/a.js"></script>
      <style>
        @font-face { font-family: Elsewhere; src: url(https://fonts.test/a.woff2); }
        h1 { font-family: Elsewhere !important; }
      </style>`;
    await route.fulfill({ response, body: (await response.text()).replace('</head>', `${extra}</head>`) });
  });
  await page.goto(closedSite, { waitUntil: 'networkidle' });
  expect(elsewhere.sort()).toEqual(['https://fonts.test/a.woff2', 'https://scripts.test/a.js']);
});

test('every page has the site icon', async ({ page, request }) => {
  for (const locale of locales)
    for (const path of ['', 'privacy/', 'mock/']) {
      await page.goto(localePath(locale, path));
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
    }
  const icon = await request.get('/favicon.svg');
  expect(icon.ok()).toBe(true);
  expect(icon.headers()['content-type']).toContain('image/svg+xml');
});
