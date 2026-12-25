# Translations of the /revolution/ preview

The new Home and its pages are a React app (`apps/revolution-home`). `public/revolution/index.html` and the other
pages are shells that hold the app's prerendered English markup (`node apps/revolution-home/scripts/prerender.mjs`,
committed) and load `assets/home/home.js`. They are never edited for a translation.
At build time `src/lib/revolutionLocalePages.ts` (run by the `build-revolution-locales` integration in
`astro.config.mjs`) turns them into `dist/revolution/<lang>/<page>` for every language that has a table: the
prerendered text is translated, and the table goes into the page as `<script type="application/json"
id="rev-i18n">`. In the browser `apps/revolution-home/src/i18n.ts` finds the same segments in what React renders
and translates them in place, so the English never shows.

Every page in `TRANSLATED_PAGES` (`locales.ts`) is built this way, folders included (`work/`, `insights/`,
`apps/`), and the language switch keeps the reader on the same page. That includes `404.html`: Cloudflare
Pages serves the nearest `404.html`, so a wrong address under `/revolution/pl/` gets the Polish one. The
legal pages (`privacy.html`, `cookies.html`) are translated too, but like every table they are machine drafts:
the English page is the binding text until a translation has had a legal review.

## Files

| File | What it holds |
|---|---|
| `src/data/revolution-i18n/<lang>.json` | `{ "English string": "translation" }`, one file per language (`pl de es it dk no jp ar`) |
| `src/data/revolution-i18n/_invariant.json` | English strings that are never translated: names, brands, quotes, language names |
| `src/data/revolution-i18n/_states.json` | segments React draws only after an interaction (menus, the answer panel, the scroll story, carousels); written by the prerender script, never by hand |
| `src/data/revolution-i18n/_script.json` | strings inline page scripts draw on screen, as code context with the string in `{{ }}` (none on the React Home) |
| `src/data/revolution-i18n/_css.json` | strings drawn by CSS `content:"..."`, with the selector that draws them |
| `src/data/revolution-i18n/locales.ts` | the languages, their `lang`, direction and review status |
| `public/revolution/assets/i18n/i18n.css` | per-language CSS (hero sizing, fonts, right-to-left), linked only from translated pages |

## What a key is

A segment of the page: the inner HTML of an element that has its own text and only inline children
(`em`, `b`, `span`, `a`, `br` ...), a text node of any other element, or the value of `alt`, `aria-label`,
`title`, `placeholder` and the meta description and social tags. Whitespace is collapsed. Text without a
letter (`+25%`, `01`, `→`) is skipped. A translation keeps the tags of its key, links and their attributes
included; only `<br>` may move.

A string whose numbers change while the page runs (a ticking spend "€113 today", a count) needs one entry:
`lookup()` in `src/lib/revolutionI18n.ts` matches it by shape (numbers taken out) and puts the live numbers into
the translation. So every number of a key must appear, written the same way, in its translation.

## When the English page changes

After a change to the app's text or markup, run `npm run build:home` and
`node apps/revolution-home/scripts/prerender.mjs` (unsandboxed: it starts Chromium); it rewrites the shells and,
on a full run without page names, `_states.json`. Then
`npx vitest run src/__tests__/revolution-i18n.test.ts` fails with the strings that are missing or no longer
in the page, per language. Add them to every `<lang>.json` (or to `_invariant.json`), delete the stale ones.
The test also fails when a number differs between English and a translation, when markup changed, and
when a translation has an em dash. German must say "Sie". Script strings may hold no quote, backslash or
angle bracket.

## Adding a language

1. Add it to `PREVIEW_LOCALES` in `locales.ts` (the order is the order of the list in the page).
2. Write `<lang>.json`. Translate every key the test asks for.
3. Check that the hero headline lines fit the hero at 1440 px; adjust in `i18n.css` if they do not.
4. Check the page at 390 and 1440 px, light and dark.

The language list in every preview page then links to it. Languages without a table link to the old home
of that language.

## Drafts waiting for a native review

- **Book a call dialog** (`apps/revolution-home/src/book.tsx`, rebuilt 2026-12-24): the strings of the calendar, the form, the
  failures and the confirmation are machine drafts in every language, Polish included, even where the rest of the table is
  `voice`. They come from `_states.json`: the prerender script opens the dialog in every state, with a stand-in for Cal.com
  and for `/api/lead`. Dates, times and city names are not in the tables: `Intl` and `book-zones.ts` write them, and
  `data-own` keeps them out of the list.
  The Astro pages open the same dialog. They fetch only its strings, `/revolution/assets/i18n/book.<lang>.json`, picked out of
  the tables at build time by `src/lib/bookStrings.ts`, so a corrected translation reaches both.
