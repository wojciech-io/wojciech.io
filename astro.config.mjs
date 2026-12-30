// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import sentry from '@sentry/astro';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { ALL_LOCALES } from './src/data/locale-codes.ts';
import { versionPreviewTree } from './src/lib/previewAssetVersions.ts';
import { writeAssetVersions } from './src/lib/assetVersionList.ts';
import { cardsForAstroPages, mountedUrls, mountNewSite } from './src/lib/mountRoot.ts';
import { holdTreeHeadings } from './src/lib/holdHeadings.ts';
import { startTreeAfterStyles } from './src/lib/startAfterStyles.ts';
import { buildPreviewLocales } from './src/lib/revolutionLocalePages.ts';
import { NOTE_PUBLISHED, NOTES_CHANGED, SOLUTIONS_CHANGED } from './src/data/rootSeo.ts';
import { LEAD_MAGNETS } from './src/data/leadMagnets.ts';
import { MAGNETS_BY_LANG } from './src/data/leadMagnetsByLang.ts';
import { articleChangedOn, sitemapLastmod } from './src/lib/sitemapLastmod.ts';

const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN;
// The commit the build was made from. It names the Sentry release, so an event can be traced to a deploy
// and the source maps uploaded below have something to attach to. Local builds have no commit in the
// environment and report without a release.
const sentryRelease = process.env.SENTRY_RELEASE || process.env.GITHUB_SHA || '';
const sentryDsn = process.env.PUBLIC_SENTRY_DSN ?? 'https://eeed3e8af9a62f73f7ae309873dddc50@o4511411558678528.ingest.de.sentry.io/4511411564314704';
// /terms/ and /pl/regulamin/ say noindex in their head; a sitemap that lists them contradicts that (audit 17.12.2026).
const noindexSitemapPaths = new Set(['/cv/', '/privacy/', '/pl/privacy/', '/ar/privacy/', '/status/', '/bites/', '/terms/', '/pl/regulamin/']);

/**
 * The static /revolution/ preview links its CSS and JS by bare path, and the zone's Browser Cache TTL
 * keeps those files in browsers for four hours whatever _headers says. After the build every local
 * stylesheet and script URL in its pages gets ?v=<content hash>, so a deploy is never paired with an old
 * file. See src/lib/previewAssetVersions.ts.
 */
function versionRevolutionAssets() {
  return {
    name: 'version-revolution-assets',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void } }} options */
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(new URL('revolution/', dir));
        if (!existsSync(root)) return;
        logger.info(`versioned the CSS and JS URLs of ${versionPreviewTree(root)} preview pages`);
      },
    },
  };
}

/**
 * The translated copies of the /revolution/ preview (dist/revolution/<lang>/) and the links between them.
 * Must run before `version-revolution-assets`, which then versions their CSS and JS like the English page's.
 * See src/lib/revolutionLocalePages.ts.
 */
function buildRevolutionLocales() {
  return {
    name: 'build-revolution-locales',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void, warn: (message: string) => void } }} options */
      'astro:build:done': ({ dir, logger }) => {
        const { pages, missing } = buildPreviewLocales(fileURLToPath(dir));
        logger.info(`built ${pages} preview pages in ${Object.keys(missing).length === 0 ? 'every' : 'some'} language`);
        for (const [page, keys] of Object.entries(missing)) logger.warn(`${page}: ${keys.length} strings with no translation stay English`);
      },
    },
  };
}

/** The scripts of the Home bundle wait for the stylesheet. Runs last, on every finished page. See src/lib/startAfterStyles.ts. */
function startHomeAfterStyles() {
  return {
    name: 'start-home-after-styles',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void } }} options */
      'astro:build:done': ({ dir, logger }) => {
        logger.info(`${startTreeAfterStyles(fileURLToPath(dir))} pages load their scripts after their stylesheet`);
      },
    },
  };
}

/** A one-letter word never ends a line of a Polish heading. See src/lib/holdHeadings.ts. */
function holdPolishHeadings() {
  return {
    name: 'hold-polish-headings',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void } }} options */
      'astro:build:done': ({ dir, logger }) => {
        logger.info(`${holdTreeHeadings(fileURLToPath(new URL('pl/', dir)))} Polish pages keep one-letter words with the next word`);
      },
    },
  };
}

/**
 * The new pages on the main domain. Runs last of the three, on finished preview pages, and takes the
 * addresses the previous design had. See src/lib/mountRoot.ts.
 */
function mountNewSiteAtRoot() {
  return {
    name: 'mount-new-site',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void } }} options */
      'astro:build:done': async ({ dir, logger }) => {
        logger.info(`put ${await mountNewSite(fileURLToPath(dir))} new pages on their root addresses`);
        logger.info(`drew ${await cardsForAstroPages(fileURLToPath(dir))} share cards for the other pages`);
      },
    },
  };
}

/** The versions of the CSS and JS this build has, for the middleware. Runs last, on finished files. See src/lib/assetVersionList.ts. */
function listRevolutionAssetVersions() {
  return {
    name: 'list-revolution-asset-versions',
    hooks: {
      /** @param {{ dir: URL, logger: { info: (message: string) => void } }} options */
      'astro:build:done': ({ dir, logger }) => {
        if (!existsSync(new URL('revolution/assets/', dir))) return;
        logger.info(`listed the versions of ${writeAssetVersions(fileURLToPath(dir))} CSS and JS files`);
      },
    },
  };
}

const articleLocales = [...ALL_LOCALES, 'ar'];
/** @returns {Map<string, string>} locale:slug → the day the article last changed (YYYY-MM-DD): updatedAt, else publishedAt */
function buildArticleDateMap() {
  const map = new Map();
  // Auto-discover all article slugs from the content directory
  const insightsDir = new URL('./src/content/insights/', import.meta.url);
  const slugs = readdirSync(insightsDir)
    .filter((/** @type {string} */ f) => f.endsWith('.mdx') && !f.includes('/'))
    .map((/** @type {string} */ f) => f.replace('.mdx', ''));

  for (const locale of articleLocales) {
    for (const slug of slugs) {
      const prefix = locale === 'en' ? '' : `${locale}/`;
      const filePath = new URL(`./src/content/insights/${prefix}${slug}.mdx`, import.meta.url);
      if (!existsSync(filePath)) continue;
      const day = articleChangedOn(readFileSync(filePath, 'utf-8'));
      if (day) map.set(`${locale}:${slug}`, day);
    }
  }
  return map;
}

const lastmodSources = {
  articles: buildArticleDateMap(),
  notes: Object.fromEntries(Object.keys(NOTE_PUBLISHED).map((page) => [page, NOTES_CHANGED])),
  solutionsChanged: SOLUTIONS_CHANGED,
  resources: Object.fromEntries([
    ...LEAD_MAGNETS.map((m) => [m.slug, m.updated]),
    ...Object.entries(MAGNETS_BY_LANG).flatMap(([lang, list]) => list.map((m) => [`${lang}:${m.slug}`, m.updated])),
  ]),
  // The day the model prices and scores were last checked; the model pages and the comparison index change with it.
  modelsChecked: JSON.parse(readFileSync(new URL('./src/data/models.json', import.meta.url), 'utf-8')).checked,
};

const isIndexableSitemapUrl = (/** @type {string} */ page) => {
  const url = new URL(page);
  const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;

  if (url.hostname !== 'wojciech.io') return false;
  if (path.startsWith('/en/') || path === '/en/') return false;
  if (path.startsWith('/og/')) return false;
  if (path.endsWith('/cv/')) return false;
  if (noindexSitemapPaths.has(path)) return false;

  return true;
};

// @ts-ignore — sitemap uses EnumChangefreq which can't be expressed in JSDoc .mjs
const serializeSitemapItem = (/** @type {any} */ item) => {
  const path = new URL(item.url).pathname;
  // `lastmod` is the day the page's content last changed, or absent. It used to be the day of the build for
  // everything that was not an article, which told crawlers the whole site changed every day.
  const rest = { ...item };
  delete rest.lastmod;
  const lastmod = sitemapLastmod(path, lastmodSources);
  const withDay = (/** @type {Record<string, unknown>} */ extra) => ({ ...rest, ...extra, ...(lastmod ? { lastmod } : {}) });
  if (/^\/(?:(?:de|dk|no|jp|it|es|pl|ar)\/)?insights\/[^/]+\/$/.test(path)) return withDay({ changefreq: 'monthly', priority: 0.8 });
  if (path === '/') return withDay({ changefreq: 'weekly', priority: 1.0 });
  if (path === '/insights/') return withDay({ changefreq: 'weekly', priority: 0.9 });
  if (['/about/', '/work/', '/ai-systems/', '/contact/', '/now/', '/resources/'].includes(path)) return withDay({ changefreq: 'monthly', priority: 0.7 });
  return withDay({ changefreq: 'monthly', priority: 0.5 });
};

export default defineConfig({
  site: 'https://wojciech.io',
  build: {
    // Measured, not assumed. Inlining put 131 KiB of CSS into all 163 documents
    // and made /work/ a 274 KiB response. Lighthouse could not see the cost,
    // because it measures a cold first load and scored both variants at 66.
    // Navigation is where it showed up: tapping a link in the mobile menu under
    // 1.6 Mbps throttling took 1061ms inlined against 732ms with a shared
    // sheet, because ClientRouter refetches the whole document every time and
    // an external stylesheet is cached after the first page.
    inlineStylesheets: 'never',
  },
  // Prewarm every in-viewport link on idle. Without this, ClientRouter does a
  // cold fetch of the full (CSS-inlined) document on every tap — on mobile,
  // where there is no hover to warm the default 'hover' strategy, that cold
  // fetch is the multi-second stall before any new page appears. 'viewport'
  // fetches links as they scroll into view so a tap hits a warm cache.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  integrations: [
    buildRevolutionLocales(),
    versionRevolutionAssets(),
    mountNewSiteAtRoot(),
    startHomeAfterStyles(),
    holdPolishHeadings(),
    listRevolutionAssetVersions(),
    mdx(),
    sitemap({
      filter: isIndexableSitemapUrl,
      serialize: serializeSitemapItem,
      // Pages the build mounts after Astro's own routes; an address both have is listed once.
      customPages: mountedUrls(),
    }),
    sentry({
      enabled: {
        client: Boolean(sentryDsn),
        server: false,
      },
      clientInitPath: './sentry.client.config.js',
      bundleSizeOptimizations: {
        excludeTracing: true,
      },
      // Sentry 11 flattened these. org, project and authToken are top-level
      // options now and `sourceMapsUploadOptions` no longer exists, so the old
      // nested shape was accepted silently and ignored: the build kept passing
      // and the source maps stopped reaching Sentry. Without a token the plugin
      // skips the upload by itself; the explicit disable keeps local builds from
      // writing maps they have nowhere to send.
      ...(sentryAuthToken
        ? {
            org: 'wojciechio',
            project: 'javascript-astro',
            authToken: sentryAuthToken,
            // The plugin deletes the maps from dist after the upload, so they are never published.
            ...(sentryRelease ? { release: { name: sentryRelease } } : {}),
          }
        : { sourcemaps: { disable: true } }),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // With no target the minifier folds animation-timeline into the animation shorthand. Browsers throw such a rule away,
    // so scroll animations never ran on the built site. A Safari target keeps the timeline a property of its own;
    // these two versions also keep the prefixes older browsers need (-webkit-backdrop-filter, -webkit-user-select, -webkit-mask).
    build: { cssTarget: ['chrome111', 'safari17.5'] },
    // Read by sentry.lazy.js. Empty string when the environment has no commit; the SDK then sends no release.
    define: { 'import.meta.env.PUBLIC_SENTRY_RELEASE': JSON.stringify(sentryRelease) },
  },
});
