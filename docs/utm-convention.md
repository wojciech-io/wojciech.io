# UTM convention

One way to tag a link, for LinkedIn posts, the AI Espresso newsletter, share buttons and the mails the site sends.

## Why

In December 2026 about 87% of human visits had no referrer. LinkedIn, mail apps and most in-app browsers strip it, so
a visit from a post looks like someone typing the address. A link that carries `utm_source`, `utm_medium` and
`utm_campaign` is the only way to see where a visit came from. GA4 and PostHog read the parameters from the address on
their own; nothing in the page has to be wired.

## The rule

Lowercase letters, digits and underscores. No spaces, no hyphens, no capitals, no personal data. Three parameters are
required, one is optional.

| Parameter | Answers | Values |
|---|---|---|
| `utm_source` | Where the link sits | `linkedin`, `x`, `threads`, `reddit`, `ai_espresso`, `site_mail`, `youtube`, `spotify` |
| `utm_medium` | What kind of place | `social` (a post or a comment), `dm` (a private message), `email`, `referral` (set by the site on outbound links), `paid_social` (an ad) |
| `utm_campaign` | What is being promoted | the topic, then the date: `agent_approvals_2026_12_21`. Same shape as the newsletter: `ai_espresso_2026_12_20` |
| `utm_content` | Which link of that campaign (optional) | `post`, `comment`, `bio`, `featured`, `lead`, `book_call`, `logo` |

Add a value to the table here before you use a new one, so the reports keep a short list.

## What the code already sets

Do not change these, the reports depend on them.

| Where | `utm_source` | `utm_medium` | `utm_campaign` | `utm_content` |
|---|---|---|---|---|
| Share buttons on an article (`ArticleShare.astro`) | the network: `linkedin`, `x`, `threads`, `reddit` | `social` | `share` | none |
| AI Espresso mails, links to wojciech.io and to the booking page (`apps/subscribe/src/email/frame.ts`, `tracked()`) | `ai_espresso` | `email` | `ai_espresso_<yyyy>_<mm>_<dd>`, or `ai_espresso_confirm` and `ai_espresso_welcome` | the slot: `lead`, `resource_1`, `book_call` |
| Mails sent by the site, link back to wojciech.io (`functions/_utils/utm.ts`) | `site_mail` | `email` | `compare_result`, `pack_delivery`, `pack_followup`, `call_confirmation`, `call_alert` | `open`, `logo`, `footer` |
| A click on a link that leaves the site (`OutboundTelemetry.astro`, `outbound.ts`) | the host the click came from | `referral` | `outbound` | the link text, or `data-utm-content` |

Links to other sites in the newsletter (the stories) carry no tags. They are not ours to mark.

## Tagging a link by hand

For a LinkedIn post, a comment, a DM or a bio link:

```bash
node scripts/utm.mjs https://wojciech.io/insights/some-article/ linkedin social agent_approvals_2026_12_21 post
```

It prints the link, or says which value breaks the rule. Paste the printed link into the post. For a link inside a
comment use `comment` as the content, so the post and the comment can be told apart.

## Do not

- Tag a link from one page of wojciech.io to another. It starts a new session and overwrites the real source.
- Tag the copy-link button or the system share sheet of an article. They stay clean on purpose.
- Reuse a campaign for a different topic. A new topic or a new date is a new campaign.
- Put a name, an address or an id of a person in any parameter.

## Where to read it

- GA4: Reports, Acquisition, Traffic acquisition. Set the dimension to Session source / medium, or add Session campaign.
- PostHog: the campaign parameters of the landing page travel with the events of the visit. Break down any event by `utm_source`.
- Only visitors who accepted analytics show up in GA4 and PostHog. Cloudflare Web Analytics counts everybody, so use it
  for totals and the two others for sources and clicks.

ChatGPT adds `utm_source=chatgpt.com` to the links it opens, so those visits need nothing from us.
