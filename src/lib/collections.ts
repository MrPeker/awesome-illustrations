export interface CollectionDefinition {
  title: string;
  description: string;
  query: string;
}

// Each query must use the parameter names that paramsToFilters() reads.
export const COLLECTIONS: CollectionDefinition[] = [
  { title: 'Free SVG', description: 'Free libraries with SVG files that you can edit and recolor.', query: 'price=free,open-source&format=svg' },
  { title: '3D', description: '3D characters, hands, letters, and objects. Most include Blender files.', query: '3d=1' },
  { title: 'Animated', description: 'Illustrations that move, for the web and for apps.', query: 'animated=1' },
  { title: 'SaaS products', description: 'Scenes for landing pages, dashboards, and onboarding.', query: 'useCase=saas' },
  { title: 'Figma', description: 'Libraries with a Figma file or a Figma plugin.', query: 'figma=1' },
  { title: '404 and empty states', description: 'Pictures for the pages where nothing is found yet.', query: 'useCase=404,empty-state' },
  { title: 'Characters', description: 'People and mascots that you can use across a whole product.', query: 'style=character-driven' },
];
