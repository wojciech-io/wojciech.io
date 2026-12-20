import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { externalTargets, matchRedirect, parseRedirects } from '../../scripts/ci/redirects.mjs';
import { planDeploy } from '../../scripts/ci/deploy-plan.mjs';
import { untilOk } from '../../scripts/ci/http.mjs';
import { isSoft404, main as preflight, probeTarget } from '../../scripts/ci/check-redirect-targets.mjs';
import { buildChecks, canonicalOf, followChain, rootOfWellFormedXml, sample, valuesOf } from '../../scripts/ci/smoke-deployed.mjs';

// The deploy scripts decide whether production is allowed to change. They are tested against a real local
// server, not against mocks of fetch: the incident of 2026-12-20 was an HTTP answer, so the test is one too.

const NOT_FOUND = '<!doctype html><title>Page not found · wojciech.io</title><h1>This page is gone</h1>';
const PAGE = (extra = '') => `<!doctype html><title>Lekto</title><link rel="canonical" href="https://wojciech.io/apps/lekto/"><h1>Lekto</h1>${extra}`;

let server: Server;
let base: string;
/** Counts requests per path, so a route can start answering only after a number of tries (a deploy reaching the edge). */
const hits = new Map<string, number>();

beforeAll(async () => {
  server = createServer((req, res) => {
    const path = (req.url ?? '/').split('?')[0];
    hits.set(path, (hits.get(path) ?? 0) + 1);
    const html = (status: number, body: string) => {
      res.writeHead(status, { 'content-type': 'text/html; charset=utf-8' });
      res.end(body);
    };
    const to = (status: number, location: string) => {
      res.writeHead(status, { location });
      res.end();
    };
    if (path === '/up/') return html(200, PAGE());
    if (path === '/down/') return html(404, NOT_FOUND);
    if (path === '/soft/') return html(200, NOT_FOUND);
    if (path === '/boom/') return html(500, 'error');
    if (path === '/hop') return to(301, '/up/');
    if (path === '/two') return to(301, '/hop');
    if (path === '/loop-a') return to(301, '/loop-b');
    if (path === '/loop-b') return to(301, '/loop-a');
    if (path === '/late/') return hits.get(path)! >= 3 ? html(200, PAGE()) : html(404, NOT_FOUND);
    if (path === '/slow/') return void setTimeout(() => html(200, PAGE()), 2000);
    html(404, NOT_FOUND);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

function redirectsFile(text: string) {
  const file = join(mkdtempSync(join(tmpdir(), 'redirects-')), '_redirects');
  writeFileSync(file, text);
  return file;
}

describe('_redirects reader', () => {
  const rules = parseRedirects(`
# comment
/a            /b/        301
/a/           /b/        301
/blog/*       /insights/:splat  301
/:lang/legacy /home/     308
/open         /target
/*            https://example.com/catch-all/  301
`);

  it('reads rules, comments and the default status', () => {
    expect(rules).toHaveLength(6);
    expect(rules[0]).toMatchObject({ from: '/a', to: '/b/', status: 301, dynamic: false });
    expect(rules[4].status).toBe(302);
    expect(rules[1].dynamic).toBe(false);
    expect(rules[2].dynamic).toBe(true);
  });

  it('matches like Cloudflare: first rule wins, splat and placeholder fill in', () => {
    expect(matchRedirect(rules, '/a')?.to).toBe('/b/');
    expect(matchRedirect(rules, '/blog/post/')?.to).toBe('/insights/post/');
    expect(matchRedirect(rules, '/de/legacy')?.status).toBe(308);
    expect(matchRedirect(rules, '/anything/else')?.to).toBe('https://example.com/catch-all/');
    expect(matchRedirect(rules.slice(0, 5), '/anything/else')).toBeNull();
  });

  it('treats a missing trailing slash as a different address, as Cloudflare does', () => {
    expect(matchRedirect(parseRedirects('/a /b/ 301'), '/a/')).toBeNull();
  });

  describe('the pattern matcher', () => {
    const go = (pattern: string, path: string, to = '/to/') => matchRedirect(parseRedirects(`${pattern} ${to} 301`), path)?.to ?? null;

    it('compares fixed text exactly, and a dot is only a dot', () => {
      expect(go('/a.b', '/a.b')).toBe('/to/');
      expect(go('/a.b', '/axb')).toBeNull();
      expect(go('/a(b)', '/a(b)')).toBe('/to/');
      expect(go('/a+b', '/aab')).toBeNull();
      expect(go('/a?b', '/ab')).toBeNull();
      expect(go('/a', '/a/b')).toBeNull();
      expect(go('/a', '/')).toBeNull();
    });

    it('lets a splat take any run, slashes and nothing included, and passes it on as :splat', () => {
      expect(go('/a/*', '/a/b/c/', '/x/:splat')).toBe('/x/b/c/');
      expect(go('/a/*', '/a/', '/x/:splat')).toBe('/x/');
      expect(go('/a/*', '/a', '/x/:splat')).toBeNull();
      expect(go('/*', '/', '/x:splat')).toBe('/x'); // an empty splat is allowed
      expect(go('/*.html', '/p/q.html', '/x/:splat')).toBe('/x/p/q');
      expect(go('/a*c', '/abbbc', '/x/:splat')).toBe('/x/bbb');
    });

    it('lets a placeholder take one segment and fill it in by name', () => {
      expect(go('/:lang/b', '/pl/b', '/x/:lang/')).toBe('/x/pl/');
      expect(go('/:lang/b', '/pl/q/b', '/x/:lang/')).toBeNull();
      expect(go('/:lang/b', '//b', '/x/:lang/')).toBeNull();
      expect(go('/:lang/:slug', '/pl/post', '/:slug/:lang')).toBe('/post/pl');
      expect(go('/:a-:b', '/x-y', '/:b-:a')).toBe('/y-x');
    });

    it('stays fast on a long path with several wildcards', () => {
      const path = `/${'ab/'.repeat(200)}end`;
      const started = Date.now();
      expect(go('/*/b/*/c', path)).toBeNull();
      expect(go('/:a/:b/*/end', path, '/:a')).toBe('/ab');
      expect(Date.now() - started).toBeLessThan(2000);
    });

    it('does not turn the text of a rule into code', () => {
      const source = readFileSync('scripts/ci/redirects.mjs', 'utf8') + readFileSync('scripts/ci/smoke-deployed.mjs', 'utf8');
      expect(source).not.toMatch(/new RegExp|RegExp\(/);
      expect(() => matchRedirect(parseRedirects('/(?<x>a)\\1[ /to/ 301'), '/anything')).not.toThrow();
    });
  });

  it('lists fixed absolute destinations apart from request-dependent ones', () => {
    const { fixed, dynamic } = externalTargets(
      parseRedirects('/x https://wojciech.io/now/ 301\n/y/* https://wojciech.io/:splat 301\n/z /local/ 301\n/p https://host.example:8443/ok/ 301'),
    );
    expect(fixed.map((t: { url: string }) => t.url)).toEqual(['https://wojciech.io/now/', 'https://host.example:8443/ok/']);
    expect(dynamic).toHaveLength(1);
  });
});

describe('soft 404 detection', () => {
  it('reads the title and the heading of the error page of this site', () => {
    expect(isSoft404(NOT_FOUND)).toBe(true);
    expect(isSoft404('<title>404</title>')).toBe(true);
    expect(isSoft404('<title>Notch</title><h1>Not found yet? <em>Try again</em></h1>')).toBe(true);
    expect(isSoft404(PAGE())).toBe(false);
    expect(isSoft404('<title>Foundation</title><h1>Notable results</h1>')).toBe(false);
  });
});

describe('probeTarget', () => {
  it('accepts a page that answers 200', async () => {
    expect(await probeTarget(`${base}/up/`)).toMatchObject({ ok: true, level: 'ok', status: 200 });
  });

  it.each([
    ['a 404', '/down/', /HTTP 404/],
    ['a 500', '/boom/', /HTTP 500/],
    ['a 200 that is really a 404', '/soft/', /soft 404/],
    ['a redirect loop', '/loop-a', /more than 5 redirects/],
  ])('refuses %s', async (_label, path, detail) => {
    const result = await probeTarget(`${base}${path}`);
    expect(result.ok).toBe(false);
    expect(result.detail).toMatch(detail);
  });

  it('accepts a target behind a redirect but reports the chain', async () => {
    expect(await probeTarget(`${base}/two`)).toMatchObject({ ok: true, level: 'chain' });
  });

  it('gives up on a server that does not answer in time', async () => {
    const result = await probeTarget(`${base}/slow/`, { timeoutMs: 300 });
    expect(result).toMatchObject({ ok: false });
    expect(result.detail).toMatch(/timeout/);
  });
});

describe('untilOk', () => {
  it('stops at the first success and at the end of the budget, not before and not after', async () => {
    let now = 0;
    let calls = 0;
    const sleepFn = async (ms: number) => void (now += ms);
    const ok = await untilOk(async () => ({ ok: ++calls === 3 }), { budgetMs: 100, intervalMs: 10, sleepFn, now: () => now });
    expect(ok).toMatchObject({ ok: true, attempts: 3 });
    calls = 0;
    now = 0;
    const never = await untilOk(async () => ({ ok: false, calls: ++calls }), { budgetMs: 35, intervalMs: 10, sleepFn, now: () => now });
    expect(never.ok).toBe(false);
    expect(never.attempts).toBeLessThanOrEqual(5);
    expect(now).toBeLessThanOrEqual(35);
  });
});

describe('redirect preflight (the 2026-12-20 incident)', () => {
  const run = (file: string, ...flags: string[]) => {
    const lines: string[] = [];
    return preflight([file, '--timeout=2', '--interval=0.05', ...flags], { log: (l: string) => lines.push(l) }).then((code: number) => ({ code, out: lines.join('\n') }));
  };

  it('blocks the deploy while the page the redirect points at does not exist', async () => {
    const file = redirectsFile(`/* ${base}/down/ 301\n`);
    const { code, out } = await run(file);
    expect(code).toBe(1);
    expect(out).toMatch(/DOWN.*HTTP 404/);
    expect(out).toMatch(/redirects were not published/);
  });

  it('lets the deploy through once the target is up', async () => {
    const file = redirectsFile(`/* ${base}/up/ 301\n/now ${base}/up/ 301\n`);
    expect((await run(file)).code).toBe(0);
  });

  it('waits for a target that appears during the wait budget, and only that long', async () => {
    hits.set('/late/', 0);
    const file = redirectsFile(`/* ${base}/late/ 301\n`);
    const waited = await run(file, '--wait=5');
    expect(waited.code).toBe(0);
    expect(waited.out).toMatch(/3 attempts/);

    hits.set('/late/', -100);
    const started = Date.now();
    const gaveUp = await run(file, '--wait=1');
    expect(gaveUp.code).toBe(1);
    expect(Date.now() - started).toBeLessThan(4000);
  });

  it('reads the targets from the file, so a new rule is covered without touching the script', async () => {
    const file = redirectsFile(`/a ${base}/up/ 301\n/b ${base}/down/ 301\n`);
    const { code, out } = await run(file);
    expect(code).toBe(1);
    expect(out).toContain(`${base}/up/  up`);
    expect(out).toContain(`${base}/down/  DOWN`);
  });

  it('refuses a missing file instead of passing on nothing', async () => {
    expect((await run(join(tmpdir(), 'nope', '_redirects'))).code).toBe(1);
  });

  it('allows a named dead target, as a warning, and no other', async () => {
    const file = redirectsFile(`/timeline ${base}/down/ 301\n`);
    expect((await run(file, '--known-dead=/down/')).code).toBe(0);
    expect((await run(file, '--known-dead=/other/')).code).toBe(1);
  });

  it('can treat a redirect chain as a failure', async () => {
    const file = redirectsFile(`/cv ${base}/two 301\n`);
    expect((await run(file)).code).toBe(0);
    expect((await run(file, '--strict-chains')).code).toBe(1);
  });

  it('skips destinations that depend on the request instead of fetching a made-up address', async () => {
    const file = redirectsFile(`/blog/* ${base}/blog/:splat 301\n`);
    const { code, out } = await run(file);
    expect(code).toBe(0);
    expect(out).toMatch(/skipped, depends on the request/);
  });

  it('accepts the redirect files this repository ships, in the form they have', () => {
    for (const file of ['subdomains/academy/_redirects', 'subdomains/notch/_redirects', 'apps/subscribe/public/_redirects', 'apps/app/public/_redirects']) {
      const rules = parseRedirects(readFileSync(file, 'utf8'));
      expect(rules.length, file).toBeGreaterThan(0);
      expect(externalTargets(rules).fixed.length, file).toBeGreaterThan(0);
    }
  });
});

describe('redirect chains', () => {
  it('counts hops and reports where the chain ends', async () => {
    const { hops, final, loop } = await followChain(`${base}/two`);
    expect(hops.map((h: { status: number }) => h.status)).toEqual([301, 301]);
    expect(final.status).toBe(200);
    expect(loop).toBe(false);
  });

  it('stops on a loop', async () => {
    expect((await followChain(`${base}/loop-a`)).loop).toBe(true);
  });
});

describe('XML check', () => {
  it('accepts a feed, a sitemap and the usual escapes and CDATA', () => {
    expect(rootOfWellFormedXml('<?xml version="1.0"?><rss version="2.0"><channel><title>A &amp; B</title><item><description><![CDATA[<p>x & y</p>]]></description></item></channel></rss>')).toBe('rss');
    expect(rootOfWellFormedXml('<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://wojciech.io/</loc></url></urlset>')).toBe('urlset');
    expect(rootOfWellFormedXml('<a><b/></a>')).toBe('a');
  });

  it('skips comments, processing instructions and a doctype, whatever they contain', () => {
    expect(rootOfWellFormedXml('<?xml version="1.0"?><!-- a < b & c <x> --><a><!-- <b> --><c/></a><!-- end -->')).toBe('a');
    expect(rootOfWellFormedXml('<!DOCTYPE a SYSTEM "a.dtd"><a/>')).toBe('a');
    expect(rootOfWellFormedXml('<a><?php echo "<b>"; ?></a>')).toBe('a');
  });

  it('refuses a comment that never ends, and a comment fragment left in the text', () => {
    expect(() => rootOfWellFormedXml('<a><!-- never closed</a>')).toThrow();
    expect(() => rootOfWellFormedXml('<a><!-<!-- x -->- y</a>')).toThrow();
    expect(() => rootOfWellFormedXml('<a><b></a><!-- </b> -->')).toThrow();
  });

  it.each([
    ['an element that is never closed', '<rss><channel></rss>'],
    ['a closing tag that does not match', '<a><b></a></b>'],
    ['an unescaped ampersand', '<a>Tom & Jerry</a>'],
    ['two roots', '<a></a><b></b>'],
    ['an attribute without quotes', '<a href=x></a>'],
    ['an HTML error page', '<!doctype html><html><body><p>oops<br></body></html>'],
    ['nothing', ''],
  ])('refuses %s', (_label, xml) => {
    expect(() => rootOfWellFormedXml(xml)).toThrow();
  });

  it('reads values and samples a list evenly', () => {
    expect(valuesOf('<loc>a</loc><loc> b&amp;c </loc>', 'loc')).toEqual(['a', 'b&c']);
    expect(valuesOf('<loc><![CDATA[ https://x/?a=1&b=2 ]]></loc>', 'loc')).toEqual(['https://x/?a=1&b=2']);
    expect(valuesOf('<locx>no</locx><loc>\n  yes\n</loc><loc></loc>', 'loc')).toEqual(['yes', '']);
    expect(valuesOf('<loc>never closed', 'loc')).toEqual([]);
    expect(valuesOf('<a><b/></a>', 'loc')).toEqual([]);
    expect(valuesOf('<item><link>a</link></item><item><link>b</link></item>', 'link')).toEqual(['a', 'b']);
    expect(valuesOf('<x.y>1</x.y><xzy>2</xzy>', 'x.y')).toEqual(['1']);
    expect(sample([1, 2, 3], 5)).toEqual([1, 2, 3]);
    expect(sample(Array.from({ length: 100 }, (_, i) => i), 4)).toEqual([0, 25, 50, 75]);
  });

  it('reads the canonical link whatever the attribute order', () => {
    expect(canonicalOf('<link rel="canonical" href="https://wojciech.io/x/">')).toBe('https://wojciech.io/x/');
    expect(canonicalOf('<link href="https://wojciech.io/y/" rel="canonical">')).toBe('https://wojciech.io/y/');
    expect(canonicalOf('<link rel="alternate" href="https://wojciech.io/z/">')).toBeNull();
  });
});

describe('post-deploy smoke matrix', () => {
  const checks = buildChecks({ timeoutMs: 1000 });
  const addresses = checks.map((c: { url: string }) => c.url);

  it('covers the twelve addresses of the 2026-12-20 audit', () => {
    for (const url of [
      'https://wojciech.io/',
      'https://www.wojciech.io/',
      'https://academy.wojciech.io/',
      'https://notch.wojciech.io/',
      'https://subscribe.wojciech.io/',
      'https://app.wojciech.io/',
      'https://gh.wojciech.io/',
      'https://wojciech.io/apps/lekto/',
      'https://wojciech.io/apps/notchcue/',
      'https://wojciech.io/models/',
      'https://wojciech.io/rss.xml',
      'https://wojciech.io/sitemap-index.xml',
    ]) {
      expect(addresses, url).toContain(url);
    }
  });

  it('guards the four addresses that were 404 in Search Console, and the retired draft', () => {
    for (const path of ['/jp/insights/ai-production-stack/', '/claude-code-vs-clay', '/dk/insights/b2b-crm-revenue-operations-system-guide/', '/pl/solutions/crm-is-a-mess/', '/insights/component-showcase/']) {
      expect(addresses, path).toContain(`https://wojciech.io${path}`);
    }
  });

  it('takes the destination of the retired hosts from their redirect files', () => {
    const academy = matchRedirect(parseRedirects(readFileSync('subdomains/academy/_redirects', 'utf8')), '/');
    expect(academy?.to).toMatch(/^https:\/\/wojciech\.io\//);
    expect(checks.find((c: { url: string }) => c.url === 'https://academy.wojciech.io/')?.name).toMatch(/redirects/);
  });
});

describe('deploy plan (which commit ships)', () => {
  const A = 'a'.repeat(40);
  const B = 'b'.repeat(40);
  const repo = 'owner/repo';
  const plan = (api: (path: string) => unknown, over: Record<string, string> = {}) =>
    planDeploy({ event: 'workflow_run', testedSha: A, dispatchSha: 'd'.repeat(40), repo, api: async (path: string) => api(path), ...over });

  const world = (tip: string, compare: string, ci: { status: string; conclusion: string | null }[]) => (path: string) => {
    if (path.endsWith('/commits/main')) return { sha: tip };
    if (path.includes('/compare/')) return { status: compare };
    if (path.includes('/workflows/ci.yml/runs')) return { workflow_runs: ci };
    throw new Error(`unexpected request ${path}`);
  };

  it('ships exactly the commit CI tested when it is still the tip', async () => {
    expect(await plan(world(A, 'identical', []))).toMatchObject({ sha: A, proceed: true });
  });

  it('ships the tested commit, not the tip, when main has moved on and the newer commit will not deploy', async () => {
    for (const conclusion of ['failure', 'cancelled', 'timed_out']) {
      expect(await plan(world(B, 'ahead', [{ status: 'completed', conclusion }])), conclusion).toMatchObject({ sha: A, proceed: true });
    }
    expect(await plan(world(B, 'ahead', []))).toMatchObject({ sha: A, proceed: true });
  });

  it('stands down when a newer commit is passing or still running CI, since it deploys itself and includes this one', async () => {
    expect(await plan(world(B, 'ahead', [{ status: 'completed', conclusion: 'success' }]))).toMatchObject({ sha: A, proceed: false });
    expect(await plan(world(B, 'ahead', [{ status: 'in_progress', conclusion: null }]))).toMatchObject({ sha: A, proceed: false });
    expect(await plan(world(B, 'ahead', [{ status: 'queued', conclusion: null }]))).toMatchObject({ proceed: false });
  });

  it('fails instead of guessing when the tested commit is not on main any more', async () => {
    await expect(plan(world(B, 'diverged', []))).rejects.toThrow(/not an ancestor/);
    await expect(plan(world(B, 'behind', []))).rejects.toThrow(/not an ancestor/);
  });

  it('refuses a tested commit that is not a full SHA', async () => {
    await expect(plan(world(A, 'identical', []), { testedSha: 'main' })).rejects.toThrow(/full SHA/);
    await expect(plan(world(A, 'identical', []), { testedSha: '' })).rejects.toThrow(/full SHA/);
  });

  it('ships what a manual run was started on without asking GitHub anything', async () => {
    const never = () => {
      throw new Error('no request expected');
    };
    expect(await plan(never, { event: 'workflow_dispatch', testedSha: '' })).toMatchObject({ sha: 'd'.repeat(40), proceed: true });
  });
});
