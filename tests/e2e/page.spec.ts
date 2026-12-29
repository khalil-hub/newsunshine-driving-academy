import { expect, test } from '@playwright/test';
import { passRates, sourceUrl } from '../../src/data/facts';
import { questions } from '../../src/data/questions';
import { getCopy, localePath, locales } from '../../src/i18n';
import { finishQuiz } from './helpers';
import { draftSite } from './servers';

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

    test('explains the stripes before the first drawing', async ({ page }) => {
      const scale = (await page.getByText(copy.problem.scale).boundingBox())!;
      const drawing = (await page.locator('#problem [data-crossing]').first().boundingBox())!;
      expect(scale.y + scale.height).toBeLessThan(drawing.y);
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

    test('marks the closed mock test and every unbuilt feature as coming soon', async ({ page }) => {
      const cards = page.locator('#how li');
      await expect(cards).toHaveCount(copy.how.features.length + 1);
      await expect(cards.first().getByRole('heading')).toHaveText(copy.how.mock.heading);
      for (const card of await cards.all()) await expect(card).toContainText(copy.how.comingSoon);
      await expect(page.locator('#how')).toContainText(copy.how.intro);
    });

    test('nothing links to the mock test while it is closed', async ({ page }) => {
      for (const path of ['', 'privacy/']) {
        await page.goto(localePath(locale, path));
        expect(await page.content()).not.toContain('mock/');
      }
    });

    test('has a quiz area that opens with the first question', async ({ page }) => {
      const quiz = page.locator('#quiz [data-quiz]');
      await expect(quiz.getByRole('heading', { name: copy.quiz.heading })).toBeVisible();
      await expect(quiz).toContainText(copy.quiz.intro);
      await expect(quiz).toContainText(questions[0].statement[locale]);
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
}

for (const locale of locales) {
  const copy = getCopy(locale);
  const mockPath = localePath(locale, 'mock/');

  test.describe(`site with the mock test open (${locale})`, () => {
    test('the header links to it from every page, and marks it as the current one', async ({ page }) => {
      for (const path of ['', 'privacy/', 'mock/']) {
        await page.goto(draftSite + localePath(locale, path));
        const link = page.getByRole('banner').getByRole('link', { name: copy.nav.mockTest, exact: true });
        await expect(link).toHaveAttribute('href', mockPath);
        if (path === 'mock/') await expect(link).toHaveAttribute('aria-current', 'page');
        else await expect(link).not.toHaveAttribute('aria-current');
      }
    });

    test('the header keeps to two rows, without overlaps, on a small phone', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto(draftSite + localePath(locale));
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      const boxes = await page.locator('header').evaluate((header) =>
        [...header.children].map((el) => {
          const { left, right, top, bottom } = el.getBoundingClientRect();
          return { left, right, top, bottom };
        }));
      expect(boxes).toHaveLength(3);
      const [name, link, languages] = boxes as [DOMRect, DOMRect, DOMRect];
      for (const box of [name, link, languages]) expect(box.right).toBeLessThanOrEqual(320 - 24);
      expect(link.top).toBeGreaterThanOrEqual(name.bottom);
      expect(link.right).toBeLessThan(languages.left);
      expect(Math.abs(link.top + link.bottom - languages.top - languages.bottom)).toBeLessThan(4);
      expect(link.bottom - link.top).toBeGreaterThanOrEqual(44);
    });

    test('its card says it is open and leads to it, and the rest are coming soon', async ({ page }) => {
      await page.goto(draftSite + localePath(locale));
      const how = page.locator('#how');
      await expect(how).toContainText(copy.how.mockOpenIntro);
      const [card, ...others] = await how.locator('li').all();
      await expect(card!).toContainText(copy.how.openNow);
      await expect(card!).not.toContainText(copy.how.comingSoon);
      expect(others).toHaveLength(copy.how.features.length);
      for (const other of others) await expect(other).toContainText(copy.how.comingSoon);
      await card!.getByRole('link', { name: copy.how.mock.link, exact: true }).click();
      await expect(page).toHaveURL(draftSite + mockPath);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.mock.start.heading);
    });

    test('the quiz result leads to it', async ({ page }) => {
      await page.goto(draftSite + localePath(locale));
      const link = page.getByRole('link', { name: copy.quiz.mockLink, exact: true });
      await expect(link).toBeHidden();
      await finishQuiz(page, locale);
      await expect(link).toHaveAttribute('href', mockPath);
      await link.click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.mock.start.heading);
    });

    test('the questions and answers say that it can be used now', async ({ page }) => {
      const item = copy.faq.items.find((i) => i.mockOpenAnswer)!;
      const answer = page.locator('details').filter({ hasText: item.question });
      await page.goto(draftSite + localePath(locale));
      await expect(answer).toContainText(item.mockOpenAnswer!);
      await expect(answer).not.toContainText(item.answer);
      await page.goto(localePath(locale));
      await expect(answer).toContainText(item.answer);
    });
  });

  test(`the privacy notice says what the mock test keeps and how to clear it (${locale})`, async ({ page }) => {
    const { heading, body, mockClosedBody } = copy.privacy.sections.find((s) => s.mockClosedBody)!;
    const section = page.locator('main section').filter({ has: page.getByRole('heading', { name: heading, exact: true }) });
    await page.goto(draftSite + localePath(locale, 'privacy/'));
    await expect(section.locator('p')).toHaveText(body);
    await page.goto(localePath(locale, 'privacy/'));
    await expect(section.locator('p')).toHaveText(mockClosedBody!);
  });
}

test('Japanese phrases stay on one line', async ({ page }) => {
  await page.goto(localePath('ja'));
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

test('Japanese copy marks the phrases that broke badly before', () => {
  const text = JSON.stringify(getCopy('ja'));
  for (const phrase of ['運転に|もつながると', '%|でした', 'いる|ときは', '不合格に|なる|こと'])
    expect(text).toContain(phrase.replaceAll('|', '\u2060'));
});

test('Japanese quiz text does not break inside words', async ({ page }) => {
  const copy = getCopy('ja').quiz;
  const texts = [copy.realTestNote, copy.noScript];
  for (const q of questions) texts.push(q.statement.ja, q.explanation.ja);
  await page.goto(localePath('ja'));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    const broken = await page.evaluate((texts) => {
      const card = document.querySelector<HTMLElement>('[data-quiz] .card')!;
      const statement = card.querySelector<HTMLElement>('[data-statement]')!;
      const explanation = card.querySelector<HTMLElement>('[data-explanation]')!;
      card.querySelector<HTMLElement>('[data-feedback]')!.hidden = false;
      const broken: string[] = [];
      for (const el of [statement, explanation])
        for (const text of texts) {
          el.textContent = text;
          const range = document.createRange();
          let line: number | undefined;
          let before = '';
          [...text].forEach((char, i) => {
            if (char === '\u2060') return;
            range.setStart(el.firstChild!, i);
            range.setEnd(el.firstChild!, i + 1);
            const { top, width } = range.getBoundingClientRect();
            // A new line may start after 、 or 。, after a particle, or where kana meets the next word.
            const atPhrase =
              /([、。\u200b]|(?<!こ)[のがはをに])$/.test(before) ||
              (/[ぁ-ん]$/.test(before) && !/[ぁ-ん]/.test(char));
            if (width && line !== undefined && top - line > 4 && !atPhrase)
              broken.push(`${text.slice(Math.max(0, i - 6), i)}/${text.slice(i, i + 6)}`);
            if (width) line = top;
            before += char;
          });
        }
      return broken;
    }, texts);
    expect(broken, `at ${width}px`).toEqual([]);
  }
});

test('the centre line has no stub at the top of the page or beside the chart', async ({ page }) => {
  for (const locale of locales) {
    await page.goto(localePath(locale));
    for (const width of [960, 1280, 1720]) {
      await page.setViewportSize({ width, height: 800 });
      // Its pattern repeats a whole number of times over its height, so it must span exactly this far.
      const { line, chart } = await page.evaluate(() => {
        const box = (selector: string) => {
          const { top, bottom } = document.querySelector(selector)!.getBoundingClientRect();
          return { top: top + scrollY, bottom: bottom + scrollY };
        };
        return { line: box('.approach'), chart: box('.crossings') };
      });
      expect(line.top).toBeCloseTo(0, 0);
      expect(line.bottom).toBeCloseTo(chart.top, 0);
    }
  }
});
