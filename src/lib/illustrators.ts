import { getCollection } from 'astro:content';
import { getActiveResources } from './resources';
import type { Resource } from './types';

export type Credit = 'Made by' | 'Founded by';

export interface Illustrator {
  name: string;
  slug: string;
  role: string;
  url: string;
  praise: string;
  libraries: { resource: Resource; credit: Credit }[];
}

/** Most libraries first, then by name. Hidden libraries are left out, and so is a person with no active library. */
export async function getIllustrators(): Promise<Illustrator[]> {
  const active = new Map((await getActiveResources()).map((resource) => [resource.slug, resource]));
  const credited = (slugs: string[], credit: Credit) =>
    slugs.flatMap((slug) => {
      const resource = active.get(slug);
      return resource ? [{ resource, credit }] : [];
    });

  return (await getCollection('illustrators'))
    .map(({ data: { made, founded, ...person } }) => ({
      ...person,
      libraries: [...credited(made, 'Made by'), ...credited(founded, 'Founded by')],
    }))
    .filter(({ libraries }) => libraries.length > 0)
    .sort((a, b) => b.libraries.length - a.libraries.length || a.name.localeCompare(b.name));
}

export const findMakers = (illustrators: Illustrator[], librarySlug: string) =>
  illustrators.flatMap(({ slug, name, libraries }) =>
    libraries.filter(({ resource }) => resource.slug === librarySlug).map(({ credit }) => ({ slug, name, credit })),
  );
