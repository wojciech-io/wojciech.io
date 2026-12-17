/**
 * Where the pages of public/revolution/ live on the main domain, and how a link written for the preview
 * reads there. Used by the build (src/lib/mountRoot.ts) and in the browser (apps/revolution-home/src/i18n.ts),
 * so it has no Node imports.
 */

/** Pages whose address is not simply their file name. */
const RENAMED: Record<string, string> = {
  'index.html': '',
  'cases.html': 'work/',
  // The article the preview showed as a sample exists as a real article; the index of articles is Astro's.
  'insight.html': 'insights/lead-scoring-that-survives-sales/',
};

/** Preview pages that are not published at a root address: the Astro site owns them. */
export const NOT_MOUNTED: readonly string[] = ['insight.html', 'insights.html'];

/** `about.html` -> `about/`, `work/mbank.html` -> `work/mbank/`, `index.html` -> ``. */
export const rootSuffix = (page: string): string => RENAMED[page] ?? `${page.replace(/\.html$/, '')}/`;

/** Address of a page in a language: `/about/`, `/pl/about/`. */
export const rootPath = (page: string, lang = 'en'): string => `/${lang === 'en' ? '' : `${lang}/`}${rootSuffix(page)}`;

export interface RootLinkContext {
  lang: string;
  /** Address of the page that holds the link. */
  here: string;
  /** New pages that exist in this language, as preview file names. */
  pages: readonly string[];
  /** Astro pages that exist in this language, as address suffixes: `insights/`, `insights/x/`, `compare/`. */
  own: readonly string[];
}

const PAGE = /^(?:\.\/|\/revolution\/)?(?:(?:pl|de|es|it|dk|no|jp|ar)\/)?((?:(?:work|apps|insights|solutions)\/)?[\w-]+\.html)([?#].*)?$/;
const HOME = /^\/revolution\/?(?:(?:pl|de|es|it|dk|no|jp|ar)\/)?([?#].*)?$/;
const SITE = /^https:\/\/wojciech\.io(?=[/?#]|$)/;

/**
 * The address a preview link has on the main domain, or null when it stays as written (another site, a
 * demo, an asset, a mail address).
 */
export function rootHref(href: string, ctx: RootLinkContext): string | null {
  // <base href="/revolution/"> is in the page for its relative assets, so a bare fragment needs the page's path.
  if (href.startsWith('#')) return href.length > 1 ? ctx.here + href : null;
  const same = href.replace(SITE, '') || '/';
  const local = same !== href;
  const home = HOME.exec(same);
  if (home) return rootPath('index.html', ctx.lang) + (home[1] ?? '');
  const page = PAGE.exec(same);
  if (page) {
    const suffix = rootSuffix(page[1]);
    const here = ctx.pages.includes(page[1]) && !NOT_MOUNTED.includes(page[1]) ? true : ctx.own.includes(suffix);
    return `/${here && ctx.lang !== 'en' ? `${ctx.lang}/` : ''}${suffix}${page[2] ?? ''}`;
  }
  const site = /^\/((?!revolution\/|api\/)(?:[\w-]+\/)*)([?#].*)?$/.exec(same);
  if (site && ctx.lang !== 'en' && ctx.own.includes(site[1])) return `/${ctx.lang}/${site[1]}${site[2] ?? ''}`;
  return local ? same : null;
}
