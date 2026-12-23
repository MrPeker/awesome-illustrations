import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://awesome-illustrations.mrpeker.com',
  output: 'static',
  // Match Cloudflare's URLs (/compare, not /compare/) so internal links do not redirect.
  trailingSlash: 'never',
  build: { format: 'file' },

  integrations: [
    react(),
    sitemap({ filter: (page) => !page.endsWith('/browse') }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
