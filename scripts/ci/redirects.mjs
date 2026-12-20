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

/** @param {string} from */
function sourcePattern(from) {
  let source = '';
  for (const part of from.split(/(\*|:[A-Za-z_][A-Za-z0-9_]*)/)) {
    if (part === '*') source += '(?<splat>.*)';
    else if (part.startsWith(':')) source += `(?<${part.slice(1)}>[^/]+)`;
    else source += part.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${source}$`);
}

/**
 * @param {Rule[]} rules
 * @param {string} path a pathname such as `/pl/insights/`, no host and no query
 * @returns {{ rule: Rule, to: string, status: number } | null}
 */
export function matchRedirect(rules, path) {
  for (const rule of rules) {
    const m = sourcePattern(rule.from).exec(path);
    if (!m) continue;
    let to = rule.to;
    for (const [name, value] of Object.entries(m.groups ?? {})) to = to.split(`:${name}`).join(value ?? '');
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
