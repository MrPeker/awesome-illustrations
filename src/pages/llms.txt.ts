import type { APIRoute } from 'astro';
import { COLLECTIONS, joinNames } from '@/lib/collections';
import { getIllustrators } from '@/lib/illustrators';
import { commercialUseLabel, creditLabel, formatList, licenseLabel, priceLabel } from '@/lib/labels';
import { getActiveResources } from '@/lib/resources';

// A plain text summary for AI tools. Google does not read this file.
export const GET: APIRoute = async ({ site }) => {
  const resources = await getActiveResources();
  const link = (path: string) => new URL(path, site).href;

  const collections = COLLECTIONS.map(({ slug, title, description }) => `- [${title}](${link(`/collections/${slug}`)}): ${description}`);
  const libraries = resources.map((resource) => {
    const facts = [
      priceLabel(resource.priceModel),
      `License: ${licenseLabel(resource.license)}`,
      `Commercial use: ${commercialUseLabel(resource)}`,
      creditLabel(resource),
      formatList(resource.formats),
    ];
    return `- [${resource.name}](${link(`/resource/${resource.slug}`)}): ${resource.pitch} ${facts.join('. ')}.`;
  });

  const illustrators = (await getIllustrators()).map(
    ({ slug, name, role, libraries }) => `- [${name}](${link(`/illustrators#${slug}`)}): ${role}. ${joinNames(libraries.map(({ resource }) => resource))}.`,
  );

  return new Response(`# Awesome Illustrations

> A directory that compares ${resources.length} illustration libraries by style, price, license, and file format. We read the price and the license on the site of each library.

## Collections

${collections.join('\n')}

## Libraries

${libraries.join('\n')}

## Illustrators

${illustrators.join('\n')}

## About

- [How we check libraries](${link('/about')})
- [Compare libraries side by side](${link('/compare')})
`);
};
