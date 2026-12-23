import { join } from 'node:path';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { ROOT_DIR, readActiveResources, readResourceFiles, type ResourceFile } from './resource-files';

// Usage: npm run screenshots -- [slug ...] (no slug captures all active libraries)
const requestedSlugs = process.argv.slice(2);
const PREVIEWS_DIR = join(ROOT_DIR, 'public/previews');
const PARALLEL_PAGES = 5;
const DISMISS_LABELS = ['Decline', 'Reject all', 'Reject', 'Only necessary', 'Got it', 'Close'];

async function dismissBanner(page: Page) {
  for (const name of DISMISS_LABELS) {
    const button = page.getByRole('button', { name, exact: true }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click({ timeout: 1000 }).catch(() => {});
      return;
    }
  }
}

async function capture(context: BrowserContext, { slug, url }: ResourceFile): Promise<boolean> {
  const page = await context.newPage();
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15_000 });
    if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
    await page.waitForTimeout(2500);
    await dismissBanner(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(PREVIEWS_DIR, `${slug}.png`), timeout: 15_000 });
    console.log(`ok      ${slug}`);
    return true;
  } catch (error) {
    console.log(`failed  ${slug}: ${(error as Error).message.split('\n')[0]}`);
    return false;
  } finally {
    await page.close();
  }
}

const queue = requestedSlugs.length
  ? readResourceFiles().filter(({ slug }) => requestedSlugs.includes(slug))
  : readActiveResources();

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const results: boolean[] = [];
await Promise.all(
  Array.from({ length: PARALLEL_PAGES }, async () => {
    for (let resource = queue.shift(); resource; resource = queue.shift()) results.push(await capture(context, resource));
  }),
);
await browser.close();

const failedCount = results.filter((isCaptured) => !isCaptured).length;
console.log(`Done: ${results.length - failedCount} captured, ${failedCount} failed`);
process.exitCode = failedCount ? 1 : 0;
