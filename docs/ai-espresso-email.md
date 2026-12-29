# AI Espresso mails

Three mails share one template in `apps/subscribe/src/email/`:

| Mail | File | Sent by |
|---|---|---|
| Confirmation (double opt-in) | `confirmation.ts` | `apps/subscribe/functions/api/subscribe.ts` |
| Welcome note | `welcome.ts` | `apps/subscribe/functions/api/confirm.ts`, after the confirming click |
| The issue | `issue.ts` | `apps/espresso`, the daily Worker described below |

`frame.ts` holds what all three share: the grey page, the white cards, the masthead, the foot, buttons, links,
colours, the dark theme and the phone widths. `promo.ts` holds the two closing cards: the podcast on black and the
30-minute call on lime. `topics.ts` maps a story's topic to its icon, `marks.ts` lists every company mark with a picture
(written by the picture script, do not edit it by hand).

## How it looks, and why

- White cards on a grey page, the name of the letter above them and the sender below, like the newsletters the owner
  chose as the benchmark.
- The titles of the confirmation and the welcome note and the confirm button are pictures in the wojciech-io typeface
  (`head-*.jpg`, `button-confirm.png`), with the words as alt text. After a change to those words, change the generator too.
- Running text falls back to Google Sans in Gmail, which loads it for its own interface, and to the system font elsewhere.
- Mail programs differ: Apple Mail loads the wojciech-io typeface from `@font-face`, Gmail and Outlook never do. So the
  typeface and the language of the covers travel in pictures: the head of an issue is the lead company's mark cut by the
  edge on black beside the day of the month in lime, and every story carries the small black tile of its company.
- Tables and inline styles for the layout; the `<style>` block only adds what a program may ignore: the web font, the
  phone widths, the dark colours.
- No arrow on a button. An outside text link carries ↗, as on the site.
- Every mail has a plain-text part, a preheader, a reply address and, except the confirmation, a way out.

## Building an issue

An issue is one JSON record per day and language. `samples/2026-12-04.en.json` shows every field.

```bash
node scripts/espresso-email.mjs issue path/to/2026-12-04.en.json --out output/email
```

It writes `<name>.html`, `<name>.txt` and `<name>.json` (subject and preheader). A bad record stops with the field and
the reason: a dash or an arrow in the words, an address that is not https, two to five signals, and so on.

Fields worth knowing:

- `lead`, `signals[]`, `resources[]`: a story with `topic`, `title`, `summary`, optional `take`, and `source` (`label`,
  `url`). Its picture is the company of the source's address (`openai.com` is OpenAI), or `mark` when set, or the
  topic's icon.
- `watch`: a video. For a YouTube address the card shows the video's own thumbnail; `poster` sets another picture.
- `podcast`: the latest episode, with `title`, `url`, `date`, `length` and `cover`. The cover is the `thumbnail_url`
  of `https://open.spotify.com/oembed?url=<episode address>`. Left out, the card shows the show.
- `connect`: the banner of the model ranking (`connect.ts`): `pad`, or `photos` and `copy` with `model`, `maker`, `price` and
  `points`. The daily Worker adds it on Wednesdays, the three in turn (`apps/espresso/src/connect.ts`). The pictures come from
  `scripts/gen-connect-promo.mjs`.
- `consult`: other words for the call card; left out, the standing ones.

The HTML holds two placeholders the sender fills in per reader: `{{UNSUBSCRIBE_URL}}` and `{{PREFERENCES_URL}}`. The
sender also puts the unsubscribe address into the `List-Unsubscribe` and `List-Unsubscribe-Post` headers.

## The daily issue

`apps/espresso` is a Cloudflare Workflow. It needs no computer of the owner to be on.

| Time in Warsaw, Monday to Friday | What happens | File |
|---|---|---|
| 7:30 | Reads the sources and leaves out what the last two weeks used | `sources.ts`, `feeds.ts` |
| | The model chooses the stories, this code opens their articles, the model writes both editions | `write.ts` |
| | The check: every figure stands in that story's article, every link comes from the source, the copy rules hold. A failed text goes back, three attempts at most | `write.ts`, `issue.ts` |
| 8:00 | Sends each edition to its readers, each mail with its own signed unsubscribe link | `send.ts` |
| after | A note to hello@wojciech.io: what went out, who joined or left, what broke | `list.ts`, `send.ts` |

When a check fails, nothing goes to readers and the note says why. One issue a day and language leaves, also when a run
is repeated. The list in Resend is only read.

`ESPRESSO_MODE` in `apps/espresso/wrangler.toml` is `trial`: both editions go to hello@wojciech.io only. `live` sends to
the readers; switch off any other sender of the issue first. A trial at any time:

```bash
npx wrangler workflows trigger ai-espresso '{"trial":true}' --config apps/espresso/wrangler.toml
```

`.github/workflows/espresso-deploy.yml` deploys the Worker after a merge that touches it and passes on these repository
secrets (names only):

| Name | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | chooses and writes: one choice and up to three attempts a day, with a fixed limit of tokens each |
| `RESEND_API_KEY` | reads the list and sends; it needs full access, a sending-only key cannot read contacts |
| `AI_ESPRESSO_UNSUBSCRIBE_SECRET` | signs the unsubscribe links; without it `live` sends nothing |
| `AI_ESPRESSO_PL_READERS` | addresses that get the Polish edition; everyone else gets the English one |

## Previews

```bash
node scripts/espresso-email.mjs samples --local
```

builds the confirmation, the welcome note and every sample issue into `output/email` (ignored by git). `--local` points
the pictures at `public/` so the files open offline; never send a file built with it.

## Test send

The manual workflow **AI Espresso test send** (`.github/workflows/espresso-test-send.yml`) builds sample issues and
sends them to hello@wojciech.io with the repository's `RESEND_API_KEY`. The recipient is fixed in
`scripts/espresso-test-send.mjs`, so the workflow cannot mail a reader.

```bash
gh workflow run espresso-test-send.yml -f issues="2026-12-04.pl.json 2026-12-04.en.json"
```

## Pictures

```bash
node scripts/gen-espresso-email-assets.mjs
```

redraws `public/images/email/espresso/` from the site's own marks and icons with the wojciech-io typeface and rewrites
`marks.ts`. A new company mark goes into the site's icon set first, then this script runs again. Fonts for Apple Mail
are copied to `public/images/email/espresso/fonts/`, which `public/_headers` serves with CORS.

## Settings of the subscribe app

Names only; the values live in Cloudflare Pages.

| Name | What it does |
|---|---|
| `RESEND_API_KEY` | sends the mails and keeps the contacts |
| `RESEND_FROM` | optional sender, default `Wojciech from AI Espresso <hello@wojciech.io>` |
| `AI_ESPRESSO_UNSUBSCRIBE_SECRET` | optional, at least 32 characters, the same secret the sender of the issues signs with. With it the welcome note carries a signed one-click unsubscribe link and a preferences link; without it the way out is a reply to hello@wojciech.io |
| `AI_ESPRESSO_UNSUBSCRIBE_URL`, `AI_ESPRESSO_PREFERENCES_URL` | optional, the endpoints that read those links |

## Checks

`apps/subscribe/tests/espresso-email.test.ts` holds what a reader and a mail program rely on: every picture exists and
has its size and alt text, every mail stays under the 102 KB where Gmail cuts it, the copy rules hold, links to the site
carry the campaign and no other link does, and the two functions send the plain part, the reply address and the way out.
