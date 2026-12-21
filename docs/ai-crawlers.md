# AI crawlers

How the site is set up for the crawlers behind AI answers, and how to tell whether it works. Written 20 December 2026 after a read of Cloudflare's logs.

## Who comes

| Crawler | Job | Seen here |
|---|---|---|
| `ClaudeBot` | collects public pages that may be used to train Claude | in bursts: 1 page on a normal day, 339 on 17 December |
| `Claude-User` | fetches a page when a person asks Claude about it | 3 pages a day, mostly articles |
| `Claude-SearchBot` | indexes pages for Claude's search answers | not once in 14 days |
| `GPTBot`, `OAI-SearchBot`, `ChatGPT-User` | the same three jobs at OpenAI | `OAI-SearchBot` reads about 50 pages a day, every day |
| `PerplexityBot` | Perplexity's index | 14 pages a day |

Anthropic documents the three Claude crawlers and says they follow `robots.txt` (support.claude.com, "robots.txt controls"). Nothing on this site blocks them: they get 200 on every page, `robots.txt`, `llms.txt` and the sitemap. Secondary reports say Claude's search answers come from the Brave Search index, not from `Claude-SearchBot` alone. Anthropic has not confirmed that, so treat it as a lead. Brave knows the site, with old snippets for some pages (the home page still shows its title from before the rebuild).

## What the site does for them

- `public/robots.txt` names ClaudeBot, Claude-SearchBot, Claude-User and the two older names in one group. A group that names a crawler replaces the `*` group for it, so the disallowed paths are repeated, and `src/__tests__/robots-txt.test.ts` keeps the two lists equal.
- `/llms.txt` is generated at build time. It lists every model page, the model comparisons by model, the latest articles and how to quote the site. `/llms-full.txt` holds the full text of every English article.
- The sitemap says a page changed on a day only when we know it did (`src/lib/sitemapLastmod.ts`). Articles use `updatedAt`, model pages the day the prices were checked, and pages with no change date have no `lastmod`. Before 20 December 699 of 863 entries had the day of the build as their date.
- Articles carry `tldr`, `faq` and `sources` in the frontmatter and emit `BlogPosting`, `FAQPage` and `BreadcrumbList`. Every page has a canonical URL and `hreflang` for all nine languages.
- The countdown strip is not rendered once its date has passed. It used to be the first text of every page that uses `Layout.astro` for anyone who does not run JavaScript, which is every crawler.

## How to measure

```bash
node scripts/ai-crawler-report.mjs --days 14 --exclude-country ES
node scripts/ai-crawler-report.mjs --bots ClaudeBot --paths ClaudeBot
```

It reads the token from `CLOUDFLARE_API_TOKEN`, an API token with Analytics read. The OAuth token of a wrangler login works too and lasts an hour (`npx wrangler whoami` refreshes it). Cloudflare's GraphQL API returned at least 30 days of user-agent detail for this zone, not three.

These gave wrong numbers before the script existed:

1. **Spoofed user agents.** In November, "Claude-SearchBot" and "Claude-User" hit `/.env`, `/.git/config` and `/rclone.conf` hundreds of times a day. Those were scanners. They get 404 or 403, so the script counts status 200 only.
2. **Your own tests.** A `curl` with a crawler's user agent is counted as that crawler. Leave out your own country with `--exclude-country`: in the three days to 20 December every request from a `Claude-SearchBot`, `anthropic-ai` or `Claude-Web` user agent came from Spain, and all of them were tests.
3. **Bursts.** ClaudeBot reads one page on most days and several hundred on a few. The distinct pages per day say more than the request count.
4. **Sampling.** Cloudflare samples these groups, and older days come back rounded to tens. Read the trend, not the unit.

## Baseline

14 whole UTC days, 6 to 19 December 2026, status 200, requests from Spain left out. The rebuild on 17 December is inside it.

| Crawler | Requests | Page requests | Days with a page request | Most distinct pages in a day | Median distinct pages a day |
|---|---|---|---|---|---|
| ClaudeBot | 2,151 | 1,188 | 14 of 14 | 339 | 1 |
| Claude-User | 143 | 110 | 14 of 14 | 7 | 3 |
| Claude-SearchBot | 0 | 0 | 0 of 14 | 0 | 0 |
| GPTBot | 1,915 | 1,045 | 14 of 14 | 337 | 3.5 |
| OAI-SearchBot | 13,250 | 12,526 | 14 of 14 | 236 | 51.5 |
| ChatGPT-User | 473 | 473 | 14 of 14 | 8 | 3 |
| PerplexityBot | 3,596 | 2,350 | 14 of 14 | 507 | 14.5 |

In the three days to 20 December about a quarter of ClaudeBot's requests went to images, scripts and JSON. Another quarter went to `robots.txt`, the sitemap index and `llms.txt`. It fetches `robots.txt` and the sitemap index roughly hourly and the sitemap itself about once a day.

A fair before and after needs the same 14 days after the change, because the crawlers come in bursts. Compare the median and the maximum of distinct pages, and whether `Claude-SearchBot` appears at all. A change in clicks from Claude is a separate question: GA4's AI Assistant channel and Cloudflare's referrers are the places to look, and both were empty in December.

## Left as it is

- The Cloudflare worker that answers scanner user agents with 403 does not touch any Anthropic user agent (checked 20 December with ClaudeBot, Claude-User, Claude-SearchBot, anthropic-ai and Claude-Web). It does return 403 to `curl`, `python-requests` and `Go-http-client` on `robots.txt`, `llms.txt` and the sitemap. The exemption for discovery files planned in `terraform/waf-rules.md` is not live yet.
- Images and JSON under `/revolution/` are not disallowed. Search engines need them to render the pages, and nothing shows that Anthropic's crawlers are short of budget.
- `Crawl-delay` is not set. Anthropic's crawlers support it, and slowing them would be the wrong direction.
