import type { Page } from '@playwright/test';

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
