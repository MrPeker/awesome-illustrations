import type { CSSProperties } from 'react';
import type { Resource } from '@/lib/types';

interface Props {
  resource: Resource;
  className?: string;
  /** Space around artwork that must stay fully visible. */
  inset?: string;
  isDecorative?: boolean;
  isEager?: boolean;
  transitionName?: string;
}

// Some licenses do not allow a sample. Those libraries show their name instead.
export function LibrarySample({ resource, className = '', inset = 'p-[8%]', isDecorative, isEager, transitionName }: Props) {
  const { name, accent, sampleImage, sampleAlt = '', sampleFit } = resource;
  const style = { '--accent': accent, viewTransitionName: transitionName } as CSSProperties;

  return (
    <div className={`sample-field @container overflow-hidden rounded-2xl text-print ${className}`} style={style}>
      {sampleImage ? (
        <img
          src={sampleImage}
          alt={isDecorative ? '' : sampleAlt}
          loading={isEager ? 'eager' : 'lazy'}
          decoding="async"
          className={`transition-transform duration-500 ease-snap group-hover:scale-[1.04] ${sampleFit === 'cover' ? 'size-full object-cover' : `size-full object-contain mix-blend-multiply ${inset}`}`}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-[2cqw] p-[6%] text-center" aria-hidden={isDecorative}>
          <span className="display text-[clamp(0.7rem,11cqw,4rem)]">{name}</span>
          <span className="text-[clamp(0.6rem,4.6cqw,1.125rem)] @max-[8rem]:hidden">See the pictures on its site</span>
        </div>
      )}
    </div>
  );
}
