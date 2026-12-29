import { expect, test, type Page, type Route } from '@playwright/test';
import { getCopy, localePath, locales, type Locale } from '../../src/i18n';
import { blockScripts, noticeAt, storedData } from './helpers';
import { openSite, waitlistEndpoint } from './servers';

/** The parts of the waitlist section as a visitor meets them. */
function parts(page: Page, locale: Locale) {
  const copy = getCopy(locale).waitlist;
  const fold = page.locator('#waitlist');
  const waitlist = fold.locator('.fold');
  return {
    copy,
    fold,
    waitlist,
    form: waitlist.locator('form'),
    email: waitlist.getByLabel(copy.emailLabel, { exact: true }),
    stage: waitlist.getByLabel(copy.stageLabel, { exact: true }),
    button: waitlist.locator('button[type="submit"]'),
    closed: waitlist.getByText(copy.closed, { exact: true }),
    notice: waitlist.getByText(copy.noScript, { exact: true }),
    invalid: waitlist.getByText(copy.invalidEmail, { exact: true }),
    failed: waitlist.getByText(copy.failed, { exact: true }),
    success: waitlist.locator('[data-success]'),
    /** The live region that announces this text. Screen readers need it on the page from the start. */
    announcer: (text: string) => waitlist.locator('[aria-live="polite"]', { hasText: text }),
  };
}

const answerWith = (status: number) => (route: Route) =>
  route.fulfill({ status, json: {}, headers: { 'Access-Control-Allow-Origin': '*' } });

/** Stands in for the form service. Returns the sign-ups it was sent. */
async function mockService(page: Page, handler: (route: Route) => unknown) {
  const received: unknown[] = [];
  await page.route(waitlistEndpoint, async (route) => {
    received.push(route.request().postDataJSON());
    await handler(route);
  });
  return received;
}

for (const locale of locales) {
  test.describe(`waitlist while closed (${locale})`, () => {
    test('says so and takes no input', async ({ page }) => {
      await page.goto(localePath(locale));
      const w = parts(page, locale);
      await expect(w.fold.locator('summary')).toHaveText(w.copy.closedHeading);
      await w.fold.locator('summary').press('Enter');
      await expect(w.closed).toBeVisible();
      await expect(w.fold.locator('form, input, select, button')).toHaveCount(0);
    });
  });

  test.describe(`waitlist while open (${locale})`, () => {
    test.use({ baseURL: openSite });

    test.beforeEach(async ({ page }) => {
      await page.goto(localePath(locale));
      await page.locator('#waitlist > summary').press('Enter');
    });

    test('has a working form and no notices', async ({ page }) => {
      const w = parts(page, locale);
      for (const control of [w.email, w.stage, w.button]) await expect(control).toBeEnabled();
      await expect(w.email).toHaveAttribute('type', 'email');
      await expect(w.email).toHaveAttribute('autocomplete', 'email');
      await expect(w.closed).toHaveCount(0);
      for (const message of [w.notice, w.invalid, w.failed, w.success]) await expect(message).toBeHidden();
      for (const text of [w.copy.invalidEmail, w.copy.failed, w.copy.success])
        await expect(w.announcer(text)).toHaveCount(1);
    });

    test('sends the sign-up and thanks the visitor', async ({ page }) => {
      const received = await mockService(page, answerWith(200));
      const w = parts(page, locale);
      await w.email.fill(' a@b.jp ');
      await w.stage.selectOption('failed-written');
      await w.button.click();
      await expect(w.success).toBeVisible();
      await expect(w.success).toBeInViewport();
      await expect(w.success).toBeFocused();
      await expect(w.success).toHaveText(w.copy.success);
      await expect(w.form).toBeHidden();
      await expect(w.waitlist.getByText(w.copy.intro)).toBeHidden();
      expect(received).toEqual([{ email: 'a@b.jp', stage: 'failed-written', locale }]);
      expect(page.url()).toBe(openSite + localePath(locale));
      expect(await storedData(page)).toEqual({ local: {}, session: {}, cookies: [] });
    });

    test('the stage can be left out', async ({ page }) => {
      const received = await mockService(page, answerWith(200));
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.email.press('Enter');
      await expect(w.success).toBeVisible();
      expect(received).toEqual([{ email: 'a@b.jp', stage: '', locale }]);
    });

    for (const typed of ['', 'a@b'])
      test(`explains a wrong email ("${typed}") and sends nothing`, async ({ page }) => {
        const received = await mockService(page, answerWith(200));
        const w = parts(page, locale);
        await w.email.fill(typed);
        await w.button.click();
        await expect(w.invalid).toBeVisible();
        await expect(w.email).toBeFocused();
        await expect(w.email).toHaveAttribute('aria-invalid', 'true');
        await expect(w.email).toHaveAccessibleDescription(w.copy.invalidEmail);
        await expect(w.email).toHaveValue(typed);
        expect(received).toEqual([]);

        // Once corrected, the error goes and the form can be sent.
        await w.email.fill('a@b.jp');
        await expect(w.invalid).toBeHidden();
        await expect(w.email).toHaveAttribute('aria-invalid', 'false');
        await expect(w.email).toHaveAccessibleDescription('');
        await w.button.click();
        await expect(w.success).toBeVisible();
        expect(received).toHaveLength(1);
      });

    test('says when sending failed, keeps the email and can try again', async ({ page }) => {
      let status = 500;
      const received = await mockService(page, (route) => answerWith(status)(route));
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.stage.selectOption('not-started');
      await w.button.click();
      await expect(w.failed).toBeVisible();
      await expect(w.failed).toBeInViewport();
      await expect(w.success).toBeHidden();
      await expect(w.email).toHaveValue('a@b.jp');
      await expect(w.stage).toHaveValue('not-started');
      await expect(w.button).toBeFocused();
      await expect(w.button).toHaveText(w.copy.submit);

      status = 200;
      await w.button.click();
      await expect(w.success).toBeVisible();
      await expect(w.failed).toBeHidden();
      expect(received).toHaveLength(2);
    });

    test('says so when the service cannot be reached', async ({ page }) => {
      await mockService(page, (route) => route.abort());
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.button.click();
      await expect(w.failed).toBeVisible();
      await expect(w.email).toHaveValue('a@b.jp');
    });

    test('gives up on a service that never answers', async ({ page }) => {
      await page.clock.install();
      await page.reload();
      await page.locator('#waitlist > summary').press('Enter');
      const received = await mockService(page, () => {});
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.button.click();
      await expect(w.button).toHaveText(w.copy.sending);
      await expect.poll(() => received.length).toBe(1);
      await page.clock.runFor(10_000);
      await expect(w.failed).toBeVisible();
      await expect(w.email).toHaveValue('a@b.jp');
    });

    test('two quick submits send one request', async ({ page }) => {
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      const received = await mockService(page, async (route) => {
        await held;
        await answerWith(200)(route);
      });
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.button.dblclick();
      await w.email.press('Enter');
      await expect(w.button).toHaveText(w.copy.sending);
      await expect(w.button).toHaveAttribute('aria-disabled', 'true');
      await expect(w.email).not.toBeEditable();
      release();
      await expect(w.success).toBeVisible();
      expect(received).toHaveLength(1);
    });

    test('leaves a visitor who has moved on where they are', async ({ page }) => {
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await mockService(page, async (route) => {
        await held;
        await answerWith(200)(route);
      });
      const w = parts(page, locale);
      await w.email.fill('a@b.jp');
      await w.button.click();
      const elsewhere = page.locator('#faq summary, footer a').first();
      await elsewhere.focus();
      release();
      await expect(w.success).toBeAttached();
      await expect(w.form).toBeHidden();
      await expect(elsewhere).toBeFocused();
    });
  });

  const showsNotice = async (page: Page) => {
    await page.goto(localePath(locale));
    const w = parts(page, locale);
    await expect(w.fold.locator('summary')).toHaveText(w.copy.heading);
    await w.fold.locator('summary').press('Enter');
    await expect(w.notice).toBeVisible();
    for (const control of [w.email, w.stage, w.button]) await expect(control).toBeDisabled();
    await expect(w.closed).toHaveCount(0);
    // Not in the first moments, when the script may still be on its way.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const notice = w.waitlist.locator('[data-notice]');
    expect(await noticeAt(notice, 1900)).toEqual({ shown: false, gap: 0 });
    expect((await noticeAt(notice, 2100)).shown).toBe(true);
  };

  test.describe(`waitlist while open, when the script fails to load (${locale})`, () => {
    test.use({ baseURL: openSite });

    test('shows a notice and cannot be submitted', async ({ page }) => {
      const blocked = await blockScripts(page);
      await showsNotice(page);
      expect(blocked.length).toBeGreaterThan(0);
    });
  });

  test.describe(`waitlist while open, without JavaScript (${locale})`, () => {
    test.use({ baseURL: openSite, javaScriptEnabled: false });

    test('shows a notice and cannot be submitted', ({ page }) => showsNotice(page));
  });
}
