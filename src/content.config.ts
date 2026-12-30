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
  'svg', 'png', 'webp', 'gif', 'jpg', 'lottie-json', 'dotlottie',
  'rive', 'mp4', 'mov', 'webm', 'figma', 'ai-sketch-source',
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
    url: z.url(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    pitch: z.string().max(160),
    summary: z.string().max(600),
    status: z.enum(['active', 'archived', 'needs-review']).default('active'),

    priceModel: priceModel,
    pricingNotes: z.string().optional(),
    license: licenseType,
    commercialUse: z.boolean(),
    commercialUseNote: z.string().optional(),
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

    previewImage: z.string().optional(),
    previewAlt: z.string().optional(),

    sampleImage: z.string().optional(),
    sampleAlt: z.string().optional(),
    sampleCredit: z.string().optional(),
    sampleFit: z.enum(['contain', 'cover']).default('contain'),
    accent: z.string().regex(/^#[0-9a-f]{6}$/).default('#ffd21f'),
    aiUse: z.enum(['assisted', 'generated']).optional(),

    lastVerified: z.coerce.date(),
    linkHealthy: z.boolean().default(true),
    pricingVerified: z.boolean().default(true),
    licenseVerified: z.boolean().default(true),

    alternatives: z.array(z.string()).default([]),

    dateAdded: z.coerce.date(),
    submitterNote: z.string().optional(),
  }),
});

const illustrators = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/data/illustrators' }),
  schema: z.object({
    name: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    role: z.string().max(60),
    url: z.url(),
    praise: z.string().max(240),
    /** Slugs of the libraries that this person drew. */
    made: z.array(z.string()).default([]),
    /** Slugs of the libraries that this person started and that other artists also draw for. */
    founded: z.array(z.string()).default([]),
  }),
});

export const collections = { resources, illustrators };
