import type { Resource } from './types';

interface Question {
  question: string;
  /** Use a function when the answer names libraries, so it stays true when the data changes. */
  answer: string | ((resources: Resource[]) => string);
}

export interface Collection {
  slug: string;
  label: string;
  title: string;
  description: string;
  /** Completes the sentence "9 libraries here ...". */
  fact: string;
  /** Filter query for the home page. It must use the names that paramsToFilters() reads. */
  query?: string;
  matches: (resource: Resource) => boolean;
  questions: Question[];
}

const OPEN_LICENSES = ['MIT', 'Apache-2.0', 'CC0', 'CC-BY-4.0', 'CC-BY-SA-4.0'];

const isFree = ({ priceModel }: Resource) => priceModel === 'free' || priceModel === 'open-source';
const isPartlyFree = ({ priceModel }: Resource) => priceModel === 'freemium' || priceModel === 'mixed';
const isPictureLibrary = ({ type }: Resource) => type !== 'motion-library';

export function joinNames(resources: Pick<Resource, 'name'>[]): string {
  return new Intl.ListFormat('en', { type: 'conjunction' }).format(resources.map(({ name }) => name));
}

const describeFree = (topic: (resource: Resource) => boolean) => (resources: Resource[]) => {
  const free = resources.filter((resource) => topic(resource) && isFree(resource));
  const partlyFree = resources.filter((resource) => topic(resource) && isPartlyFree(resource));
  return [
    free.length > 0 && `${joinNames(free)} ${free.length === 1 ? 'is' : 'are'} free.`,
    partlyFree.length > 0 && `${joinNames(partlyFree)} ${partlyFree.length === 1 ? 'has' : 'have'} free files and paid files.`,
  ].filter(Boolean).join(' ');
};

const hasStyle = (style: string) => ({ styleTags }: Resource) => styleTags.includes(style);
const is3D = ({ threeDSupport }: Resource) => threeDSupport;
const isAnimated = ({ animationSupport }: Resource) => animationSupport;
const hasFigma = ({ figmaSupport }: Resource) => figmaSupport;
const fits404 = ({ useCases }: Resource) => useCases.includes('404') || useCases.includes('empty-state');

export const COLLECTIONS: Collection[] = [
  {
    slug: 'free-illustrations-no-attribution',
    label: 'Free, no credit needed',
    title: 'Free illustrations for commercial use without attribution',
    description: 'Free illustration libraries that you can use in commercial work without a credit line.',
    fact: 'are free, allow commercial use, and need no credit line',
    query: 'price=free,open-source&nocredit=1',
    matches: (resource) => isFree(resource) && isPictureLibrary(resource) && resource.commercialUse && !resource.commercialUseNote && !resource.attributionRequired,
    questions: [
      {
        question: 'Can I resell these pictures?',
        answer: 'Not as they are. unDraw does not let you share its pictures as a pack, and Illustration.so and Visual Hub do not let you resell the files. You can use them inside a product or a client project. Humaaans, Open Peeps, and Open Doodles have no such limit.',
      },
      {
        question: 'Which license is the safest choice?',
        answer: 'CC0. It puts the work in the public domain, so you can copy, change, and sell it without permission or credit. Humaaans, Open Peeps, and Open Doodles use CC0.',
      },
      {
        question: 'Which free libraries need a credit line?',
        answer: (resources) => `${joinNames(resources.filter((resource) => isFree(resource) && resource.attributionRequired))} are free, but you must give credit.`,
      },
    ],
  },
  {
    slug: 'free-svg-illustrations',
    label: 'Free SVG',
    title: 'Free SVG illustrations for websites and apps',
    description: 'Free libraries with SVG files that you can edit, scale, and recolor.',
    fact: 'are free and have SVG files',
    query: 'price=free,open-source&format=svg',
    matches: (resource) => isFree(resource) && resource.formats.includes('svg'),
    questions: [
      {
        question: 'Why use SVG on a website?',
        answer: 'An SVG stays sharp at every size, and the file is usually small. You can also change its colors in CSS or in a design tool.',
      },
      {
        question: 'Which free libraries let me change the colors before the download?',
        answer: 'unDraw and ManyPixels have a color picker on the site. Storyset also lets you change colors, hide layers, and add an animation.',
      },
    ],
  },
  {
    slug: 'open-source-illustrations',
    label: 'Open licenses',
    title: 'Open source illustrations with an MIT, CC0, or CC BY license',
    description: 'Illustration libraries with an open license: MIT, CC0, or CC BY 4.0.',
    fact: 'have an MIT, CC0, or CC BY 4.0 license',
    matches: (resource) => isPictureLibrary(resource) && OPEN_LICENSES.includes(resource.license),
    questions: [
      {
        question: 'Is unDraw open source?',
        answer: 'No. unDraw is free and needs no credit, but it has its own license. That license does not let you share the pictures as a pack, so unDraw is not in this list.',
      },
      {
        question: 'What is the difference between MIT, CC0, and CC BY?',
        answer: 'CC0 has no conditions. CC BY 4.0 needs a credit line. MIT asks you to keep the license text when you share the files themselves.',
      },
      {
        question: 'Does the open license cover every file?',
        answer: 'Not always. illlustrations has 120+ drawings under CC0, but its Pro packs have a different license. FamilyStories Avatars mixes CC0 art from Open Peeps with its own CC BY 4.0 art.',
      },
    ],
  },
  {
    slug: '3d-illustrations',
    label: '3D',
    title: '3D illustrations: free and paid libraries',
    description: '3D characters, hands, letters, icons, and device scenes, as PNG pictures and Blender files.',
    fact: 'offer 3D illustrations',
    query: '3d=1',
    matches: is3D,
    questions: [
      { question: 'Which 3D libraries are free?', answer: describeFree(is3D) },
      {
        question: 'Do I need Blender?',
        answer: 'No. Every library here has ready PNG pictures. You need Blender only to change the pose, the material, or the camera angle.',
      },
    ],
  },
  {
    slug: 'animated-illustrations',
    label: 'Animated',
    title: 'Animated illustrations for websites and apps',
    description: 'Illustrations that move, as Lottie, GIF, SVG, or video files.',
    fact: 'offer animated illustrations or play them',
    query: 'animated=1',
    matches: isAnimated,
    questions: [
      { question: 'Which animated libraries are free?', answer: describeFree(isAnimated) },
      {
        question: 'Which file format should I use?',
        answer: 'Use Lottie for small animations that stay sharp and that code can control. Use GIF for email and slides. Use MP4 or WebM for long or detailed scenes.',
      },
      {
        question: 'What is the difference between Lottie and LottieFiles?',
        answer: 'Lottie is the open source library from Airbnb that plays animations in apps and on websites. LottieFiles is a site where you find, edit, and share Lottie animations.',
      },
    ],
  },
  {
    slug: 'figma-illustrations',
    label: 'Figma',
    title: 'Illustrations for Figma: files and plugins',
    description: 'Libraries with a Figma file or a Figma plugin.',
    fact: 'have a Figma file or a Figma plugin',
    query: 'figma=1',
    matches: hasFigma,
    questions: [
      { question: 'Which Figma illustration libraries are free?', answer: describeFree(hasFigma) },
      {
        question: 'Can I use an SVG library in Figma?',
        answer: 'Yes. Drag the SVG file into Figma, and it becomes vector layers that you can edit.',
      },
    ],
  },
  {
    slug: 'people-and-character-illustrations',
    label: 'People and characters',
    title: 'Illustrations of people and characters',
    description: 'People and mascots that you can use across a whole product.',
    fact: 'draw people or characters',
    query: 'style=character-driven',
    matches: hasStyle('character-driven'),
    questions: [
      {
        question: 'Which libraries let me build my own character?',
        answer: (resources) => `${joinNames(resources.filter((resource) => hasStyle('character-driven')(resource) && resource.customization === 'modular-composition'))} let you mix parts such as heads, hair, clothes, and poses.`,
      },
      {
        question: 'Where can I find diverse people?',
        answer: 'Black Illustrations shows Black people at work and in daily life. Characterz has diverse 3D characters. FamilyStories Avatars covers many ages, hairstyles, and head coverings.',
      },
      { question: 'Which of these are free?', answer: describeFree(hasStyle('character-driven')) },
    ],
  },
  {
    slug: '404-and-empty-state-illustrations',
    label: '404 and empty states',
    title: 'Illustrations for 404 pages and empty states',
    description: 'Pictures for the pages where there is nothing to show yet.',
    fact: 'have pictures that fit a 404 page or an empty state',
    query: 'useCase=404,empty-state',
    matches: fits404,
    questions: [
      {
        question: 'What makes a good 404 picture?',
        answer: 'One simple scene in the style of your product. Put a clear message and a link next to it, because the picture alone does not help the visitor.',
      },
      { question: 'Which of these are free?', answer: describeFree(fits404) },
    ],
  },
  {
    slug: 'saas-illustrations',
    label: 'SaaS and landing pages',
    title: 'Illustrations for SaaS products and landing pages',
    description: 'Scenes for landing pages, dashboards, and onboarding.',
    fact: 'have pictures that fit a SaaS product or its landing page',
    query: 'useCase=saas',
    matches: ({ useCases }) => useCases.includes('saas'),
    questions: [
      {
        question: 'Many sites use unDraw. What looks different?',
        answer: 'Illos has a dark, technical look. Handz and Iconz are 3D. Storytale has packs in several styles.',
      },
      {
        question: 'How do I keep one style across a product?',
        answer: 'Use one library for the whole product. Before you start, check that it has a scene for each step: landing page, onboarding, empty state, and error.',
      },
    ],
  },
];

export const answerText = ({ answer }: Question, resources: Resource[]) => (typeof answer === 'string' ? answer : answer(resources));
