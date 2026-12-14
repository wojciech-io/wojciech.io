# wojciech.io

Public portfolio for Wojciech Luszczynski, built with Astro and deployed on Cloudflare Pages.

## Local work

```sh
npm install
npm run dev
npm run build
```

## Deployment

Cloudflare Pages builds from `main`.

```sh
git add -A
git commit -m "Describe the change"
git push origin main
```

## Related surfaces

- `https://wojciech.io` - public portfolio, writing, work, contact
- `https://app.wojciech.io` - app workspace, CV, stack, timeline
- `https://subscribe.wojciech.io` - newsletter product, separate deployment
- `https://notch.wojciech.io` - Notch product site, separate deployment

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
