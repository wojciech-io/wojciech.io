import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { insightSlug, isLocalePost } from '../../lib/insights';
import { ogArt, ogPngResponse, renderOgImage } from '../../lib/ogImage';

export async function getStaticPaths() {
  const posts = await getCollection('insights', isLocalePost('en'));
  return posts.map((p) => ({ params: { slug: insightSlug(p) }, props: { post: p } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props as { post: Awaited<ReturnType<typeof getCollection<'insights'>>>[number] };
  const cover = resolve(process.cwd(), 'src/assets/og-art', `cover-${insightSlug(post)}.webp`);
  const art = existsSync(cover) ? await ogArt(cover, 'scene') : undefined;

  return ogPngResponse(await renderOgImage({ title: post.data.title, art }));
};
