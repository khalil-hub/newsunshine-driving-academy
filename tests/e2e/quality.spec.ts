import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { answerAll, mockUrl, parts } from './mock-helpers';
import { closedSite, draftSite, openSite } from './servers';

/** Every page, and the states a visitor can bring a page into. */
const views: { name: string; open: (page: Page, locale: Locale) => Promise<unknown> }[] = [
  { name: 'home page', open: (page, locale) => page.goto(closedSite + localePath(locale)) },
  {
    name: 'privacy page',
    open: (page, locale) => page.goto(closedSite + localePath(locale, 'privacy/')),
  },
  {
    name: 'wrong quiz answer',
    open: async (page, locale) => {
      await page.goto(closedSite + localePath(locale));
      await answer(page, locale, !questions[0].answer);
      await expect(page.getByText(getCopy(locale).quiz.incorrect, { exact: true })).toBeVisible();
    },
  },
  {
    name: 'quiz result',
    open: async (page, locale) => {
      await page.goto(closedSite + localePath(locale));
      await finishQuiz(page, locale);
    },
  },
  {
    name: 'open waitlist with an invalid email',
    open: async (page, locale) => {
      const copy = getCopy(locale).waitlist;
      await page.goto(openSite + localePath(locale));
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
      await q.finish.press('Enter');
      await expect(q.confirm).toBeVisible();
    },
  },
  { name: 'mock test result', open: finishMock },
  {
    name: 'mock test start with a result and a test under way',
    open: async (page, locale) => {
      const q = await finishMock(page, locale);
      await q.again.press('Enter');
      await page.reload();
      await expect(q.resume).toBeVisible();
      await expect(q.root.locator('time')).toBeVisible();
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
  return q;
}

// Pressed from the keyboard: the quiz ignores a second mouse click that comes this soon.
const answer = (page: Page, locale: Locale, value: boolean) => {
  const { trueButton, falseButton } = getCopy(locale).quiz;
  return page
    .getByRole('button', { name: value ? trueButton : falseButton, exact: true })
    .press('Enter');
};

async function finishQuiz(page: Page, locale: Locale) {
  const copy = getCopy(locale).quiz;
  for (const [i, question] of questions.entries()) {
    await answer(page, locale, question.answer);
    const onward = i + 1 < questions.length ? copy.next : copy.seeResult;
    await page.getByRole('button', { name: onward, exact: true }).press('Enter');
  }
  await expect(page.getByRole('heading', { name: copy.resultHeading, exact: true })).toBeVisible();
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
      await finishQuiz(page, locale);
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
