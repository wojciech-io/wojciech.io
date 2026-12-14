# `/revolution` preview design system

Production tokens live in `docs/design-system.md`. This is the preview. The living reference is
`/revolution/system.html` (noindex); its token tables are read from the CSS.

| Layer | File |
|---|---|
| Tokens and fixes, all 32 pages | `public/revolution/assets/g22/g22.css` |
| v4 templates, 19 pages | `assets/v4/v4.css`, `ui4.css`, `mono.css` |
| Motion | `assets/motion/motion.css` |
| Library shell | `assets/system/system.css`, `system.js` |

Rules: one accent (olive `#4D5C00` light, lime `#D2FF00` dark) · phone type 12/14/18/28/56 px · icons 16/20 px,
stroke 1.5 · radius 8 and 12 · line 1 px · tap target 44 px · screens always whole · motion `cubic-bezier(.2,.7,.1,1)`,
22 px, .8 s · banned: icon cards, glows, decorative gradients, flat colour fields, drift.

Open: two heading families (A on 13 pages, B on 19) still need one token set.

## ds: the token set of the new Home sections

The Home is being rebuilt section by section from the reviewed prototype (light paper, Ramp and Perk as
references). Every rebuilt section carries `class="ds"` and takes its values only from
`public/revolution/assets/ds/tokens.css`, which the Home loads after every older layer.

The set is scoped to `.ds`, not `:root`: the older layers already use `--ink`, `--lime`, `--line`, `--dark` and
`--r-pill` with other values, so a global set would repaint the page. Until the last old section is gone both
systems live side by side; nothing outside `.ds` reads the new values.

| Group | Values |
|---|---|
| Colour | `--ink` with `--ink-2` (62 %) and `--ink-3` (45 %), `--paper`, one off-white `--paper-2`, `--paper-3`, `--lime` for the primary action and one highlight per section, alpha ramp `--a-4` to `--a-16` |
| Type | Mona Sans 400 / 600, 850 at `font-stretch: 75%` for section headings; nine size steps `--t-*` |
| Radius | `--r-xs` 6, `--r-sm` 10, `--r-md` 16, `--r-lg` 24, `--r-pill` |
| Depth | `--edge` (1 px line) by default; `--sh-float` and `--sh-pop` only for things that float |
| Space, motion | 4 px steps `--s-1` to `--s-10`; `--d-1` 150, `--d-2` 300, `--d-3` 600 ms; `--ease-ui`, `--ease-out` |

A value a section needs that is not in the set is added to the set first. `src/__tests__/revolution-ds-tokens.test.ts`
keeps it closed (five radii, three weights, nothing on `:root`, loaded last).

```bash
python3 public/revolution/assets/system/build-system.py
node public/revolution/assets/system/build-thumbs.mjs http://127.0.0.1:PORT
```
