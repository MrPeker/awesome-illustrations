import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(`# Search engines and AI assistants can read and quote this site.
User-agent: *
Content-Signal: search=yes, ai-input=yes
Allow: /

Sitemap: ${new URL('sitemap-index.xml', site)}
`);
