// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL (e.g. https://ileife.co.uk) when deploying so canonical links,
// social previews and the sitemap use the real address.
const site = process.env.SITE_URL;

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: site ? [sitemap()] : [],
  image: {
    responsiveStyles: false,
  },
});
