# wojciech.io

Public portfolio for Wojciech Luszczynski, built with Astro and deployed on Cloudflare Pages.

## Local work

```sh
npm install
npm run dev
npm run build        # demos, React pages, Astro, search index
npm run type-check
npx vitest run       # unit tests
npm run test:built   # checks on dist/, after a build
npx playwright test  # browser tests
```

## Where things live

| Path | What |
|---|---|
| `src/` | The Astro site: `/`, insights, work, legal pages, nine languages |
| `apps/revolution-home/` | The new site at `/revolution/` (React, prerendered into `public/revolution/`), noindex |
| `apps/revolution-demos/` | The embedded product demos |
| `apps/lead-cron/`, `apps/growthhub-cron/` | Workers that run on a schedule |
| `apps/espresso/` | The daily issue of AI Espresso, a scheduled Cloudflare Workflow |
| `apps/subscribe/`, `apps/app/`, `apps/growthhub/` | Separate Pages projects |
| `functions/` | The API: forms, ask, leads, Cal.com webhook |
| `docs/` | Documentation, listed below |

After a change in `apps/revolution-home`, run `npm run build:home` and
`node apps/revolution-home/scripts/prerender.mjs`, and commit the HTML it writes.

## Deployment

Nobody pushes to `main`. A change goes through a branch and a pull request;
CI has to pass. After the merge, `.github/workflows/deploy.yml` builds the site
and uploads it to Cloudflare Pages with Wrangler. `rollback.yml` puts an
earlier deployment back. `apps/lead-cron` is deployed by hand
(see [`docs/lead-pipeline.md`](docs/lead-pipeline.md)).

## Related surfaces

- `https://wojciech.io`: public site
- `https://app.wojciech.io`: private, behind Cloudflare Access
- `https://gh.wojciech.io`: Weft (the app in `apps/growthhub/`)
- `subscribe.`, `notch.` and `academy.wojciech.io`: redirect to pages on `wojciech.io`

## Documentation

When two files disagree, the first one listed wins.

| File | What |
|---|---|
| [`DESIGN.md`](DESIGN.md) | Design rules, decision log, review rubric |
| [`docs/design-system.md`](docs/design-system.md) | Tokens of the Astro site |
| [`docs/revolution-design-system.md`](docs/revolution-design-system.md) | The new site: where its tokens live and what is old |
| [`docs/10-tone-of-voice.md`](docs/10-tone-of-voice.md), [`docs/copy-quality.md`](docs/copy-quality.md) | How the site writes, and how that is checked |
| [`docs/lead-pipeline.md`](docs/lead-pipeline.md) | Book a call: form, database, mails, brief, settings |

`docs/` is ignored by git except for an allowlist (`.gitignore` and
`sensitive-path-guard.yml`), because this repository is public.

## Analytics and consent

| Tool | When it runs | What it stores in the browser |
|---|---|---|
| Google Analytics 4 | After "Accept" | Cookies `_ga`, `_ga_*` |
| PostHog (EU) | After "Accept" | `localStorage` keys `ph_*`, `__ph_opt_in_out_*` |
| Sentry (EU) | Always, error reports | Nothing |
| Cloudflare Web Analytics | Always, injected at the edge | Nothing |

- `src/utils/consent-banner.ts` decides for every page. The choice is the
  `localStorage` key `cookie-consent`.
- Any element with `data-consent-open` brings the banner back. The footer and
  the privacy pages have one; the React site has a button on its Cookies page.
- A no after a yes stops both tools and deletes what they stored.
- `/revolution/` shows no banner because the preview measures nothing. The
  React banner starts to show once those pages are served outside `/revolution/`.
- The `data-mp-*` attributes are live click tracking. Do not remove them.
- A change in what a tool collects also changes `/privacy/`, `/pl/privacy/`,
  `/ar/privacy/` and the React privacy page.

## Newsletter subscriptions

The main site's `/api/subscribe` proxies to the Cloudflare Pages subscription
app in `apps/subscribe`. Confirmation saves a global Resend contact using
`RESEND_API_KEY`; no audience setting is required. A failed Resend or consent
write keeps the pending token available for retry and does not report success.
Existing confirmed contacts do not receive another welcome message.

Build and deploy the subscription app from `apps/subscribe` so Wrangler bundles
its own functions, not the main site's proxy functions. The newsletter sender
synchronizes active Resend contacts before sending, including manual additions.

## Ask endpoint

`POST /api/ask` (`functions/api/ask.ts`) answers the CLI prompt in the
`/revolution/` Home hero. It calls Claude (`claude-opus-5-5`) through the
official `@anthropic-ai/sdk` and streams the answer back as plain text. The
only facts it may use about Wojciech come from the deployed `/llms.txt`.

It needs one secret on the Cloudflare Pages project `wojciech-io`:

| Name | Type | Where |
|---|---|---|
| `ANTHROPIC_API_KEY` | Secret | Workers & Pages > `wojciech-io` > Settings > Variables and Secrets, Production (and Preview if previews should answer) |

Or from a terminal: `npx wrangler pages secret put ANTHROPIC_API_KEY --project-name=wojciech-io`.
The value never goes into the repo, a GitHub secret or a chat. Without it the
endpoint answers `503 {"error":"no_key"}` and the page shows its "live answers
are off" panel. A new secret takes effect on the next deploy.

Limits: same-origin requests only (no CORS), a 32 KB body, at most 40 turns
(the last 12 reach the model), 1,000 characters per question, 8 questions per
10 minutes and 40 per day per IP. Rate limits use the `RATE_LIMIT` KV binding
when the project has one, and a per-isolate memory window when it does not.
Message content is never logged. Set a monthly spend limit on the API key's
workspace in the Claude Console as the outer cost cap.
