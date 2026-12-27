/**
 * The `lastmod` of a sitemap entry, only where the site knows the day.
 *
 * Until 20.12.2026 every entry that was not an article carried the day of the build (699 of 863), so the
 * sitemap said the whole site changed daily. A crawler that sees that learns to ignore the field, and the
 * Anthropic crawler was already reading the index far more often than the child sitemap it points to.
 * `lastmod` now means the day the content of that page last changed, or it is left out:
 *
 *   - an article: `updatedAt`, else `publishedAt` (the field was read from `publishedAt` only, so a
 *     rewritten article kept its first date);
 *   - a short note of the new site: the day the notes last changed (NOTES_CHANGED);
 *   - the article lists: the newest article or note in that language;
 *   - the model pages: the day the prices and scores were last checked (models.json);
 *   - the comparison index: the newer of that day and the newest article in that language;
 *   - the downloads under /resources/: `updated` in src/data/leadMagnets.ts;
 *   - the Solutions pages: SOLUTIONS_CHANGED in src/data/rootSeo.ts;
 *   - everything else (home, services, apps, packs, legal): no `lastmod`. We do not track a change date
 *     for those, and an honest gap is better than a date that moves with every deploy.
 *
 * The sitemap index takes its own `lastmod` from the newest entry in the file it points to, so it only
 * moves when a page did.
 */

export interface LastmodSources {
  /** `locale:slug` to the day the article was last changed. English has the locale `en`. */
  articles: ReadonlyMap<string, string>;
  /** Short notes of the new site, `insights/<slug>.html` to the day it last changed. Same date in every language. */
  notes: Readonly<Record<string, string>>;
  /** The downloads under /resources/, slug (or `locale:slug` for a translated page) to the day the page or its files last changed. */
  resources: Readonly<Record<string, string>>;
  /** The day the Solutions pages last changed, the same in every language. */
  solutionsChanged: string;
  /** The day the model prices and scores were last checked, YYYY-MM-DD. */
  modelsChecked: string;
}

/** Languages without articles of their own: their comparison index lists the English ones. */
const ENGLISH_ARTICLES = new Set(['dk', 'no', 'jp', 'ar']);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LOCALE_PREFIX = /^\/(?:(pl|de|dk|no|jp|it|es|ar)\/)?/;

/** The later of two YYYY-MM-DD days (they sort as text). Undefined values are ignored. */
const latest = (...days: Array<string | undefined>): string | undefined =>
  days.filter((d): d is string => typeof d === 'string' && DAY.test(d)).sort().at(-1);

/**
 * The day an article last changed, from its frontmatter: `updatedAt` when it is there and not earlier
 * than `publishedAt`, else `publishedAt`. Undefined when the file has neither.
 */
export function articleChangedOn(source: string): string | undefined {
  const front = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const published = front.match(/^publishedAt:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m)?.[1];
  const updated = front.match(/^updatedAt:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/m)?.[1];
  return latest(published, updated);
}

/** `YYYY-MM-DD` for the entry at `pathname` ("/insights/some-slug/", "/pl/models/"), or undefined. */
export function sitemapLastmod(pathname: string, src: LastmodSources): string | undefined {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const locale = path.match(LOCALE_PREFIX)?.[1] ?? 'en';
  const rest = path.replace(LOCALE_PREFIX, '/');

  const newestIn = (l: string): string | undefined =>
    latest(...[...src.articles].filter(([key]) => key.startsWith(`${l}:`)).map(([, day]) => day), ...Object.values(src.notes));
  const newestInLocale = () => newestIn(locale);

  const article = rest.match(/^\/insights\/([^/]+)\/$/);
  if (article) return src.articles.get(`${locale}:${article[1]}`) ?? src.notes[`insights/${article[1]}.html`];

  if (rest === '/insights/') return newestInLocale();
  if (rest === '/models/' || rest.startsWith('/models/')) return latest(src.modelsChecked);
  if (rest.startsWith('/solutions/')) return latest(src.solutionsChanged);
  if (rest === '/compare/') return latest(src.modelsChecked, newestIn(ENGLISH_ARTICLES.has(locale) ? 'en' : locale));
  const resource = rest.match(/^\/resources\/(?:([^/]+)\/)?$/);
  if (resource?.[1]) return src.resources[`${locale}:${resource[1]}`] ?? src.resources[resource[1]];
  if (resource) return latest(...Object.entries(src.resources).filter(([key]) => !key.includes(':') || key.startsWith(`${locale}:`)).map(([, day]) => day));
  return undefined;
}
