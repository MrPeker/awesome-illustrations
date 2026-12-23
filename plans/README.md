# Implementation Plans

Written on 2026-12-22 against commit `eb5f627`. Read the full plan before you start.
Obey its STOP conditions. Update your row when you finish.

## Order and status

All four plans were applied on 2026-12-22, together with a new design, a move to
Cloudflare Workers, a README that comes from the data, and CI. Where a plan and the code
differ, the code is right. The main differences:

| Plan | What changed later |
|---|---|
| 002 | The domain is `https://awesome-illustrations.mrpeker.com`, and URLs have no trailing slash |
| 003 | New titles and texts for the collections |
| 004 | More license and price corrections, and Designs.ai is hidden (`needs-review`) |

| Plan | Title | Priority | Effort | Depends on | Status |
|---|---|---|---|---|---|
| [001](001-fix-url-state.md) | Make filter, compare, and Back-button URLs work | P1 | S | none | DONE |
| [002](002-fix-site-metadata.md) | Real domain, share image, and 404 page | P1 | S | none | DONE |
| [003](003-make-collections-real.md) | Real counts and links for collections | P1 | S | 001 | DONE |
| [004](004-correct-resource-data.md) | Correct the resource data and add tests | P1 | M | 001 | DONE |

Status values: `TODO`, `IN PROGRESS`, `DONE`, `BLOCKED` (add a reason), `REJECTED` (add a reason).

```mermaid
flowchart LR
  P1[001 URL state + tests] --> P3[003 Collections]
  P1 --> P4[004 Resource data]
  P2[002 Metadata + 404] --> V{Disconnect Vercel}
  P3 --> V
  P4 --> V
  V --> R[Push master]
```

- 003 and 004 need the `npm test` script and the passing typecheck from 001.
- 003 and 004 can run in either order. The collection counts depend on the order. Plan 003
  lists both sets.
- The Vercel project is still connected to GitHub. Disconnect it before you push.

## Decisions for the maintainer

| Decision | Default in the plans |
|---|---|
| Production domain | `https://awesome-illustrations.mrpeker.com` |
| Dead resources | Hide with `status`, do not delete |
| "Open source" collection | Remove until a license filter exists |

## Deferred findings

These are real, but they are not part of this package.

| Finding | Evidence | Effort |
|---|---|---|
| Previews are large PNG files | 13 MB in `public/previews/`; only the library pages load them now, one each | S |
| `npm audit`: 5 advisories, 0 critical | `svgo` in Astro and `esbuild` on Windows; the site does not use either at run time. Wait for an Astro release | S |
| 13 screenshots in the repo root; CC0 and MIT conflict | Repo root, `readme.md`, `package.json` | S |
