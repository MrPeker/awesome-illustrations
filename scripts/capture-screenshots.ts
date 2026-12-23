import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { promisify } from 'node:util';
import { ROOT_DIR, readActiveResources, readResourceFiles, type ResourceFile } from './resource-files';

// Usage: npm run screenshots -- [slug ...] (no slug captures all active libraries)
// Cloudflare opens each site in its own remote browser and returns only a picture.
// Never open the listed sites in a browser on this computer: any of them can be hacked or sold.
const requestedSlugs = process.argv.slice(2);
const PREVIEWS_DIR = join(ROOT_DIR, 'public/previews');
const MAX_BYTES = 8 * 1024 * 1024;
// The free plan accepts one request every 10 seconds.
const PAUSE_MS = 11_000;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const BROWSER_OPTIONS = [
  '--profile=personal',
  '--viewport-width=1280',
  '--viewport-height=800',
  '--screenshot-options-type=png',
  '--goto-options-timeout=30000',
  '--wait-for-timeout=3000',
];

const run = promisify(execFile);

async function capture({ slug, url }: ResourceFile): Promise<void> {
  if (new URL(url).protocol !== 'https:') throw new Error('the address must start with https');

  const { stdout: image } = await run('cf', ['browser-run', 'quick-action', 'screenshot', `--url=${url}`, ...BROWSER_OPTIONS], {
    encoding: 'buffer',
    maxBuffer: MAX_BYTES,
  });
  if (!image.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) throw new Error('Cloudflare did not return a picture');
  writeFileSync(join(PREVIEWS_DIR, `${slug}.png`), image);
}

function describeError(error: Error & { stderr?: Buffer; code?: unknown }): string {
  if (error.code === 'ENOENT') return 'the cf command is missing, install it with `npm install -g cf`';
  return (error.stderr?.toString().trim() || error.message).split('\n')[0].slice(0, 300);
}

const libraries = requestedSlugs.length
  ? readResourceFiles().filter(({ slug }) => requestedSlugs.includes(slug))
  : readActiveResources();
const unknownSlugs = requestedSlugs.filter((requested) => !libraries.some(({ slug }) => slug === requested));
for (const slug of unknownSlugs) console.log(`failed  ${slug}: no library has this slug`);

let failedCount = unknownSlugs.length;
for (const [index, library] of libraries.entries()) {
  if (index > 0) await wait(PAUSE_MS);
  try {
    await capture(library);
    console.log(`ok      ${library.slug}`);
  } catch (error) {
    failedCount++;
    console.log(`failed  ${library.slug}: ${describeError(error as Error)}`);
  }
}

console.log(`Done: ${libraries.length + unknownSlugs.length - failedCount} captured, ${failedCount} failed`);
process.exitCode = failedCount ? 1 : 0;
