import { useEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import { flushSync } from 'react-dom';
import { findActiveStyle, toggleStyle, type StyleChoice } from '@/data/styles';
import { applyFilters, filtersToParams, getActiveFilterCount, paramsToFilters } from '@/lib/filters';
import { createSearchIndex, searchResources } from '@/lib/search';
import { EMPTY_FILTERS, STYLE_OPTIONS, USE_CASE_OPTIONS, type FilterState, type Resource, type SortOption } from '@/lib/types';
import { replaceUrlQuery } from '@/lib/url';
import { ResourceCard } from './ResourceCard';
import { StylePicker } from './StylePicker';

type ListFilter = 'priceModel' | 'formats' | 'styleTags' | 'useCases';

interface Choice {
  label: string;
  values: string[];
}

const PRICE_CHOICES: Choice[] = [
  { label: 'Free', values: ['free', 'open-source'] },
  { label: 'Free and paid', values: ['freemium', 'mixed'] },
  { label: 'Paid', values: ['paid'] },
];

const FORMAT_CHOICES: Choice[] = [
  { label: 'SVG', values: ['svg'] },
  { label: 'PNG', values: ['png'] },
  { label: 'Figma', values: ['figma'] },
  { label: 'Blender', values: ['blender-3d-source'] },
  { label: 'Lottie', values: ['lottie-json'] },
];

const toChoice = ({ value, label }: { value: string; label: string }): Choice => ({ label, values: [value] });

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'recommended', label: 'Name, A to Z' },
  { value: 'recent', label: 'Newest first' },
  { value: 'free-first', label: 'Free first' },
];

/** Moves the cards to their new places when the browser supports it. */
function updateWithMotion(update: () => void) {
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isCalm || !document.startViewTransition) return update();
  document.startViewTransition(() => flushSync(update));
}

export function LibraryFinder({ resources }: { resources: Resource[] }) {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [isUrlLoaded, setIsUrlLoaded] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);

  const searchIndex = useMemo(() => createSearchIndex(resources), [resources]);
  const matches = useMemo(() => {
    const found = filters.search.trim() ? searchResources(searchIndex, filters.search) : resources;
    return applyFilters(found, filters);
  }, [resources, filters, searchIndex]);

  // Read the URL after mount so the first render matches the server HTML.
  useEffect(() => {
    setFilters(paramsToFilters(window.location.search));
    setIsUrlLoaded(true);
  }, []);

  useEffect(() => {
    if (isUrlLoaded) replaceUrlQuery(filtersToParams(filters));
  }, [filters, isUrlLoaded]);

  const change = (next: FilterState) => updateWithMotion(() => setFilters(next));

  const isChosen = (key: ListFilter, { values }: Choice) => values.every((value) => filters[key].includes(value));

  function toggleChoice(key: ListFilter, choice: Choice) {
    const others = filters[key].filter((value) => !choice.values.includes(value));
    change({ ...filters, [key]: isChosen(key, choice) ? others : [...others, ...choice.values] });
  }

  function showResults() {
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    resultsRef.current?.scrollIntoView({ behavior, block: 'start' });
  }

  function submitSearch(event: SyntheticEvent) {
    event.preventDefault();
    showResults();
  }

  function pickStyle(choice: StyleChoice) {
    change(toggleStyle(filters, choice));
  }

  const activeStyle = findActiveStyle(filters);
  const isFiltered = getActiveFilterCount(filters) > 0 || filters.search !== '';
  const count = `${matches.length} ${matches.length === 1 ? 'library' : 'libraries'}`;

  // Phones have less room, so these rows wait behind the More filters button.
  const secondaryRow = showMore ? '' : 'max-sm:hidden';

  const renderChips = (key: ListFilter, choices: Choice[]) => choices.map((choice) => (
    <Chip key={choice.label} label={choice.label} isActive={isChosen(key, choice)} onClick={() => toggleChoice(key, choice)} />
  ));

  return (
    <>
      <section className="container-page pt-8 md:pt-12">
        <div className="grid items-end gap-x-14 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
          <h1 className="display text-[clamp(2.5rem,5.6vw,5rem)]">Find illustrations for your website or app</h1>
          <div className="lg:pb-2">
            <p className="text-lg">
              Compare {resources.length} illustration libraries, free and paid. See how each one looks, what it costs, and what its license allows. Then download the files from the library’s own site.
            </p>
            <form role="search" onSubmit={submitSearch} className="mt-4 flex gap-2">
              <input
                type="search"
                aria-label="Search libraries"
                placeholder="Search libraries"
                value={filters.search}
                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                className="field min-w-0 grow"
              />
              <button type="submit" className="btn">Search</button>
            </form>
          </div>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold md:mt-10">Pick a style</h2>
        <StylePicker activeId={activeStyle?.id} onPick={pickStyle} />
      </section>

      <section ref={resultsRef} id="libraries" className="container-page scroll-mt-4 pb-20 pt-8 md:pb-28 md:pt-10">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <h2 className="display text-2xl md:text-4xl" aria-live="polite">
            {isFiltered ? `${activeStyle ? `${activeStyle.label}: ` : ''}${count}` : `All ${count}`}
          </h2>
          {isFiltered && (
            <button type="button" onClick={() => change({ ...EMPTY_FILTERS, sort: filters.sort })} className="text-link py-2">Show all</button>
          )}
          <select
            aria-label="Sort libraries"
            value={filters.sort}
            onChange={(event) => change({ ...filters, sort: event.target.value as SortOption })}
            className="field select ml-auto"
          >
            {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
          <FilterRow label="Price">{renderChips('priceModel', PRICE_CHOICES)}</FilterRow>
          <FilterRow label="Files" className={secondaryRow}>{renderChips('formats', FORMAT_CHOICES)}</FilterRow>
          <FilterRow label="License" className={secondaryRow}>
            <Chip
              label="No credit needed"
              isActive={filters.noCreditNeeded === true}
              onClick={() => change({ ...filters, noCreditNeeded: filters.noCreditNeeded ? null : true })}
            />
          </FilterRow>
          <button type="button" aria-expanded={showMore} aria-controls="more-filters" onClick={() => setShowMore(!showMore)} className="text-link py-2">
            {showMore ? 'Fewer filters' : 'More filters'}
          </button>
        </div>
        <div id="more-filters" hidden={!showMore} className="mt-3">
          <div className="grid gap-3">
            <FilterRow label="Use it for">{renderChips('useCases', USE_CASE_OPTIONS.map(toChoice))}</FilterRow>
            <FilterRow label="Look">{renderChips('styleTags', STYLE_OPTIONS.map(toChoice))}</FilterRow>
          </div>
        </div>

        {matches.length > 0 ? (
          <div className="mt-8 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {matches.map((resource) => <ResourceCard key={resource.slug} resource={resource} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl bg-sunken p-8 md:p-12">
            <p className="display text-3xl">No library matches all of this</p>
            <p className="mt-3">Remove one filter, or search for a broader word such as “people” or “3D”.</p>
          </div>
        )}
      </section>
    </>
  );
}

function FilterRow({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="mr-1.5 text-muted" aria-hidden="true">{label}</span>
      {children}
    </div>
  );
}

function Chip({ label, isActive, onClick }: { label: string; isActive: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={isActive} onClick={onClick} className="chip">{label}</button>;
}
