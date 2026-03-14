import { useState, useMemo, useCallback, useEffect } from 'react';
import Fuse from 'fuse.js';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import type { Resource, FilterState, SortOption } from '@/lib/types';
import {
  EMPTY_FILTERS,
  PRICE_MODEL_OPTIONS,
  FORMAT_OPTIONS,
  TYPE_OPTIONS,
  STYLE_OPTIONS,
  USE_CASE_OPTIONS,
} from '@/lib/types';
import { applyFilters, filtersToParams, paramsToFilters, getActiveFilterCount } from '@/lib/filters';
import { createSearchIndex } from '@/lib/search';
import { ResourceCard } from './ResourceCard';

interface Props {
  resources: Resource[];
  initialSearch?: string;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'recent', label: 'Recently Added' },
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'free-first', label: 'Free First' },
  { value: 'oss-first', label: 'Open Source First' },
];

export function BrowseGrid({ resources, initialSearch = '' }: Props) {
  const [filters, setFilters] = useState<FilterState>(() => {
    if (typeof window !== 'undefined') {
      const parsed = paramsToFilters(window.location.search);
      return { ...parsed, search: parsed.search || initialSearch };
    }
    return { ...EMPTY_FILTERS, search: initialSearch };
  });
  const [showFilters, setShowFilters] = useState(false);

  const fuseIndex = useMemo(() => createSearchIndex(resources), [resources]);

  const filteredResources = useMemo(() => {
    let base = resources;

    if (filters.search.trim()) {
      const results = fuseIndex.search(filters.search);
      base = results.map((r) => r.item);
    }

    return applyFilters(base, filters);
  }, [resources, filters, fuseIndex]);

  useEffect(() => {
    const params = filtersToParams(filters);
    const url = params ? `?${params}` : window.location.pathname;
    window.history.replaceState(null, '', url);
  }, [filters]);

  const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleArrayFilter = useCallback((key: 'priceModel' | 'formats' | 'type' | 'styleTags' | 'useCases' | 'workflows', value: string) => {
    setFilters((prev) => {
      const arr = prev[key] as string[];
      const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
      return { ...prev, [key]: next };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const activeCount = getActiveFilterCount(filters);

  return (
    <div>
      {/* Search + Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search illustrations..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-colors text-sm"
          />
          {filters.search && (
            <button
              onClick={() => updateFilter('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
              showFilters || activeCount > 0
                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-brand-500 text-white text-xs font-semibold">
                {activeCount}
              </span>
            )}
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value as SortOption)}
            className="px-3 py-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 text-surface-700 dark:text-surface-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick toggles */}
      <div className="flex flex-wrap gap-2 mb-4">
        <QuickToggle
          label="Commercial OK"
          active={filters.commercialUse === true}
          onClick={() => updateFilter('commercialUse', filters.commercialUse === true ? null : true)}
        />
        <QuickToggle
          label="Animated"
          active={filters.animationSupport === true}
          onClick={() => updateFilter('animationSupport', filters.animationSupport === true ? null : true)}
        />
        <QuickToggle
          label="3D"
          active={filters.threeDSupport === true}
          onClick={() => updateFilter('threeDSupport', filters.threeDSupport === true ? null : true)}
        />
        <QuickToggle
          label="Figma"
          active={filters.figmaSupport === true}
          onClick={() => updateFilter('figmaSupport', filters.figmaSupport === true ? null : true)}
        />
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="mb-6 p-4 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Filters</h3>
            {activeCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-brand-600 dark:text-brand-400 hover:underline">
                Clear all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <FilterGroup label="Price" options={PRICE_MODEL_OPTIONS} selected={filters.priceModel} onToggle={(v) => toggleArrayFilter('priceModel', v)} />
            <FilterGroup label="Format" options={FORMAT_OPTIONS} selected={filters.formats} onToggle={(v) => toggleArrayFilter('formats', v)} />
            <FilterGroup label="Type" options={TYPE_OPTIONS} selected={filters.type} onToggle={(v) => toggleArrayFilter('type', v)} />
            <FilterGroup label="Style" options={STYLE_OPTIONS} selected={filters.styleTags} onToggle={(v) => toggleArrayFilter('styleTags', v)} />
            <FilterGroup label="Use Case" options={USE_CASE_OPTIONS} selected={filters.useCases} onToggle={(v) => toggleArrayFilter('useCases', v)} />
          </div>
        </div>
      )}

      {/* Result count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-surface-500 dark:text-surface-400">
          <span className="font-semibold text-surface-900 dark:text-surface-100">{filteredResources.length}</span>
          {' '}resource{filteredResources.length !== 1 ? 's' : ''}
          {filters.search && (
            <span> matching "<span className="font-medium text-surface-700 dark:text-surface-300">{filters.search}</span>"</span>
          )}
        </p>
      </div>

      {/* Grid */}
      {filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-surface-500 dark:text-surface-400 mb-2">No exact matches.</p>
          <p className="text-sm text-surface-400 dark:text-surface-500">
            Try removing a filter or broadening your search.
          </p>
          {activeCount > 0 && (
            <button onClick={clearFilters} className="mt-4 text-sm text-brand-600 dark:text-brand-400 hover:underline">
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function QuickToggle({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
        active
          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
          : 'border-surface-200 dark:border-surface-700 text-surface-500 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800'
      }`}
    >
      {label}
    </button>
  );
}

function FilterGroup({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-surface-600 dark:text-surface-400 mb-2 uppercase tracking-wider">{label}</h4>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onToggle(opt.value)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              selected.includes(opt.value)
                ? 'bg-brand-500 text-white'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
