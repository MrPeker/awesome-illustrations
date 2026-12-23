import { STYLE_OPTIONS, USE_CASE_OPTIONS, type Resource } from './types';

const PRICE_LABELS: Record<string, string> = {
  free: 'Free',
  'open-source': 'Free',
  freemium: 'Free and paid',
  paid: 'Paid',
  mixed: 'Free and paid',
};

const LICENSE_LABELS: Record<string, string> = {
  MIT: 'MIT',
  'Apache-2.0': 'Apache 2.0',
  CC0: 'CC0, public domain',
  'CC-BY-4.0': 'CC BY 4.0',
  'CC-BY-SA-4.0': 'CC BY-SA 4.0',
  'custom-commercial': 'Own commercial license',
  proprietary: 'Proprietary',
  'attribution-required': 'Own license with credit',
  unknown: 'Not stated',
};

const FORMAT_LABELS: Record<string, string> = {
  svg: 'SVG',
  png: 'PNG',
  webp: 'WebP',
  gif: 'GIF',
  jpg: 'JPG',
  mp4: 'MP4',
  mov: 'MOV',
  webm: 'WebM',
  'lottie-json': 'Lottie',
  dotlottie: 'dotLottie',
  rive: 'Rive',
  figma: 'Figma',
  'ai-sketch-source': 'AI/Sketch',
  'blender-3d-source': 'Blender',
  spline: 'Spline',
};

const TYPE_LABELS: Record<string, string> = {
  '2d-illustration': '2D illustration',
  '3d-illustration': '3D illustration',
  'animated-illustration': 'Animated illustration',
  'icon-illustration-hybrid': 'Icons and illustrations',
  'generator-builder': 'Generator',
  'template-ui-kit': 'Template or UI kit',
  'motion-library': 'Motion library',
  'mockup-scene-builder': 'Mockup scenes',
};

const CUSTOMIZATION_LABELS: Record<string, string> = {
  none: 'None',
  'color-swap': 'Change colors',
  'modular-composition': 'Mix parts',
  'editable-vector': 'Edit vectors',
  'scene-builder': 'Build scenes',
  'animated-customization': 'Change the animation',
  'full-3d-editing': 'Edit the 3D files',
};

const AI_USE_LABELS: Record<string, string> = {
  assisted: 'Made with AI help',
  generated: 'AI-generated',
};

export const priceLabel = (value: string) => PRICE_LABELS[value] ?? value;
export const licenseLabel = (value: string) => LICENSE_LABELS[value] ?? value;
const LICENSE_URLS: Record<string, string> = {
  MIT: 'https://opensource.org/license/mit',
  'Apache-2.0': 'https://www.apache.org/licenses/LICENSE-2.0',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-SA-4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export const licenseUrl = (value: string): string | undefined => LICENSE_URLS[value];
export const formatLabel = (value: string) => FORMAT_LABELS[value] ?? value.toUpperCase();
export const typeLabel = (value: string) => TYPE_LABELS[value] ?? value;
export const customizationLabel = (value: string) => CUSTOMIZATION_LABELS[value] ?? value;
export const aiUseLabel = (value: string) => AI_USE_LABELS[value] ?? value;
const TAG_LABELS = new Map(
  [...STYLE_OPTIONS, ...USE_CASE_OPTIONS, { value: 'ai-devtools', label: 'AI and developer tools' }].map(({ value, label }) => [value, label]),
);

export const tagLabel = (value: string) => {
  const words = value.replace(/-/g, ' ');
  return TAG_LABELS.get(value) ?? words[0].toUpperCase() + words.slice(1);
};

export const formatList = (formats: string[]) => [...new Set(formats.map(formatLabel))].join(', ');

export const creditLabel = (resource: Pick<Resource, 'attributionRequired'>) =>
  resource.attributionRequired ? 'Credit required' : 'No credit needed';

export const commercialUseLabel = ({ commercialUse, commercialUseNote }: Pick<Resource, 'commercialUse' | 'commercialUseNote'>) =>
  commercialUseNote ?? (commercialUse ? 'Allowed' : 'Not allowed');

export const dateLabel = (value: string | Date) =>
  new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const siteName = (url: string) => new URL(url).hostname.replace(/^www\./, '');
