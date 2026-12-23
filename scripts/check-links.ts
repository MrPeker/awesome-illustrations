import { readActiveResources } from './resource-files';

// Usage: npm run links
// Exits with 1 if a library site is gone or sends visitors to a different domain.
const TIMEOUT_MS = 20_000;
const ATTEMPTS = 3;
const PARALLEL_REQUESTS = 8;
// These codes usually mean that the site blocks scripts, not that it is gone.
const BLOCKED_STATUSES = new Set([401, 403, 405, 429]);
// Browsers repair an incomplete certificate chain, but Node does not.
const BROWSER_ONLY_ERRORS = new Set(['UNABLE_TO_VERIFY_LEAF_SIGNATURE']);
const USER_AGENT = 'Mozilla/5.0 (compatible; link-check/1.0)';

type Result = { state: 'ok' | 'blocked' | 'broken'; detail: string };

const siteName = (url: string) => new URL(url).hostname.split('.').slice(-2).join('.');

async function checkOnce(url: string): Promise<Result> {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  await response.body?.cancel();
  if (siteName(response.url) !== siteName(url)) return { state: 'broken', detail: `redirects to ${new URL(response.url).hostname}` };
  if (BLOCKED_STATUSES.has(response.status)) return { state: 'blocked', detail: `HTTP ${response.status}` };
  return { state: response.ok ? 'ok' : 'broken', detail: `HTTP ${response.status}` };
}

async function check(url: string): Promise<Result> {
  let result: Result = { state: 'broken', detail: 'not checked' };
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    result = await checkOnce(url).catch((error: Error & { cause?: { code?: string } }): Result => {
      const detail = error.cause?.code ?? error.name;
      return { state: BROWSER_ONLY_ERRORS.has(detail) ? 'blocked' : 'broken', detail };
    });
    if (result.state !== 'broken') return result;
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
  return result;
}

const queue = readActiveResources();
const results: (Result & { file: string; url: string })[] = [];
await Promise.all(
  Array.from({ length: PARALLEL_REQUESTS }, async () => {
    for (let resource = queue.shift(); resource; resource = queue.shift()) {
      results.push({ file: resource.file, url: resource.url, ...(await check(resource.url)) });
    }
  }),
);

const broken = results.filter(({ state }) => state === 'broken');
const blocked = results.filter(({ state }) => state === 'blocked');
for (const { file, url, detail } of broken) console.log(`- broken: \`${file}\` ${url} (${detail})`);
for (const { file, url, detail } of blocked) console.log(`- check by hand: \`${file}\` ${url} (${detail})`);
console.log(`\n${results.length} links checked, ${broken.length} broken, ${blocked.length} blocked.`);
process.exitCode = broken.length ? 1 : 0;
