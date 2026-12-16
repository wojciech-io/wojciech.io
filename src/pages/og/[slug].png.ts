import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { insightSlug, isLocalePost } from '../../lib/insights';
import { astroScenes } from '../../data/ogScenes';
import { ogPngResponse, ogScene, renderOgImage } from '../../lib/ogImage';

export async function getStaticPaths() {
  const posts = await getCollection('insights', isLocalePost('en'));
  return posts.map((p) => ({ params: { slug: insightSlug(p) }, props: { post: p } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'insights'>>>[number] };
  const art = await ogScene(astroScenes(`insights/${insightSlug(post)}/`));

  return ogPngResponse(await renderOgImage({ title: post.data.title, art }));
};
