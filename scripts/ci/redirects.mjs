// Reads Cloudflare Pages `_redirects` files and answers one question: where does this path go.
//
// The deploy preflight (check-redirect-targets.mjs), the post-deploy smoke test (smoke-deployed.mjs) and the
// built-link test (tests/built/link-integrity.test.ts) all need the answer, and the files are the only place it
// is written down. Nothing here keeps a second copy of an address.
//
// Cloudflare's rules, as this file implements them: the first matching rule wins; `*` matches anything
// including slashes and nothing at all; `:name` matches one path segment; the destination may use `:splat`
// and `:name`. A rule with no status is a 302. Query strings are ignored when matching.

/** @typedef {{ line: number, from: string, to: string, status: number, dynamic: boolean }} Rule */

/** @param {string} text @returns {Rule[]} */
export function parseRedirects(text) {
  /** @type {Rule[]} */
  const rules = [];
  text.split('\n').forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const [from, to, code] = line.split(/\s+/);
    if (!from || !to) return;
    rules.push({
      line: index + 1,
      from,
      to,
      status: code ? Number(code) : 302,
      dynamic: from.includes('*') || from.includes(':'),
    });
  });
  return rules;
}

/**
 * A source pattern as a list of parts: fixed text, `*` (the splat) or `:name` (one path segment). The matcher
 * below works on these parts with plain string operations and no regular expression built from the file's text, so
 * a line of a `_redirects` file is never compiled into code.
 * @typedef {{ lit: string } | { splat: true } | { name: string }} Part
 */

/** @type {Map<string, Part[]>} */
const partsCache = new Map();

/** @param {string} from @returns {Part[]} */
function partsOf(from) {
  const known = partsCache.get(from);
  if (known) return known;
  /** @type {Part[]} */
  const parts = [];
  for (const piece of from.split(/(\*|:[A-Za-z_][A-Za-z0-9_]*)/)) {
    if (piece === '') continue;
    if (piece === '*') parts.push({ splat: true });
    else if (piece.startsWith(':')) parts.push({ name: piece.slice(1) });
    else parts.push({ lit: piece });
  }
  partsCache.set(from, parts);
  return parts;
}

/**
 * Does `path` match `parts[index..]` from position `at`? `*` takes the longest run that still lets the rest match
 * (it may be empty and may cross slashes), `:name` takes one or more characters up to the next slash, and `found`
 * collects what each of them took.
 * @param {Part[]} parts @param {number} index @param {string} path @param {number} at @param {Map<string, string>} found
 */
function matchParts(parts, index, path, at, found) {
  if (index === parts.length) return at === path.length;
  const part = parts[index];
  if ('lit' in part) return path.startsWith(part.lit, at) && matchParts(parts, index + 1, path, at + part.lit.length, found);
  if ('splat' in part) {
    for (let end = path.length; end >= at; end--) {
      if (matchParts(parts, index + 1, path, end, found)) {
        found.set('splat', path.slice(at, end));
        return true;
      }
    }
    return false;
  }
  let reach = at;
  while (reach < path.length && path[reach] !== '/') reach++;
  for (let end = reach; end > at; end--) {
    if (matchParts(parts, index + 1, path, end, found)) {
      found.set(part.name, path.slice(at, end));
      return true;
    }
  }
  return false;
}

/**
 * @param {Rule[]} rules
 * @param {string} path a pathname such as `/pl/insights/`, no host and no query
 * @returns {{ rule: Rule, to: string, status: number } | null}
 */
export function matchRedirect(rules, path) {
  for (const rule of rules) {
    const found = new Map();
    if (!matchParts(partsOf(rule.from), 0, path, 0, found)) continue;
    let to = rule.to;
    for (const [name, value] of found) to = to.split(`:${name}`).join(value);
    return { rule, to, status: rule.status };
  }
  return null;
}

/**
 * Absolute destinations that name a fixed address, which is what the deploy preflight can fetch. A destination
 * with `:splat` or a placeholder depends on the request and is listed apart.
 * @param {Rule[]} rules
 * @returns {{ fixed: { url: string, rule: Rule }[], dynamic: Rule[] }}
 */
export function externalTargets(rules) {
  /** @type {{ url: string, rule: Rule }[]} */
  const fixed = [];
  /** @type {Rule[]} */
  const dynamic = [];
  for (const rule of rules) {
    if (!/^https?:\/\//i.test(rule.to)) continue;
    const path = rule.to.replace(/^https?:\/\/[^/]*/i, '');
    if (/:[A-Za-z_]|\*/.test(path)) dynamic.push(rule);
    else fixed.push({ url: rule.to, rule });
  }
  return { fixed, dynamic };
}
