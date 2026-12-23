import { getCollection } from 'astro:content';
import type { Resource } from './types';

export async function getActiveResources(): Promise<Resource[]> {
  const entries = await getCollection('resources', ({ data }) => data.status === 'active');
  return entries
    .map(({ id, data }) => ({
      ...data,
      id,
      lastVerified: data.lastVerified.toISOString(),
      dateAdded: data.dateAdded.toISOString(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
