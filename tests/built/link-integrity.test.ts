import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { externalTargets, matchRedirect, parseRedirects } from '../../scripts/ci/redirects.mjs';
import { DIST, requireDist } from './helpers';

/**
 * Every address the built site names for itself must be a real page, reached without a redirect in between.
 *
 * Search Console reported four 404s on 2026-12-20 (a retired translation, a bare /claude-code-vs-clay, a language
 * prefix on an English-only family). internal-links.test.ts passes a link that lacks its trailing slash, which
 * hides a redirect chain; this one resolves every address the way Cloudflare Pages does, with the redirect rules
 * of the build, and fails on a 404 and on a hop.
 *
 * What it reads: every a[href], canonical, hreflang, og:url, feed link and same-site JSON-LD url of every page,
 * every <loc> of the sitemaps, every link and guid of the feeds, and every address in llms.txt, humans.txt and
 * robots.txt. The /revolution/ preview tree is left out as a SOURCE: it is a static copy that sits under
 * <base href="/revolution/">, so its relative links mean something else, and its redirect rules shadow it on purpose.
 */

const SITE = 'https://wojciech.io';

/**
 * Cross-host redirects whose target is a known 404. Each one needs a decision from the owner, so it is named here
 * instead of failing the build, and the test fails when the entry goes stale (the target is back, or the rule is gone).
 */
const KNOWN_DEAD_TARGETS: Record<string, string> = {
  '/timeline': 'app.wojciech.io/timeline redirects to a page that was removed in #208. Decide: send it elsewhere, or drop the rule.',
};

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) walk(file, out);
    else out.push(file);
  }
  return out;
};
const rel = (file: string) => relative(DIST, file).split(sep).join('/');

type Resolution = { status: 200 | 308 | 404 | 'external'; chain: string[]; final: string };

let pages: Map<string, string>;
let files: Set<string>;
let rules: ReturnType<typeof parseRedirects>;
let refs: Map<string, string[]>;

function resolve(url: string, hops: string[] = []): Resolution {
  const u = new URL(url, SITE);
  if (u.hostname !== 'wojciech.io') return { status: 'external', chain: hops, final: url };
  const path = u.pathname;
  const hit = matchRedirect(rules, path);
  if (hit) {
    if (hops.length > 6) return { status: 404, chain: hops, final: `loop at ${path}` };
    const next = new URL(hit.to, SITE);
    if (next.hostname !== 'wojciech.io') return { status: 'external', chain: [...hops, path], final: hit.to };
    return resolve(next.pathname + next.search, [...hops, path]);
  }
  if (pages.has(path) || files.has(path)) return { status: 200, chain: hops, final: path };
  // Pages serves /about as /about/ with a 308; that is a hop, and a link should not need it.
  if (!path.endsWith('/') && pages.has(`${path}/`)) return { status: 308, chain: [...hops, path], final: `${path}/` };
  return { status: 404, chain: hops, final: path };
}

function collect() {
  const out = new Map<string, string[]>();
  const add = (url: string | undefined, from: string, kind: string) => {
    if (!url || /^(mailto:|tel:|javascript:|data:|#)/.test(url)) return;
    const key = url.split('#')[0];
    if (!key) return;
    out.set(key, [...(out.get(key) ?? []), `${kind} in ${from}`]);
  };
  for (const [route, file] of pages) {
    if (route.startsWith('/revolution/')) continue;
    const doc = readFileSync(file, 'utf8');
    for (const m of doc.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) add(m[1], route, 'link');
    for (const m of doc.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/g)) add(m[1], route, 'canonical');
    for (const m of doc.matchAll(/<link\b[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*href="([^"]*)"/g)) add(m[1], route, 'hreflang');
    for (const m of doc.matchAll(/<link\b[^>]*rel="alternate"[^>]*type="application\/(?:rss|atom)\+xml"[^>]*href="([^"]*)"/g)) add(m[1], route, 'feed link');
    for (const m of doc.matchAll(/<meta[^>]*property="og:url"[^>]*content="([^"]*)"/g)) add(m[1], route, 'og:url');
    for (const m of doc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      for (const u of m[1].matchAll(/"(?:url|item|@id)":\s*"(https:\/\/wojciech\.io[^"#]*)/g)) add(u[1], route, 'JSON-LD');
    }
  }
  for (const file of [...files].filter((f) => /sitemap.*\.xml$/.test(f))) {
    for (const m of readFileSync(join(DIST, file), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) add(m[1], file, 'sitemap');
  }
  for (const file of [...files].filter((f) => /(^|\/)(rss|feed[^/]*)\.xml$/.test(f))) {
    for (const m of readFileSync(join(DIST, file), 'utf8').matchAll(/<(?:link|guid)[^>]*>(https:\/\/wojciech\.io[^<]*)<\/(?:link|guid)>/g)) add(m[1], file, 'feed');
  }
  for (const name of ['llms.txt', 'llms-full.txt', 'humans.txt', 'robots.txt']) {
    if (!existsSync(join(DIST, name))) continue;
    for (const m of readFileSync(join(DIST, name), 'utf8').matchAll(/https:\/\/wojciech\.io[^\s)\]>"']*/g)) add(m[0].replace(/[.,;:]+$/, ''), name, 'text');
  }
  return out;
}

/** References that are not pages of this site: assets the bundler owns, the search index, the edge's own paths. */
const isInfrastructure = (url: string) => /^(https:\/\/wojciech\.io)?\/(_astro|search|cdn-cgi)\//.test(url);

beforeAll(() => {
  requireDist();
  const all = walk(DIST);
  files = new Set(all.map((f) => `/${rel(f)}`));
  pages = new Map();
  for (const file of all) {
    const r = rel(file);
    if (r.endsWith('index.html')) pages.set(`/${r.replace(/index\.html$/, '')}`, file);
    else if (r.endsWith('.html') && r !== '404.html') pages.set(`/${r.replace(/\.html$/, '/')}`, file);
  }
  rules = parseRedirects(readFileSync(join(DIST, '_redirects'), 'utf8'));
  refs = collect();
});

const sampleOf = (items: string[]) => (items.length > 25 ? [...items.slice(0, 25), `... and ${items.length - 25} more`] : items);

describe('addresses the built site names for itself', () => {
  it('reads a real build', () => {
    expect(pages.size).toBeGreaterThan(500);
    expect(refs.size).toBeGreaterThan(1000);
    expect(rules.length).toBeGreaterThan(100);
  });

  it('never points at an address that is a 404', () => {
    const bad: string[] = [];
    for (const [url, from] of refs) {
      if (isInfrastructure(url)) continue;
      const r = resolve(url);
      if (r.status === 404) bad.push(`${url}  (${from[0]}${from.length > 1 ? `, +${from.length - 1}` : ''})`);
    }
    expect(sampleOf(bad)).toEqual([]);
  });

  it('never points at an address that needs a redirect to reach its page', () => {
    // A redirect is a hop for every visitor and for every crawler. The fix is the address in the link, not the rule.
    const bad: string[] = [];
    for (const [url, from] of refs) {
      if (isInfrastructure(url)) continue;
      const r = resolve(url);
      if (r.status !== 'external' && r.chain.length) bad.push(`${url} => ${[...r.chain, r.final].join(' -> ')}  (${from[0]}${from.length > 1 ? `, +${from.length - 1}` : ''})`);
    }
    expect(sampleOf(bad)).toEqual([]);
  });
});

describe('dist/_redirects', () => {
  it('sends every same-site destination to a real page in one step', () => {
    const bad: string[] = [];
    for (const rule of rules) {
      if (/^https?:\/\//.test(rule.to) && !rule.to.startsWith(SITE)) continue;
      const to = rule.to.replace(':splat', '');
      if (/:[A-Za-z_]/.test(to)) continue;
      const r = resolve(to);
      if (r.status === 404) bad.push(`line ${rule.line}: ${rule.from} -> ${rule.to} is a 404`);
      else if (r.status !== 'external' && r.chain.length) bad.push(`line ${rule.line}: ${rule.from} -> ${rule.to} goes on to ${[...r.chain, r.final].join(' -> ')}`);
    }
    expect(sampleOf(bad)).toEqual([]);
  });

  it('shadows no page: a rule beats a page at the same address, so the page would be unreachable', () => {
    const bad: string[] = [];
    for (const route of [...pages.keys(), ...files]) {
      const hit = matchRedirect(rules, route);
      // The static preview under /revolution/ is covered by rules on purpose (src/lib/mountRoot.ts).
      if (hit && !hit.rule.from.startsWith('/revolution/') && !route.startsWith('/revolution/')) bad.push(`${route} is shadowed by line ${hit.rule.line}: ${hit.rule.from} -> ${hit.rule.to}`);
    }
    expect(sampleOf(bad)).toEqual([]);
  });
});

describe('the Search Console 404s of 2026-12-20', () => {
  const expectOneHop = (from: string, to: string) => {
    const r = resolve(from);
    expect(r, from).toMatchObject({ status: 200, final: to });
    expect(r.chain, from).toEqual([from]);
    expect(matchRedirect(rules, from)?.status, from).toBe(301);
  };

  it.each([
    ['/jp/insights/ai-production-stack/', '/insights/ai-production-stack/'],
    ['/jp/insights/ai-production-stack', '/insights/ai-production-stack/'],
    ['/claude-code-vs-clay', '/insights/claude-code-vs-clay/'],
    ['/claude-code-vs-clay/', '/insights/claude-code-vs-clay/'],
    ['/dk/insights/b2b-crm-revenue-operations-system-guide/', '/insights/b2b-crm-revenue-operations-system-guide/'],
    ['/pl/solutions/crm-is-a-mess/', '/solutions/crm-is-a-mess/'],
  ])('%s is one permanent redirect to %s', (from, to) => expectOneHop(from, to));

  it('sends every language prefix of the English-only problem pages to the page itself', () => {
    // There is no /pl/solutions/ tree and no other language has one: the pages exist in English only.
    const slugs = [...pages.keys()].filter((r) => /^\/solutions\/[^/]+\/$/.test(r)).map((r) => r.split('/')[2]);
    expect(slugs.length).toBeGreaterThan(3);
    for (const locale of ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar']) {
      expectOneHop(`/${locale}/solutions/`, '/solutions/');
      for (const slug of slugs) expectOneHop(`/${locale}/solutions/${slug}/`, `/solutions/${slug}/`);
    }
  });

  it('keeps the retired draft a 404, not a redirect to the home page', () => {
    expect(resolve('/insights/component-showcase/')).toMatchObject({ status: 404, chain: [] });
  });
});

describe('redirect files of the other hosts', () => {
  const FILES = ['subdomains/academy/_redirects', 'subdomains/notch/_redirects', 'apps/subscribe/public/_redirects', 'apps/app/public/_redirects'];

  it('point only at pages this build has, each reached in one step', () => {
    const bad: string[] = [];
    const seenDead = new Set<string>();
    for (const file of FILES) {
      const { fixed } = externalTargets(parseRedirects(readFileSync(file, 'utf8')));
      for (const { url, rule } of fixed) {
        if (new URL(url).hostname !== 'wojciech.io') continue;
        const { pathname } = new URL(url);
        const r = resolve(pathname);
        if (pathname in KNOWN_DEAD_TARGETS) {
          seenDead.add(pathname);
          if (r.status !== 404) bad.push(`${file}:${rule.line} ${url} is back (${r.status}); remove it from KNOWN_DEAD_TARGETS`);
          continue;
        }
        if (r.status === 404) bad.push(`${file}:${rule.line} ${rule.from} -> ${url} is a 404`);
        else if (r.chain.length) bad.push(`${file}:${rule.line} ${rule.from} -> ${url} goes on to ${[...r.chain, r.final].join(' -> ')}`);
      }
    }
    for (const path of Object.keys(KNOWN_DEAD_TARGETS)) if (!seenDead.has(path)) bad.push(`${path} is in KNOWN_DEAD_TARGETS but no redirect file points at it any more; remove it`);
    expect(bad).toEqual([]);
  });
});
