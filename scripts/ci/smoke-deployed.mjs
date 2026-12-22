#!/usr/bin/env node
// Post-deploy smoke test for the live addresses. Runs after every production deploy (deploy.yml, job `smoke`)
// and daily (smoke-prod.yml).
//
// It follows every redirect by hand, one hop at a time, so it can say how long the chain is, where it ends and
// whether the ending is a real page. For each address it checks: status, expected redirect target, chain
// length, content type, soft 404, canonical, XML well-formedness. Uncaught JavaScript exceptions are the job of
// tests/e2e/smoke-surfaces.spec.ts, which needs a browser and runs in the same workflow.
//
// Expected redirect targets for the retired hosts are read from their `_redirects` files with the same matcher
// the preflight uses, so the expectation cannot drift from what was deployed. The four 301s from the 2026-12-20
// Search Console report are written out here on purpose: they are regression guards, not derived data.
//
//   node scripts/ci/smoke-deployed.mjs [--wait=120] [--timeout=15] [--interval=5] [--only=substring]
//
// Exit 1 when any check fails. `--wait` is how long one check may keep retrying while a deploy reaches the edge.
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { matchRedirect, parseRedirects } from './redirects.mjs';
import { request, untilOk } from './http.mjs';
import { isSoft404 } from './check-redirect-targets.mjs';

const ROOT = 'https://wojciech.io';
const MAX_HOPS = 5;

// ---------------------------------------------------------------------------------------------------------------
// helpers (exported for tests)

/**
 * Walks a redirect chain without following it automatically.
 * @param {string} url
 * @param {{ timeoutMs?: number, maxHops?: number, body?: boolean }} [options]
 * @returns {Promise<{ hops: { url: string, status: number, location: string | null }[], final: Awaited<ReturnType<typeof request>>, loop: boolean, tooLong: boolean }>}
 */
export async function followChain(url, { timeoutMs = 15000, maxHops = MAX_HOPS, body = true } = {}) {
  const seen = new Set();
  const hops = [];
  let current = url;
  for (;;) {
    if (seen.has(current)) return { hops, final: await request(current, { timeoutMs, body }), loop: true, tooLong: false };
    seen.add(current);
    const res = await request(current, { timeoutMs, body });
    const redirects = res.status >= 300 && res.status < 400 && res.location;
    if (!redirects) return { hops, final: res, loop: false, tooLong: false };
    hops.push({ url: current, status: res.status, location: new URL(res.location, current).href });
    if (hops.length > maxHops) return { hops, final: res, loop: false, tooLong: true };
    current = new URL(res.location, current).href;
  }
}

/** @param {string} html */
export function canonicalOf(html) {
  const tag = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i.exec(html)?.[0];
  return tag ? (/\bhref=["']([^"']+)["']/i.exec(tag)?.[1] ?? null) : null;
}

/**
 * Well-formedness only: balanced and correctly nested elements, quoted attributes, one root, no stray `<` or
 * `&`. Not a schema check, and no dependency. Returns the root element name, or throws with the reason.
 * @param {string} xml
 */
export function rootOfWellFormedXml(xml) {
  const text = xml.replace(/^\uFEFF/, '');
  const stack = [];
  let root = null;
  let rootClosed = false;
  // Comments, processing instructions and the doctype are tokens of their own, not stripped beforehand: a
  // replace() that removes them can leave a fragment of one behind, and an unterminated one is an error here.
  const token = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!\[CDATA\[[\s\S]*?\]\]>|<\/([A-Za-z_][\w:.-]*)\s*>|<([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|[^<]+|</g;
  let m;
  while ((m = token.exec(text))) {
    const [all, closing, opening, , selfClose] = m;
    if (all.startsWith('<!--') || all.startsWith('<?') || all.startsWith('<!DOCTYPE')) {
      continue;
    } else if (all.startsWith('<![CDATA[')) {
      if (!stack.length) throw new Error('CDATA outside the root element');
    } else if (closing) {
      const open = stack.pop();
      if (open !== closing) throw new Error(`</${closing}> closes <${open ?? 'nothing'}>`);
      if (!stack.length) rootClosed = true;
    } else if (opening) {
      if (rootClosed) throw new Error('more than one root element');
      if (!stack.length) root = opening;
      if (!selfClose) stack.push(opening);
      else if (!stack.length) rootClosed = true;
    } else if (all === '<') {
      throw new Error('a "<" that starts no tag');
    } else if (/&(?!(?:#\d+|#x[\da-fA-F]+|amp|lt|gt|quot|apos);)/.test(all)) {
      throw new Error(`an unescaped "&" near "${all.trim().slice(0, 40)}"`);
    } else if (!stack.length && all.trim()) {
      throw new Error('text outside the root element');
    }
  }
  if (stack.length) throw new Error(`<${stack.at(-1)}> is never closed`);
  if (!root) throw new Error('no root element');
  return root;
}

/** What sits between `<tag>` and `</tag>`: the text, trimmed, with a CDATA wrapper taken off and `&amp;` read back. */
const textOf = (raw) => {
  let text = raw.trim();
  if (text.startsWith('<![CDATA[') && text.endsWith(']]>')) text = text.slice('<![CDATA['.length, -']]>'.length).trim();
  return text.replaceAll('&amp;', '&');
};

/** Every `<tag>...</tag>` in a document, in order, found with indexOf so the tag name is never made into a pattern. @param {string} xml @param {string} tag */
export const valuesOf = (xml, tag) => {
  const open = `<${tag}>`;
  const close = `</${tag}>`;
  /** @type {string[]} */
  const values = [];
  for (let from = 0; ; ) {
    const start = xml.indexOf(open, from);
    if (start === -1) return values;
    const end = xml.indexOf(close, start + open.length);
    if (end === -1) return values;
    values.push(textOf(xml.slice(start + open.length, end)));
    from = end + close.length;
  }
};

/** Every n-th item, so a sample covers the whole list and is the same on every run. */
export const sample = (items, count) => {
  if (items.length <= count) return items;
  const step = items.length / count;
  return Array.from({ length: count }, (_, i) => items[Math.floor(i * step)]);
};

// ---------------------------------------------------------------------------------------------------------------
// the checks

/** @typedef {{ ok: boolean, detail: string }} Verdict */

/** Says when the zone's own guard answered instead of the site, so a WAF block is not read as a broken page. */
const guard = (res) => {
  const bot = res.headers?.get('x-wojciech-bot-guard');
  const challenge = res.headers?.get('cf-mitigated');
  return bot ? ` (blocked by the bot guard: ${bot})` : challenge ? ` (Cloudflare ${challenge})` : '';
};

const fail = (detail) => ({ ok: false, detail });
const pass = (detail) => ({ ok: true, detail });

/** A page the visitor can read: 200, HTML, not a soft 404, and a canonical that says where it lives. */
function judgePage(final, { canonical, chainLength, expectedChain = 0 }) {
  if (final.error) return fail(final.error);
  if (chainLength !== expectedChain) return fail(`${chainLength} redirect(s), expected ${expectedChain}`);
  if (final.status !== 200) return fail(`HTTP ${final.status} at ${final.url}${guard(final)}`);
  if (!final.contentType.includes('html')) return fail(`content-type ${final.contentType || 'missing'}, expected HTML`);
  if (isSoft404(final.text)) return fail(`soft 404 at ${final.url}`);
  if (canonical) {
    const found = canonicalOf(final.text);
    if (found !== canonical) return fail(`canonical is ${found ?? 'missing'}, expected ${canonical}`);
  }
  return pass(`HTTP 200, ${final.contentType}${canonical ? ', canonical ok' : ''}`);
}

/**
 * @param {string} url
 * @param {{ to: string, status?: number[], canonical?: string }} expect
 * @param {{ timeoutMs: number }} opts
 */
async function expectRedirect(url, { to, status = [301, 308], canonical }, { timeoutMs }) {
  const { hops, final, loop, tooLong } = await followChain(url, { timeoutMs });
  if (loop) return fail('redirect loop');
  if (tooLong) return fail(`more than ${MAX_HOPS} redirects`);
  if (!hops.length) return fail(`no redirect, answered HTTP ${final.status || final.error}${guard(final)}`);
  if (!status.includes(hops[0].status)) return fail(`first hop is HTTP ${hops[0].status}, expected ${status.join(' or ')}`);
  if (hops[0].location !== to) return fail(`redirects to ${hops[0].location}, expected ${to}`);
  const page = judgePage(final, { canonical: canonical ?? to, chainLength: hops.length, expectedChain: 1 });
  return page.ok ? pass(`${hops[0].status} to ${to}, then ${page.detail}`) : page;
}

/** @returns {Promise<Verdict>} */
async function expectGone(url, { timeoutMs }) {
  const { hops, final } = await followChain(url, { timeoutMs });
  if (hops.length) return fail(`redirects to ${hops[0].location}, expected a plain 404`);
  if (final.status === 404 || final.status === 410) return pass(`HTTP ${final.status}`);
  return fail(`HTTP ${final.status || final.error}, expected 404 or 410 (a retired page must not answer 200)`);
}

/** Cloudflare Access sends an anonymous visitor to its own login host; anything else means the gate is open or broken. */
async function expectAccessLogin(url, { timeoutMs }) {
  const first = await request(url, { timeoutMs });
  if (first.error) return fail(first.error);
  if (first.status >= 300 && first.status < 400 && first.location) {
    const host = new URL(first.location, url).hostname;
    if (host.endsWith('.cloudflareaccess.com')) return pass(`HTTP ${first.status} to the Cloudflare Access login`);
    return fail(`redirects to ${host}, expected a *.cloudflareaccess.com login`);
  }
  if (first.status === 401) return pass('HTTP 401, closed to anonymous visitors');
  // The zone challenges non-bot traffic to the gated hosts (terraform/waf-rules.md): the gate answered, closed.
  if (first.status === 403 && first.headers?.get('cf-mitigated') === 'challenge') return pass('Cloudflare challenge, closed to anonymous visitors');
  return fail(`HTTP ${first.status}${guard(first)}, an anonymous visitor must be sent to the login`);
}

/** The Weft app answers an anonymous request with a redirect to its own login page, which must then load. */
async function expectOwnLogin(url, loginPath, { timeoutMs }) {
  const { hops, final } = await followChain(url, { timeoutMs });
  const login = new URL(loginPath, url).href;
  if (hops[0]?.location !== login) return fail(`first hop is ${hops[0]?.location ?? `HTTP ${final.status}`}, expected ${login}`);
  if (final.status !== 200 || !final.contentType.includes('html')) return fail(`login page answers HTTP ${final.status} ${final.contentType}`);
  return pass(`${hops[0].status} to ${login}, which loads`);
}

/** @returns {Promise<Verdict>} */
async function expectXml(url, { root, minItems = 1, itemTag, timeoutMs, contentTypes = /xml/ }) {
  const { hops, final } = await followChain(url, { timeoutMs });
  if (final.error) return fail(final.error);
  if (hops.length) return fail(`${hops.length} redirect(s) before the file`);
  if (final.status !== 200) return fail(`HTTP ${final.status}${guard(final)}`);
  if (!contentTypes.test(final.contentType)) return fail(`content-type ${final.contentType || 'missing'}`);
  let found;
  try {
    found = rootOfWellFormedXml(final.text);
  } catch (error) {
    return fail(`not well-formed XML: ${error instanceof Error ? error.message : error}`);
  }
  if (found !== root) return fail(`root element <${found}>, expected <${root}>`);
  const count = itemTag ? valuesOf(final.text, itemTag).length : minItems;
  if (count < minItems) return fail(`${count} <${itemTag}> entries, expected at least ${minItems}`);
  return pass(`well-formed <${found}>${itemTag ? `, ${count} <${itemTag}>` : ''}`);
}

/** The sitemap index lists child sitemaps: each must be well-formed XML, and a spread of their pages must be real pages. */
async function expectSitemap(url, { timeoutMs }) {
  const index = await expectXml(url, { root: 'sitemapindex', itemTag: 'loc', timeoutMs });
  if (!index.ok) return index;
  const { final } = await followChain(url, { timeoutMs });
  const children = valuesOf(final.text, 'loc');
  const pages = [];
  for (const child of children) {
    const verdict = await expectXml(child, { root: 'urlset', itemTag: 'loc', timeoutMs });
    if (!verdict.ok) return fail(`${child}: ${verdict.detail}`);
    const body = (await request(child, { timeoutMs, body: true, maxBytes: 20_000_000 })).text;
    pages.push(...valuesOf(body, 'loc'));
  }
  for (const page of sample(pages, 25)) {
    const walked = await followChain(page, { timeoutMs });
    const verdict = judgePage(walked.final, { chainLength: walked.hops.length });
    if (!verdict.ok) return fail(`listed page ${page}: ${verdict.detail}`);
  }
  return pass(`${children.length} child sitemap(s), ${pages.length} pages, 25 sampled pages are real`);
}

/** The feed must be well-formed RSS and link to pages that exist, without a redirect in between. */
async function expectRss(url, { timeoutMs }) {
  const feed = await expectXml(url, { root: 'rss', itemTag: 'item', minItems: 3, timeoutMs });
  if (!feed.ok) return feed;
  const { final } = await followChain(url, { timeoutMs });
  const links = valuesOf(final.text.split('<item>').slice(1).join('<item>'), 'link');
  for (const link of sample(links, 5)) {
    const walked = await followChain(link, { timeoutMs });
    const verdict = judgePage(walked.final, { chainLength: walked.hops.length });
    if (!verdict.ok) return fail(`feed item ${link}: ${verdict.detail}`);
  }
  return pass(`${feed.detail}; 5 sampled items are real pages`);
}

/** Reads the `/` rule of a retired host's own `_redirects` file: that is where visitors are meant to end up. */
function destinationOfHost(file) {
  const rule = matchRedirect(parseRedirects(readFileSync(file, 'utf8')), '/');
  if (!rule) throw new Error(`${file} has no rule for /`);
  return rule.to;
}

/**
 * @param {{ timeoutMs: number }} opts
 * @returns {{ name: string, url: string, run: () => Promise<Verdict> }[]}
 */
export function buildChecks({ timeoutMs }) {
  const o = { timeoutMs };
  const page = (path, extra = {}) => ({
    name: `${path} is a page`,
    url: ROOT + path,
    run: async () => {
      const { hops, final } = await followChain(ROOT + path, o);
      return judgePage(final, { canonical: ROOT + path, chainLength: hops.length, ...extra });
    },
  });
  const moved = (from, to, name) => ({ name: name ?? `${from} redirects`, url: from, run: () => expectRedirect(from, { to }, o) });

  return [
    page('/'),
    moved('https://www.wojciech.io/', `${ROOT}/`, 'www sends visitors to the root'),
    moved('https://academy.wojciech.io/', destinationOfHost('subdomains/academy/_redirects'), 'academy is retired and redirects'),
    moved('https://notch.wojciech.io/', destinationOfHost('subdomains/notch/_redirects'), 'notch is retired and redirects'),
    moved('https://subscribe.wojciech.io/', destinationOfHost('apps/subscribe/public/_redirects'), 'subscribe redirects to the newsletter page'),
    { name: 'app is behind the Cloudflare Access login', url: 'https://app.wojciech.io/', run: () => expectAccessLogin('https://app.wojciech.io/', o) },
    { name: 'gh redirects to its own login', url: 'https://gh.wojciech.io/', run: () => expectOwnLogin('https://gh.wojciech.io/', '/login', o) },
    page('/apps/lekto/'),
    page('/apps/notchcue/'),
    page('/models/'),
    { name: 'rss.xml is a real feed', url: `${ROOT}/rss.xml`, run: () => expectRss(`${ROOT}/rss.xml`, o) },
    { name: 'sitemap-index.xml is valid and lists real pages', url: `${ROOT}/sitemap-index.xml`, run: () => expectSitemap(`${ROOT}/sitemap-index.xml`, o) },
    // Search Console 404 report of 2026-12-20. Each of these was a 404 and must stay a single permanent redirect.
    moved(`${ROOT}/jp/insights/ai-production-stack/`, `${ROOT}/insights/ai-production-stack/`),
    moved(`${ROOT}/claude-code-vs-clay`, `${ROOT}/insights/claude-code-vs-clay/`),
    moved(`${ROOT}/dk/insights/b2b-crm-revenue-operations-system-guide/`, `${ROOT}/insights/b2b-crm-revenue-operations-system-guide/`),
    // This one is a page of its own since the problem pages were translated.
    page('/pl/solutions/crm-is-a-mess/'),
    // A retired draft. It must not come back to life as a 200 or a redirect to the home page.
    { name: '/insights/component-showcase/ stays a 404', url: `${ROOT}/insights/component-showcase/`, run: () => expectGone(`${ROOT}/insights/component-showcase/`, o) },
  ];
}

// ---------------------------------------------------------------------------------------------------------------
// runner

export async function main(argv, { log = console.log } = {}) {
  const opt = (name, fallback) => argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
  const waitMs = Number(opt('wait', '0')) * 1000;
  const timeoutMs = Number(opt('timeout', '15')) * 1000;
  const intervalMs = Number(opt('interval', '5')) * 1000;
  const only = opt('only', '');

  const checks = buildChecks({ timeoutMs }).filter((c) => !only || c.url.includes(only) || c.name.includes(only));
  const rows = [];
  let failed = 0;
  for (const check of checks) {
    const result = await untilOk(() => check.run(), { budgetMs: waitMs, intervalMs });
    if (!result.ok) failed += 1;
    rows.push({ ...check, ...result });
    log(`${result.ok ? 'ok  ' : '::error::FAIL'} ${check.url}  ${check.name}: ${result.detail}${result.attempts > 1 ? ` (${result.attempts} attempts)` : ''}`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const table = ['### Deployed addresses', '', '| Address | Check | Result |', '|---|---|---|', ...rows.map((r) => `| ${r.url} | ${r.name} | ${r.ok ? 'ok' : '**FAIL**'}: ${r.detail} |`), ''];
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table.join('\n')}\n`);
  }
  log(failed ? `::error::${failed} of ${checks.length} checks failed` : `all ${checks.length} checks passed`);
  return failed ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
