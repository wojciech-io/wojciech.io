# Lead pipeline: Book a call

What happens after someone sends step 1 of the two-step Book a call form, and
what has to be set in Cloudflare for it to work. No CRM: leads live in
Cloudflare D1, the Google Sheet reads them, and only the confirmation email to
the visitor is automatic.

## Flow

| When | What | Code |
|---|---|---|
| Step 1 sent | Lead stored in D1, status `received`. Alert email to Wojciech. | `functions/api/lead.ts` |
| Step 2 booked | Cal.com webhook sets status `booked`, stores time and Meet link, sends the confirmation (mail 1) with the meeting time. | `functions/api/cal-webhook.ts` |
| Minute 10 to 13 | If there is still no booking, the confirmation goes out without a time. The brief is written (model reads the form and the company homepage). | `functions/api/leads/run.ts`, called by `apps/lead-cron` every 3 minutes |
| About minute 15 | Status `draft_ready`, "Draft ready" alert to Wojciech with the draft and a link to the draft page. | same |
| When Wojciech decides | He sends the draft: from the draft page, or from his own mail app (mailto link), then marks it sent. Status `sent`, later `call_done`. | `functions/api/leads/draft.ts` |

If the brief fails (site down, model error, output that breaks the rules
twice), the status is `brief_failed` and Wojciech gets a "Brief failed" alert.
The visitor is never told about a brief time, so nothing looks broken to them.

The one-pager is at `https://wojciech.io/brief/<token>` (`functions/brief/[token].ts`):
a 256-bit random token, `noindex`, never cached, linked from nowhere, valid for
30 days.

Why the confirmation waits for the booking: step 1 is sent before the
calendar opens, so a mail sent at that moment could never name the meeting
time and would tell someone looking at the calendar that they have not picked
a time yet.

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

| Name | Type | Where | What |
|---|---|---|---|
| `LEADS_DB` | D1 binding | Pages > Settings > Bindings > D1 database | The leads database. Create it (`wojciech_leads`), then run `npx wrangler d1 execute wojciech_leads --remote --file migrations/0004_leads.sql` |
| `RATE_LIMIT` | KV binding | Pages > Settings > Bindings | Already used by other endpoints. Without it a per-isolate limit applies. |
| `RESEND_API_KEY` | Secret | Pages | Already used by `/api/contact`. The sending domain must be verified in Resend. |
| `LEAD_FROM` | Plain text | Pages | Sender of all lead mail, for example `Wojciech Luszczynski <hello@wojciech.io>` (open question 19) |
| `LEAD_ALERT_TO` | Plain text | Pages | Where alerts go (open question 19) |
| `LEAD_REPLY_TO` | Plain text, optional | Pages | Reply-to on mail to leads |
| `LEADS_SHEET_URL` | Plain text, optional | Pages | Link to the sheet, shown in alerts |
| `ANTHROPIC_API_KEY` | Secret | Pages | Already planned for `/api/ask` |
| `CALCOM_WEBHOOK_SECRET` | Secret | Pages, and the same value in Cal.com > Settings > Developer > Webhooks | Subscriber URL `https://wojciech.io/api/cal-webhook`, events Booking created, rescheduled, cancelled |
| `LEADS_CSV_TOKEN` | Secret | Pages | Long random string for the sheet formula |
| `LEAD_ACTION_SECRET` | Secret | Pages | Signs the draft page links. Changing it invalidates old links. |
| `LEAD_CRON_SECRET` | Secret | Pages, and the same value on the `lead-cron` Worker | Authorises the queue run |
| `SITE_URL` | Plain text | `lead-cron` Worker | `https://wojciech.io` |

Deploy the cron Worker once from the repo root:

```bash
npx wrangler deploy --config apps/lead-cron/wrangler.toml --env production
```

Without `RESEND_API_KEY`, `LEAD_FROM` or a recipient nothing is sent, and
leads are still stored. Without `ANTHROPIC_API_KEY` every lead ends as
`brief_failed` with an alert.
