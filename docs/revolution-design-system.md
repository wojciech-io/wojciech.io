# The new site at `/revolution/`

React pages from `apps/revolution-home/src`, prerendered into
`public/revolution/*.html`. Production tokens of the Astro site live in
`design-system.md`.

| What | File |
|---|---|
| Tokens | `apps/revolution-home/src/tokens.css` |
| Pages | `main.tsx`, `pages.tsx`, `pages2.tsx`, `pages3.tsx`, `solutions.tsx`, `library.tsx` |
| Icons | `ph.tsx` |
| Demos | `apps/revolution-demos`, built into `public/revolution/demos/` |
| Library covers | `apps/revolution-demos/covers` |
| Translations | `src/data/revolution-i18n/*.json` |

Rules: greys and near-black, 1 px lines, lime (`--lime`) only for the main
action and the logo. Headings weight 500, sentence case. Text 11.5 px or
larger, tap targets 44 px. No glows, gradients, blurred shadows or pills.
A value that is not in `tokens.css` is added there first.

## Old files

`public/revolution/assets/{g22,v4,motion,lens,system,nav,menu,tools,co,crs,gen,frames}`
belong to the static preview that the React pages replaced. No page in
`public/revolution/` links `g22.css` or `v4.css` any more. A few tests still read
these folders, so they go in a change of their own.
