import type { APIRoute } from 'astro';
import { PAGE_SCENES } from '../../../data/ogScenes';
import { ogPngResponse, ogScene, renderOgImage } from '../../../lib/ogImage';

// Kept at its old address for links that were shared before the redesign; the page itself uses /og/site/.
export const GET: APIRoute = async () =>
  ogPngResponse(await renderOgImage({
    title: 'AI Espresso: AI news for GTM teams',
    art: await ogScene([PAGE_SCENES['newsletter.html']]),
  }));
