#!/usr/bin/env node
// Deploy preflight: every absolute destination in the given `_redirects` files must answer 200 before those
// redirects are published.
//
// On 2026-12-20 academy.wojciech.io and notch.wojciech.io published `/* -> https://wojciech.io/apps/...`
// while the pages they point at did not exist yet (the site deploy was still running), so two live hosts sent
// visitors to a 404 for several minutes. The targets are read from the files, so the list cannot drift from
// what is deployed.
//
//   node scripts/ci/check-redirect-targets.mjs <file> [<file>...] [--wait=300] [--timeout=15]
//        [--interval=5] [--known-dead=/path[,/path]] [--strict-chains]
//
// Exit 0: every target is up (a target that is reached through a further redirect is reported, not fatal,
// unless --strict-chains). Exit 1: a target is down, or a file could not be read. A destination that depends on
// the request (`:splat`) cannot be fetched and is listed as skipped.
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { externalTargets, parseRedirects } from './redirects.mjs';
import { request, untilOk } from './http.mjs';

const MAX_HOPS = 5;

/** The error page of this site says so in its title and heading; a 200 that does is a soft 404. */
export function isSoft404(html) {
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ?? '';
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]?.replace(/<[^>]+>/g, ' ') ?? '';
  return /(^|\W)(404|page not found|not found)(\W|$)/i.test(`${title} ${h1}`);
}

/**
 * @param {string} url
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean, level: 'ok' | 'chain' | 'dead', status: number, detail: string }>}
 */
export async function probeTarget(url, { timeoutMs = 15000 } = {}) {
  let current = url;
  for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
    const res = await request(current, { timeoutMs, body: true });
    if (res.error) return { ok: false, level: 'dead', status: 0, detail: res.error };
    if (res.status >= 300 && res.status < 400 && res.location) {
      current = new URL(res.location, current).href;
      continue;
    }
    if (res.status !== 200) return { ok: false, level: 'dead', status: res.status, detail: `HTTP ${res.status}${hop ? ` after ${hop} redirect(s) at ${current}` : ''}` };
    if (res.contentType.includes('html') && isSoft404(res.text)) return { ok: false, level: 'dead', status: 200, detail: `soft 404 at ${current}` };
    return hop === 0 ? { ok: true, level: 'ok', status: 200, detail: 'HTTP 200' } : { ok: true, level: 'chain', status: 200, detail: `${hop} redirect(s), ends at ${current}` };
  }
  return { ok: false, level: 'dead', status: 0, detail: `more than ${MAX_HOPS} redirects` };
}

/**
 * @param {string[]} argv
 * @param {{ log?: (line: string) => void }} [io]
 * @returns {Promise<number>} the exit code
 */
export async function main(argv, { log = console.log } = {}) {
  const files = argv.filter((a) => !a.startsWith('--'));
  const opt = (name, fallback) => argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
  const waitMs = Number(opt('wait', '0')) * 1000;
  const timeoutMs = Number(opt('timeout', '15')) * 1000;
  const intervalMs = Number(opt('interval', '5')) * 1000;
  const knownDead = opt('known-dead', '').split(',').filter(Boolean);
  const strictChains = argv.includes('--strict-chains');
  if (!files.length) {
    log('usage: check-redirect-targets.mjs <_redirects file>... [--wait=s] [--timeout=s] [--known-dead=/path,...] [--strict-chains]');
    return 2;
  }

  /** @type {Map<string, string[]>} url -> where it is used */
  const targets = new Map();
  const skipped = [];
  for (const file of files) {
    let rules;
    try {
      rules = parseRedirects(readFileSync(file, 'utf8'));
    } catch (error) {
      log(`::error::cannot read ${file}: ${error instanceof Error ? error.message : error}`);
      return 1;
    }
    const { fixed, dynamic } = externalTargets(rules);
    for (const { url, rule } of fixed) targets.set(url, [...(targets.get(url) ?? []), `${file}:${rule.line}`]);
    for (const rule of dynamic) skipped.push(`${file}:${rule.line} ${rule.from} -> ${rule.to}`);
  }

  const rows = [];
  let failed = 0;
  for (const [url, uses] of targets) {
    const known = knownDead.includes(new URL(url).pathname);
    const result = await untilOk(() => probeTarget(url, { timeoutMs }), { budgetMs: known ? 0 : waitMs, intervalMs });
    let verdict;
    if (!result.ok && known) verdict = 'known dead (allowed, needs a decision)';
    else if (!result.ok) verdict = 'DOWN';
    else if (known) verdict = 'now up: remove it from --known-dead';
    else if (result.level === 'chain') verdict = strictChains ? 'CHAIN' : 'up, through a redirect';
    else verdict = 'up';
    if (verdict === 'DOWN' || verdict === 'CHAIN') failed += 1;
    rows.push({ url, uses, verdict, detail: result.detail, attempts: result.attempts });
    const prefix = verdict === 'DOWN' || verdict === 'CHAIN' ? '::error::' : verdict.startsWith('up') ? '' : '::warning::';
    log(`${prefix}${url}  ${verdict}  (${result.detail}; ${result.attempts} attempt${result.attempts === 1 ? '' : 's'}; ${uses.join(', ')})`);
  }
  for (const line of skipped) log(`skipped, depends on the request: ${line}`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const table = ['### Redirect targets', '', '| Target | Result | Detail | Used in |', '|---|---|---|---|', ...rows.map((r) => `| ${r.url} | ${r.verdict} | ${r.detail} | ${r.uses.join(', ')} |`), ''];
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table.join('\n')}\n`);
  }
  if (failed) log(`::error::${failed} redirect target(s) are not up. The redirects were not published.`);
  return failed ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
