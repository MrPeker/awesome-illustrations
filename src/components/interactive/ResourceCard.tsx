import type { Resource } from '@/lib/types';

const priceConfig: Record<string, { label: string; className: string }> = {
  free: { label: 'Free', className: 'bg-emerald-500 text-white' },
  'open-source': { label: 'Open Source', className: 'bg-emerald-500 text-white' },
  freemium: { label: 'Freemium', className: 'bg-amber-500 text-white' },
  paid: { label: 'Paid', className: 'bg-surface-900/85 text-white dark:bg-surface-100/90 dark:text-surface-900' },
  mixed: { label: 'Mixed', className: 'bg-surface-500/85 text-white' },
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
      className="group block rounded-xl bg-surface-0 dark:bg-surface-900/60 border border-surface-200/60 dark:border-surface-800/50 overflow-hidden transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 hover:border-surface-300/80 dark:hover:border-surface-700/80"
    >
      <div className="aspect-[3/2] bg-surface-100 dark:bg-surface-800/60 overflow-hidden relative">
        <img
          src={resource.previewImage}
          alt={resource.previewAlt}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute top-2.5 right-2.5">
          <span className={`inline-flex items-center rounded-md font-semibold px-2 py-0.5 text-[0.6875rem] leading-none whitespace-nowrap backdrop-blur-sm ${price.className}`}>
            {price.label}
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-[0.9375rem] text-surface-900 dark:text-surface-50 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors leading-snug mb-1">
          {resource.name}
        </h3>

        <p className="text-[0.8125rem] text-surface-500 dark:text-surface-400 leading-relaxed mb-3 line-clamp-2">
          {resource.pitch}
        </p>

        <div className="flex flex-wrap gap-1 mb-2.5">
          {resource.formats.slice(0, 3).map((f) => (
            <span
              key={f}
              className="inline-flex items-center rounded px-1.5 py-0.5 text-[0.6875rem] font-mono font-medium bg-surface-100 text-surface-500 dark:bg-surface-800/50 dark:text-surface-400 leading-4 tracking-wide"
            >
              {formatLabels[f] ?? f.toUpperCase()}
            </span>
          ))}
          {resource.formats.length > 3 && (
            <span className="text-[0.6875rem] text-surface-400 self-center font-medium">+{resource.formats.length - 3}</span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {resource.animationSupport && (
            <span className="px-2 py-0.5 rounded-md text-[0.6875rem] leading-4 font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/25 dark:text-brand-300">Animated</span>
          )}
          {resource.threeDSupport && (
            <span className="px-2 py-0.5 rounded-md text-[0.6875rem] leading-4 font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/25 dark:text-brand-300">3D</span>
          )}
          {resource.figmaSupport && (
            <span className="px-2 py-0.5 rounded-md text-[0.6875rem] leading-4 font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/25 dark:text-brand-300">Figma</span>
          )}
          {resource.commercialUse && (
            <span className="px-2 py-0.5 rounded-md text-[0.6875rem] leading-4 font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">Commercial OK</span>
          )}
        </div>
      </div>
    </a>
  );
}
