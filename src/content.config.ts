import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const priceModel = z.enum(['free', 'freemium', 'paid', 'open-source', 'mixed']);

const licenseType = z.enum([
  'MIT', 'Apache-2.0', 'CC0', 'CC-BY-4.0', 'CC-BY-SA-4.0',
  'custom-commercial', 'proprietary', 'attribution-required', 'unknown',
]);

const resourceType = z.enum([
  '2d-illustration', '3d-illustration', 'animated-illustration',
  'icon-illustration-hybrid', 'generator-builder', 'template-ui-kit',
  'motion-library', 'mockup-scene-builder',
]);

const format = z.enum([
  'svg', 'png', 'gif', 'jpg', 'lottie-json', 'dotlottie',
  'rive', 'mp4', 'mov', 'figma', 'ai-sketch-source',
  'blender-3d-source', 'spline',
]);

const customizationLevel = z.enum([
  'none', 'color-swap', 'modular-composition', 'editable-vector',
  'scene-builder', 'animated-customization', 'full-3d-editing',
]);

const styleTag = z.enum([
  'minimal', 'corporate', 'playful', 'abstract', 'editorial',
  'hand-drawn', 'isometric', 'character-driven', 'realistic-3d',
  'soft-3d', 'geometric', 'high-contrast',
]);

const useCaseTag = z.enum([
  'hero', 'onboarding', 'empty-state', '404', 'dashboard',
  'finance', 'education', 'health', 'ecommerce', 'ai-devtools',
  'startup', 'landing-page', 'presentation', 'social-content',
  'marketing', 'saas',
]);

const workflowTag = z.enum([
  'web-app', 'landing-page', 'dashboard', 'onboarding',
  'presentation', 'social-content', 'figma-ready', 'developer-ready',
]);

const resources = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/data/resources' }),
  schema: z.object({
    name: z.string(),
    url: z.string().url(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    pitch: z.string().max(160),
    summary: z.string().max(600),
    status: z.enum(['active', 'archived', 'needs-review']).default('active'),

    priceModel: priceModel,
    pricingNotes: z.string().optional(),
    license: licenseType,
    commercialUse: z.boolean(),
    attributionRequired: z.boolean(),

    type: resourceType,
    formats: z.array(format).min(1),
    customization: customizationLevel,
    styleTags: z.array(styleTag).min(1),
    useCases: z.array(useCaseTag).min(1),
    workflows: z.array(workflowTag).min(1),

    animationSupport: z.boolean().default(false),
    threeDSupport: z.boolean().default(false),
    figmaSupport: z.boolean().default(false),
    sourceFilesAvailable: z.boolean().default(false),

    bestFor: z.string().max(250),
    watchOut: z.string().max(250),
    verdict: z.string().max(250),

    previewImage: z.string(),
    previewAlt: z.string(),

    lastVerified: z.coerce.date(),
    linkHealthy: z.boolean().default(true),
    pricingVerified: z.boolean().default(true),
    licenseVerified: z.boolean().default(true),

    alternatives: z.array(z.string()).default([]),

    dateAdded: z.coerce.date(),
    submitterNote: z.string().optional(),
  }),
});

const curatedCollections = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/data/collections' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string().max(300),
    audience: z.string(),
    criteria: z.string(),
    resourceSlugs: z.array(z.string()),
    coverImage: z.string().optional(),
    datePublished: z.coerce.date(),
    dateUpdated: z.coerce.date().optional(),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/data/guides' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string().max(300),
    datePublished: z.coerce.date(),
    dateUpdated: z.coerce.date().optional(),
    relatedResources: z.array(z.string()).default([]),
    relatedCollections: z.array(z.string()).default([]),
  }),
});

export const collections = {
  resources,
  collections: curatedCollections,
  guides,
};
