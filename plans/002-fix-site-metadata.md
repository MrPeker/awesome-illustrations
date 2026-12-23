# Plan 002: Point metadata at a real domain and add a share image and a 404 page

> **Executor instructions**: Do the steps in order. Run each verification
> command and compare the result before you continue. If a STOP condition
> occurs, stop and report. Do not improvise. When you finish, update the row
> for this plan in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat eb5f627..HEAD -- astro.config.mjs src/layouts src/pages/404.astro public/og`
> If a file changed, compare it with "Current state". A mismatch is a STOP condition.

## Status

| Priority | Effort | Risk | Depends on | Category | Planned at |
|---|---|---|---|---|---|
| P1 | S | LOW | none | bug | commit `eb5f627`, 2026-12-22 |

## Why this matters

| Problem | Effect |
|---|---|
| `site` is `awesome-illustrations.pages.dev`. DNS returns NXDOMAIN for it | Canonical and sitemap URLs point to a site that does not exist |
| `/og/default.png` does not exist, and its URL is relative | Shared links show no image |
| There is no `404.astro` | A wrong URL shows the host's default error page |

## Current state

`astro.config.mjs:8`:

```js
site: 'https://awesome-illustrations.pages.dev',
```

`src/layouts/BaseLayout.astro:14,17,36,41`:

```astro
ogImage = '/og/default.png',
const canonicalUrl = new URL(Astro.url.pathname, Astro.site);
<meta property="og:image" content={ogImage} />
<meta name="twitter:image" content={ogImage} />
```

- `public/og/` is empty, and Git does not track it.
- The live address is `https://awesome-illustrations.vercel.app`. The old
  `awesome-illustrations.now.sh` address redirects to it.
- GitHub shows Vercel production deployments for this repo.
- Pages use `PageLayout`, the `container-page` class, and Tailwind tokens such as
  `text-surface-900`. `src/pages/submit.astro` is a good example.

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

`npm test` exists only after plan 001. Skip it if plan 001 is not done.

## Scope

**In scope**:

- `astro.config.mjs` (the `site` line)
- `src/layouts/BaseLayout.astro`
- `src/pages/404.astro` (create)
- `public/og/default.png` (create)

**Out of scope**:

- A share image for each resource. The previews are third-party screenshots.
- Vercel project settings. Only the maintainer can change them.
- The website link in `readme.md`. Its redirect works.

## Git workflow

- Work on the current branch. Do not create a branch.
- Commit only if the operator asks. The repo uses short imperative subjects, for
  example `Rebuild as curated illustration discovery platform`.
- Do not push. A push to `master` can start a production deployment on Vercel.
- `.DS_Store` can show as modified. Leave it alone.

## Steps

### Step 1: Set the site address

```diff
--- a/astro.config.mjs
+++ b/astro.config.mjs
@@ -5,7 +5,7 @@
 import tailwindcss from '@tailwindcss/vite';
 
 export default defineConfig({
-  site: 'https://awesome-illustrations.pages.dev',
+  site: 'https://awesome-illustrations.vercel.app',
   output: 'static',
 
   integrations: [
```

If the operator gave you a different production domain, use that domain here and in the
verification commands.

**Verify**: `grep -rn "pages.dev" astro.config.mjs src/` → no matches

### Step 2: Create the share image

Run this one-time command from the repo root. `sharp` comes with Astro.

```bash
mkdir -p public/og
node --input-type=module <<'JS'
import sharp from 'sharp';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="75%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#e8354f" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#e8354f" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#07090d" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <g fill="none" stroke="#e8354f" stroke-width="10">
    <circle cx="118" cy="128" r="34" />
    <circle cx="156" cy="166" r="34" opacity="0.5" />
  </g>
  <g font-family="Georgia, serif" font-weight="700" font-size="92">
    <text x="80" y="340" fill="#f8f7f4">The right illustration,</text>
    <text x="80" y="448" fill="#e8354f">found faster</text>
  </g>
  <text x="80" y="545" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="#a3a8b3">Awesome Illustrations</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og/default.png');
JS
```

**Verify**: `file public/og/default.png` → `PNG image data, 1200 x 630`

Open the image. The text must fit in the frame. It uses Georgia and Helvetica, so another
system can select different fonts.

### Step 3: Use absolute image URLs

```diff
--- a/src/layouts/BaseLayout.astro
+++ b/src/layouts/BaseLayout.astro
@@ -15,6 +15,7 @@
 } = Astro.props;
 
 const canonicalUrl = new URL(Astro.url.pathname, Astro.site);
+const ogImageUrl = new URL(ogImage, Astro.site);
 ---
 
 <!doctype html>
@@ -33,12 +34,12 @@
     <meta property="og:url" content={canonicalUrl} />
     <meta property="og:title" content={`${title} | Awesome Illustrations`} />
     <meta property="og:description" content={description} />
-    <meta property="og:image" content={ogImage} />
+    <meta property="og:image" content={ogImageUrl} />
 
     <meta name="twitter:card" content="summary_large_image" />
     <meta name="twitter:title" content={`${title} | Awesome Illustrations`} />
     <meta name="twitter:description" content={description} />
-    <meta name="twitter:image" content={ogImage} />
+    <meta name="twitter:image" content={ogImageUrl} />
 
     <link rel="preconnect" href="https://api.fontshare.com" crossorigin />
     <link href="https://api.fontshare.com/v2/css?f[]=zodiak@400,500,600,700&f[]=switzer@400,500,600,700&display=swap" rel="stylesheet" />
```

**Verify**: `grep -c "content={ogImageUrl}" src/layouts/BaseLayout.astro` → `2`

### Step 4: Add the 404 page

Create `src/pages/404.astro`:

```astro
---
import PageLayout from '@/layouts/PageLayout.astro';
---

<PageLayout title="Page not found" description="This page does not exist. Browse the illustration directory instead.">
  <section class="container-page py-24 md:py-32 text-center">
    <p class="text-[0.6875rem] font-semibold text-brand-500 dark:text-brand-400 uppercase tracking-[0.12em]">404</p>
    <h1 class="mt-3 font-display text-4xl md:text-5xl text-surface-900 dark:text-surface-50 font-bold tracking-tight">
      Page not found
    </h1>
    <p class="mt-3 text-lg text-surface-500 dark:text-surface-400 font-light">
      The link is wrong, or the resource is no longer in the directory.
    </p>
    <a
      href="/browse"
      class="mt-10 inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-surface-900 dark:bg-surface-100 text-surface-0 dark:text-surface-900 font-semibold text-sm transition-all hover:shadow-elevated"
    >
      Browse resources
    </a>
  </section>
</PageLayout>
```

**Verify**: `npm run build && ls dist/404.html` → the file exists

### Step 5: Check the build output

| Command | Expected result |
|---|---|
| `grep -o 'og:image" content="[^"]*' dist/index.html` | ends with `https://awesome-illustrations.vercel.app/og/default.png` |
| `grep -o 'canonical" href="[^"]*' dist/index.html` | ends with `https://awesome-illustrations.vercel.app/` |
| `grep -c "pages.dev" dist/sitemap-0.xml` | `0` |
| `grep -c "/404" dist/sitemap-0.xml` | `0` |

## Test plan

No unit test is necessary. Step 5 checks the generated HTML and sitemap.

## Done criteria

- [ ] Each command in Step 5 gives the expected result
- [ ] `npx tsc --noEmit` shows no new error. Before plan 001, two known errors exist in
      `CompareView.tsx` and `search.ts`
- [ ] `git status --short` lists only in-scope files, `plans/`, and `.DS_Store`
- [ ] The row in `plans/README.md` is updated

## STOP conditions

- The operator wants a production domain but does not know which one.
- `import sharp from 'sharp'` fails after `npm ci`. Do not add a package. Report it.
- `awesome-illustrations.vercel.app` no longer responds.

## Maintenance notes

- **Before the first push**: the maintainer must check the Vercel project. The live
  deployment is the old README page. Vercel must use the Astro preset, `npm run build`,
  and the `dist` output folder.
- If the domain changes, change `site` only. All metadata uses it.
