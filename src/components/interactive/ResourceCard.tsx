import type { Resource } from '@/lib/types';

const priceConfig: Record<string, { label: string; className: string }> = {
  free: { label: 'Free', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  'open-source': { label: 'Open Source', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  freemium: { label: 'Freemium', className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  paid: { label: 'Paid', className: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' },
  mixed: { label: 'Mixed', className: 'bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300' },
};

const formatLabels: Record<string, string> = {
  svg: 'SVG', png: 'PNG', gif: 'GIF', jpg: 'JPG',
  'lottie-json': 'Lottie', dotlottie: 'dotLottie', rive: 'Rive',
  figma: 'Figma', 'blender-3d-source': 'Blender', 'ai-sketch-source': 'AI/Sketch',
  mp4: 'MP4', mov: 'MOV', spline: 'Spline',
};

interface Props {
  resource: Resource;
}

export function ResourceCard({ resource }: Props) {
  const price = priceConfig[resource.priceModel] ?? priceConfig.mixed;

  return (
    <a
      href={`/resource/${resource.slug}`}
      className="group block rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-0 dark:bg-surface-900 shadow-card hover:shadow-card-hover transition-all duration-200 overflow-hidden"
    >
      <div className="aspect-[16/10] bg-surface-100 dark:bg-surface-800 overflow-hidden">
        <img
          src={resource.previewImage}
          alt={resource.previewAlt}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          loading="lazy"
        />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-surface-900 dark:text-surface-50 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors leading-tight">
            {resource.name}
          </h3>
          <span className={`inline-flex items-center rounded-md font-semibold px-2 py-0.5 text-xs whitespace-nowrap shrink-0 ${price.className}`}>
            {price.label}
          </span>
        </div>

        <p className="text-sm text-surface-500 dark:text-surface-400 leading-relaxed mb-3 line-clamp-2">
          {resource.pitch}
        </p>

        <div className="flex flex-wrap gap-1 mb-3">
          {resource.formats.slice(0, 4).map((f) => (
            <span
              key={f}
              className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400"
            >
              {formatLabels[f] ?? f.toUpperCase()}
            </span>
          ))}
          {resource.formats.length > 4 && (
            <span className="text-xs text-surface-400 self-center">+{resource.formats.length - 4}</span>
          )}
        </div>

        <div className="flex flex-wrap gap-1">
          {resource.animationSupport && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">Animated</span>
          )}
          {resource.threeDSupport && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">3D</span>
          )}
          {resource.figmaSupport && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">Figma</span>
          )}
          {resource.commercialUse && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Commercial OK</span>
          )}
        </div>

        <p className="mt-3 text-xs text-surface-400 dark:text-surface-500 line-clamp-1">
          {resource.bestFor}
        </p>
      </div>
    </a>
  );
}
