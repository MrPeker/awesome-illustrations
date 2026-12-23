import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT_DIR } from './resource-files';

// Usage: npm run indexnow (after a deploy)
// Tells Bing and other search engines that support IndexNow which pages to read again. Google does not use it.
const KEY = 'b9969cc46b3e310628e24b4831b15f65';

const sitemap = readFileSync(join(ROOT_DIR, 'dist/sitemap-0.xml'), 'utf-8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const { host, origin } = new URL(urlList[0]);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList }),
});

console.log(`${urlList.length} pages sent, the server answered HTTP ${response.status}`);
process.exitCode = response.ok ? 0 : 1;
