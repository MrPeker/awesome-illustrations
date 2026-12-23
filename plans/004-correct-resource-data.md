# Plan 004: Correct the resource data and guard it with tests

> **Executor instructions**: Do the steps in order. Run each verification
> command and compare the result before you continue. If a STOP condition
> occurs, stop and report. Do not improvise. When you finish, update the row
> for this plan in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat eb5f627..HEAD -- src/data/resources 'src/pages/resource/[slug].astro' scripts public/previews package.json`
> If a file changed, compare it with "Current state". A mismatch is a STOP condition.
> Plan 001 adds a `test` script to `package.json`. That is expected.

## Status

| Priority | Effort | Risk | Depends on | Category | Planned at |
|---|---|---|---|---|---|
| P1 | M | LOW | plans/001 | bug | commit `eb5f627`, 2026-12-22 |

## Why this matters

The site shows "Link healthy" and "License verified" on each resource. The data does not
support this. Five links do not lead to the resource, one license is wrong, two resources
show the wrong screenshot, and "Recently added" has no meaning because all dates are equal.

## Current state

There is one YAML file for each resource in `src/data/resources/` (33 files).
`src/content.config.ts` validates them. `status` can be `active`, `archived`, or
`needs-review`. Lists show only `active`.

**Links, checked on 2026-12-22:**

| File | URL | Result | New `status` |
|---|---|---|---|
| `struct-illustrations.yaml` | struct.rocks | NXDOMAIN | `archived` |
| `stubborn-generator.yaml` | stubborn.fun | Connection fails | `archived` |
| `stubborn-illustrations.yaml` | stubborn.fun | Connection fails | `archived` |
| `smash-illustrations.yaml` | usesmash.com | Domain is for sale | `archived` |
| `control-illustrations.yaml` | control.rocks | Redirects to a CSS tool site | `needs-review` |

**License**: `undraw.yaml` says `license: MIT` and repeats it in four text fields.
`https://undraw.co/license` has a custom license and does not mention MIT. It allows free
commercial use without attribution. It forbids redistribution in packs.

**Broken reference**: `undraw.yaml` lists `404-illustrations` in `alternatives`. No such
resource exists.

**Same screenshot**: the previews for `control-illustrations`, `handsome-illustrations`,
and `juicy-illustrations` are identical files. They show the Craftwork catalog page.

**Dates**: all 33 files have `dateAdded: 2020-05-12`. The Git history of `readme.md` has the
real dates. Step 3 lists them.

**Hidden resources still get pages**: `src/pages/resource/[slug].astro:11` and `:21` load
all resources, with no `status` filter.

**Screenshot script**: `scripts/capture-screenshots.mjs` imports `playwright`, but
`package.json` does not list it. The script always captures all resources.

## Commands you will need

| Purpose | Command | Expected result |
|---|---|---|
| Install | `npm ci` | exit 0 |
| Generate Astro types | `npx astro sync` | exit 0 |
| Typecheck | `npx tsc --noEmit` | exit 0, no output |
| Tests | `npm test` | `fail 0` |
| Build | `npm run build` | `Complete!` |
| Local site | `npm run preview -- --port 4321` | serves `dist/` |

Do not use `npm run check`. It needs `@astrojs/check`, which is not installed.
The project needs Node 20.11 or later.

## Scope

**In scope**:

- `src/data/resources/*.yaml` (only the files and fields in Steps 1 to 3)
- `src/pages/resource/[slug].astro`
- `scripts/capture-screenshots.mjs`
- `public/previews/handsome-illustrations.png`
- `public/previews/juicy-illustrations.png`
- `tests/resources.test.ts` (create)
- `package.json` and `package-lock.json` (only for `playwright`)

**Out of scope**:

- `readme.md`. [PR 14](https://github.com/MrPeker/awesome-illustrations/pull/14) already
  removes dead links there.
- Prices and licenses of the other resources. Nobody checked them again.
- Image size and format. That is separate work.
- Deletion of YAML files. `status` keeps the history and is easy to undo.

## Git workflow

- Work on the current branch. Do not create a branch.
- Commit only if the operator asks. The repo uses short imperative subjects, for
  example `Rebuild as curated illustration discovery platform`.
- Do not push. A push to `master` can start a production deployment on Vercel.
- `.DS_Store` can show as modified. Leave it alone.

## Steps

### Step 1: Hide the five resources

In each of the five files, change three fields:

| Field | Old | New |
|---|---|---|
| `status` | `active` | value from the "Links" table |
| `linkHealthy` | `true` | `false` |
| `lastVerified` | `2026-03-14` | `2026-12-22` |

Then stop hidden resources from getting a page or a link:

```diff
--- a/src/pages/resource/[slug].astro
+++ b/src/pages/resource/[slug].astro
@@ -8,7 +8,7 @@
 import Card from '@/components/ui/Card.astro';
 
 export async function getStaticPaths() {
-  const resources = await getCollection('resources');
+  const resources = await getCollection('resources', ({ data }) => data.status === 'active');
   return resources.map((resource) => ({
     params: { slug: resource.data.slug },
     props: { resource },
@@ -18,9 +18,9 @@
 const { resource } = Astro.props;
 const data = resource.data;
 
-const allResources = await getCollection('resources');
+const activeResources = await getCollection('resources', ({ data }) => data.status === 'active');
 const alternatives = data.alternatives
-  .map((slug: string) => allResources.find((r) => r.data.slug === slug))
+  .map((slug: string) => activeResources.find((r) => r.data.slug === slug))
   .filter(Boolean);
 
 const licenseLabels: Record<string, string> = {
```

**Verify**: `grep -lE "^status: (archived|needs-review)" src/data/resources/*.yaml | wc -l` → `5`

**Verify**: `npm run build && ls dist/resource | wc -l` → `28`

### Step 2: Correct unDraw

```diff
--- a/src/data/resources/undraw.yaml
+++ b/src/data/resources/undraw.yaml
@@ -1,18 +1,18 @@
 name: unDraw
 url: https://undraw.co/illustrations
 slug: undraw
-pitch: MIT-licensed, constantly updated collection of beautiful SVG illustrations with on-page color customization.
+pitch: Free, constantly updated collection of beautiful SVG illustrations with on-page color customization.
 summary: >
-  unDraw by Katerina Limpitsouni is one of the most popular open-source illustration libraries on
+  unDraw by Katerina Limpitsouni is one of the most popular free illustration libraries on
   the web. It offers a continuously growing collection of SVG illustrations covering hundreds of
   concepts from technology and business to everyday life. The key feature is real-time color
   customization directly on the website, letting you match your brand palette before downloading.
-  All illustrations are MIT-licensed, meaning full commercial use with no attribution required.
+  Commercial use is free with no attribution, but the license forbids redistribution in packs.
   The consistent flat art style ensures visual harmony when using multiple illustrations together.
 status: active
 
 priceModel: free
-license: MIT
+license: custom-commercial
 commercialUse: true
 attributionRequired: false
 
@@ -49,14 +49,14 @@
 figmaSupport: false
 sourceFilesAvailable: false
 
-bestFor: Developers and startups who want a massive, free, MIT-licensed illustration library with instant color theming.
+bestFor: Developers and startups who want a massive, free illustration library with instant color theming.
 watchOut: Extremely popular, so your site may look similar to thousands of others. The flat style is recognizable at a glance.
-verdict: The gold standard for free SVG illustrations. The MIT license, constant updates, and color picker make it hard to beat for most use cases.
+verdict: The gold standard for free SVG illustrations. The permissive license, constant updates, and color picker make it hard to beat for most use cases.
 
 previewImage: /previews/undraw.png
 previewAlt: A collection of flat-style SVG illustrations with customizable accent colors
 
-lastVerified: 2026-03-14
+lastVerified: 2026-12-22
 linkHealthy: true
 pricingVerified: true
 licenseVerified: true
@@ -66,5 +66,4 @@
   - storyset
   - humaaans
   - illlustrations
-  - 404-illustrations
 dateAdded: 2020-05-12
```

`summary` has a limit of 600 characters. The build fails above it.

**Verify**: `grep -cE "MIT|404-illustrations" src/data/resources/undraw.yaml` → `0`

### Step 3: Set the real dates

Change only `dateAdded` in these 13 files:

| `dateAdded` | Files (`.yaml`) | Source commit |
|---|---|---|
| `2020-05-13` | `designs-ai-graphicmaker` | `5c0f650` |
| `2020-05-26` | `storytale` | `6268933` |
| `2021-03-26` | `storyset` | `42bb51e` |
| `2025-02-21` | `flowbite-illustrations` | `48ab46b` |
| `2026-03-13` | `characterz`, `chibiz`, `emojiz`, `fontz`, `handz`, `iconz`, `illustrationz`, `mockupz`, `robotz` | `d8ab0a5` |

The other 20 files keep `2020-05-12`.

**Verify**: `grep -h "^dateAdded" src/data/resources/*.yaml | sort | uniq -c`

```text
  20 dateAdded: 2020-05-12
   1 dateAdded: 2020-05-13
   1 dateAdded: 2020-05-26
   1 dateAdded: 2021-03-26
   1 dateAdded: 2025-02-21
   9 dateAdded: 2026-03-13
```

### Step 4: Capture two new screenshots

Let the script accept slugs:

```diff
--- a/scripts/capture-screenshots.mjs
+++ b/scripts/capture-screenshots.mjs
@@ -5,6 +5,9 @@
 const RESOURCES_DIR = join(import.meta.dirname, '../src/data/resources');
 const PREVIEWS_DIR = join(import.meta.dirname, '../public/previews');
 
+// Usage: node scripts/capture-screenshots.mjs [slug ...] (no slug captures all)
+const requestedSlugs = process.argv.slice(2);
+
 function parseYamlField(content, field) {
   const match = content.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
   return match ? match[1].trim().replace(/^['"]|['"]$/g, '') : null;
@@ -21,7 +24,8 @@
       url: parseYamlField(content, 'url'),
       content,
     };
-  }).filter(r => r.slug && r.url);
+  }).filter(r => r.slug && r.url)
+    .filter(r => requestedSlugs.length === 0 || requestedSlugs.includes(r.slug));
 
   console.log(`Found ${resources.length} resources to screenshot\n`);
 
```

Then run it. It is headless. Keep it headless.

```bash
npm install -D playwright@1.62.1
npx playwright install chromium
node scripts/capture-screenshots.mjs handsome-illustrations juicy-illustrations
```

The second command can download a browser. It downloads nothing if the browser is present.

**Verify**: the last line is `Done: 2 captured, 0 failed`.

Open both images. Each must show its own product page, with the title "Handsome" or "Juicy".

### Step 5: Add the data tests

Create `tests/resources.test.ts`:

```ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const ROOT_DIR = join(import.meta.dirname, '..');
const RESOURCES_DIR = join(ROOT_DIR, 'src/data/resources');

function readField(content: string, field: string): string {
  return content.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
}

function readAlternatives(content: string): string[] {
  const block = content.match(/^alternatives:\n((?: +- .+\n?)+)/m)?.[1] ?? '';
  return [...block.matchAll(/- (.+)/g)].map((match) => match[1].trim());
}

const resources = readdirSync(RESOURCES_DIR)
  .filter((file) => file.endsWith('.yaml'))
  .map((file) => {
    const content = readFileSync(join(RESOURCES_DIR, file), 'utf-8');
    return {
      slug: readField(content, 'slug'),
      status: readField(content, 'status'),
      isLinkHealthy: readField(content, 'linkHealthy') === 'true',
      previewImage: readField(content, 'previewImage'),
      alternatives: readAlternatives(content),
    };
  });
const active = resources.filter((resource) => resource.status === 'active');

test('alternatives name existing resources', () => {
  const slugs = new Set(resources.map((resource) => resource.slug));
  const broken = resources.flatMap(({ slug, alternatives }) =>
    alternatives.filter((alternative) => !slugs.has(alternative)).map((alternative) => `${slug} -> ${alternative}`),
  );
  assert.deepEqual(broken, []);
});

test('active resources have a healthy link', () => {
  assert.deepEqual(active.filter((resource) => !resource.isLinkHealthy).map((resource) => resource.slug), []);
});

test('active resources do not share a preview image', () => {
  const slugByHash = new Map<string, string>();
  for (const { slug, previewImage } of active) {
    const image = readFileSync(join(ROOT_DIR, 'public', previewImage));
    const hash = createHash('sha256').update(image).digest('hex');
    assert.equal(slugByHash.get(hash), undefined, `${slug} has the same preview as ${slugByHash.get(hash)}`);
    slugByHash.set(hash, slug);
  }
});
```

**Verify**: `npm test` → `fail 0`. The total is 6 after plan 001, or 7 after plan 003.

## Test plan

| Test | Regression it catches |
|---|---|
| Alternatives name existing resources | A typo or a deleted resource |
| Active resources have a healthy link | A dead link that still shows on the site |
| Active resources do not share a preview | A redirect that gives the wrong screenshot |

## Done criteria

- [ ] `npx tsc --noEmit`, `npm test`, and `npm run build` exit 0
- [ ] `ls dist/resource | wc -l` → `28`
- [ ] `grep -o "28 curated resources" dist/index.html` has a match
- [ ] `git status --short` lists only in-scope files, files from earlier plans, `plans/`,
      and `.DS_Store`
- [ ] The row in `plans/README.md` is updated

## STOP conditions

- One of the five URLs works again and shows the resource.
- `https://undraw.co/license` mentions MIT.
- A new screenshot shows a cookie banner, an error, or the catalog page.
- `npm test` reports a shared preview for resources that this plan does not name.

## Maintenance notes

- To restore a resource, set `status: active` and `linkHealthy: true` after a check.
- `linkHealthy` is a manual value. A scheduled link check is a good next step.
- `blush` and `illlustrations` list a hidden alternative. The page skips it, and the
  reference works again if the resource returns.
- If plan 003 is done, its counts change to the "After plan 004" column. This is correct.
