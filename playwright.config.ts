import { defineConfig } from '@playwright/test';
import { closedSite, draftSite, openSite, waitlistEndpoint } from './tests/e2e/servers';

/** Builds the site into its own folder and serves it. Never `dist`: that is the one to publish. */
const serve = (site: string, build: string, outDir: string, endpoint: string, drafts = '') => ({
  // --ignore-lock keeps the server in the foreground, so Playwright can stop it afterwards.
  command:
    `npm run build -- ${build} && ` +
    `npm run preview -- --outDir ${outDir} --port ${new URL(site).port} --ignore-lock`,
  url: `${site}/`,
  // Set even when empty, so that a local .env file cannot point the tests at a real service, and
  // only the drafts site ever holds drafts.
  env: { PUBLIC_WAITLIST_ENDPOINT: endpoint, MOCK_DRAFTS: drafts },
});

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: closedSite },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: [
    // The first two have fixed approvals, so that the tests do not depend on the real ones.
    // Blank rather than empty: a value of only spaces must count as unset too.
    serve(closedSite, '--config tests/e2e/sites/closed.config.mjs', 'dist-e2e-closed', ' '),
    serve(openSite, '--config tests/e2e/sites/open.config.mjs', 'dist-e2e', waitlistEndpoint),
    serve(draftSite, '--outDir dist-e2e-drafts', 'dist-e2e-drafts', ' ', '1'),
  ],
});
