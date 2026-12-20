#!/usr/bin/env node
/**
 * How often the AI crawlers read wojciech.io, day by day, from Cloudflare's zone analytics.
 *
 *   node scripts/ai-crawler-report.mjs                      14 whole UTC days, every bot below
 *   node scripts/ai-crawler-report.mjs --days 30
 *   node scripts/ai-crawler-report.mjs --bots ClaudeBot,Claude-User --paths ClaudeBot
 *   node scripts/ai-crawler-report.mjs --exclude-country ES  leave out your own test requests
 *
 * Read-only. The token is read from CLOUDFLARE_API_TOKEN, else from the local wrangler login
 * (`npx wrangler whoami` refreshes an expired one). It is never printed and never stored.
 *
 * What it counts, and why it counts that way (docs/ai-crawlers.md):
 *  - Only answers with status 200. Scanners put a crawler's name in their user agent and ask for /.env,
 *    /.git/config and /rclone.conf; they get 404 or 403 and would otherwise read as the crawler.
 *  - Requests, requests for pages (no images, scripts, JSON or the discovery files), and distinct pages.
 *    Crawlers come in bursts, so the distinct pages say more than the request count.
 *  - Cloudflare samples adaptive groups; older days come back rounded to tens. Read trends, not units.
 */
import { readFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BOTS = {
  ClaudeBot: '%ClaudeBot%',
  'Claude-User': '%Claude-User%',
  'Claude-SearchBot': '%Claude-SearchBot%',
  GPTBot: '%GPTBot%',
  'OAI-SearchBot': '%OAI-SearchBot%',
  'ChatGPT-User': '%ChatGPT-User%',
  PerplexityBot: '%PerplexityBot%',
};

const NOT_A_PAGE = /\.(webp|png|jpe?g|svg|json|js|css|woff2?|mp4|ico|avif|txt|xml|gif|webmanifest|map)$|^\/_astro\//;

/** The OAuth token out of a wrangler config file's text. Undefined when there is none. */
export function tokenFromWranglerConfig(toml) {
  return toml.match(/^oauth_token\s*=\s*"([^"]+)"/m)?.[1];
}

function findToken() {
  if (process.env.CLOUDFLARE_API_TOKEN) return process.env.CLOUDFLARE_API_TOKEN;
  const candidates = [
    join(homedir(), 'Library/Preferences/.wrangler/config/default.toml'),
    join(process.env.XDG_CONFIG_HOME ?? join(homedir(), '.config'), '.wrangler/config/default.toml'),
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      const token = tokenFromWranglerConfig(readFileSync(file, 'utf8'));
      if (token) return token;
    }
  }
  return undefined;
}

/**
 * One bot, one day, from the groups Cloudflare returned: requests, requests for pages, distinct pages.
 * `groups` is [{ count, dimensions: { clientRequestPath, clientCountryName } }], already limited to status 200.
 */
export function summarise(groups, { excludeCountry } = {}) {
  const kept = groups.filter((g) => !excludeCountry || g.dimensions.clientCountryName !== excludeCountry);
  const pages = kept.filter((g) => !NOT_A_PAGE.test(g.dimensions.clientRequestPath));
  return {
    requests: kept.reduce((n, g) => n + g.count, 0),
    pageRequests: pages.reduce((n, g) => n + g.count, 0),
    pages: new Set(pages.map((g) => g.dimensions.clientRequestPath)).size,
  };
}

const QUERY = `query($zone:String!,$from:Time!,$to:Time!,$ua:String!){viewer{zones(filter:{zoneTag:$zone}){
  httpRequestsAdaptiveGroups(limit:1000,orderBy:[count_DESC],
    filter:{datetime_geq:$from,datetime_lt:$to,userAgent_like:$ua,edgeResponseStatus:200}){
    count dimensions{clientRequestPath clientCountryName}}}}}`;

async function api(token, url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error(`Cloudflare answered ${res.status}. A wrangler login lasts an hour: run \`npx wrangler whoami\` and try again.`);
  }
  if (!res.ok) throw new Error(`Cloudflare answered ${res.status}`);
  return res.json();
}

async function dayGroups(token, zone, ua, from, to) {
  const res = await api(token, 'https://api.cloudflare.com/client/v4/graphql', {
    query: QUERY,
    variables: { zone, from: from.toISOString(), to: to.toISOString(), ua },
  });
  if (res.errors?.length) throw new Error(`GraphQL: ${res.errors[0].message}`);
  return res.data.viewer.zones[0].httpRequestsAdaptiveGroups;
}

function args(argv) {
  const out = { days: 14, bots: Object.keys(BOTS), paths: [], zone: 'wojciech.io', excludeCountry: undefined };
  for (let i = 0; i < argv.length; i += 2) {
    const [flag, value] = [argv[i], argv[i + 1]];
    if (flag === '--days') out.days = Math.min(Math.max(parseInt(value, 10) || 14, 1), 30);
    else if (flag === '--bots') out.bots = value.split(',');
    else if (flag === '--paths') out.paths = value.split(',');
    else if (flag === '--zone') out.zone = value;
    else if (flag === '--exclude-country') out.excludeCountry = value;
    else throw new Error(`Unknown option ${flag}`);
  }
  return out;
}

export async function main(argv = process.argv.slice(2)) {
  const opts = args(argv);
  const token = findToken();
  if (!token) throw new Error('No token. Set CLOUDFLARE_API_TOKEN or log in with `npx wrangler login`.');
  const zones = await api(token, `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(opts.zone)}`);
  const zone = zones.result?.[0]?.id;
  if (!zone) throw new Error(`No zone named ${opts.zone} for this token.`);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days = [];
  for (let d = opts.days; d >= 1; d--) days.push([new Date(today.getTime() - d * 864e5), new Date(today.getTime() - (d - 1) * 864e5)]);

  const table = new Map(); // bot -> [{requests, pageRequests, pages}] per day
  const topPaths = new Map(); // bot -> Map(path -> count)
  for (const bot of opts.bots) {
    const like = BOTS[bot] ?? `%${bot}%`;
    const rows = [];
    for (const [from, to] of days) {
      const groups = await dayGroups(token, zone, like, from, to);
      rows.push(summarise(groups, opts));
      if (opts.paths.includes(bot)) {
        const m = topPaths.get(bot) ?? new Map();
        for (const g of groups) {
          if (opts.excludeCountry && g.dimensions.clientCountryName === opts.excludeCountry) continue;
          m.set(g.dimensions.clientRequestPath, (m.get(g.dimensions.clientRequestPath) ?? 0) + g.count);
        }
        topPaths.set(bot, m);
      }
    }
    table.set(bot, rows);
  }

  const cell = (s) => `${String(s.requests).padStart(4)}/${String(s.pageRequests).padStart(4)}/${String(s.pages).padStart(3)}`;
  console.log(`Status 200 only${opts.excludeCountry ? `, without ${opts.excludeCountry}` : ''}. Each cell: requests / page requests / distinct pages.`);
  console.log(`${'day'.padEnd(10)} ${opts.bots.map((b) => b.slice(0, 13).padStart(13)).join(' ')}`);
  days.forEach(([from], i) => {
    console.log(`${from.toISOString().slice(0, 10)} ${opts.bots.map((b) => cell(table.get(b)[i])).join(' ')}`);
  });
  const sum = (bot, key) => table.get(bot).reduce((n, r) => n + r[key], 0);
  console.log(`${'total'.padEnd(10)} ${opts.bots.map((b) => `${String(sum(b, 'requests')).padStart(4)}/${String(sum(b, 'pageRequests')).padStart(4)}/  -`).join(' ')}`);
  for (const [bot, m] of topPaths) {
    console.log(`\nMost read by ${bot}:`);
    for (const [path, count] of [...m].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`${String(count).padStart(5)} ${path}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
