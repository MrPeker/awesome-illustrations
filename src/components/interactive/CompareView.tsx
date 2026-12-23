import { useEffect, useMemo, useState } from 'react';
import { MAX_COMPARED_RESOURCES, paramsToSlugs, slugsToParams } from '@/lib/filters';
import { commercialUseLabel, customizationLabel, formatList, licenseLabel, priceLabel, typeLabel } from '@/lib/labels';
import type { Resource } from '@/lib/types';
import { replaceUrlQuery } from '@/lib/url';
import { LibrarySample } from './LibrarySample';

interface Props {
  resources: Resource[];
}

const yesOrNo = (value: boolean) => (value ? 'Yes' : 'No');

const COMPARISON_ROWS: { label: string; read: (resource: Resource) => string }[] = [
  { label: 'Price', read: (resource) => priceLabel(resource.priceModel) },
  { label: 'License', read: (resource) => licenseLabel(resource.license) },
  { label: 'Commercial use', read: commercialUseLabel },
  { label: 'Credit', read: (resource) => (resource.attributionRequired ? 'Required' : 'Not needed') },
  { label: 'Files', read: (resource) => formatList(resource.formats) },
  { label: 'Type', read: (resource) => typeLabel(resource.type) },
  { label: 'You can change', read: (resource) => customizationLabel(resource.customization) },
  { label: 'Animated', read: (resource) => yesOrNo(resource.animationSupport) },
  { label: '3D', read: (resource) => yesOrNo(resource.threeDSupport) },
  { label: 'Figma file', read: (resource) => yesOrNo(resource.figmaSupport) },
  { label: 'Source files', read: (resource) => yesOrNo(resource.sourceFilesAvailable) },
  { label: 'Best for', read: (resource) => resource.bestFor },
  { label: 'Watch out', read: (resource) => resource.watchOut },
];

const SUGGESTED_SETS = [
  { label: 'Free people', slugs: ['open-peeps', 'humaaans', 'black-illustrations'] },
  { label: '3D characters', slugs: ['characterz', 'chibiz', 'illustrationz', 'robotz'] },
  { label: 'Free scenes', slugs: ['undraw', 'manypixels-gallery', 'storyset', 'sketchvalley'] },
];

export function CompareView({ resources }: Props) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [isUrlLoaded, setIsUrlLoaded] = useState(false);
  const [showDiffsOnly, setShowDiffsOnly] = useState(false);

  // Read the URL after mount so the first render matches the server HTML.
  useEffect(() => {
    setSelectedSlugs(paramsToSlugs(window.location.search, resources.map((resource) => resource.slug)));
    setIsUrlLoaded(true);
  }, [resources]);

  useEffect(() => {
    if (!isUrlLoaded) return;
    replaceUrlQuery(slugsToParams(selectedSlugs));
  }, [selectedSlugs, isUrlLoaded]);

  const selected = useMemo(
    () => selectedSlugs.flatMap((slug) => resources.find((resource) => resource.slug === slug) ?? []),
    [selectedSlugs, resources],
  );
  const available = useMemo(
    () => resources.filter(({ slug }) => !selectedSlugs.includes(slug)).sort((a, b) => a.name.localeCompare(b.name)),
    [selectedSlugs, resources],
  );
  const suggestedSets = SUGGESTED_SETS.filter(({ slugs }) => slugs.every((slug) => resources.some((resource) => resource.slug === slug)));

  const canCompare = selected.length >= 2;
  const visibleRows = COMPARISON_ROWS.filter(
    ({ read }) => !showDiffsOnly || !canCompare || new Set(selected.map(read)).size > 1,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {selected.length < MAX_COMPARED_RESOURCES && (
          <select
            aria-label="Add a library"
            value=""
            onChange={(event) => setSelectedSlugs((slugs) => [...slugs, event.target.value])}
            className="field select max-w-full font-semibold"
          >
            <option value="" disabled>Add a library</option>
            {available.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        )}
        {canCompare && (
          <button type="button" aria-pressed={showDiffsOnly} onClick={() => setShowDiffsOnly(!showDiffsOnly)} className="chip">
            Only differences
          </button>
        )}
        {selected.length > 0 && (
          <button type="button" onClick={() => setSelectedSlugs([])} className="text-link py-2">
            Clear all
          </button>
        )}
      </div>

      {selected.length > 0 && (
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="w-full table-fixed text-left" style={{ minWidth: `${8 + selected.length * 11}rem` }}>
            <thead>
              <tr>
                <td className="w-32 md:w-44" />
                {selected.map((resource) => (
                  <th key={resource.slug} scope="col" className="px-2 pb-4 align-top md:px-3">
                    <LibrarySample resource={resource} className="h-36 md:h-52" isEager />
                    <div className="pt-3">
                      <a href={`/resource/${resource.slug}`} className="block text-lg font-bold leading-tight tracking-tight underline-offset-4 hover:underline md:text-2xl">{resource.name}</a>
                      <button
                        type="button"
                        aria-label={`Remove ${resource.name}`}
                        onClick={() => setSelectedSlugs((slugs) => slugs.filter((slug) => slug !== resource.slug))}
                        className="text-link mt-1 py-2"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map(({ label, read }) => {
                const isDifferent = canCompare && new Set(selected.map(read)).size > 1;
                return (
                  <tr key={label} className="border-t border-line align-top">
                    <th scope="row" className="py-3.5 pr-4 font-medium text-muted">{label}</th>
                    {selected.map((resource) => (
                      <td key={resource.slug} className={`px-2 py-3.5 md:px-3 ${isDifferent && read(resource).length < 40 ? 'font-bold' : ''}`}>{read(resource)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!canCompare && (
        <div className="mt-6 rounded-2xl bg-sunken p-6 md:p-10">
          <p className="display text-2xl md:text-3xl">{selected.length === 0 ? 'Start with a set' : 'Add one more library'}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {suggestedSets.map(({ label, slugs }) => (
              <button key={label} type="button" onClick={() => setSelectedSlugs(slugs)} className="btn">{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
