// @ts-check
import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/data/site-url.mjs';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  build: {
    inlineStylesheets: 'never',
    assets: '_astro',
  },
  compressHTML: true,
});
