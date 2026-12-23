import { priceLabel } from '@/lib/labels';

const TONES: Record<string, string> = {
  Free: 'bg-[#c4f1d3] text-[#0b4a2a]',
  'Free and paid': 'bg-[#ffe9a6] text-[#553a00]',
  Paid: 'bg-[#dfdcff] text-[#2c2373]',
};

export function PriceTag({ priceModel }: { priceModel: string }) {
  const label = priceLabel(priceModel);
  return <span className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[0.9375rem] font-semibold ${TONES[label] ?? 'bg-sunken'}`}>{label}</span>;
}
