#!/usr/bin/env node
/**
 * check-sources.mjs — re-read the external claims articles rest on.
 *
 * Usage:
 *   node scripts/check-sources.mjs            # markdown report on stdout
 *   node scripts/check-sources.mjs --json     # machine-readable
 *
 * A comparison post is true the day it ships and quietly stops being true when
 * the other side edits their docs, renames a model, or changes a price. No
 * commit here marks that moment, so nothing in CI can catch it. This walks the
 * `sources:` frontmatter, fetches each URL, and reports where a quoted
 * fragment has stopped appearing at its source.
 *
 * Exit code is always 0. The weekly workflow turns the report into an issue;
 * a third party editing their own page is not a reason to fail a build.
 *
 * Quotes are compared after whitespace normalization, because a fragment
 * wrapped across three lines in the article is one line at the source. That is
 * the same normalization step that has caught real misquotes by hand: a plain
 * substring match on raw text misses them and reports a false failure.
 *
 * A quote about a figure the source keeps re-measuring (a benchmark score, a
 * launch price) should pin the archived copy of the page from the day it was
 * read, `https://web.archive.org/web/<timestamp>id_/<url>`. The live page is
 * right to move on, and a quote pinned to it can only ever drift.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as yamlLoad } from 'js-yaml';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src/content/insights');
const TIMEOUT_MS = 20_000;
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

/**
 * Collapse every run of whitespace so line wrapping cannot cause a false miss.
 *
 * Space next to punctuation goes too. Tags are replaced by a space, so a
 * sentence whose last words are a link reads "Claude Opus 5.5 ." after
 * extraction while the page, and the quote, say "Claude Opus 5.5.".
 */
export const normalize = (s) =>
  s
    .replace(/ /g, ' ')
    // Curly quotes and dashes differ between a source's CMS and a hand-copied
    // fragment far more often than the words do.
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/ (?=[.,;:!?)\]])/g, '')
    .replace(/(?<=[([]) /g, '')
    .trim()
    .toLowerCase();

const NAMED_ENTITIES = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

/**
 * One pass, so nothing is decoded twice. A chain of sequential replaces turns
 * `&amp;lt;` into `&lt;` and then into `<`, inventing markup the page never
 * contained. Here each entity is matched once and its replacement is never
 * rescanned, and an entity that is not recognised is left exactly as it was.
 */
const decodeEntities = (s) =>
  s.replace(/&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi, (whole, body) => {
    if (body[0] === '#') {
      const code =
        body[1] === 'x' || body[1] === 'X'
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10);
      if (!Number.isInteger(code) || code < 1 || code > 0x10ffff) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    const named = NAMED_ENTITIES[body.toLowerCase()];
    return named === undefined ? whole : named;
  });

/**
 * Drop scripts, styles, comments and tags; keep the prose.
 *
 * The closing-tag patterns are `</name\b[^>]*>`, not `</name\s*>`. An end tag
 * may carry whitespace and attributes before the `>`, so `</script foo=bar>`
 * and `</script\t\n bar>` both close the element, and a pattern that only
 * allows whitespace misses them and leaves the entire script body in the
 * extracted text. Nothing is injected anywhere, so this is not a rendering
 * risk, but it does corrupt the search: a quote that happens to appear in a
 * page's inline JSON would be reported as still present in its prose.
 *
 * `\b` keeps `</scriptfoo>` out, which is an end tag for a different element.
 *
 * Script and style share one literal pattern with a backreference, so the
 * close must match the element that opened and the two can never drift apart
 * the way they did when they were separate lines. Building these with
 * `new RegExp` and a name argument would read as a dynamic regex to the SAST
 * gate, which blocks on it, so the alternation is spelled out here instead.
 *
 * The second pattern catches an unterminated block, which a truncated response
 * can produce, by dropping everything from the opening tag to the end.
 */
export const htmlToText = (html) =>
  decodeEntities(
    html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>/gi, ' ')
      .replace(/<(script|style)\b[^>]*>[\s\S]*$/i, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]*>/g, ' '),
  );

/**
 * Text a page holds only in its script data: a tooltip or a collapsed panel
 * that the browser renders on demand. Quotes inside JSON arrive with escaped
 * quotation marks, so those are unescaped before comparing.
 */
const scriptText = (html) =>
  [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)]
    .map((m) => m[1].replace(/\\+(["'])/g, '$1'))
    .join(' ');

/**
 * Compare one pinned quote with one fetched page.
 *
 * `script-only` is separate from `ok` on purpose: inline data can hold text no
 * reader ever sees, so a person has to look. It is separate from `drifted`
 * too, because the words have not left the page.
 */
export function judge({ status, text }, quote) {
  if (status >= 400) return { verdict: 'unreachable', detail: `HTTP ${status}` };
  if (!quote) return { verdict: 'ok', detail: 'reachable, no quote pinned' };
  const wanted = normalize(quote);
  if (normalize(htmlToText(text)).includes(wanted)) {
    return { verdict: 'ok', detail: 'quote still present' };
  }
  if (normalize(scriptText(text)).includes(wanted)) {
    return { verdict: 'script-only', detail: 'quote is in the page data, not in its visible text' };
  }
  return { verdict: 'drifted', detail: 'quote no longer found at source' };
}

async function collectFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await collectFiles(full)));
    else if (/\.mdx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

function frontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  try {
    return yamlLoad(m[1]);
  } catch {
    return null;
  }
}

async function fetchText(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': UA, 'cache-control': 'no-cache' },
    });
    const body = await res.text();
    return { status: res.status, text: body };
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch each URL once. The same page backs up to thirty quotes across the locales. */
export function oncePerUrl(fetcher) {
  const seen = new Map();
  return (url) => {
    if (!seen.has(url)) {
      seen.set(
        url,
        fetcher(url).catch((error) => ({
          error:
            error.name === 'AbortError' ? `timed out after ${TIMEOUT_MS / 1000}s` : error.message,
        })),
      );
    }
    return seen.get(url);
  };
}

/**
 * The Wayback Machine answers a quick run of requests with HTTP 429 and keeps
 * doing so for a while. Pinned readings all live there, so without a pause one
 * run reports every one of them as unreachable. Other hosts are left alone: a
 * 429 from a news site is a bot block, and waiting does not lift it.
 */
export function paceArchive(
  fetcher,
  { gap = 4_000, waits = [30_000, 60_000], sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {},
) {
  let first = true;
  // One full wait that did not help means the block outlasts this run. Later
  // pages still get one request each, but no more waiting.
  let blocked = false;
  return async (url) => {
    if (new URL(url).hostname !== 'web.archive.org') return fetcher(url);
    if (!first) await sleep(gap);
    first = false;
    let page = await fetcher(url);
    for (const wait of blocked ? [] : waits) {
      if (page.status !== 429) break;
      await sleep(wait);
      page = await fetcher(url);
    }
    blocked = page.status === 429;
    return page;
  };
}

async function check() {
  const results = [];
  const read = oncePerUrl(paceArchive(fetchText));
  for (const file of await collectFiles(CONTENT)) {
    const sources = frontmatter(await readFile(file, 'utf8'))?.sources;
    if (!Array.isArray(sources)) continue;

    for (const source of sources) {
      const page = await read(source.url);
      const { verdict, detail } = page.error
        ? { verdict: 'unreachable', detail: page.error }
        : judge(page, source.quote);
      results.push({
        file: relative(ROOT, file),
        url: source.url,
        claim: source.claim ?? null,
        checkedAt: source.checkedAt ? String(source.checkedAt).slice(0, 10) : null,
        status: page.status ?? null,
        verdict,
        detail,
      });
    }
  }
  return results;
}

export function report(results) {
  const of = (verdict) => results.filter((r) => r.verdict === verdict);
  const drifted = of('drifted');
  const scriptOnly = of('script-only');
  const unreachable = of('unreachable');
  const lines = ['### Source check', ''];

  if (results.length === 0) {
    lines.push(
      'No article declares `sources:` yet, so there was nothing to re-read.',
      '',
      'Add the field to any post that quotes somebody else, and this becomes the thing that notices when their page changes under it.',
    );
    return lines.join('\n');
  }

  lines.push(
    `Re-read ${results.length} source(s) across ${new Set(results.map((r) => r.file)).size} article(s).`,
    '',
  );

  const rows = [...drifted, ...scriptOnly, ...unreachable];
  if (rows.length === 0) {
    lines.push('Every pinned quote is still present at its source.');
    return lines.join('\n');
  }

  lines.push('| article | source | verdict | detail |', '|---|---|---|---|');
  for (const r of rows) {
    const name = r.file.replace('src/content/insights/', '');
    lines.push(`| \`${name}\` | ${r.url} | **${r.verdict}** | ${r.detail} |`);
  }
  if (drifted.length > 0) {
    lines.push(
      '',
      'A drifted quote means the page no longer contains the words the article attributes to it. Re-read the source before editing: the honest fix is sometimes to update the quote, and sometimes to note that they changed their position.',
    );
  }
  if (scriptOnly.length > 0) {
    lines.push(
      '',
      'Script-only means the words are still in the page data but not in its visible text, usually a tooltip. Open the page and look before touching the article.',
    );
  }
  if (unreachable.length > 0) {
    lines.push(
      '',
      'Unreachable is not the same as wrong. Check by hand before touching the article; a bot block or a temporary outage looks identical to a deleted page from here.',
    );
  }
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = await check();
  console.log(process.argv.includes('--json') ? JSON.stringify({ results }, null, 2) : report(results));
}
