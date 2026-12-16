import type { APIRoute } from 'astro';
import { ogPngResponse, renderOgImage } from '../../../lib/ogImage';

// Kept at its old address for links that were shared before the redesign; the page itself uses /og/site/.
export const GET: APIRoute = async () =>
  ogPngResponse(await renderOgImage({
    title: 'GTM for B2B SaaS: CRM, outbound and paid',
  }));
