export interface Resource {
  id: string;
  name: string;
  url: string;
  slug: string;
  pitch: string;
  summary: string;
  status: 'active' | 'archived' | 'needs-review';
  priceModel: string;
  pricingNotes?: string;
  license: string;
  commercialUse: boolean;
  attributionRequired: boolean;
  type: string;
  formats: string[];
  customization: string;
  styleTags: string[];
  useCases: string[];
  workflows: string[];
  animationSupport: boolean;
  threeDSupport: boolean;
  figmaSupport: boolean;
  sourceFilesAvailable: boolean;
  bestFor: string;
  watchOut: string;
  verdict: string;
  previewImage: string;
  previewAlt: string;
  lastVerified: string;
  linkHealthy: boolean;
  pricingVerified: boolean;
  licenseVerified: boolean;
  alternatives: string[];
  dateAdded: string;
  submitterNote?: string;
}

export interface FilterState {
  search: string;
  priceModel: string[];
  formats: string[];
  type: string[];
  styleTags: string[];
  useCases: string[];
  workflows: string[];
  commercialUse: boolean | null;
  animationSupport: boolean | null;
  threeDSupport: boolean | null;
  figmaSupport: boolean | null;
  sort: SortOption;
}

export type SortOption =
  | 'recommended'
  | 'recent'
  | 'name-asc'
  | 'free-first'
  | 'oss-first';

export const EMPTY_FILTERS: FilterState = {
  search: '',
  priceModel: [],
  formats: [],
  type: [],
  styleTags: [],
  useCases: [],
  workflows: [],
  commercialUse: null,
  animationSupport: null,
  threeDSupport: null,
  figmaSupport: null,
  sort: 'recommended',
};

export const PRICE_MODEL_OPTIONS = [
  { value: 'free', label: 'Free' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'Paid' },
  { value: 'open-source', label: 'Open Source' },
];

export const FORMAT_OPTIONS = [
  { value: 'svg', label: 'SVG' },
  { value: 'png', label: 'PNG' },
  { value: 'figma', label: 'Figma' },
  { value: 'lottie-json', label: 'Lottie' },
  { value: 'rive', label: 'Rive' },
  { value: 'blender-3d-source', label: 'Blender' },
  { value: 'gif', label: 'GIF' },
  { value: 'ai-sketch-source', label: 'AI/Sketch' },
];

export const TYPE_OPTIONS = [
  { value: '2d-illustration', label: '2D Illustration' },
  { value: '3d-illustration', label: '3D Illustration' },
  { value: 'animated-illustration', label: 'Animated' },
  { value: 'icon-illustration-hybrid', label: 'Icon + Illustration' },
  { value: 'generator-builder', label: 'Generator / Builder' },
  { value: 'motion-library', label: 'Motion Library' },
  { value: 'mockup-scene-builder', label: 'Mockup / Scene' },
];

export const STYLE_OPTIONS = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'playful', label: 'Playful' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'hand-drawn', label: 'Hand-Drawn' },
  { value: 'isometric', label: 'Isometric' },
  { value: 'character-driven', label: 'Character-Driven' },
  { value: 'abstract', label: 'Abstract' },
  { value: 'realistic-3d', label: 'Realistic 3D' },
  { value: 'soft-3d', label: 'Soft 3D' },
  { value: 'geometric', label: 'Geometric' },
];

export const USE_CASE_OPTIONS = [
  { value: 'landing-page', label: 'Landing Page' },
  { value: 'saas', label: 'SaaS' },
  { value: 'startup', label: 'Startup' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'empty-state', label: 'Empty State' },
  { value: '404', label: '404 Page' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'education', label: 'Education' },
  { value: 'health', label: 'Health' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'presentation', label: 'Presentation' },
];
