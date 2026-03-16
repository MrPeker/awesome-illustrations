import { useState, useMemo } from 'react';
import { X, Plus } from 'lucide-react';
import type { Resource } from '@/lib/types';

interface Props {
  resources: Resource[];
  initialSlugs?: string[];
}

const formatLabels: Record<string, string> = {
  svg: 'SVG', png: 'PNG', gif: 'GIF', jpg: 'JPG',
  'lottie-json': 'Lottie', dotlottie: 'dotLottie', rive: 'Rive',
  figma: 'Figma', 'blender-3d-source': 'Blender', 'ai-sketch-source': 'AI/Sketch',
};

const comparisonRows = [
  { key: 'priceModel', label: 'Price Model' },
  { key: 'license', label: 'License' },
  { key: 'commercialUse', label: 'Commercial Use' },
  { key: 'attributionRequired', label: 'Attribution Required' },
  { key: 'formats', label: 'Formats' },
  { key: 'type', label: 'Type' },
  { key: 'customization', label: 'Customization' },
  { key: 'animationSupport', label: 'Animation' },
  { key: 'threeDSupport', label: '3D Support' },
  { key: 'figmaSupport', label: 'Figma Ready' },
  { key: 'sourceFilesAvailable', label: 'Source Files' },
  { key: 'bestFor', label: 'Best For' },
  { key: 'watchOut', label: 'Watch Out' },
  { key: 'verdict', label: 'Verdict' },
] as const;

export function CompareView({ resources, initialSlugs = [] }: Props) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs.slice(0, 4));
  const [searchQuery, setSearchQuery] = useState('');
  const [showDiffsOnly, setShowDiffsOnly] = useState(false);

  const selected = useMemo(
    () => selectedSlugs.map((s) => resources.find((r) => r.slug === s)).filter(Boolean) as Resource[],
    [selectedSlugs, resources],
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return resources
      .filter((r) => !selectedSlugs.includes(r.slug))
      .filter((r) => r.name.toLowerCase().includes(q) || r.pitch.toLowerCase().includes(q))
      .slice(0, 6);
  }, [searchQuery, resources, selectedSlugs]);

  const addResource = (slug: string) => {
    if (selectedSlugs.length < 4 && !selectedSlugs.includes(slug)) {
      setSelectedSlugs((prev) => [...prev, slug]);
      setSearchQuery('');
    }
  };

  const removeResource = (slug: string) => {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
  };

  const formatValue = (resource: Resource, key: string): string => {
    const val = (resource as Record<string, unknown>)[key];
    if (typeof val === 'boolean') return val ? 'Yes' : 'No';
    if (Array.isArray(val)) return val.map((v) => formatLabels[v] ?? v).join(', ');
    if (typeof val === 'string') return val;
    return '-';
  };

  const visibleRows = showDiffsOnly
    ? comparisonRows.filter((row) => {
        if (selected.length < 2) return true;
        const values = selected.map((r) => formatValue(r, row.key));
        return new Set(values).size > 1;
      })
    : comparisonRows;

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-wrap gap-2.5 mb-4">
          {selected.map((r) => (
            <div
              key={r.slug}
              className="flex items-center gap-2 pl-3.5 pr-2 py-2 rounded-lg border border-brand-200/50 dark:border-brand-800/30 bg-brand-50/60 dark:bg-brand-900/15"
            >
              <span className="text-sm font-medium text-brand-700 dark:text-brand-300">{r.name}</span>
              <button onClick={() => removeResource(r.slug)} className="w-5 h-5 flex items-center justify-center rounded-md text-brand-400 hover:text-brand-600 hover:bg-brand-100 dark:hover:bg-brand-800/30 transition-all">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {selectedSlugs.length < 4 && (
            <div className="relative">
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-surface-300 dark:border-surface-600 hover:border-surface-400 dark:hover:border-surface-500 transition-colors">
                <Plus className="w-4 h-4 text-surface-400" />
                <input
                  type="text"
                  placeholder="Add resource..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-sm text-surface-700 dark:text-surface-300 placeholder:text-surface-400 focus:outline-none w-36"
                />
              </div>

              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-72 rounded-xl border border-surface-200 dark:border-surface-800/60 bg-surface-0 dark:bg-surface-900 shadow-elevated z-10 overflow-hidden">
                  {searchResults.map((r) => (
                    <button
                      key={r.slug}
                      onClick={() => addResource(r.slug)}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-surface-50 dark:hover:bg-surface-800/40 transition-colors"
                    >
                      <span className="font-medium text-surface-900 dark:text-surface-100">{r.name}</span>
                      <span className="block text-xs text-surface-400 truncate mt-0.5">{r.pitch}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selected.length >= 2 ? (
        <>
          <div className="flex items-center gap-3 mb-5">
            <label className="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400 cursor-pointer select-none">
              <div className={`relative w-9 h-5 rounded-full transition-colors ${showDiffsOnly ? 'bg-brand-500' : 'bg-surface-200 dark:bg-surface-700'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${showDiffsOnly ? 'translate-x-4' : 'translate-x-0.5'}`} />
                <input
                  type="checkbox"
                  checked={showDiffsOnly}
                  onChange={(e) => setShowDiffsOnly(e.target.checked)}
                  className="sr-only"
                />
              </div>
              Show differences only
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-surface-200/60 dark:border-surface-800/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200/60 dark:border-surface-800/50 bg-surface-50/80 dark:bg-surface-800/20">
                  <th className="text-left p-4 font-semibold text-surface-400 dark:text-surface-500 w-40 text-xs uppercase tracking-[0.12em]">Attribute</th>
                  {selected.map((r) => (
                    <th key={r.slug} className="text-left p-4 font-semibold text-surface-900 dark:text-surface-100">
                      <a href={`/resource/${r.slug}`} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                        {r.name}
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const values = selected.map((r) => formatValue(r, row.key));
                  const allSame = new Set(values).size === 1;

                  return (
                    <tr
                      key={row.key}
                      className="border-b border-surface-100/60 dark:border-surface-800/30 hover:bg-surface-50/50 dark:hover:bg-surface-800/15 transition-colors"
                    >
                      <td className="p-4 text-surface-400 dark:text-surface-500 font-medium text-xs uppercase tracking-[0.12em]">{row.label}</td>
                      {selected.map((r, j) => (
                        <td
                          key={r.slug}
                          className={`p-4 ${
                            !allSame && selected.length >= 2
                              ? 'text-surface-900 dark:text-surface-100 font-medium'
                              : 'text-surface-500 dark:text-surface-400'
                          }`}
                        >
                          {values[j]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="text-center py-28">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-surface-100 dark:bg-surface-800/50 flex items-center justify-center">
            <svg className="w-8 h-8 text-surface-300 dark:text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
          </div>
          <p className="text-lg text-surface-600 dark:text-surface-400 font-medium mb-1">Select at least 2 resources</p>
          <p className="text-sm text-surface-400 dark:text-surface-500">Search and add resources above to compare side by side.</p>
        </div>
      )}
    </div>
  );
}
