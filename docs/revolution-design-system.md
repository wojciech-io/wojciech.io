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

Token names are the canonical names of the prototype system (`--paper --tint --card`, `--ink --ink-2 --muted`,
`--line --line-a`, `--accent --accent-ink`, `--fs-*`, `--sp-*`, `--r-xs --r-s --r --r-l --r-pill`, `--sh --sh-up`,
`--t-*`, `--ease-*`), so a part moves between the prototype and this page without renaming.

| Group | Values |
|---|---|
| Colour | `--paper` white, one neutral grey `--tint`, near-black `--shade`, no cream, olive or moss (a test checks every surface is neutral); no serif; `--ink` with `--ink-2` (64 %) and `--muted` (58 %), all at 4.5:1 or more on paper and tint in both themes; lime `--accent` for the primary action and one highlight per section, `--accent-ink` olive when it is text |
| Type | Mona Sans 400 / 600, 850 at `font-stretch: 75%` uppercase for section headings (`.ds-caps`); `--fs-*` steps, 12 px floor |
| Radius | `--r-xs` 6, `--r-s` 10, `--r` 16, `--r-l` 24, `--r-pill`; nested radius = outer minus padding |
| Depth | surface contrast first; `--sh` (1 px ring plus a short shadow) for what floats, `--sh-up` only for product mockups |
| Space, motion | 4 px steps `--sp-1` to `--sp-9`; `--t-1` 150, `--t-2` 300, `--t-3` 600 ms; entry curve `(.23,1,.32,1)`, drawer `(.32,.72,0,1)` |
| Primitives | `.ds-kicker`, `.ds-caps`, `.ds-two`, `.ds-num` (tabular, only for numbers in columns and counters), `.ds-cents` (muted decimals), `.ds-pill` (status); press `scale(.97)` under hover media; `balance` on headings, `pretty` on paragraphs |

Sources: the Ramp and Perk analysis (`nowa-strona/design-system/DESIGN-SYSTEM.md`), the Perk interface spec of 2 Dec,
the 34-site benchmark of 10 Dec and the ANTYSLOP-UI checklist. Checked in the browser: Mona Sans with `tabular-nums`
keeps a plain zero; only the 1 widens, so display figures stay proportional.

A value a section needs that is not in the set is added to the set first. `src/__tests__/revolution-ds-tokens.test.ts`
keeps it closed (five radii, three weights, contrast, no monospace, nothing on `:root`, loaded last).
