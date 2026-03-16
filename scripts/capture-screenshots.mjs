import { chromium } from 'playwright';
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const RESOURCES_DIR = join(import.meta.dirname, '../src/data/resources');
const PREVIEWS_DIR = join(import.meta.dirname, '../public/previews');

function parseYamlField(content, field) {
  const match = content.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
  return match ? match[1].trim().replace(/^['"]|['"]$/g, '') : null;
}

async function main() {
  const files = readdirSync(RESOURCES_DIR).filter(f => f.endsWith('.yaml'));

  const resources = files.map(file => {
    const content = readFileSync(join(RESOURCES_DIR, file), 'utf-8');
    return {
      file,
      slug: parseYamlField(content, 'slug'),
      url: parseYamlField(content, 'url'),
      content,
    };
  }).filter(r => r.slug && r.url);

  console.log(`Found ${resources.length} resources to screenshot\n`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    ignoreHTTPSErrors: true,
  });

  let success = 0;
  let failed = 0;

  for (const resource of resources) {
    const outPath = join(PREVIEWS_DIR, `${resource.slug}.png`);
    process.stdout.write(`  ${resource.slug}... `);

    try {
      const page = await context.newPage();
      await page.goto(resource.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(2000);

      // Dismiss common cookie banners / modals
      try {
        const dismissSelectors = [
          'button:has-text("Accept")',
          'button:has-text("Got it")',
          'button:has-text("Close")',
          '[aria-label="Close"]',
          '.cookie-banner button',
          '#onetrust-accept-btn-handler',
        ];
        for (const sel of dismissSelectors) {
          const btn = page.locator(sel).first();
          if (await btn.isVisible({ timeout: 500 }).catch(() => false)) {
            await btn.click().catch(() => {});
            await page.waitForTimeout(300);
            break;
          }
        }
      } catch {}

      await page.screenshot({ path: outPath, type: 'png' });
      await page.close();

      // Update YAML to reference .png
      const updatedContent = resource.content.replace(
        /previewImage:\s*.+/,
        `previewImage: /previews/${resource.slug}.png`
      );
      writeFileSync(join(RESOURCES_DIR, resource.file), updatedContent);

      console.log('✓');
      success++;
    } catch (err) {
      console.log(`✗ (${err.message.slice(0, 60)})`);
      failed++;
    }
  }

  await browser.close();
  console.log(`\nDone: ${success} captured, ${failed} failed`);
}

main().catch(console.error);
