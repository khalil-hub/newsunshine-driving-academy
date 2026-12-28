import type { Locator, Page } from '@playwright/test';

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

/** Whether the late notice shows, and the height of what is around it, at a moment after the page opened. */
export function noticeAt(notice: Locator, ms: number) {
  return notice.evaluate((el: HTMLElement, ms) => {
    // Start the delay again, so that the result never depends on how fast the page loaded.
    el.style.animationName = 'none';
    void el.offsetHeight;
    el.style.animationName = '';
    for (const animation of el.getAnimations()) {
      animation.pause();
      animation.currentTime = ms;
    }
    const around = el.parentElement!;
    const height = around.offsetHeight;
    const shown = el.checkVisibility({ visibilityProperty: true });
    el.style.display = 'none';
    const gap = height - around.offsetHeight;
    el.style.display = '';
    return { shown, gap };
  }, ms);
}
