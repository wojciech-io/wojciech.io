# AI news log

What OpenAI and Anthropic release, kept as checked facts in `src/data/ai-news/`.
One file per month (`2026-12.json`), one item per fact. Newsletters from the
two makers are the main way news arrives; the log keeps the fact and the
official page that confirms it, never the mail itself.

The log is data only. Nothing on the site reads it yet.

## An item

```json
{
  "id": "claude-duet-out-of-research-preview",
  "date": "2026-12-10",
  "maker": "anthropic",
  "kind": "product",
  "product": "Claude Duet",
  "title": "Claude Duet leaves research preview",
  "what": "One to three plain sentences: what changed, for whom, from when.",
  "links": ["https://claude.com/blog/claude-duet"],
  "models": ["Claude Opus 5.5"],
  "via": [{ "kind": "newsletter", "list": "Claude Code newsletter", "subject": "The subject line", "received": "2026-12-19" }],
  "checked": "2026-12-19"
}
```

- `date`: the day the change took effect, which decides the month file. The day the mail came goes in `via.received`.
- `maker`: `anthropic` or `openai`.
- `kind`: `model`, `feature`, `product`, `pricing`, `retirement`, `policy` or `event`.
- `links`: the maker's own pages that confirm the fact, read on the `checked` day.
- `models`: optional, names as `src/data/model-lists/_models.txt` writes them.
- `via`: optional, the newsletters that carried the fact.

`node scripts/ai-news-check.mjs` and `src/__tests__/ai-news.test.ts` refuse an
item that breaks these rules.

## Rules

- Gmail is read only: search and read. Never label, archive, reply, forward
  or delete a mail. Never subscribe to a list or change a filter without
  Wojtek's yes.
- A fact goes in only when an official page of the maker confirms it. The
  link is that page. Links from the mail carry tracking and personal tokens:
  never copy them.
- No personal data: no recipient address, no name of the person who signed
  the mail, no personalised link. `via.list` is the public name of the list.
- A fact already in the log gets one more `via` entry, not a second item.
- Something the mail says that no official page confirms stays out. Name it
  in the pull request.
- Plain English without dashes. Use only the adjectives the source uses.

## Adding a newsletter

Run it as its own session, with a brief like: "Add the newsletter
'<subject>' from hello@wojciech.io to the AI news log, by
docs/ai-news-log.md."

1. Start a branch from the newest `origin/main`.
2. Find the mail with the Gmail connector (it reads hello@wojciech.io):
   - Anthropic: `from:(anthropic.com OR claude.com) newer_than:14d`
   - OpenAI: `from:openai.com newer_than:14d`
   - Forwarded: `subject:(Fwd OR Fw OR PD) (Anthropic OR Claude OR OpenAI OR ChatGPT OR Codex) newer_than:14d`

   The connector hides Anthropic's account mails (sign-in links and codes),
   and a mail sent to another address never reaches it. If the mail is not
   there, ask Wojtek to forward it to hello@wojciech.io. Do not look for it
   in other inboxes.
3. Read it with `get_thread`. Split it into facts. For each fact, open the
   maker's page on it and check every number, date, plan and country.
4. Write the items into the month file of each fact's date.
5. Check:

   ```bash
   node scripts/ai-news-check.mjs
   ```

   ```bash
   npx vitest run src/__tests__/ai-news.test.ts
   ```

6. Look at the proposals the check prints for `/models/`. They change
   nothing by themselves:
   - a model not in `_models.txt` goes onto the lists only by
     `docs/models-weekly-refresh.md`: a model people can use, with a number
     on at least one list;
   - a maker page or video goes into `src/data/model-links.ts` only for a
     model picked on `/models/`, after the address was opened.

   Other sessions edit the models data. Ask the coordination session before
   changing it, and keep those changes in their own commit.
7. Open a pull request: the items added, the mail's subject and date, what
   was left out and why, and the `/models/` proposals. Do not merge.
