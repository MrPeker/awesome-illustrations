import { aiUseLabel, creditLabel, formatList } from '@/lib/labels';
import type { Resource } from '@/lib/types';
import { LibrarySample } from './LibrarySample';
import { PriceTag } from './PriceTag';

export function ResourceCard({ resource }: { resource: Resource }) {
  const { slug, name, pitch, priceModel, formats, aiUse } = resource;

  return (
    <a href={`/resource/${slug}`} className="group block" style={{ viewTransitionName: `card-${slug}` }}>
      <LibrarySample resource={resource} className="aspect-[4/3]" transitionName={`sample-${slug}`} />
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <h3 className="text-xl font-bold leading-tight tracking-tight underline-offset-4 group-hover:underline">{name}</h3>
        <PriceTag priceModel={priceModel} />
      </div>
      <p className="mt-1.5 line-clamp-3">{pitch}</p>
      <p className="mt-1.5 text-[0.9375rem] text-muted">{formatList(formats)}. {creditLabel(resource)}.{aiUse && ` ${aiUseLabel(aiUse)}.`}</p>
    </a>
  );
}
