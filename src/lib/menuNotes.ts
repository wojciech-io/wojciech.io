import { getCollection } from 'astro:content';
import type { UiLocale } from '../data/uiStrings';
import { insightLocale, insightSlug, type InsightPost } from './insights';
import { MENU } from './menu/data';

/** The articles the menu names (src/lib/menu/data.ts), read from there so the two never disagree. */
const PICKS = MENU.flatMap((g) => g.side.items).flatMap((i) => /^\/insights\/([\w-]+)\/$/.exec(i.href)?.[1] ?? []);

export interface MenuNote {
  slug: string;
  href: string;
  title: string;
  category: string;
  minutes: number;
  image?: string;
  /** Set when the title is not in the language of the page. */
  lang?: string;
}

const cache = new Map<UiLocale, Promise<MenuNote[]>>();

async function build(locale: UiLocale): Promise<MenuNote[]> {
  const posts: InsightPost[] = await getCollection('insights', ({ data }) => !data.draft);
  return PICKS.flatMap((slug) => {
    const en = posts.find((p) => insightLocale(p) === 'en' && insightSlug(p) === slug);
    if (!en) return [];
    const own = locale === 'en' ? undefined : posts.find((p) => p.data.locale === locale && (p.data.translationOf ?? insightSlug(p)) === slug);
    const post = own ?? en;
    return [{
      slug,
      href: own ? `/${locale}/insights/${insightSlug(own)}/` : `/insights/${slug}/`,
      title: post.data.title,
      category: en.data.category ?? 'Insights',
      minutes: Math.max(4, Math.ceil((post.body ?? '').split(/\s+/).filter(Boolean).length / 220)),
      image: post.data.coverImage,
      lang: own || locale === 'en' ? undefined : 'en',
    }];
  });
}

/** Built once per language: the menu is on every page. */
export function menuNotes(locale: UiLocale): Promise<MenuNote[]> {
  const hit = cache.get(locale) ?? build(locale);
  cache.set(locale, hit);
  return hit;
}
