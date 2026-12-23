# Free folders (project packs)

A visitor gives a work email on `/packs/<id>/` and gets one email with a
download link. The link works for 7 days and serves a zip from a private R2
bucket. The first pack is `gtm-agent`.

## Flow

1. `POST /api/pack` (`functions/api/pack.ts`) takes `{ email, pack, lang, website }`.
   `website` is a hidden honeypot: when it is filled the request looks
   successful and nothing is stored or sent. The pack must be in `PACKS`
   (`src/lib/packs.ts`).
2. The function checks that the bindings exist and that the zip is in the
   bucket, stores a row in `pack_requests`, sends the email through Resend and
   returns a `ref`. If the email fails, the row is deleted again.
3. The page shows an optional question: "may I write to you in two weeks with
   one question?". A yes goes to `POST /api/pack-consent` with the `ref`. The
   ref works for one hour and only its SHA-256 is stored.
4. The email links to `/download/<code>` (`functions/download/[code].ts`). A GET
   shows a page with a button; only the POST from that button streams the file
   and records the download. Mail scanners that open links therefore never
   count as a download. The code is 256 random bits; only its SHA-256 is
   stored.
5. The leads cron (`functions/api/leads/run.ts`) deletes requests older than
   12 months.

The address is only in the D1 row and in the To line of the email. It is never
in a link, a log line or analytics.

## Bindings and secrets (Cloudflare Pages > Settings)

| Name | Kind | What happens without it |
|---|---|---|
| `LEADS_DB` | D1 binding, database `wojciech_leads` | `/api/pack` answers 503 `not_configured`; the download page says the folder is unavailable |
| `PACKS` | R2 binding, private bucket | same as above |
| `RESEND_API_KEY` | secret | `/api/pack` answers 503 `not_configured` |
| `LEAD_FROM`, `LEAD_REPLY_TO` | variables, optional | the email comes from `hello@wojciech.io` |
| `PACKS_ADMIN_PASSWORD` | secret | `/api/pack-log` answers 404 |
| `MAPA_PASSWORD` | secret, optional | `/mapa/` opens with `PACKS_ADMIN_PASSWORD` instead |
| `RATE_LIMIT` | KV binding, optional | limits per IP are kept in memory per isolate |

## Setting it up

```bash
# 1. the table
npx wrangler d1 execute wojciech_leads --remote --file migrations/0005_pack_requests.sql

# 2. the private bucket, in the EU like the database
npx wrangler r2 bucket create wojciech-packs --jurisdiction eu

# 3. the file; the object key is the `key` of the pack in src/lib/packs.ts
npx wrangler r2 object put wojciech-packs/gtm-agent.zip --file ./gtm-agent.zip --remote --jurisdiction eu
```

Then bind the bucket as `PACKS` in Pages > Settings > Bindings > R2 bucket
(Production and Preview), set the secret `PACKS_ADMIN_PASSWORD`, and redeploy.
Do not give the bucket a public URL or a custom domain.

The zip never goes into this repository.

## Who downloaded what

`https://wojciech.io/api/pack-log` asks for a password (Basic auth, any user
name, the password is `PACKS_ADMIN_PASSWORD`). It lists requests, downloads and
the yes answers, and when each question went out. After 10 wrong passwords in 10
minutes an IP is locked out for the rest of that window.

## The question after 14 days

The leads cron (`functions/api/leads/run.ts`, called every few minutes by
`apps/lead-cron`) sends it by itself: once, `FOLLOW_UP_DAYS` after the folder,
only to people who said yes and whose mail with the link went out, in the
language of their page, with replies going to `LEAD_REPLY_TO`. Each row is taken
before its mail goes out, so two runs never send it twice; a failed send gives
the row back. Requests older than 30 days are skipped, so a cron that was down
never writes to anybody long after the folder.

## Limits

`PACK_LIMITS` in `functions/api/pack.ts`: 4 requests per IP in 10 minutes, 12
per IP per day, 3 per address per day and 300 per day for the whole site.

## Adding a pack

1. Add an entry to `PACKS` in `src/lib/packs.ts` (`id`, `title`, `key`,
   `filename`) and upload the zip under that `key`.
2. Add its data in `src/data/packs/` and a stage component in
   `src/components/packs/`, then route it in `PackPage.astro`.
3. Translate: Polish by hand in `src/data/packs-i18n/pl.json`, the rest with
   DeepL:

```bash
node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/translate-packs.mjs --dry
node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/translate-packs.mjs
```

The script needs `DEEPL_API_KEY`, stops at 60,000 characters per run and only
sends strings a table is missing. Read the result: short labels and plural
forms often need a hand fix.

## Privacy

The privacy policy has a section `#packs` in English, Polish and Arabic.
`PACK_NOTICE_VERSION` in `src/lib/packs.ts` is stored with every request; change
it when that section changes.
