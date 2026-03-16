import { useState, useMemo, useCallback, useEffect } from 'react';
import Fuse from 'fuse.js';
import { X } from 'lucide-react';
import {
  SearchIcon, FilterIcon, CommercialIcon, AnimatedIcon,
  ThreeDIcon, FigmaIcon, FreeSvgIcon, OpenSourceIcon,
  PriceIcon, FormatIcon, TypeIcon, StyleIcon, UseCaseIcon,
} from '@/components/icons/duotone-icons';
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
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, style, or use case..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="w-full pl-11 pr-10 py-3 rounded-xl border border-surface-200 dark:border-surface-800/60 bg-surface-0 dark:bg-surface-900/60 text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 dark:focus:border-brand-500 transition-all text-sm"
          />
          {filters.search && (
            <button
              onClick={() => updateFilter('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-md text-surface-400 hover:text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
              showFilters || activeCount > 0
                ? 'border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/20 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800/60 text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800/40'
            }`}
          >
            <FilterIcon size={18} />
            Filters
            {activeCount > 0 && (
              <span className="ml-0.5 w-5 h-5 flex items-center justify-center rounded-full bg-brand-500 text-white text-[0.625rem] font-bold">
                {activeCount}
              </span>
            )}
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value as SortOption)}
            className="px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-800/60 bg-surface-0 dark:bg-surface-900/60 text-surface-700 dark:text-surface-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <QuickToggle label="Commercial OK" icon={<CommercialIcon size={14} />} active={filters.commercialUse === true} onClick={() => updateFilter('commercialUse', filters.commercialUse === true ? null : true)} />
        <QuickToggle label="Animated" icon={<AnimatedIcon size={14} />} active={filters.animationSupport === true} onClick={() => updateFilter('animationSupport', filters.animationSupport === true ? null : true)} />
        <QuickToggle label="3D" icon={<ThreeDIcon size={14} />} active={filters.threeDSupport === true} onClick={() => updateFilter('threeDSupport', filters.threeDSupport === true ? null : true)} />
        <QuickToggle label="Figma" icon={<FigmaIcon size={14} />} active={filters.figmaSupport === true} onClick={() => updateFilter('figmaSupport', filters.figmaSupport === true ? null : true)} />
      </div>

      {showFilters && (
        <div className="mb-6 p-5 rounded-xl border border-surface-200/60 dark:border-surface-800/50 bg-surface-50/60 dark:bg-surface-900/40 animate-scale-in">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Refine results</h3>
            {activeCount > 0 && (
              <button onClick={clearFilters} className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline">
                Clear all filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FilterGroup label="Price" icon={<PriceIcon size={14} />} options={PRICE_MODEL_OPTIONS} selected={filters.priceModel} onToggle={(v) => toggleArrayFilter('priceModel', v)} />
            <FilterGroup label="Format" icon={<FormatIcon size={14} />} options={FORMAT_OPTIONS} selected={filters.formats} onToggle={(v) => toggleArrayFilter('formats', v)} />
            <FilterGroup label="Type" icon={<TypeIcon size={14} />} options={TYPE_OPTIONS} selected={filters.type} onToggle={(v) => toggleArrayFilter('type', v)} />
            <FilterGroup label="Style" icon={<StyleIcon size={14} />} options={STYLE_OPTIONS} selected={filters.styleTags} onToggle={(v) => toggleArrayFilter('styleTags', v)} />
            <FilterGroup label="Use Case" icon={<UseCaseIcon size={14} />} options={USE_CASE_OPTIONS} selected={filters.useCases} onToggle={(v) => toggleArrayFilter('useCases', v)} />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6 pb-4 border-b border-surface-100 dark:border-surface-800/40">
        <p className="text-sm text-surface-500 dark:text-surface-400">
          <span className="font-semibold text-surface-900 dark:text-surface-100">{filteredResources.length}</span>
          {' '}resource{filteredResources.length !== 1 ? 's' : ''}
          {filters.search && (
            <span> matching &ldquo;<span className="font-medium text-surface-700 dark:text-surface-300">{filters.search}</span>&rdquo;</span>
          )}
        </p>
      </div>

      {filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {filteredResources.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center">
            <SearchIcon size={24} />
          </div>
          <p className="text-surface-600 dark:text-surface-400 font-medium mb-1">No exact matches</p>
          <p className="text-sm text-surface-400 dark:text-surface-500">
            Try removing a filter or broadening your search.
          </p>
          {activeCount > 0 && (
            <button onClick={clearFilters} className="mt-4 text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline">
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function QuickToggle({ label, icon, active, onClick }: { label: string; icon?: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
        active
          ? 'border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/20 dark:text-brand-300'
          : 'border-surface-200 dark:border-surface-800/60 text-surface-500 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800/40 hover:border-surface-300 dark:hover:border-surface-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function FilterGroup({
  label,
  icon,
  options,
  selected,
  onToggle,
}: {
  label: string;
  icon?: React.ReactNode;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div>
      <h4 className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-surface-400 dark:text-surface-500 mb-2.5 uppercase tracking-[0.12em]">{icon}{label}</h4>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onToggle(opt.value)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
              selected.includes(opt.value)
                ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900'
                : 'bg-surface-100 dark:bg-surface-800/50 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700/50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
