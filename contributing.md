# Contribution Guidelines

This project has a [Contributor Code of Conduct](code-of-conduct.md). By taking
part, you agree to its terms.

## Suggest a library without code

Open a [library suggestion](https://github.com/MrPeker/awesome-illustrations/issues/new?template=library.yml)
and send the link. We check it and add it.

## Add a library yourself

The website and the list in `readme.md` use the same data: one YAML file for each
library in `src/data/resources/`. Do not edit the list in `readme.md` by hand.

1. Copy a similar file, for example `src/data/resources/open-peeps.yaml`. Name it `<slug>.yaml`.
2. Fill in the fields. `src/content.config.ts` lists each field and its allowed values.
3. Read the license page of the library. Set `license`, `commercialUse`, and
   `attributionRequired` from that page.
4. Set `aiUse` to `assisted` or `generated` if AI made the artwork.
5. Add a sample only if the license allows it (see below).
6. Run the checks:

```bash
npm install
npm run readme
npm test
npm run build
```

### Samples

A sample is one piece of artwork from the library, not a screenshot of its website.

| Field | Value |
|---|---|
| `sampleImage` | `/samples/<slug>.webp`, 900 px or less on the longest side |
| `sampleAlt` | A short description of the picture |
| `sampleFit` | `contain` for artwork on white, `cover` for artwork that fills the frame |
| `sampleCredit` | The credit line, if the license asks for one |
| `accent` | A light background color. Black text must be readable on it |

If the license does not allow a sample, leave these fields out. The site then shows the
name of the library.

### What we accept

- The site is online and offers illustrations, not only icons or UI kits.
- The price and the license are on the site.
- The library is different from the ones in the list.

## Maintenance

| Command | What it does |
|---|---|
| `npm run links` | Checks every link. It also runs each Monday and opens an issue if a link is broken |
| `npm run screenshots -- <slug>` | Captures the website preview of a library. Cloudflare opens the site in a remote browser, so you need the `cf` command and a Cloudflare sign-in |
| `npm run deploy` | Builds the site and deploys it to Cloudflare Workers |
| `npm run indexnow` | After a deploy, tells Bing and other search engines which pages to read again |

To hide a library, set `status` to `needs-review` or `archived`. Do not delete the file.
