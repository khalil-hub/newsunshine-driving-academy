import { defineConfig } from 'astro/config';

/**
 * Stops a build with unapproved questions (MOCK_DRAFTS=1) from going into dist, the folder to publish.
 * @returns {import('astro').AstroIntegration}
 */
function keepDraftsOut() {
  let building = false;
  return {
    name: 'keep-drafts-out',
    hooks: {
      'astro:config:setup': ({ command }) => {
        building = command === 'build';
      },
      // By now an --outDir on the command line has been applied.
      'astro:config:done': ({ config }) => {
        const publish = new URL('./dist/', config.root).href;
        const target = config.outDir.href.replace(/\/*$/, '/');
        if (building && process.env.MOCK_DRAFTS === '1' && target.startsWith(publish))
          throw new Error('MOCK_DRAFTS=1 must not build into dist. Use: npm run build:drafts');
      },
    },
  };
}

export default defineConfig({
  // Keep small font subsets out of the CSS, so visitors load only the characters they need.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [keepDraftsOut()],
});
