# Translations of the /revolution/ preview

`public/revolution/*.html` is written in English and edited by hand. It is never edited for a translation.
At build time `src/lib/revolutionLocalePages.ts` (run by the `build-revolution-locales` integration in
`astro.config.mjs`) turns it into `dist/revolution/<lang>/<page>` for every language that has a table.

## Files

| File | What it holds |
|---|---|
| `src/data/revolution-i18n/<lang>.json` | `{ "English string": "translation" }`, one file per language (`pl de es it dk no jp ar`) |
| `src/data/revolution-i18n/_invariant.json` | English strings that are never translated: names, brands, quotes, language names |
| `src/data/revolution-i18n/_script.json` | strings the page scripts draw on screen, as code context with the string in `{{ }}` |
| `src/data/revolution-i18n/_css.json` | strings drawn by CSS `content:"..."`, with the selector that draws them |
| `src/data/revolution-i18n/locales.ts` | the languages, their `lang`, direction and review status |
| `public/revolution/assets/i18n/i18n.css` | per-language CSS (hero sizing, fonts, right-to-left), linked only from translated pages |

## What a key is

A segment of the page: the inner HTML of an element that has its own text and only inline children
(`em`, `b`, `span`, `a`, `br` ...), a text node of any other element, or the value of `alt`, `aria-label`,
`title`, `placeholder` and the meta description and social tags. Whitespace is collapsed. Text without a
letter (`+25%`, `01`, `→`) is skipped. A translation keeps the tags of its key, links and their attributes
included; only `<br>` may move.

## When the English page changes

`npx vitest run src/__tests__/revolution-i18n.test.ts` fails with the strings that are missing or no longer
in the page, per language. Add them to every `<lang>.json` (or to `_invariant.json`), delete the stale ones.
The test also fails when a number differs between English and a translation, when markup changed, and
when a translation has an em dash. German must say "Sie". Script strings may hold no quote, backslash or
angle bracket.

## Adding a language

1. Add it to `PREVIEW_LOCALES` in `locales.ts` (the order is the order of the list in the page).
2. Write `<lang>.json`. Translate every key the test asks for.
3. Set `--hh-d` for it in `i18n.css`: the width of the longest line of the hero claims in em (measure it in
   the browser; English is 3.5).
4. Check the page at 390 and 1440 px, light and dark.

The language list in every preview page then links to it. Languages without a table link to the old home
of that language.
