# Plan 001: Make filter, compare, and Back-button URLs work

> **Executor instructions**: Do the steps in order. Run each verification
> command and compare the result before you continue. If a STOP condition
> occurs, stop and report. Do not improvise. When you finish, update the row
> for this plan in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat eb5f627..HEAD -- src/lib src/components/interactive src/components/nav/Footer.astro package.json tests`
> If a file changed, compare it with "Current state". A mismatch is a STOP condition.

## Status

| Priority | Effort | Risk | Depends on | Category | Planned at |
|---|---|---|---|---|---|
| P1 | S | LOW | none | bug | commit `eb5f627`, 2026-12-22 |

## Why this matters

Page state in the URL is broken in four places. A visitor sees each one:

| # | Action | Today | After this plan |
|---|---|---|---|
| A | Open `/browse`, open a card, press Back | URL changes, but the old page stays | Browse page returns with its filters |
| B | Click "Free Resources" in the footer | 33 resources, no filter | Only free resources |
| C | Click "Compare" on a resource page | Empty compare page | The resource is already selected |
| D | Open `/browse?3d=1` directly | React error #418 in the console | No error |

The plan also adds the first tests and makes `tsc` pass. Later plans use both as gates.

## Current state

| File | Role | Problem |
|---|---|---|
| `src/components/interactive/BrowseGrid.tsx` | Browse page React island | A, D |
| `src/components/interactive/CompareView.tsx` | Compare page React island | C, one type error |
| `src/components/nav/Footer.astro` | Site footer | B |
| `src/lib/filters.ts` | Converts filters to and from URL parameters | Correct. It is the source of truth for parameter names |
| `src/lib/search.ts` | Fuse.js search index | One type error |

**A.** `BrowseGrid.tsx:59` writes `null` to the history state:

```tsx
window.history.replaceState(null, '', url);
```

`BaseLayout.astro` uses Astro's `ClientRouter`. The router stores its position in
`history.state`. Its `popstate` handler returns early when the state is `null`
(`node_modules/astro/dist/transitions/router.js:393`), so Back does not load the page.

**B.** `Footer.astro:7-11` uses field names. `paramsToFilters()` reads short names:

| Footer uses | `paramsToFilters()` reads |
|---|---|
| `priceModel=free` | `price=free` |
| `priceModel=open-source` | `price=open-source` |
| `threeDSupport=true` | `3d=1` |
| `animationSupport=true` | `animated=1` |
| `figmaSupport=true` | `figma=1` |

**C.** `src/pages/resource/[slug].astro:97` links to `/compare?slugs=<slug>`.
`compare.astro:63` renders `<CompareView client:load resources={resources} />`.
No code reads `slugs`.

**D.** `BrowseGrid.tsx:36-42` reads `window.location` in the `useState` initializer.
The server HTML has no filters, but the first browser render does. React reports a mismatch.

**Type errors today** (`npx tsc --noEmit`):

```text
src/components/interactive/CompareView.tsx(64,18): error TS2352
src/lib/search.ts(4,20): error TS2702
```

**Conventions**: two-space indent, single quotes, semicolons, `@/` imports in `src/`,
named exports, and few comments. `src/lib/filters.ts` is a good example.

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

- `src/lib/url.ts` (create)
- `src/lib/filters.ts`
- `src/lib/search.ts`
- `src/components/interactive/BrowseGrid.tsx`
- `src/components/interactive/CompareView.tsx`
- `src/components/nav/Footer.astro`
- `tests/filters.test.ts` (create)
- `package.json` (one script line)

**Out of scope**:

- Parameter names in `filters.ts`. Links on the home page already use them.
- `aria-*` attributes and visual styles. They are separate work.
- `src/pages/**`. Plans 002 to 004 change those files.

## Git workflow

- Work on the current branch. Do not create a branch.
- Commit only if the operator asks. The repo uses short imperative subjects, for
  example `Rebuild as curated illustration discovery platform`.
- Do not push. A push to `master` can start a production deployment on Vercel.
- `.DS_Store` can show as modified. Leave it alone.

## Steps

### Step 1: Add the URL helper

Create `src/lib/url.ts`:

```ts
// Astro's ClientRouter keeps its navigation index in history.state.
// Replacing it with null makes the browser Back button stop working.
export function replaceUrlQuery(query: string): void {
  const url = query ? `?${query}` : window.location.pathname;
  window.history.replaceState(window.history.state, '', url);
}
```

**Verify**: `grep -c "window.history.state" src/lib/url.ts` → `1`

### Step 2: Add the compare helpers and fix the search type

```diff
--- a/src/lib/filters.ts
+++ b/src/lib/filters.ts
@@ -125,6 +125,19 @@
   };
 }
 
+export const MAX_COMPARED_RESOURCES = 4;
+
+export function slugsToParams(slugs: string[]): string {
+  return slugs.length ? new URLSearchParams({ slugs: slugs.join(',') }).toString() : '';
+}
+
+export function paramsToSlugs(search: string, knownSlugs: string[]): string[] {
+  const requested = new URLSearchParams(search).get('slugs')?.split(',') ?? [];
+  return [...new Set(requested)]
+    .filter((slug) => knownSlugs.includes(slug))
+    .slice(0, MAX_COMPARED_RESOURCES);
+}
+
 export function getActiveFilterCount(filters: FilterState): number {
   let count = 0;
   if (filters.priceModel.length) count++;
```

```diff
--- a/src/lib/search.ts
+++ b/src/lib/search.ts
@@ -1,7 +1,7 @@
-import Fuse from 'fuse.js';
+import Fuse, { type IFuseOptions } from 'fuse.js';
 import type { Resource } from './types';
 
-const fuseOptions: Fuse.IFuseOptions<Resource> = {
+const fuseOptions: IFuseOptions<Resource> = {
   keys: [
     { name: 'name', weight: 0.35 },
     { name: 'pitch', weight: 0.25 },
```

**Verify**: `npx astro sync && npx tsc --noEmit` → only the `CompareView.tsx` error remains.

### Step 3: Fix the Browse page (A and D)

The first render uses empty filters. An effect then reads the URL. The `isUrlLoaded` flag
stops the write effect from erasing the URL before the read is complete.

```diff
--- a/src/components/interactive/BrowseGrid.tsx
+++ b/src/components/interactive/BrowseGrid.tsx
@@ -17,6 +17,7 @@
 } from '@/lib/types';
 import { applyFilters, filtersToParams, paramsToFilters, getActiveFilterCount } from '@/lib/filters';
 import { createSearchIndex } from '@/lib/search';
+import { replaceUrlQuery } from '@/lib/url';
 import { ResourceCard } from './ResourceCard';
 
 interface Props {
@@ -33,13 +34,8 @@
 ];
 
 export function BrowseGrid({ resources, initialSearch = '' }: Props) {
-  const [filters, setFilters] = useState<FilterState>(() => {
-    if (typeof window !== 'undefined') {
-      const parsed = paramsToFilters(window.location.search);
-      return { ...parsed, search: parsed.search || initialSearch };
-    }
-    return { ...EMPTY_FILTERS, search: initialSearch };
-  });
+  const [filters, setFilters] = useState<FilterState>({ ...EMPTY_FILTERS, search: initialSearch });
+  const [isUrlLoaded, setIsUrlLoaded] = useState(false);
   const [showFilters, setShowFilters] = useState(false);
 
   const fuseIndex = useMemo(() => createSearchIndex(resources), [resources]);
@@ -53,12 +49,18 @@
     return applyFilters(base, filters);
   }, [resources, filters, fuseIndex]);
 
+  // Read the URL after mount so the first render matches the server HTML.
   useEffect(() => {
-    const params = filtersToParams(filters);
-    const url = params ? `?${params}` : window.location.pathname;
-    window.history.replaceState(null, '', url);
-  }, [filters]);
+    const parsed = paramsToFilters(window.location.search);
+    setFilters({ ...parsed, search: parsed.search || initialSearch });
+    setIsUrlLoaded(true);
+  }, [initialSearch]);
 
+  useEffect(() => {
+    if (!isUrlLoaded) return;
+    replaceUrlQuery(filtersToParams(filters));
+  }, [filters, isUrlLoaded]);
+
   const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
     setFilters((prev) => ({ ...prev, [key]: value }));
   }, []);
```

**Verify**: `grep -rn "replaceState(null" src/` → no matches

### Step 4: Fix the Compare page (C)

No caller passes `initialSlugs`, so remove that prop.

```diff
--- a/src/components/interactive/CompareView.tsx
+++ b/src/components/interactive/CompareView.tsx
@@ -1,10 +1,11 @@
-import { useState, useMemo } from 'react';
+import { useState, useMemo, useEffect } from 'react';
 import { X, Plus } from 'lucide-react';
 import type { Resource } from '@/lib/types';
+import { MAX_COMPARED_RESOURCES, paramsToSlugs, slugsToParams } from '@/lib/filters';
+import { replaceUrlQuery } from '@/lib/url';
 
 interface Props {
   resources: Resource[];
-  initialSlugs?: string[];
 }
 
 const formatLabels: Record<string, string> = {
@@ -30,11 +31,24 @@
   { key: 'verdict', label: 'Verdict' },
 ] as const;
 
-export function CompareView({ resources, initialSlugs = [] }: Props) {
-  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs.slice(0, 4));
+type ComparisonKey = (typeof comparisonRows)[number]['key'];
+
+export function CompareView({ resources }: Props) {
+  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
+  const [isUrlLoaded, setIsUrlLoaded] = useState(false);
   const [searchQuery, setSearchQuery] = useState('');
   const [showDiffsOnly, setShowDiffsOnly] = useState(false);
 
+  useEffect(() => {
+    setSelectedSlugs(paramsToSlugs(window.location.search, resources.map((r) => r.slug)));
+    setIsUrlLoaded(true);
+  }, [resources]);
+
+  useEffect(() => {
+    if (!isUrlLoaded) return;
+    replaceUrlQuery(slugsToParams(selectedSlugs));
+  }, [selectedSlugs, isUrlLoaded]);
+
   const selected = useMemo(
     () => selectedSlugs.map((s) => resources.find((r) => r.slug === s)).filter(Boolean) as Resource[],
     [selectedSlugs, resources],
@@ -50,7 +64,7 @@
   }, [searchQuery, resources, selectedSlugs]);
 
   const addResource = (slug: string) => {
-    if (selectedSlugs.length < 4 && !selectedSlugs.includes(slug)) {
+    if (selectedSlugs.length < MAX_COMPARED_RESOURCES && !selectedSlugs.includes(slug)) {
       setSelectedSlugs((prev) => [...prev, slug]);
       setSearchQuery('');
     }
@@ -60,8 +74,8 @@
     setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
   };
 
-  const formatValue = (resource: Resource, key: string): string => {
-    const val = (resource as Record<string, unknown>)[key];
+  const formatValue = (resource: Resource, key: ComparisonKey): string => {
+    const val = resource[key];
     if (typeof val === 'boolean') return val ? 'Yes' : 'No';
     if (Array.isArray(val)) return val.map((v) => formatLabels[v] ?? v).join(', ');
     if (typeof val === 'string') return val;
@@ -92,7 +106,7 @@
             </div>
           ))}
 
-          {selectedSlugs.length < 4 && (
+          {selectedSlugs.length < MAX_COMPARED_RESOURCES && (
             <div className="relative">
               <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-surface-300 dark:border-surface-600 hover:border-surface-400 dark:hover:border-surface-500 transition-colors">
                 <Plus className="w-4 h-4 text-surface-400" />
```

**Verify**: `npx tsc --noEmit` → exit 0, no output

### Step 5: Fix the footer links (B)

```diff
--- a/src/components/nav/Footer.astro
+++ b/src/components/nav/Footer.astro
@@ -4,11 +4,11 @@
 const footerLinks = {
   Discover: [
     { href: '/browse', label: 'Browse All' },
-    { href: '/browse?priceModel=free', label: 'Free Resources' },
-    { href: '/browse?priceModel=open-source', label: 'Open Source' },
-    { href: '/browse?threeDSupport=true', label: '3D Illustrations' },
-    { href: '/browse?animationSupport=true', label: 'Animated' },
-    { href: '/browse?figmaSupport=true', label: 'Figma-Ready' },
+    { href: '/browse?price=free', label: 'Free Resources' },
+    { href: '/browse?price=open-source', label: 'Open Source' },
+    { href: '/browse?3d=1', label: '3D Illustrations' },
+    { href: '/browse?animated=1', label: 'Animated' },
+    { href: '/browse?figma=1', label: 'Figma-Ready' },
   ],
   Learn: [
     { href: '/collections', label: 'Collections' },
```

**Verify**: `grep -cE "priceModel=|Support=true" src/components/nav/Footer.astro` → `0`

### Step 6: Add the tests

`tsx` is already a dev dependency, so no new package is necessary.

```diff
--- a/package.json
+++ b/package.json
@@ -7,6 +7,7 @@
     "dev": "astro dev",
     "build": "astro build",
     "preview": "astro preview",
+    "test": "tsx --test tests/*.test.ts",
     "check": "astro check",
     "migrate": "tsx scripts/migrate-readme.ts"
   },
```

Create `tests/filters.test.ts`:

```ts
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  filtersToParams,
  getActiveFilterCount,
  paramsToFilters,
  paramsToSlugs,
  slugsToParams,
} from '../src/lib/filters';

const SRC_DIR = join(import.meta.dirname, '../src');

function findBrowseLinks(): { file: string; query: string }[] {
  return readdirSync(SRC_DIR, { recursive: true, encoding: 'utf-8' })
    .filter((file) => /\.(astro|tsx|ts)$/.test(file))
    .flatMap((file) =>
      [...readFileSync(join(SRC_DIR, file), 'utf-8').matchAll(/\/browse\?([^'"`$]+)/g)]
        .map((match) => ({ file, query: match[1] })),
    );
}

test('filters survive a round trip through the URL', () => {
  const query = 'q=robot&sort=recent&price=free%2Cpaid&format=svg&commercial=1&3d=1';
  assert.equal(filtersToParams(paramsToFilters(query)), query);
});

test('every hard-coded /browse link activates each filter it names', () => {
  const links = findBrowseLinks();
  assert.ok(links.length > 0);
  for (const { file, query } of links) {
    const expected = new URLSearchParams(query).size;
    assert.equal(getActiveFilterCount(paramsToFilters(query)), expected, `${file}: ${query}`);
  }
});

test('compare slugs drop unknown and duplicate values and stop at four', () => {
  const known = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(paramsToSlugs('?slugs=a,a,x,b,c,d,e', known), ['a', 'b', 'c', 'd']);
  assert.deepEqual(paramsToSlugs('', known), []);
  assert.equal(slugsToParams(['a', 'b']), 'slugs=a%2Cb');
  assert.equal(slugsToParams([]), '');
});
```

**Verify**: `npm test` → `pass 3`, `fail 0`

### Step 7: Check the behavior in a browser

Run `npm run build`, then `npm run preview -- --port 4321`. Use a headless browser.

| Check | Expected result |
|---|---|
| Home → footer "Free Resources" | URL has `?price=free`, "10 resources" |
| Then footer "3D Illustrations" | URL has `?3d=1`, "9 resources" |
| Then open Characterz, press Back | Heading is "Browse resources", "9 resources" |
| Open Handz, click "Compare" | URL has `?slugs=handz`, Handz is selected |
| Open `/compare?slugs=blush,handz,nope` | Two columns: Blush and Handz |
| Open `/browse?3d=1&q=robot` | "1 resource", no console error |

The counts are for the data at `eb5f627`. Plan 004 changes some of them.
If you have no browser tool, write "browser check not done" in your report.

## Test plan

| Test | Regression it catches |
|---|---|
| Filters survive a round trip | A renamed or lost parameter |
| Each hard-coded `/browse?` link activates each filter it names | Bug B, in any file |
| Compare slugs drop unknown and duplicate values | Bad `slugs` input |

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm test` shows `pass 3` and `fail 0`
- [ ] `npm run build` exits 0
- [ ] `grep -rn "replaceState(null" src/` has no matches
- [ ] `git status --short` lists only in-scope files, `plans/`, and `.DS_Store`
- [ ] The row in `plans/README.md` is updated

## STOP conditions

- An excerpt in "Current state" does not match the code.
- `tsc` reports an error in a file that is not in scope.
- Back still shows the old page after Step 3. Then the router cause is wrong.

## Maintenance notes

- Use `replaceUrlQuery()` for each future URL update. A direct `replaceState(null, …)`
  brings back bug A.
- If you add a filter, update `filtersToParams()`, `paramsToFilters()`, and
  `getActiveFilterCount()` together.
- The link test reads string literals only. It does not see URLs that code builds.
