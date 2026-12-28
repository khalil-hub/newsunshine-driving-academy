import { expect, test } from '@playwright/test';
import { passRates, sourceUrl } from '../../src/data/facts';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales } from '../../src/i18n';

test('the source is the article named in the spec', () => {
  expect(sourceUrl).toBe('https://www.jiji.com/jc/article?k=2026030200942&g=soc');
});

for (const locale of locales) {
  const copy = getCopy(locale);
  const other = locale === 'en' ? 'ja' : 'en';

  test.describe(`home page (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(localePath(locale));
    });

    test('declares its language and links to both versions', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page).toHaveTitle(copy.meta.title);
      for (const l of locales)
        await expect(page.locator(`link[rel="alternate"][hreflang="${l}"]`)).toHaveAttribute(
          'href',
          new RegExp(`${localePath(l)}$`),
        );
    });

    test('has one h1', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(copy.hero.heading);
    });

    test('gives every pass rate as text, with the raw counts and the source', async ({ page }) => {
      const problem = page.locator('#problem');
      for (const rate of [92.5, 42.8, 30.4, 13.1])
        await expect(problem.getByText(`${rate}%`, { exact: true })).toBeVisible();
      for (const count of ['11,716', '27,354', '3,041', '23,245'])
        await expect(problem).toContainText(count);
      await expect(problem.getByRole('link', { name: copy.problem.sourceLink })).toHaveAttribute(
        'href',
        sourceUrl,
      );
    });

    test('draws the pass rates to scale', async ({ page }) => {
      const drawn = await page.locator('#problem [data-crossing]').evaluateAll((crossings) =>
        crossings.map((crossing) => {
          const paint = (selector: string) =>
            [...crossing.querySelectorAll(selector)].reduce(
              (sum, stripe) => sum + stripe.getBoundingClientRect().width,
              0,
            );
          return (paint('.painted') / paint('.unpainted')) * 100;
        }),
      );
      const { written, practical } = passRates;
      const expected = [written.before, written.after, practical.before, practical.after];
      expect(drawn).toHaveLength(expected.length);
      drawn.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 0));
    });

    test('hero buttons lead to the quiz and the waitlist', async ({ page }) => {
      await page.getByRole('link', { name: copy.hero.tryQuiz, exact: true }).click();
      await expect(page).toHaveURL(/#quiz$/);
      await expect(page.locator('#quiz')).toBeInViewport();
      await expect(
        page.getByRole('link', { name: copy.hero.joinWaitlist, exact: true }).first(),
      ).toHaveAttribute('href', '#waitlist');
      await expect(page.locator('#waitlist')).toHaveCount(1);
    });

    test('the language switch goes to the other language', async ({ page }) => {
      const nav = page.getByRole('navigation', { name: copy.nav.languageLabel });
      await expect(nav.locator('[aria-current]')).toHaveText(copy.nav.languages[locale]);
      await nav.getByRole('link', { name: copy.nav.languages[other] }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', other);
    });

    test('marks every unbuilt feature as coming soon', async ({ page }) => {
      const features = page.locator('#how li');
      await expect(features).toHaveCount(copy.how.features.length);
      for (const feature of await features.all())
        await expect(feature).toContainText(copy.how.comingSoon);
    });

    test('has a quiz area with no idle buttons', async ({ page }) => {
      const quiz = page.locator('#quiz [data-quiz]');
      await expect(quiz.getByRole('heading', { name: copy.quiz.heading })).toBeVisible();
      await expect(quiz).toContainText(copy.quiz.intro);
      await expect(quiz).toContainText(questions[0].statement[locale]);
      await expect(quiz.getByRole('button')).toHaveCount(0);
    });

    test('has a labelled waitlist form that is closed for now', async ({ page }) => {
      const waitlist = page.locator('#waitlist [data-waitlist]');
      await expect(waitlist.getByLabel(copy.waitlist.emailLabel)).toHaveAttribute('type', 'email');
      const stage = waitlist.getByLabel(copy.waitlist.stageLabel);
      expect(await stage.locator('option').evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value)))
        .toEqual(['', 'not-started', 'failed-written', 'failed-practical']);
      await expect(waitlist.getByRole('button', { name: copy.waitlist.submit })).toBeDisabled();
      await expect(waitlist.getByText(copy.waitlist.closed)).toBeVisible();
    });

    test('the footer says there is no police affiliation', async ({ page }) => {
      await expect(page.getByRole('contentinfo')).toContainText(copy.footer.disclaimer);
    });

    test('the privacy link opens the notice, which keeps the language', async ({ page }) => {
      await page
        .getByRole('contentinfo')
        .getByRole('link', { name: copy.footer.privacyLink })
        .click();
      await expect(page).toHaveURL(new RegExp(`${localePath(locale, 'privacy/')}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toHaveText(copy.privacy.heading);
      await page
        .getByRole('navigation', { name: copy.nav.languageLabel })
        .getByRole('link', { name: copy.nav.languages[other] })
        .click();
      await expect(page.locator('h1')).toHaveText(getCopy(other).privacy.heading);
    });

    test('has no sideways scrolling', async ({ page }) => {
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  });

  test.describe(`without JavaScript (${locale})`, () => {
    test.use({ javaScriptEnabled: false });
    test('the quiz area says it needs JavaScript', async ({ page }) => {
      await page.goto(localePath(locale));
      const notice = page.locator('[data-quiz] noscript p');
      await expect(notice).toBeVisible();
      await expect(notice).toHaveText(copy.quiz.noScript);
    });
  });
}
