import { defineConfig } from 'astro/config';

export default defineConfig({
  // Keep small font subsets out of the CSS, so visitors load only the characters they need.
  vite: { build: { assetsInlineLimit: 0 } },
});
