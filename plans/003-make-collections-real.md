# Plan 003: Give each collection a real count and a real destination

> **Executor instructions**: Do the steps in order. Run each verification
> command and compare the result before you continue. If a STOP condition
> occurs, stop and report. Do not improvise. When you finish, update the row
> for this plan in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat eb5f627..HEAD -- src/lib src/pages/browse.astro src/pages/compare.astro src/pages/collections`
> If a file changed, compare it with "Current state". A mismatch is a STOP condition.
> Plan 001 changes `src/lib/filters.ts` and `src/lib/search.ts` and adds `src/lib/url.ts`. That is expected.

## Status

| Priority | Effort | Risk | Depends on | Category | Planned at |
|---|---|---|---|---|---|
| P1 | S | LOW | plans/001 | bug | commit `eb5f627`, 2026-12-22 |

## Why this matters

The Collections page shows invented counts. Each card opens the same unfiltered page.
The Figma card says 4, but the data has 9. This hurts trust in a site that says "curated".

After this plan, one query defines each card. The link and the count both come from it, so
they cannot disagree:

```text
COLLECTIONS[i].query ──┬──> href   /browse?<query>
                       └──> count  applyFilters(resources, paramsToFilters(query)).length
```

## Current state

- `src/pages/collections/index.astro:12-21` holds a `placeholder` array with fixed counts.
- `src/pages/collections/index.astro:45` sets `href="/browse"` for each card.
- `src/data/collections/` is empty, so the page always uses the placeholder.
- `src/pages/browse.astro:7-46` and `src/pages/compare.astro:7-46` contain the same
  40-line resource mapping. This page needs it too, so this plan moves it to one helper.
- `src/lib/filters.ts` exports `applyFilters()` and `paramsToFilters()`.

Counts at `eb5f627`, and after plan 004 hides five resources:

| Collection | Shown today | Real | After plan 004 |
|---|---|---|---|
| Free SVG | 8 | 10 | 8 |
| 3D packs | 6 | 9 | 9 |
| Animated | 5 | 6 | 6 |
| SaaS | 7 | 18 | 16 |
| Figma-ready | 4 | 9 | 8 |
| 404 and empty states | 5 | 17 | 14 |
| Characters | 6 | 18 | 15 |
| Open source | 9 | removed | removed |

**Why "Open source" is removed**: only one resource has `priceModel: open-source`, and
no filter for licenses exists. A correct card is not possible yet.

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

- `src/lib/resources.ts` (create)
- `src/lib/collections.ts` (create)
- `src/pages/browse.astro`
- `src/pages/compare.astro`
- `src/pages/collections/index.astro`
- `tests/filters.test.ts` (from plan 001)

**Out of scope**:

- `src/content.config.ts`. Its unused `collections` and `guides` schemas can stay.
- One page for each collection. That is a separate product decision.
- `src/pages/guides/index.astro`. Its cards already say "Coming soon".

## Git workflow

- Work on the current branch. Do not create a branch.
- Commit only if the operator asks. The repo uses short imperative subjects, for
  example `Rebuild as curated illustration discovery platform`.
- Do not push. A push to `master` can start a production deployment on Vercel.
- `.DS_Store` can show as modified. Leave it alone.

## Steps

### Step 1: Move the resource mapping to one helper

Create `src/lib/resources.ts`:

```ts
import { getCollection } from 'astro:content';
import type { Resource } from './types';

export async function getActiveResources(): Promise<Resource[]> {
  const entries = await getCollection('resources', ({ data }) => data.status === 'active');
  return entries.map(({ id, data }) => ({
    ...data,
    id,
    lastVerified: data.lastVerified.toISOString(),
    dateAdded: data.dateAdded.toISOString(),
  }));
}
```

Use it in both pages:

```diff
--- a/src/pages/browse.astro
+++ b/src/pages/browse.astro
@@ -1,49 +1,9 @@
 ---
-import { getCollection } from 'astro:content';
 import PageLayout from '@/layouts/PageLayout.astro';
 import { BrowseGrid } from '@/components/interactive/BrowseGrid';
-import type { Resource } from '@/lib/types';
+import { getActiveResources } from '@/lib/resources';
 
-const allResources = await getCollection('resources');
-
-const resources: Resource[] = allResources
-  .filter((r) => r.data.status === 'active')
-  .map((r) => ({
-    id: r.id,
-    name: r.data.name,
-    url: r.data.url,
-    slug: r.data.slug,
-    pitch: r.data.pitch,
-    summary: r.data.summary,
-    status: r.data.status,
-    priceModel: r.data.priceModel,
-    pricingNotes: r.data.pricingNotes,
-    license: r.data.license,
-    commercialUse: r.data.commercialUse,
-    attributionRequired: r.data.attributionRequired,
-    type: r.data.type,
-    formats: r.data.formats,
-    customization: r.data.customization,
-    styleTags: r.data.styleTags,
-    useCases: r.data.useCases,
-    workflows: r.data.workflows,
-    animationSupport: r.data.animationSupport,
-    threeDSupport: r.data.threeDSupport,
-    figmaSupport: r.data.figmaSupport,
-    sourceFilesAvailable: r.data.sourceFilesAvailable,
-    bestFor: r.data.bestFor,
-    watchOut: r.data.watchOut,
-    verdict: r.data.verdict,
-    previewImage: r.data.previewImage,
-    previewAlt: r.data.previewAlt,
-    lastVerified: r.data.lastVerified.toISOString(),
-    linkHealthy: r.data.linkHealthy,
-    pricingVerified: r.data.pricingVerified,
-    licenseVerified: r.data.licenseVerified,
-    alternatives: r.data.alternatives,
-    dateAdded: r.data.dateAdded.toISOString(),
-    submitterNote: r.data.submitterNote,
-  }));
+const resources = await getActiveResources();
 ---
 
 <PageLayout
```

```diff
--- a/src/pages/compare.astro
+++ b/src/pages/compare.astro
@@ -1,49 +1,9 @@
 ---
-import { getCollection } from 'astro:content';
 import PageLayout from '@/layouts/PageLayout.astro';
 import { CompareView } from '@/components/interactive/CompareView';
-import type { Resource } from '@/lib/types';
+import { getActiveResources } from '@/lib/resources';
 
-const allResources = await getCollection('resources');
-
-const resources: Resource[] = allResources
-  .filter((r) => r.data.status === 'active')
-  .map((r) => ({
-    id: r.id,
-    name: r.data.name,
-    url: r.data.url,
-    slug: r.data.slug,
-    pitch: r.data.pitch,
-    summary: r.data.summary,
-    status: r.data.status,
-    priceModel: r.data.priceModel,
-    pricingNotes: r.data.pricingNotes,
-    license: r.data.license,
-    commercialUse: r.data.commercialUse,
-    attributionRequired: r.data.attributionRequired,
-    type: r.data.type,
-    formats: r.data.formats,
-    customization: r.data.customization,
-    styleTags: r.data.styleTags,
-    useCases: r.data.useCases,
-    workflows: r.data.workflows,
-    animationSupport: r.data.animationSupport,
-    threeDSupport: r.data.threeDSupport,
-    figmaSupport: r.data.figmaSupport,
-    sourceFilesAvailable: r.data.sourceFilesAvailable,
-    bestFor: r.data.bestFor,
-    watchOut: r.data.watchOut,
-    verdict: r.data.verdict,
-    previewImage: r.data.previewImage,
-    previewAlt: r.data.previewAlt,
-    lastVerified: r.data.lastVerified.toISOString(),
-    linkHealthy: r.data.linkHealthy,
-    pricingVerified: r.data.pricingVerified,
-    licenseVerified: r.data.licenseVerified,
-    alternatives: r.data.alternatives,
-    dateAdded: r.data.dateAdded.toISOString(),
-    submitterNote: r.data.submitterNote,
-  }));
+const resources = await getActiveResources();
 ---
 
 <PageLayout
```

**Verify**: `npx tsc --noEmit && npm run build` → both exit 0

### Step 2: Define the collections

Create `src/lib/collections.ts`:

```ts
export interface CollectionDefinition {
  title: string;
  description: string;
  query: string;
}

// Each query must use the parameter names that paramsToFilters() reads.
export const COLLECTIONS: CollectionDefinition[] = [
  { title: 'Best Free SVG Illustration Libraries', description: 'The strongest free SVG illustration resources for developers and designers.', query: 'price=free,open-source&format=svg' },
  { title: 'Best 3D Illustration Packs', description: 'Three-dimensional illustration libraries for modern product interfaces.', query: '3d=1' },
  { title: 'Best Animated Illustration Resources', description: 'Motion-ready illustration assets for web, app, and marketing.', query: 'animated=1' },
  { title: 'Best Illustration Resources for SaaS', description: 'Curated picks for SaaS landing pages, dashboards, and onboarding flows.', query: 'useCase=saas' },
  { title: 'Best Figma-Ready Illustrations', description: 'Illustration libraries with native Figma support and components.', query: 'figma=1' },
  { title: 'Best Resources for 404 & Empty States', description: 'Illustrations perfect for error pages, empty states, and placeholder content.', query: 'useCase=404,empty-state' },
  { title: 'Best Character Illustration Libraries', description: 'People, characters, and avatar illustration resources for inclusive design.', query: 'style=character-driven' },
];
```

**Verify**: `grep -c "query: '" src/lib/collections.ts` → `7`

### Step 3: Use the definitions on the page

```diff
--- a/src/pages/collections/index.astro
+++ b/src/pages/collections/index.astro
@@ -1,28 +1,15 @@
 ---
-import { getCollection } from 'astro:content';
 import PageLayout from '@/layouts/PageLayout.astro';
+import { COLLECTIONS } from '@/lib/collections';
+import { applyFilters, paramsToFilters } from '@/lib/filters';
+import { getActiveResources } from '@/lib/resources';
 
-let allCollections: any[] = [];
-try {
-  allCollections = await getCollection('collections');
-} catch {
-  allCollections = [];
-}
-
-const placeholder = [
-  { title: 'Best Free SVG Illustration Libraries', slug: 'best-free-svg', description: 'The strongest free SVG illustration resources for developers and designers.', count: 8 },
-  { title: 'Best 3D Illustration Packs', slug: 'best-3d-packs', description: 'Three-dimensional illustration libraries for modern product interfaces.', count: 6 },
-  { title: 'Best Animated Illustration Resources', slug: 'best-animated', description: 'Motion-ready illustration assets for web, app, and marketing.', count: 5 },
-  { title: 'Best Illustration Resources for SaaS', slug: 'best-for-saas', description: 'Curated picks for SaaS landing pages, dashboards, and onboarding flows.', count: 7 },
-  { title: 'Best Figma-Ready Illustrations', slug: 'best-figma-ready', description: 'Illustration libraries with native Figma support and components.', count: 4 },
-  { title: 'Best Open-Source Illustrations', slug: 'best-open-source', description: 'MIT, CC0, and permissively licensed illustration resources.', count: 9 },
-  { title: 'Best Resources for 404 & Empty States', slug: 'best-for-empty-states', description: 'Illustrations perfect for error pages, empty states, and placeholder content.', count: 5 },
-  { title: 'Best Character Illustration Libraries', slug: 'best-characters', description: 'People, characters, and avatar illustration resources for inclusive design.', count: 6 },
-];
-
-const collections = allCollections.length > 0
-  ? allCollections.map((c) => ({ title: c.data.title, slug: c.data.slug, description: c.data.description, count: c.data.resourceSlugs?.length ?? 0 }))
-  : placeholder;
+const resources = await getActiveResources();
+const collections = COLLECTIONS.map((collection) => ({
+  ...collection,
+  href: `/browse?${collection.query}`,
+  count: applyFilters(resources, paramsToFilters(collection.query)).length,
+}));
 ---
 
 <PageLayout
@@ -40,9 +27,9 @@
     </div>
 
     <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
-      {collections.map(({ title, description, count }) => (
+      {collections.map(({ title, description, href, count }) => (
         <a
-          href="/browse"
+          href={href}
           class="group relative block p-6 rounded-xl border border-surface-200/60 dark:border-surface-800/50 bg-surface-0 dark:bg-surface-900/60 hover:border-brand-300/60 dark:hover:border-brand-700/40 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300"
         >
           <span class="text-[0.6875rem] font-semibold text-brand-500 dark:text-brand-400 uppercase tracking-[0.12em]">{count} resources</span>
```

**Verify**: `grep -cE "placeholder|any\[\]" src/pages/collections/index.astro` → `0`

### Step 4: Extend the tests

In `tests/filters.test.ts`, add this import after the `node:test` import:

```ts
import { COLLECTIONS } from '../src/lib/collections';
```

Add this test at the end of the file:

```ts
test('every collection query activates each filter it names', () => {
  for (const { title, query } of COLLECTIONS) {
    const expected = new URLSearchParams(query).size;
    assert.equal(getActiveFilterCount(paramsToFilters(query)), expected, title);
  }
});
```

**Verify**: `npm test` → `pass 4`, `fail 0`

### Step 5: Check the generated page

```bash
npm run build
grep -oE '>[0-9]+ resources' dist/collections/index.html
```

**Verify**: seven lines. The numbers match the "Real" column, or the "After plan 004"
column if plan 004 is already done.

## Test plan

The new test fails if a collection uses a parameter name that `paramsToFilters()` does not read.

## Done criteria

- [ ] `npx tsc --noEmit`, `npm test`, and `npm run build` exit 0
- [ ] `grep -c 'href="/browse"' src/pages/collections/index.astro` → `0`
- [ ] `grep -rn "getCollection('resources')" src/pages/browse.astro src/pages/compare.astro`
      has no matches
- [ ] `git status --short` lists only in-scope files, files from earlier plans, `plans/`,
      and `.DS_Store`
- [ ] The row in `plans/README.md` is updated

## STOP conditions

- `tests/filters.test.ts` does not exist. Plan 001 is not done.
- `src/data/collections/` contains `.mdx` files. Real collections now exist, and this
  plan would hide them.
- A count in Step 5 is `0`, or is not in either column.

## Maintenance notes

- Tags decide the members of a collection. A wrong tag in a YAML file puts a resource in
  the wrong collection.
- A `license` filter would let the "Open source" card return.
- The "404" collection uses `useCase=404,empty-state`. Values in one filter use OR logic.
