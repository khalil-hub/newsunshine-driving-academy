import { expect, test } from '@playwright/test';
import { passRates, sourceUrl, writtenTestValues } from '../../src/data/facts';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales } from '../../src/i18n';
import { fill } from '../../src/i18n/fill';
import { finishGame, gameParts } from './helpers';
import { cutsWord } from './japanese-lines';
import { mockUrl, parts } from './mock-helpers';
import { openSite } from './servers';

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
      await expect(page.locator('h1')).toHaveText(copy.game.heading);
    });

    test('takes a guess at the pass rate, then draws and says the real one with its source', async ({ page }) => {
      const guess = page.locator('[data-guess]');
      const slider = guess.getByRole('slider', { name: copy.guess.label });
      const { before, after } = passRates.written;
      /** The white part of the crosswalk, in percent. */
      const drawn = () => guess.locator('[data-stripe]').evaluateAll((stripes) =>
        stripes.reduce((sum, el) => sum + Number(getComputedStyle(el).getPropertyValue('--filled')), 0) * 5);
      await expect(guess).toContainText(fill(copy.guess.body, { before }));
      await expect(guess.locator('[data-truth]')).toBeHidden();
      await slider.focus();
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
      await expect(slider).toHaveValue('67');
      await expect(slider).toHaveAttribute('aria-valuetext', '67%');
      await expect(guess.locator('[data-number]')).toHaveText('67%');
      expect(await drawn()).toBeCloseTo(67);
      await guess.getByRole('button', { name: copy.guess.show, exact: true }).click();
      await expect(guess.locator('[data-number]')).toHaveText(`${after}%`);
      expect(await drawn()).toBeCloseTo(after);
      await expect(slider).toBeDisabled();
      await expect(guess.locator('[data-truth]')).toBeFocused();
      await expect(guess.getByText(fill(copy.guess.said, { n: 67 }), { exact: true })).toBeVisible();
      await expect(guess).toContainText(fill(copy.guess.answer, { after }));
      await expect(guess).toContainText(fill(copy.guess.change, writtenTestValues));
      await expect(guess.getByRole('link', { name: copy.guess.sourceLink })).toHaveAttribute('href', sourceUrl);
    });

    test('the guess works by dragging, and the page still scrolls from there', async ({ page }) => {
      const slider = page.locator('[data-slider]');
      await slider.scrollIntoViewIfNeeded();
      const box = (await slider.boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.7, box.y + 40);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.25, box.y + 40, { steps: 4 });
      await page.mouse.up();
      expect(Math.abs(Number(await slider.inputValue()) - 25)).toBeLessThan(6);
      expect(await slider.evaluate((el) => getComputedStyle(el).touchAction)).toBe('pan-y');
    });

    test('the language switch goes to the other language', async ({ page }) => {
      const nav = page.getByRole('navigation', { name: copy.nav.languageLabel });
      await expect(nav.locator('[aria-current]')).toHaveText(copy.nav.languages[locale]);
      await nav.getByRole('link', { name: copy.nav.languages[other] }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', other);
    });

    test('says that the mock test and every unbuilt feature are coming soon', async ({ page }) => {
      await expect(page.getByText(copy.mockCard.closed, { exact: true })).toBeVisible();
      const soon = page.locator('#soon');
      await expect(soon.getByRole('heading')).toHaveText(copy.soon.heading);
      await expect(soon.getByText(copy.soon.body, { exact: true })).toBeVisible();
      await expect(soon.getByRole('listitem')).toHaveText(copy.soon.features);
      // Nothing there looks as if it would open.
      await expect(soon.locator('details, summary, a, button')).toHaveCount(0);
    });

    test('nothing links to the mock test while it is closed', async ({ page }) => {
      for (const path of ['', 'privacy/']) {
        await page.goto(localePath(locale, path));
        expect(await page.content()).not.toContain('mock/');
      }
    });

    test('answers the common questions in folds', async ({ page }) => {
      for (const { question, answer } of copy.faq.items) {
        const fold = page.locator('#faq details').filter({ hasText: question });
        await fold.locator('summary').press('Enter');
        await expect(fold.locator('.fold')).toBeVisible();
        await expect(fold).toContainText(fill(answer, writtenTestValues));
      }
    });

    test('the footer says there is no police affiliation', async ({ page }) => {
      await expect(page.getByRole('contentinfo')).toContainText(copy.footer.disclaimer);
      await page.locator('footer summary').press('Enter');
      await expect(page.locator('footer').getByRole('link', { name: copy.footer.passRateSource })).toHaveAttribute('href', sourceUrl);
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
}

for (const locale of locales) {
  const copy = getCopy(locale);
  const mockPath = localePath(locale, 'mock/');

  test.describe(`site with the mock test open (${locale})`, () => {
    test('every page links to it, and marks it as the current one', async ({ page, isMobile }) => {
      for (const path of ['', 'privacy/', 'mock/']) {
        await page.goto(openSite + localePath(locale, path));
        const link = page.getByRole('banner').getByRole('link', { name: copy.nav.mockTest, exact: true });
        // On a phone there is only room for it in the footer.
        await expect(link).toHaveCount(isMobile ? 0 : 1);
        if (!isMobile) await expect(link).toHaveAttribute('href', mockPath);
        if (!isMobile && path === 'mock/') await expect(link).toHaveAttribute('aria-current', 'page');
        else if (!isMobile) await expect(link).not.toHaveAttribute('aria-current');
        await expect(page.getByRole('contentinfo').getByRole('link', { name: copy.nav.mockTest, exact: true }))
          .toHaveAttribute('href', mockPath);
      }
    });

    test('the header keeps to one row, without overlaps, on a small phone', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(openSite + localePath(locale));
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      const boxes = await page.locator('header').evaluate((header) =>
        [...header.children].filter((el) => el.checkVisibility()).map((el) => {
          const { left, right, top, bottom } = el.getBoundingClientRect();
          return { left, right, top, bottom };
        }));
      expect(boxes).toHaveLength(2);
      const [name, languages] = boxes as [DOMRect, DOMRect];
      expect(name.left).toBeGreaterThanOrEqual(8);
      expect(name.right).toBeLessThan(languages.left);
      expect(languages.right).toBeLessThanOrEqual(320 - 8);
      expect(name.top).toBeCloseTo(languages.top, 0);
      expect(name.bottom - name.top).toBeGreaterThanOrEqual(44);
    });

    test('the big 50 behind the link stays in one piece, and a tap leaves no blue flash', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(openSite + localePath(locale));
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      const { height, line } = await page.locator('.fifty').evaluate((el: HTMLElement) =>
        ({ height: el.offsetHeight, line: parseFloat(getComputedStyle(el).lineHeight) }));
      expect(height).toBeGreaterThan(0);
      expect(height).toBeLessThan(line * 1.5);
      expect(await page.locator('body').evaluate((el) =>
        getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'))).toBe('rgba(0, 0, 0, 0)');
    });

    test('the home page leads to it', async ({ page }) => {
      await page.goto(openSite + localePath(locale));
      await expect(page.getByText(copy.mockCard.closed)).toHaveCount(0);
      await page.getByRole('link', { name: copy.mockCard.link, exact: true }).click();
      await expect(page).toHaveURL(openSite + mockPath);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.mock.start.heading);
    });

    test('the home page leads back to a test under way', async ({ page }) => {
      await page.goto(mockUrl(locale, openSite));
      const q = parts(page, locale);
      await q.start.press('Enter');
      for (let n = 1; n <= 2; n++) await q.next.press('Enter');
      await expect(q.progress(3)).toBeVisible();
      await page.goto(openSite + localePath(locale));
      const link = page.getByRole('link', { name: fill(copy.mockCard.resume, { n: 3 }), exact: true });
      await expect(link).toHaveAttribute('href', mockPath);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await expect(page.getByRole('link', { name: copy.mockCard.link, exact: true })).toBeVisible();
    });

    test('the result of the game leads to it', async ({ page }) => {
      await page.goto(openSite + localePath(locale));
      const link = page.getByRole('link', { name: copy.game.mockLink, exact: true });
      await expect(link).toBeHidden();
      await finishGame(page, locale);
      await expect(link).toHaveAttribute('href', mockPath);
      await link.click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.mock.start.heading);
    });

    test('the questions and answers say that it can be used now', async ({ page }) => {
      const item = copy.faq.items.find((i) => i.mockOpenAnswer)!;
      const answer = page.locator('details').filter({ hasText: item.question });
      await page.goto(openSite + localePath(locale));
      await expect(answer).toContainText(item.mockOpenAnswer!);
      await expect(answer).not.toContainText(item.answer);
      await page.goto(localePath(locale));
      await expect(answer).toContainText(item.answer);
    });
  });

  test(`the privacy notice says what the mock test keeps and how to clear it (${locale})`, async ({ page }) => {
    const { heading, body, mockClosedBody } = copy.privacy.sections.find((s) => s.mockClosedBody)!;
    const section = page.locator('main section').filter({ has: page.getByRole('heading', { name: heading, exact: true }) });
    await page.goto(openSite + localePath(locale, 'privacy/'));
    await expect(section.locator('p')).toHaveText(body);
    await page.goto(localePath(locale, 'privacy/'));
    await expect(section.locator('p')).toHaveText(mockClosedBody!);
  });
}

for (const locale of locales)
  test(`the privacy notice says what the drives leave in the browser (${locale})`, async ({ page }) => {
    for (const site of ['', openSite]) {
      await page.goto(site + localePath(locale));
      await finishGame(page, locale);
      const kept = await page.evaluate(() => Object.values(localStorage).map((v) => Object.keys(JSON.parse(v)).sort()));
      expect(kept).toEqual([['last', 'met', 'right']]);
      await page.goto(site + localePath(locale, 'privacy/'));
      const said = {
        en: ['three things', 'who you have met', 'answered right', 'which five questions came up last', 'None of this is sent to us', 'browser settings'],
        ja: ['3つ', '出会った相手', '正解した問題', '前回出題された5問', '送信されることはありません', 'ブラウザの設定'],
      }[locale];
      const heading = { en: 'Your quiz answers', ja: 'クイズの回答' }[locale];
      const section = page.locator('main section').filter({ has: page.getByRole('heading', { name: heading, exact: true }) });
      const words = (await section.textContent())!.replaceAll('\u2060', '');
      for (const text of said) expect(words).toContain(text);
    }
  });

test('Japanese phrases stay on one line', async ({ page }) => {
  await page.goto(localePath('ja'));
  for (const summary of await page.locator('summary').all()) await summary.press('Enter');
  for (const width of [320, 390, 768, 1280, 1720]) {
    await page.setViewportSize({ width, height: 800 });
    // Every word joiner in the copy marks a place where the line may not break.
    const { checked, broken } = await page.evaluate(() => {
      const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const broken: string[] = [];
      let checked = 0;
      while (nodes.nextNode()) {
        const node = nodes.currentNode;
        const text = node.textContent!;
        const top = (index: number) => {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          return range.getBoundingClientRect().top;
        };
        if (!node.parentElement!.checkVisibility()) continue;
        for (const { index } of text.matchAll(/\u2060/g)) {
          checked++;
          if (Math.abs(top(index - 1) - top(index + 1)) > 4) broken.push(text.slice(index - 4, index + 5));
        }
      }
      return { checked, broken };
    });
    expect(checked).toBeGreaterThan(0);
    expect(broken, `at ${width}px`).toEqual([]);
  }
});

test('Japanese text on the home page does not break inside words', async ({ page }) => {
  test.slow();
  const { game, soon, faq, guess } = getCopy('ja');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(localePath('ja'));
  await gameParts(page, 'ja').left.press('Enter');
  const places = {
    '[data-statement]': questions.map((q) => q.statement.ja),
    '[data-explanation]': questions.map((q) => q.explanation.ja),
    '[data-found]': Object.values(game.found).map((f) => f.line),
    '[data-heading]': [game.heading],
    '[data-reply]': [game.leftYes, game.rightNo],
    '[data-met-count]': [game.met, game.metAll, game.knownAll].map((t) => fill(t, { n: 5, total: 8 })),
    '.result .small:last-child': [fill(game.realTest, writtenTestValues)],
    '.guess .inner > p': [fill(guess.body, { before: passRates.written.before })],
    '#soon li': soon.features,
    '#faq .fold p': faq.items.map((i) => fill(i.answer, writtenTestValues)),
  };
  await page.evaluate(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-feedback], [data-result], [data-side], [data-reply]'))
      el.hidden = false;
    document.querySelector('[data-heading]')!.classList.remove('visually-hidden');
    for (const el of document.querySelectorAll('details')) el.open = true;
  });
  /** The two sides of each line break in every text. */
  const breaks = () => page.evaluate((places) =>
    Object.entries(places).flatMap(([place, texts]) => {
      const el = document.querySelector(place)!;
      return texts.flatMap((text) => {
        el.textContent = text;
        const range = document.createRange();
        const found: [string, string][] = [];
        let line: number | undefined;
        for (let i = 0; i < text.length; i++) {
          if ('\u2060\u200b'.includes(text[i]!)) continue;
          range.setStart(el.firstChild!, i);
          range.setEnd(el.firstChild!, i + 1);
          const { top, width } = range.getBoundingClientRect();
          if (!width) continue;
          if (line !== undefined && top - line > 4) found.push([text.slice(0, i), text.slice(i)]);
          line = top;
        }
        return found;
      });
    }), places);
  await breaks();
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  const bare = (text: string) => text.replace(/[\u2060\u200b]/g, '');
  for (const width of [320, 360, 375, 390, 414, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const all = await breaks();
    expect(all.length).toBeGreaterThan(10);
    const broken = all
      .filter(([before, after]) => !before.endsWith('\u200b') && (before.endsWith('\u2060') || cutsWord(bare(before), bare(after))))
      .map(([before, after]) => `${bare(before).slice(-8)}/${bare(after).slice(0, 8)}`);
    expect.soft([...new Set(broken)], `at ${width}px`).toEqual([]);
  }
});
