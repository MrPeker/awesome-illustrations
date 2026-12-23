import type { FilterState } from '@/lib/types';

export interface StyleChoice {
  id: string;
  label: string;
  image: string;
  /** Library that the picture comes from. */
  source: string;
  color: string;
  filter: Partial<FilterState>;
}

// Use a picture only if its license allows you to cut it out and publish it.
export const STYLE_CHOICES: StyleChoice[] = [
  { id: '2d', label: '2D', image: '/styles/2d.webp', source: 'pastelki', color: '#ffb8d2', filter: { type: ['2d-illustration'] } },
  { id: '3d', label: '3D', image: '/styles/3d.webp', source: 'robotz', color: '#c5b8ff', filter: { threeDSupport: true } },
  { id: 'hand-drawn', label: 'Hand-drawn', image: '/styles/hand-drawn.webp', source: 'open-peeps', color: '#ffd23f', filter: { styleTags: ['hand-drawn'] } },
  { id: 'animated', label: 'Animated', image: '/styles/animated.webp', source: 'lottie', color: '#8fe6cf', filter: { animationSupport: true } },
  { id: 'people', label: 'People', image: '/styles/people.webp', source: 'humaaans', color: '#a9d6ff', filter: { styleTags: ['character-driven'] } },
];

const NO_STYLE: Partial<FilterState> = { type: [], styleTags: [], threeDSupport: null, animationSupport: null };

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function findActiveStyle(filters: FilterState): StyleChoice | undefined {
  return STYLE_CHOICES.find(({ filter }) =>
    Object.entries({ ...NO_STYLE, ...filter }).every(([key, value]) => isSame(filters[key as keyof FilterState], value)),
  );
}

export function toggleStyle(filters: FilterState, choice: StyleChoice): FilterState {
  const isActive = findActiveStyle(filters)?.id === choice.id;
  return { ...filters, ...NO_STYLE, ...(isActive ? {} : choice.filter) };
}
