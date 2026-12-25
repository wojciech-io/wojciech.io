# Analytics

What is measured on wojciech.io, who is counted, and which events exist. Tags and consent live in code; GA4 settings
live in the Google admin and are listed at the end.

## Who is counted

| Tool | Counts | Gate |
|---|---|---|
| Cloudflare Web Analytics | every browser that runs JS, no cookies, sampled | none. Cloudflare injects the beacon at the edge, so it is not in the HTML or the repo |
| GA4 (`G-4ED804XJLP`) | every measured visit: cookieless pings until an accept | `measurementMode()` |
| PostHog (EU) | every measured visit: cookieless until an accept | `measurementMode()` |
| Sentry | errors | none, no personal data |

Every caller asks `measurementMode()` (`utils/consent-banner.ts`):

- `off`: not a measured visit (`utils/measurement.ts`: only `wojciech.io` and `www.wojciech.io`, not a browser marked
  internal, not automated), or the browser sends Do Not Track / Global Privacy Control and there is no accept.
  Nothing loads.
- `cookieless`: undecided or declined. No cookies and no identifier in the browser.
- `full`: accepted. GA4 sets `_ga`, PostHog keeps an ID in localStorage.

The two consent modules (`components/layout/ConsentAnalytics.astro` for the Astro pages,
`apps/revolution-home/src/consent-analytics.ts` for the React pages) and the article page are the only places that
start GA4 and PostHog.

### Cookieless mode

- PostHog: `cookieless_mode: 'on_reject'` with `opt_out_capturing_by_default`. The project (188433, EU) must have
  **cookieless server hash mode** enabled in its settings, otherwise PostHog drops these events. Visitors are told
  apart by a hash with a daily salt, so one person on two days counts twice.
- GA4: Consent Mode v2, advanced (`utils/gtag.ts`). Only `analytics_storage` is ever granted. Cookieless pings show
  up in standard reports only as modelled data, and Google models only above traffic thresholds this site does not
  reach, so expect GA4 to show almost only the visitors who accepted.
- Counting more visitors also counts more automation that hides itself (US data centres especially).

### Why the host gate exists

GA4 takes a hit from any page that carries the tag. Until December 2026 the property also received every test run of
the built site (`localhost`, `127.0.0.1`: CI and laptops), about 86% of page views in the first 20
days of December, filed as "Direct" visitors from cloud data centers (which fits CI runners) with no engagement.
They were not bots from the internet. Tests that stub GA4 and PostHog and still need tracking on localhost set `wio-measure-anywhere` to `"1"`
in localStorage through an init script. Production never sets it.

### Own visits

Open `https://wojciech.io/?internal=1` once in a browser. That browser sends nothing to GA4 or PostHog from then on,
on every page, until `?internal=0`. The flag is `wio-internal` in that browser's localStorage and goes nowhere.
Do it in every browser you use. Cloudflare Web Analytics still counts these visits, it cannot be switched off from
the page.

## Events

GA4 and PostHog get the same events under the same names. GA4 sends them through `utils/ga4.ts`, PostHog through
`utils/analytics.ts`. Both are called next to each other from the two consent modules.

| Event | When | GA4 parameters | Key event |
|---|---|---|---|
| `page_view` | each page, automatic from gtag `config` | standard | no |
| `cta_clicked` | a link tagged `data-mp-cta` that is not the newsletter: Book a call, Case | `cta_label`, `cta_location`, `hero_variant` | no |
| `newsletter_cta_clicked` | the AI Espresso card or link | `cta_location` | no |
| `book_step1_submitted` | the Book a call form sent and the lead stored, once per opening of the dialog. Since 2026-12-24 the visitor has picked a time before that, so the number is not comparable with earlier days | `problem`, `role`, `path`, `hero_variant` (`team_size` until 2026-12-25) | no |
| `book_booked` | Cal.com confirms the booking | same as above | **yes** |
| `newsletter_signup` | `/api/subscribe` accepted the address (the confirmation click comes later) | `signup_location` | **yes** |
| `outbound_clicked` | a link to another site | `link_domain`, `link_label` | no |
| `hero_viewed` | the hero version shown on the Home (test off since 2026-12-16) | `hero_variant` | no |

`cta_location` is where the link sits: `header`, `mobile_nav`, `hero`, `cta_band`, `footer`, `article_end`, or the page.
`signup_location` is the form: `nl-foot`, `nl-top`, `nl-end`, `esp-rail`, or `resource` for a download gate.
Never add a name, an address, a free text answer or an id of a person to any event.

The `data-mp-cta` and `data-mp-location` attributes are live. Do not remove or rename them.

## GA4 admin (not in code)

Done by hand in analytics.google.com, property wojciech.io.

1. Key events. Admin, Data display, Events. Switch "Mark as key event" on for `book_booked` and `newsletter_signup`.
   An event shows in the list a day after its first hit. Before that, use "New key event" and type the exact name.
2. Custom dimensions. Admin, Data display, Custom definitions, Create custom dimension, scope Event, for
   `cta_label`, `cta_location` and `signup_location`. Without them the parameters are collected but cannot be used in reports.
3. Old localhost data. History stays as it is. In any report add the comparison "Hostname exactly matches wojciech.io".
4. Internal traffic filter, for a fixed IP only. Admin, Data collection, Data streams, Configure tag settings, Define internal traffic.
   Then Admin, Data filters, Internal traffic, set to Active after testing. Skip it when the IP changes often: `?internal=1` covers that.

## Check that it measures

Loaded is not measuring (PROTOCOL.md, section 7a). With consent, in the browser on production (without consent there are no `_ga` cookies, and `localStorage` has no
`ph_` key):

```js
document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(n => /^_ga/.test(n))   // GA4 initialised
window.dataLayer.filter(a => a[0] === 'event').map(a => [a[1], a[2]])                      // events queued for GA4
```

GA4 Realtime shows the event names within a minute. DebugView needs `debug_mode`.
