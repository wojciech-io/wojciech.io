import type { UiLocale } from '../data/uiStrings';
import { insightSlug, type InsightPost } from './insights';

/** Category names as a reader sees them. The English name stays the key: filters, links and frontmatter use it. */
const CATEGORY: Record<string, Partial<Record<UiLocale, string>>> = {
  'AI Systems': { pl: 'Systemy AI', de: 'AI-Systeme', es: 'Sistemas de IA', it: 'Sistemi AI', dk: 'AI-systemer', no: 'AI-systemer', jp: 'AIシステム', ar: 'أنظمة الذكاء الاصطناعي' },
  'AI Marketing': { pl: 'Marketing z AI', de: 'AI-Marketing', es: 'Marketing con IA', it: 'Marketing con AI', dk: 'AI-marketing', no: 'AI-markedsføring', jp: 'AIマーケティング', ar: 'التسويق بالذكاء الاصطناعي' },
  'GTM Architecture': { pl: 'Architektura GTM', de: 'GTM-Architektur', es: 'Arquitectura GTM', it: 'Architettura GTM', dk: 'GTM-arkitektur', no: 'GTM-arkitektur', jp: 'GTMアーキテクチャ', ar: 'هندسة GTM' },
  'Operator Playbooks': { pl: 'Poradniki z praktyki', de: 'Praxis-Playbooks', es: 'Guías prácticas', it: 'Playbook operativi', dk: 'Operator-playbooks', no: 'Playbooks fra praksis', jp: '実務のプレイブック', ar: 'أدلة عملية' },
  Products: { pl: 'Produkty', de: 'Produkte', es: 'Productos', it: 'Prodotti', dk: 'Produkter', no: 'Produkter', jp: 'プロダクト', ar: 'المنتجات' },
};
export const categoryName = (category: string, locale: UiLocale): string => CATEGORY[category]?.[locale] ?? category;

const COMPARISON = /^(.+?\s+vs\.?\s+.+?):\s*(.+)$/;
export interface Comparison {
  /** The models or tools, in the order of the title. */
  names: string[];
  angle: string;
}
// A translated title may say "A und B: …", so what an article compares is read from its English original.
const ENGLISH = new Map(
  Object.entries(import.meta.glob<string>('../content/insights/*.mdx', { query: '?raw', import: 'default', eager: true })).map(([file, raw]) => [
    file.split('/').at(-1)!.replace(/\.mdx$/, ''),
    /^seoTitle: "(.*)"$/m.exec(raw)?.[1] ?? '',
  ]),
);
/** The models and the angle, from a seoTitle of the shape "A vs B: the angle". Null for an article that compares nothing. */
export function comparisonOf(post: InsightPost): Comparison | null {
  const title = post.data.seoTitle ?? '';
  const m = title.match(COMPARISON);
  if (m) return { names: m[1].split(/\s+vs\.?\s+/), angle: m[2] };
  const original = post.data.translationOf && ENGLISH.get(post.data.translationOf)?.match(COMPARISON);
  if (!original) return null;
  return { names: original[1].split(/\s+vs\.?\s+/), angle: title.split(/[:：]\s*/).slice(1).join(': ') || post.data.title };
}

/** The slug of the English original, which names the cover. */
export const coverSlug = (post: InsightPost): string => post.data.translationOf ?? insightSlug(post);

export const byDate = (a: InsightPost, b: InsightPost) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
