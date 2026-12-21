// The articles next to the model pages, in the language of the page. The models of an article are listed on its English
// original, so that one picks it; a reader of a language that has the article gets that version and its address.
import { getCollection } from 'astro:content';
import { insightSlug, isLocalePost, localizedInsightLocales, type InsightPost } from './insights';
import { comparisonPosts } from './compare';
import type { Lang } from './models-i18n';

const hasArticles = (lang: Lang): lang is (typeof localizedInsightLocales)[number] => (localizedInsightLocales as readonly string[]).includes(lang);

export interface ModelPosts {
  /** Every English article, to find one by its slug. */
  written: InsightPost[];
  /** The English articles that compare models. */
  posts: InsightPost[];
  /** The version a reader of this language gets: the translation where there is one, else the English original. */
  shown: (post: InsightPost) => InsightPost;
  /** Where that version is read. */
  href: (post: InsightPost) => string;
}

export async function modelPosts(lang: Lang): Promise<ModelPosts> {
  const written = await getCollection('insights', isLocalePost('en'));
  const own = hasArticles(lang) ? await getCollection('insights', isLocalePost(lang)) : [];
  const local = new Map(own.map((p) => [p.data.translationOf ?? insightSlug(p), p]));
  const shown = (post: InsightPost) => local.get(insightSlug(post)) ?? post;
  const href = (post: InsightPost) => { const p = shown(post); return p === post ? `/insights/${insightSlug(post)}/` : `/${lang}/insights/${insightSlug(p)}/`; };
  return { written, posts: comparisonPosts(written), shown, href };
}
