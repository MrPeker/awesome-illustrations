import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readActiveResources, readField } from './scripts/resource-files.ts';

const checkedDates = new Map(readActiveResources().map(({ slug, content }) => [slug, readField(content, 'lastVerified')]));
const newestDate = [...checkedDates.values()].sort().at(-1);

// Library pages use the date of their last check. Lists change when any library changes.
function lastModified(url) {
  const { pathname } = new URL(url);
  if (pathname.startsWith('/resource/')) return checkedDates.get(pathname.split('/')[2]);
  return pathname === '/' || pathname === '/new' || pathname.startsWith('/collections') ? newestDate : undefined;
}

export default defineConfig({
  site: 'https://awesome-illustrations.mrpeker.com',
  output: 'static',
  // Match Cloudflare's URLs (/compare, not /compare/) so internal links do not redirect.
  trailingSlash: 'never',
  build: { format: 'file' },

  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.endsWith('/browse'),
      serialize: (item) => ({ ...item, lastmod: lastModified(item.url) }),
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
