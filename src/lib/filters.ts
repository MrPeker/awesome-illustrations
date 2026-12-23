import type { Resource, FilterState, SortOption } from './types';

export function applyFilters(
  resources: Resource[],
  filters: FilterState,
): Resource[] {
  let result = resources.filter((r) => r.status === 'active');

  if (filters.priceModel.length > 0) {
    result = result.filter((r) => filters.priceModel.includes(r.priceModel));
  }
  if (filters.formats.length > 0) {
    result = result.filter((r) =>
      filters.formats.some((f) => r.formats.includes(f)),
    );
  }
  if (filters.type.length > 0) {
    result = result.filter((r) => filters.type.includes(r.type));
  }
  if (filters.styleTags.length > 0) {
    result = result.filter((r) =>
      filters.styleTags.some((s) => r.styleTags.includes(s)),
    );
  }
  if (filters.useCases.length > 0) {
    result = result.filter((r) =>
      filters.useCases.some((u) => r.useCases.includes(u)),
    );
  }
  if (filters.workflows.length > 0) {
    result = result.filter((r) =>
      filters.workflows.some((w) => r.workflows.includes(w)),
    );
  }
  if (filters.commercialUse === true) {
    result = result.filter((r) => r.commercialUse);
  }
  if (filters.animationSupport === true) {
    result = result.filter((r) => r.animationSupport);
  }
  if (filters.threeDSupport === true) {
    result = result.filter((r) => r.threeDSupport);
  }
  if (filters.figmaSupport === true) {
    result = result.filter((r) => r.figmaSupport);
  }
  if (filters.noCreditNeeded === true) {
    result = result.filter((r) => !r.attributionRequired);
  }

  return sortResources(result, filters.sort);
}

function sortResources(resources: Resource[], sort: SortOption): Resource[] {
  const sorted = [...resources];

  switch (sort) {
    case 'recent':
      return sorted.sort(
        (a, b) =>
          new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
      );
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'free-first':
      return sorted.sort((a, b) => {
        const order: Record<string, number> = {
          free: 0,
          'open-source': 1,
          freemium: 2,
          mixed: 3,
          paid: 4,
        };
        return (order[a.priceModel] ?? 3) - (order[b.priceModel] ?? 3);
      });
    case 'oss-first':
      return sorted.sort((a, b) => {
        const order: Record<string, number> = {
          'open-source': 0,
          free: 1,
          freemium: 2,
          mixed: 3,
          paid: 4,
        };
        return (order[a.priceModel] ?? 3) - (order[b.priceModel] ?? 3);
      });
    case 'recommended':
    default:
      return sorted;
  }
}

export function filtersToParams(filters: FilterState): string {
  const params = new URLSearchParams();

  if (filters.search) params.set('q', filters.search);
  if (filters.sort !== 'recommended') params.set('sort', filters.sort);
  if (filters.priceModel.length) params.set('price', filters.priceModel.join(','));
  if (filters.formats.length) params.set('format', filters.formats.join(','));
  if (filters.type.length) params.set('type', filters.type.join(','));
  if (filters.styleTags.length) params.set('style', filters.styleTags.join(','));
  if (filters.useCases.length) params.set('useCase', filters.useCases.join(','));
  if (filters.workflows.length) params.set('workflow', filters.workflows.join(','));
  if (filters.commercialUse === true) params.set('commercial', '1');
  if (filters.animationSupport === true) params.set('animated', '1');
  if (filters.threeDSupport === true) params.set('3d', '1');
  if (filters.figmaSupport === true) params.set('figma', '1');
  if (filters.noCreditNeeded === true) params.set('nocredit', '1');

  return params.toString();
}

export function paramsToFilters(search: string): FilterState {
  const params = new URLSearchParams(search);

  return {
    search: params.get('q') ?? '',
    sort: (params.get('sort') as SortOption) ?? 'recommended',
    priceModel: params.get('price')?.split(',').filter(Boolean) ?? [],
    formats: params.get('format')?.split(',').filter(Boolean) ?? [],
    type: params.get('type')?.split(',').filter(Boolean) ?? [],
    styleTags: params.get('style')?.split(',').filter(Boolean) ?? [],
    useCases: params.get('useCase')?.split(',').filter(Boolean) ?? [],
    workflows: params.get('workflow')?.split(',').filter(Boolean) ?? [],
    commercialUse: params.get('commercial') === '1' ? true : null,
    animationSupport: params.get('animated') === '1' ? true : null,
    threeDSupport: params.get('3d') === '1' ? true : null,
    figmaSupport: params.get('figma') === '1' ? true : null,
    noCreditNeeded: params.get('nocredit') === '1' ? true : null,
  };
}

export const MAX_COMPARED_RESOURCES = 4;

export function slugsToParams(slugs: string[]): string {
  return slugs.length ? new URLSearchParams({ slugs: slugs.join(',') }).toString() : '';
}

export function paramsToSlugs(search: string, knownSlugs: string[]): string[] {
  const requested = new URLSearchParams(search).get('slugs')?.split(',') ?? [];
  return [...new Set(requested)]
    .filter((slug) => knownSlugs.includes(slug))
    .slice(0, MAX_COMPARED_RESOURCES);
}

export function getActiveFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.priceModel.length) count++;
  if (filters.formats.length) count++;
  if (filters.type.length) count++;
  if (filters.styleTags.length) count++;
  if (filters.useCases.length) count++;
  if (filters.workflows.length) count++;
  if (filters.commercialUse === true) count++;
  if (filters.animationSupport === true) count++;
  if (filters.threeDSupport === true) count++;
  if (filters.figmaSupport === true) count++;
  if (filters.noCreditNeeded === true) count++;
  return count;
}
