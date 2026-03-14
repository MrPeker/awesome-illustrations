import { useState, useMemo } from 'react';
import { Search, X, Plus } from 'lucide-react';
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
      {/* Resource selector */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-3 mb-4">
          {selected.map((r) => (
            <div
              key={r.slug}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-900/20"
            >
              <span className="text-sm font-medium text-brand-700 dark:text-brand-300">{r.name}</span>
              <button onClick={() => removeResource(r.slug)} className="text-brand-400 hover:text-brand-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {selectedSlugs.length < 4 && (
            <div className="relative">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-surface-300 dark:border-surface-600">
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
                <div className="absolute top-full left-0 mt-1 w-64 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 shadow-lg z-10 overflow-hidden">
                  {searchResults.map((r) => (
                    <button
                      key={r.slug}
                      onClick={() => addResource(r.slug)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                    >
                      <span className="font-medium text-surface-900 dark:text-surface-100">{r.name}</span>
                      <span className="block text-xs text-surface-400 truncate">{r.pitch}</span>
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
          <div className="flex items-center gap-3 mb-4">
            <label className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showDiffsOnly}
                onChange={(e) => setShowDiffsOnly(e.target.checked)}
                className="rounded border-surface-300 text-brand-500 focus:ring-brand-500"
              />
              Show differences only
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  <th className="text-left p-3 font-semibold text-surface-600 dark:text-surface-400 w-40">Attribute</th>
                  {selected.map((r) => (
                    <th key={r.slug} className="text-left p-3 font-semibold text-surface-900 dark:text-surface-100">
                      <a href={`/resource/${r.slug}`} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                        {r.name}
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, i) => {
                  const values = selected.map((r) => formatValue(r, row.key));
                  const allSame = new Set(values).size === 1;

                  return (
                    <tr
                      key={row.key}
                      className={`border-b border-surface-100 dark:border-surface-800 ${
                        i % 2 === 0 ? '' : 'bg-surface-50/50 dark:bg-surface-800/20'
                      }`}
                    >
                      <td className="p-3 text-surface-500 dark:text-surface-400 font-medium">{row.label}</td>
                      {selected.map((r, j) => (
                        <td
                          key={r.slug}
                          className={`p-3 ${
                            !allSame && selected.length >= 2
                              ? 'text-surface-900 dark:text-surface-100 font-medium'
                              : 'text-surface-600 dark:text-surface-400'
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
        <div className="text-center py-16 text-surface-400 dark:text-surface-500">
          <p className="text-lg mb-2">Select at least 2 resources to compare</p>
          <p className="text-sm">Search and add resources above to see a side-by-side comparison.</p>
        </div>
      )}
    </div>
  );
}
