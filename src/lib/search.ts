import Fuse, { type IFuseOptions } from 'fuse.js';
import type { Resource } from './types';

const fuseOptions: IFuseOptions<Resource> = {
  keys: [
    { name: 'name', weight: 0.35 },
    { name: 'pitch', weight: 0.25 },
    { name: 'bestFor', weight: 0.2 },
    { name: 'summary', weight: 0.1 },
    { name: 'styleTags', weight: 0.05 },
    { name: 'useCases', weight: 0.05 },
  ],
  threshold: 0.35,
  includeScore: true,
  minMatchCharLength: 2,
};

export function createSearchIndex(resources: Resource[]): Fuse<Resource> {
  return new Fuse(resources, fuseOptions);
}

export function searchResources(
  index: Fuse<Resource>,
  query: string,
): Resource[] {
  if (!query.trim()) return [];
  return index.search(query).map((result) => result.item);
}
