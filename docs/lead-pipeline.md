# Lead pipeline: Book a call

What happens after someone sends the Book a call form, and
what has to be set in Cloudflare for it to work. No CRM: leads live in
Cloudflare D1, the Google Sheet reads them, and only the confirmation email to
the visitor is automatic.

The form asks for a name, a work email and an optional topic. The domain of the
work email stands for the company; behind a private address there is none, so the
`company` column holds the name and the mails leave the company out. The endpoint
still takes `company`, `teamSize` and `newsletter`, but the window does not send them.

## Flow

| When | What | Code |
|---|---|---|
| Time picked | Nothing is stored. The free times come from Cal.com's public API, read in the browser. | `apps/revolution-home/src/book-cal.ts` |
| Form sent | Lead stored in D1, status `received`. Alert email to Wojciech, with the picked time marked as waiting for Cal.com. | `functions/api/lead.ts` |
| A request with `newsletter: true` (the window has no such box since 2026-12-25) | The sign-up app sends its usual confirmation email. Nobody is on the AI Espresso list until they click the link in it. Sending the form again does not send a second one. | `functions/_utils/newsletter.ts`, `apps/subscribe` |
| Right after | The browser books the picked time with Cal.com, with the lead id in `metadata.leadId`. If the lead could not be stored, the call is booked without it and the answers travel in the booking note. | `apps/revolution-home/src/book.tsx` |
| Booked | Cal.com webhook sets status `booked`, stores time and Meet link, sends the confirmation (mail 1) with the meeting time. | `functions/api/cal-webhook.ts` |
| Minute 10 to 13 | If there is still no booking, the confirmation goes out without a time. The brief is written (model reads the form and the company homepage). | `functions/api/leads/run.ts`, called by `apps/lead-cron` every 3 minutes |
| About minute 15 | Status `draft_ready`, "Draft ready" alert to Wojciech with the draft and a link to the draft page. | same |
| When Wojciech decides | He sends the draft: from the draft page, or from his own mail app (mailto link), then marks it sent. Status `sent`, later `call_done`. | `functions/api/leads/draft.ts` |
| 12 months after the form | The lead and its brief are deleted from D1, whatever the status. The sheet drops the row at its next refresh. Emails already sent and the Cal.com booking are not touched. | `functions/api/leads/run.ts`, `LEAD_RETENTION_MONTHS` in `functions/_utils/lead-core.ts` |

If the brief fails (site down, model error, output that breaks the rules
twice), the status is `brief_failed` and Wojciech gets a "Brief failed" alert.
The visitor is never told about a brief time, so nothing looks broken to them.

The one-pager is at `https://wojciech.io/brief/<token>` (`functions/brief/[token].ts`):
a 256-bit random token, `noindex`, never cached, linked from nowhere, valid for
30 days.

Why the confirmation waits for the booking: the form is sent a moment before the
booking exists, so a mail sent at that point could not name the meeting time and
would be wrong when the time turns out to be taken.

## The emails

The words are in `functions/_utils/lead-mail.ts`, once, as the plain part. `functions/_utils/lead-mail-html.ts` sets
them in the frame of the AI Espresso mails (`apps/subscribe/src/email/frame.ts`, see `docs/ai-espresso-email.md`).

| Mail | To | Looks |
|---|---|---|
| Confirmation (mail 1), English or Polish | the visitor | HTML and plain text. With a time: the day and the hour in the visitor's time zone. Without: one button to the calendar |
| Nowe zgłoszenie, Szkic gotowy, Brief nieudany | Wojciech, in Polish | HTML and plain text |
| The draft with the brief link (mail 3) | the visitor, sent by Wojciech | plain text on purpose, it is a personal letter |
| Calendar invitation, changes, cancellations | both | Cal.com's own template, not in this repo |

The hour and the buttons are pictures in `public/images/email/call/`, because Gmail loads no web font: one picture for every
quarter of a day, any other minute is live text. After a change to a button or the typeface run
`node scripts/gen-lead-email-assets.mjs`, which also writes their widths to `functions/_utils/lead-mail-pics.ts`, and change
the alt texts with it. The notes of the brief run are stored in English for the draft page and translated in `lead-mail.ts`.

## When Cal.com says no

The browser talks to `https://api.cal.com/v2` without a key: `GET /slots` and
`POST /bookings`, 120 requests a minute per visitor. No secret is involved, and
the address is allowed in the content security policy (`connect-src`).

| What happens | What the visitor sees |
|---|---|
| The free times do not load | "The calendar did not load", try again, a link to Cal.com and hello@wojciech.io |
| There are no free times | A mail link to hello@wojciech.io |
| The time was taken in the meantime | Back to the fresh list of times. The form keeps what they typed |
| Cal.com refuses for another reason | The form stays, with a link to Cal.com that carries the day and the lead id, and hello@wojciech.io |
| No readable answer | "If an invitation is in your inbox, the call is booked", and the same two links. The booking may exist, so it is not sent again on its own |

## Model limits

`functions/_utils/lead-brief.ts`, model `claude-opus-5-5`, no tools:

- Sources: the form, and the homepage that the code fetches once from the
  work email domain (or the Company field when it is a domain). The model never
  gets the person's name or email and cannot browse or search.
- No digits about the company. Observations must cite the company page.
  Every hypothesis carries the label "Hypothesis". Output that breaks a rule is
  rejected, retried once, then the lead is `brief_failed`.
- A free mail domain without a company site: brief from the note and the
  `/solutions` page for the picked problem only.
- At most 2 briefs per run and 40 per day.

## Google Sheet

The sheet pulls the leads; nothing writes to Google, and no Google service
account is needed. In cell A1 of an empty sheet:

```
=IMPORTDATA("https://wojciech.io/api/leads/export?token=<LEADS_CSV_TOKEN>")
```

The CSV has the columns of TRESC-HOME 5.7 plus the status. Sheets refreshes
IMPORTDATA about once an hour and on reload. A wrong token gets 404. Status
changes happen on the draft page (link in every row), not in the sheet.

Keep the sheet private: the formula holds the token. If a Cloudflare bot rule
ever blocks Google's fetcher, allow the path `/api/leads/export` in that rule.

## Configuration

Everything goes on the **wojciech-io** Pages project (Settings > Variables and
Secrets, Production), unless noted. Secrets: type Secret. Names only here;
values never go into the repo or a chat.

Required means the pipeline does not work end to end without it. The last
column says what happens when it is missing.

| Name | Required | Type | Where | What | When missing |
|---|---|---|---|---|---|
| `LEADS_DB` | Required | D1 binding | Pages > Settings > Bindings > D1 database | The leads database. Create it in the EU (`npx wrangler d1 create wojciech_leads --jurisdiction eu`; the jurisdiction cannot be changed later), then run `npx wrangler d1 execute wojciech_leads --remote --file migrations/0004_leads.sql` | The form gets 503 and nothing is stored |
| `CALCOM_WEBHOOK_SECRET` | Required | Secret | Pages, and the same value in Cal.com > Settings > Developer > Webhooks | Checks the signature of the booking webhook. Subscriber URL `https://wojciech.io/api/cal-webhook`, events Booking created, rescheduled, cancelled | The webhook gets 503 and bookings never reach the lead |
| `ANTHROPIC_API_KEY` | Required | Secret | Pages | Writes the brief. Also used by `/api/ask` | Every lead ends as `brief_failed`, with an alert |
| `RESEND_API_KEY` | Required | Secret | Pages | Sends all mail. Already used by `/api/contact`. The sending domain must be verified in Resend | No mail is sent, leads are still stored |
| `LEAD_FROM` | Required | Plain text | Pages | Sender of all lead mail, for example `Wojciech Luszczynski <hello@wojciech.io>` (open question 19) | No mail is sent, leads are still stored |
| `LEAD_ALERT_TO` | Required | Plain text | Pages | Where alerts go (open question 19) | No alerts. Mail to the lead still goes out |
| `LEAD_ACTION_SECRET` | Required | Secret | Pages | Signs the draft page links. Changing it invalidates old links | No draft page and no "Draft ready" alert, so a brief cannot be sent |
| `LEAD_CRON_SECRET` | Required | Secret | Pages, and the same value on the `lead-cron` Worker | Authorises the queue run | The queue gets 401: no briefs, no confirmation for leads that did not book, and old leads are never deleted |
| `SITE_URL` | Required | Plain text | `lead-cron` Worker only, set in `apps/lead-cron/wrangler.toml` | `https://wojciech.io` | The Worker fails, so the queue never runs and old leads are never deleted |
| `LEADS_CSV_TOKEN` | Optional | Secret | Pages | Long random string for the sheet formula | The sheet export answers 404. The rest works |
| `LEAD_REPLY_TO` | Optional | Plain text | Pages | Reply-to on mail to leads | Replies go to `LEAD_FROM` |
| `LEADS_SHEET_URL` | Optional | Plain text | Pages | Link to the sheet, shown in alerts | The alert has no sheet link |
| `SUBSCRIBE_API_URL` | Optional | Plain text | Pages | Address of the newsletter sign-up app. Already used by `/api/subscribe` | `https://subscribe.wojciech.io/api/subscribe` is used |
| `RATE_LIMIT` | Optional | KV binding | Pages > Settings > Bindings | Shared rate limit, already used by other endpoints | A per-isolate limit applies |

`/api/compare` (the "Send it by email" button on `/models/compare/`) uses two of
them: `RESEND_API_KEY`, and `LEAD_FROM` as the sender, or
`Wojciech Luszczynski <hello@wojciech.io>` when it is not set. Without the key
the button tells the visitor to save the PDF. When a new model maker comes into
`src/data/models.json`, run `node scripts/gen-model-email-keys.mjs` for its
picture in the email.

Deploy the cron Worker once from the repo root:

```bash
npx wrangler deploy --config apps/lead-cron/wrangler.toml --env production
```
