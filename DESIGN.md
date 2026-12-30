# DESIGN.md

How wojciech.io looks and why. This is the first file to read before you build or change any visible part of the site, whether you are a person or a coding agent. `docs/design-system.md` lists tokens and components; where it disagrees with `src/styles/tokens.css` or `packages/mdx-components/styles/widgets.css`, the CSS wins. Voice and wording live in `docs/10-tone-of-voice.md`.

The point of this file is to stop the site drifting toward the average of everything on the web. Every rule below exists because the default would have been generic. Tests enforce the ones that can be enforced (see "What enforces this").

## Principles

1. **Rules, not boxes.** Structure comes from hairlines and one ink rule at the top of a section. A widget is never a filled, rounded card. The only objects are windows: code, terminal, screenshot.
2. **One mark per widget.** A small square in the head, the lime highlighter on the one figure that matters, or the "now" dot on a timeline. Never two marks fighting, never lime as a large fill inside an article, apart from the winning side of a comparison.
3. **Three registers, one grid.** Prose-side widgets read like an edited page. Number widgets read like an instrument. Code and process widgets read like a log. A widget belongs to exactly one register and borrows nothing from the others.
4. **Every figure has a source.** A number without where it came from and over what period is decoration. Stat and Benchmark carry a source line; do not remove it to make a layout tidier.
5. **Say less.** Text in a widget is a label, a value and one line of explanation. If a widget needs a paragraph, the paragraph belongs in the article.
6. **The column decides the layout.** Container queries, not viewport breakpoints. The one exception is margin notes, which are placed against the page.
7. **Complete at rest.** Motion starts from the finished state. Nothing waits at `opacity: 0` for a script. Reduced motion means no motion, not slower motion.

## Registers

| Register | Reads like | Widgets | Type | Mark |
|---|---|---|---|---|
| **Content** (A) | an edited page | Callout, KeyPoint, KeyTakeaway, TLDR, Quote, PullQuote, Steps, Compare, Comparison, DoDont, BeforeAfter, Accordion, Tabs, TwoUp, ThreadBlock, CaseStudyBlock | wojciech-io 400/500 | rule segment, square diode |
| **Numbers** (C) | an instrument | Stat, StatRow, StatGrid, MetricRow, MetricBoard, MetricDelta, StatCallout, ResultCard, NumberTicker, Benchmark, DataTable | wojciech-io 500 figures, 400 labels and source line | lime highlighter on one figure |
| **Code and process** (B) | a log | CodeBlock, Terminal, AgentFlow, Flow, ProcessFlow, StackLayer, TechStack, ToolCard, Diagram, Layers, ArticleTimeline | code font for commands and identifiers only | status diode, index numbers |

Margin notes belong to the content register: a `Callout` of type `note` or `tip`, placed inside `.prose-content`, floats into the right margin at 1100px and wider. Warnings and criticals stay in the column because they are not asides.

## Tokens

All colour comes from `src/styles/tokens.css`. Widget-level tokens live at the top of `widgets.css` (`--w-line`, `--w-line-strong`, `--w-rule`, `--w-lime`, `--w-good`, `--w-warn`, `--w-bad`).

| Role | Value | Notes |
|---|---|---|
| Paper | `--paper`: white light, `#0A0A0A` dark | the page |
| Fill | `--paper-2`, `--paper-3` | panels and bands, then pressed states |
| Ink | `--ink`, `--ink-2`, `--ink-3` | text, secondary text, captions |
| Hairline | `--line`, `--line-strong` | between rows, around inputs |
| Lime | `--lime` `#D2FF00` | the main button, the closing panel (or one key and the button where that panel is black), one mark per widget |
| Good, warn, bad | oklch tones, lighter in dark | text colour for deltas and statuses, never a fill |

**Type.** wojciech-io 400, 500 and 600. Headings and figures are 500 with tight tracking, text is 400. The Arabic and Japanese files load only on pages in those languages. Arabic headings have a line height of 1.3 and no tracking.

**Radius.** `--r-xs` 4px for chips, `--r-sm` 6px for buttons and inputs, `--r-md` 8px for panels and pictures. Only portraits are round.

**Spacing.** Widgets sit 2.25rem apart. Inside a widget: 0.875rem under a top rule, 0.75rem to 1rem between rows.

## Widget rules

- A widget root is `.w`. Inner selectors are written `.w .w-x` (0,2,0) so they beat the prose rules at (0,1,0) without `!important`. A root that is itself a prose element (figure) uses `.w.w`.
- Every widget imports `widgets.css` and has no `<style>` block and no Tailwind arbitrary value. The unit test checks this for every component.
- Reuse before adding: a new widget should compose `.w-eyebrow`, `.w-pill`, `.w-head`, `.w-list`, `.w-rail` and the figure classes before it adds a rule of its own.
- Scripts start on `astro:page-load`, not once at load, or they die after a client-side navigation.
- Motion is CSS first. Scroll-driven animation (`animation-timeline: view()`) is wrapped in `@supports` and `prefers-reduced-motion: no-preference`; a browser without it simply shows the finished state. One moment per widget: the highlighter sweeping across a figure, a benchmark line growing to its point, a timeline dot lighting. No stagger choreography, no counters that run on every scroll.
- Video clips are for short explainers and hero loops only, through `VideoLoop` (3 MB limit). Claude Motion exports MP4 and is not a way to animate a widget inside an article.

## What we do not do

These are the visual tells of a generated site, ranked by how often people name them. Each has a reason the site avoids it.

| Do not | Because | Instead |
|---|---|---|
| A rounded, filled card with a soft shadow around every block | it is the default of the most common component kit and the first thing readers recognise | a rule on top, space around |
| An accent bar down the left edge of a rounded box | same family of defaults | a rule segment on the top hairline |
| Coloured pills for deltas and statuses | dashboard chrome that says "template" | a coloured word, an arrow if it helps |
| Three equal feature tiles with an icon each | the layout every landing page converges on | a ruled list, or a single comparison |
| Gradient meshes, glass panels, glow | decoration standing in for hierarchy | none |
| Bars for two values | a bar chart with two bars is a table with extra steps | a point on a scale joined to zero by a line |
| Traffic-light dots on a window | chrome from somebody else's operating system | the filename and a language label |
| Big quotation marks as ornament | decoration | a rule and the quote in the heading size |
| Text that restates the heading | filler, and the commonest complaint after the look itself | delete it |
| Icons as bullets | noise | a dash, or nothing |

## Decisions

Newest first. Add to this list when you reject something, so the next session does not propose it again.

- **2026-12-29, the predictions article and its mail use the lime key.** The cover is the keyboard with the year on four keys.
  In the mail every bet has its own lime key on black beside its odds, and the encyclopedia with its MCP connector is one
  block. Rejected by Wojtek: small white line icons on black tiles, and the cup with the logo in its foam as the small mark
  in the head and the foot of a mail (now the plain lime key with the logo). In the article: a list the reader can take a
  side on, lines labelled at both ends, and shares as a hundred squares.
  How sure he is of a bet is a scale of five steps from a coin toss to almost sure (`lib/betLevel.ts`), with the lime key on its
  step and the word as the figure. Rejected: a bare percentage, which readers did not understand.
- **2026-12-29, the 404 is a key out of its place.** An outlined 404, a small chain and a numbered list said nothing. Now it is the
  keyboard of the site with the lime 0 thrown out between two 4s, the text beside it and never on the keys, and six short links.
- **2026-12-29, the stack is one lead in four drawings.** `/stack/` showed its 21 tools twice, on a map and as a list of cards.
  Now one lead opens the page, is counted, gets a reply and lands in the CRM, each a drawing with its tools as keys under it.
- **2026-12-29, a replaced model stands beside the one to take now.** On `/compare/` the replaced models were lists of links. The
  reader picks a maker and a version, and sees the new model with its score, cost and place. Every comparison stays in the page.
- **2026-12-29, the lower half of the Library is pictures and tiles.** It was one long list beside a reader, half empty. The four
  workflows show a part of their file (`data/file-pics.ts`, held to the files by a test). Prompts, repos and downloads are tiles
  with a key, one line and one action. Not chosen: the reader, which put a wall of text next to the list.
- **2026-12-29, a place on a list is drawn between its neighbours.** The place of a model for each job was a table of grey bars.
  The three best places are now pictures (`RankPicture.astro`): the model on its lime key, with the one above and the one below.
  The rest are one list: a white key with the job, who is first, and the place at the end of the row. `Compare` in an article puts the picked side first, on a raised card with
  ticks, and the other side lies on the ground beside it. Not chosen: whole lime rows, grey tiles with a number each, two halves of one ruled box.
- **2026-12-29, a case is three drawings, and a download shows its own rows.** The cases on GTM, Marketing and Growth were
  a dark box with bars, stats and a list, and nobody read them. Each is now a heading and three drawn cards
  (`app-drawings.tsx`, `data/lens.ts`), and a card carries a number only when the case has it: Marketing has none. A
  resource page shows one picture per file, and every word and number on it is read out of the file in the language of
  the page (`lib/filePictures.ts`). Kade is one wide drawing of saving a link, in place of three blocks of text.
- **2026-12-30, the end of an article and the predictions hub.** The hub of the predictions is a list of headlines, each with
  the sign of its topic on a grey key (`BetPages.astro`). The first bet, today's number and the winning one stood in every
  row at first; the owner found the page heavy with text, so they stay on the topic pages. At the top
  the keyboard of the cover is drawn live (`KeyBoard.astro`): the lime key goes down and a ripple runs through the rest. The
  owner turned down the grid of eleven grey keys, generated scenes with short names under them, a split-flap board of the
  bets, and the questions at the end. The map of all bets and
  the poll wait closed at the end (`Fold`): he found them in the way. Sources are plain rows: the
  page, who published it, an arrow. A mark stands there only when we have drawn it; the tiles with a first letter are gone.
  On a phone the contents list stays under the menu, names the section being read, opens over the text and closes after a
  choice, with the same round button as the questions. The links of a quoted person
  (`People`) are outlined buttons at the foot of the card, as on the author card. The card is outlined, not grey, agree
  and disagree carry a sign each, and the rows of two cards stand level (subgrid).
- **2026-12-29, one lime key sends people to the connector.** The section on `/models/`, the first card on `/resources/` and
  the banner in Wednesday's AI Espresso show the pad or the lime key of the covers, nothing new. The banners take turns: the
  pad, a price beside a white key, points beside a black key. Their figures are text and come from the ranking. Left out:
  an entry in the menu, whose panel is full, and a strip on the Home, which already has AI Wrapped.
- **2026-12-29, connecting an assistant is one pad with four keys.** `/models/connect/` opens on one rendered object the width
  of the page (`scripts/render-connect-pad.py`): a key for ChatGPT, Claude, Grok and Gemini and a lime cable. The pressed key
  chooses everything below it, and the steps are keys too, with the real names of the buttons and the paste step in lime.
  The answers are three covers the encyclopedia already has, with one large figure each, read from the data. Nothing flat lies
  on the object. Models: Teenage Engineering and Apple (one large object), Raycast (a row of keys), Zapier (the connection).
  Turned down by the owner: a page of text with a table of steps, called wordy, generic and not visual.
- **2026-12-29, the Weft page draws one figure per view.** Screens of the app in small panels were rejected as unreadable. Each view has one drawing with one number, on the demo's synthetic data, in the page's language. Not chosen: a gradient across a figure, which turns muddy in the light theme, a switch as large as the picture, and filled blocks for the pipeline: the stages are one thin line that goes down.
- **2026-12-29, the comparison hub is a scale per model, not a wall of cards.** A key per maker with its logo opens that maker's models. Each has a thin line from zero to its score, a small square at the end and faint ticks where the other models stand, so 65 against 34 is seen before it is read. Lime is only the maker's best. Not chosen: filled columns, a card per model.
- **2026-12-29, layers are thin corners, one inside the next.** The four layers of the agent article were four boxes with arrows. Now the indents say which layer works inside which, and lime marks only the last name. Not chosen: grey and black slabs, arrows.
- **2026-12-29, the invite under an article holds the form and a real issue.** It was a lime field with a button to another page. Now the form is right there, beside a straight sheet with the last issue that went out, and the only lime is the button and the small cup with the W. The footer leaves its own invite out on those pages. Not chosen: a tilted sheet, a large cup, a generic coffee icon.
- **2026-12-29, proof is drawn, never a screenshot.** Proof on the problem pages shows an app as the drawing it has on the
  Home (`AppCover` in `app-cards.tsx`), and a case or a note as its cover. Weft, Vetta and Unisono have their own drawings
  there: one large thing, one black chip, one lime field. The three reasons on "leads go cold" are an inbox, notes and a
  calendar. NotchCue shows its panel on the screen of a laptop, drawn, because there is no real capture; the film with an
  artificial person is gone. Lekto has four objects without words, and a pack page the three things you do. The AI CMO
  article has a plug that fits no socket and three lanes sorted by risk instead of generated images. The Stack keys stand
  straight and carry the mark of the tool they name. Turned down: raw app screens as pictures, cropped or whole; layers as
  a stack of plates in an article whose cover already shows one; comparisons as a wall of rows grouped by maker; the cup
  on a dark strip under every article; tilted tiles.
- **2026-12-29, a number is written the way the page's language writes it.** Polish, German, Spanish, Italian, Danish and Norwegian pages said "24.8%", "2,683 patients" and "$11.54" the English way. Now one function (`localNumber` in `src/lib/revolutionI18n.ts`, the marks of the CLDR) writes the decimal mark and the thousands mark per language: the string tables hold "24,8%" and "2683", a text that is only a number ("18.0%", "€12,400", "1.18M") is rewritten when the page is built and again by the React page, and prices on the model pages go through `money(n, lang)`. English, Japanese and Arabic keep the English form. The version of a product ("Opus 5.6") is a name, not a number, and never changes. Not chosen: a blanket replace of every point between digits, which rewrites versions; Intl in the browser, which can differ from the build. A test fails when an amount, a share or a number with thousands stays English in a table.
- **2026-12-28, films outside the problem pages.** On a company page with a film (Tekhuset) the scene is the first screen. It
  shows one lime object that rolls out from a row of grey ones; the wall is plain, so the title stands on its upper half with
  one sentence under it. The title takes the size of the scale (`--fs-h1`) and is centred, a deliberate exception from the
  left edge, because the object stands in the middle. Real brand logos lie on the boxes as raised lettering. The wall starts
  and the floor ends in the colour of the page, and the film melts into its own last frame at double density. Below the scene
  one line names the company with the role and period, and the brands that belonged to it. Models: Mercury, Superhuman, Ramp.
  Turned down by the owner: a busy shop behind the title, a title with a size of its own, a large title over an empty right
  half with the scene under it, and a narrow column beside the scene with a table of facts. In an article a scene is a figure
  of the column width (`FilmFigure.astro`).
- **2026-12-28, a model page opens on the key of its maker.** The flat mark on a lime tile read as a template. Now the mark is
  on a lime key that stands above the dark or white keys of the other makers (`scripts/model-covers.mjs`, `Cover.astro`), the
  way it is on the approved article covers. There are three angles, and models of one maker take them in turn. Not chosen:
  the mark as a stone monument in mist or a studio, with or without a person beside it, chips, speakers, lenses and film
  reels with the mark on them, layers of paper, blocks, reeded glass, lime fur, and liquid chrome.
- **2026-12-28, the weak spots got pictures that say something.** The company cards on Cases and the top of a company page
  use the drawn cover of the work, with the logo beside the words and not on the picture. The checklist on the lens pages
  lies on the ground of the covers instead of a lime field, and the three steps on Contact are one more ticket with the objects
  of the brief. Lekto, Kade and NotchCue open with the app's own window beside the headline (`AppScreen.astro`), never with
  a stock-looking photo. "What I turn down" on Now is a gate: the three refused things stop at it and one lime piece of
  work goes through. Every picture has a light and a dark version. Certificates stand five in a row, and a school without
  a logo we may use gets a topic icon, not a letter.
- **2026-12-28, the site icon runs out through the top edge.** The letter stays and its tall stroke now leaves the tile. It is
  flat at every size. Turned down: the same letter cut into lime porcelain on a phone's home screen (live for a few hours, the
  owner had it removed), the same letter as foam in the AI Espresso cup, the letter as a lime dish on a black saucer, and
  three rising steps dipped in lime.
- **2026-12-28, two lines on every film.** Without words nobody could tell what a scene stands for. Now one line names the
  problem from the start and a second one names the fix at the second the film shows it (`LINES` in `data/films.ts`). Both are
  page text in the site font, on the page colour that fades into the scene: bottom left on a wide window, at the top on a
  phone. A still shows both. A film now opens on its own first frame, so the ending is not shown before it.
- **2026-12-28, a card that leads on shows the page it opens.** "Next up", "Go deeper" and "Other problems" were grey boxes
  with a title. They now look like the article cards: a cover in both themes and the words under it, no box. Articles, cases and
  problems use their cover, a company the drawing of its Cases card without the logo, an app its window on the ground of the
  covers (`next-card.tsx`, `data/next-pictures.ts`). No card may be without a picture. With two cards the heading takes the
  first column. On a phone the picture stands beside the words.
- **2026-12-28, a problem page opens with a film.** The six still objects gave way to six rendered scenes: a hall where coins
  fall into shredders, carts that turn back, dials that disagree, a phone nobody answers, a card file and a wrench made for one bolt. The words stand on the
  plain page and the scene lies under them from edge to edge, because the scenes are full of detail and no text on them can
  be read. A film plays once when it comes into view and ends on the still that lies under it (`scene-film.tsx`), so with
  less motion, with data saving or before a film is ready the page shows that same still. Each scene has a light and a dark
  version, wide and for a phone. One lime thing per scene, and it is always the win. Under 3 MB a film.
- **2026-12-27, Now is three projects, what shipped, and what is turned down.** Two versions were turned down: rendered
  sections that looked glued together, and one rail with blocks down the page that nobody could read. Now every part is the
  same row, words beside one picture, in the pictures the site already has: the hall of the encyclopedia, the one cup of AI
  Espresso, the site on three phones, and a clipboard with three crossed lines (`render-pack.py`, `declined`). What shipped
  are the article cards of Insights. Dates come from the site's own data.
- **2026-12-27, six pages get a picture of their own.** GTM, Marketing and Growth opened on the same numbered list, Contact
  had no picture and Library had an empty right half. Now (`page-pics.tsx`):
  one rendered 3D object on each of GTM (four tools wired into one unit with a score and an approval switch), Marketing
  (a desk of faders, the channel without deals is off), Growth (the steps, the biggest loss in lime) and Library (a drawer
  of files), and on Contact the ticket of Book a call that fills in with the answers (since the same day the questions are the other half of that ticket: one object, one set of rules, a dotted tear line between the halves; every answer has its own small rendered object, one lime part each, standing on the rule under it: one camera, one floor line, contact shadows, because the owner found the first set, seen from above, to be hanging in the air). Each object is rendered twice, white for the
  light page and graphite for the dark one, transparent, with its shadow on the page itself. One lime part each. Only
  digits and makers' marks are on them, so nothing needs translating; made-up figures say "Sample data" beside them.
  Library lost its grey band and has the same top as the other three. Rejected by the owner on the way: black panels in
  the light theme, small flat HTML drawings beside the headline, the grey Library band. On Cases the picture of the first case stands clean: the name
  and the sentence are beside it once. Rejected by the owner: Stack as a keyboard of 21 tools with a compact list under it.
- **2026-12-27, a problem page opens with one object.** The owner turned down the old opening, a heading beside a
  small app screen nobody could read. Now one rendered object that shows the problem without words fills the first
  screen from edge to edge. In the light theme it stands in a real room (plaster wall, concrete floor, sun through a
  window), because the owner found plain light grey flat;
  the wall behind the words is almost white (about #e8eaea), because a grey one made the page hard to read; in the dark one it stands on black. The title is short, with
  one sentence under it, and on a phone it sits on the wall above the whole object. The objects: a message frozen in ice, a leaking bucket of coins, a sunken step, three
  dials that disagree, a card file that spills, a pocket tool. Each has one lime part. The picture is decoration, so it
  has an empty alt, and it is mirrored for Arabic. Over it stand the title, one sentence and two buttons; the app screen
  moved down to What I build, and the quoted question left the page (it stays on the overview).
- **2026-12-28, Home runs in four parts: problem, proof, offer, reading.** The owner said the page read as sections
  put together by force, with nothing leading from one to the next. The order is now hero and logos, then the problem on
  white (What is broken, Tools that never talk), the proof on one grey ground (Apps I built, the cases), the offer on
  white (Pick a way in, People I worked with), then AI Wrapped and Read more before the black ending. AI Wrapped moved
  down from under the logos, so the first thing after the hero is the visitor's problem. The grey ground runs from edge
  to edge with no gap between its sections. On it the app frame and the case cards are paper, so they stand off it. Pick
  a way in lost its own grey band and stands on white. The background changes only where the part changes, and no line
  or ornament parts two sections. Every gap is one `--section`. Every section heading on Home has the lime marker on its
  last words and no small label above it. The only small label left is the product name inside the AI Wrapped panel. The
  dark theme keeps the same parts with `--paper` and `--paper-2`.
- **2026-12-28, Apps I built is four cards with one piece of each app.** The owner called the window with tabs old and
  out of step with the tiles of What is broken. ChatGPT, Gemini and Claude each drew the section from one brief,
  against Cursor, Raycast, Supabase, Vercel, Stripe, Ramp, Clay and Attio, and the owner chose the ChatGPT one. A card
  is a cover with one piece of the interface standing in the light, then the mark, the name, the state, what the app
  does and one link. The whole card opens the demo (`app-cards.tsx`). The cover shows the sample data of the demo
  itself, in ink, greys and lime, and the section says it is sample data. The card under the pointer or the keyboard
  comes forward and the other three dim. On a phone the cards are one row to swipe. AI Systems shows the same cards,
  taken from the prerendered Home (`src/lib/homeApps.ts`). Rejected: real screenshots at an angle, which were too
  small to read and brought the colours of each app onto the page, and a grid of two wide and two narrow cards with
  drawn panels that ran into each other. The Library shows every app as a drawing too (`app-drawings.tsx`).
  In the tiles of What is broken the row of the big figure is now as high in every tile, so the name of the measure
  and the figure of today stand on one line across the row.
- **2026-12-28, What is broken is six tiles, and the one under the pointer comes forward.** The owner saw the list
  with a stage built and turned it down the same day: a stage half the page wide read as a second page beside the
  list, and he asked for tiles where the one he points at grows and the rest blur. A tile is set like a plan of Pick a
  way in and a case card: a cover with the object of the problem, a short name of what the figures measure ("Cost per lead"), under it the
  figure today struck through and the figure after the fix large, then the name of the problem, the fix in one sentence and the link "How I fix
  it". The whole tile opens the page of its problem. On a computer the six stand three in a row. The tile under the
  pointer or the keyboard grows a little, its light gets stronger and its object lifts, and the other five dim to half
  strength. They are never blurred: the first build blurred them and the owner asked to keep them readable. On a phone the tiles are one row to swipe with the same marks under it as the
  plans. Both figures of a problem use one measure, and the section says "Sample data" in every language. With less
  motion asked for, nothing grows or moves. Rejected on the way: the list of names with a lit stage (below), which is
  where the six objects come from.
- **2026-12-28, Read more is three articles, and AI Espresso shows once.** Its cards were AI Espresso, Insights
  and the Library, and the AI Espresso bar stands right under the ending, so the newsletter showed twice in a row and
  its new cover made the two cards beside it look like another site. The section now holds three articles, each with
  its own cover in one style, a small line with topic and reading time, the title, and one button to all articles. The
  Library stays in the menu and the footer.
- **2026-12-28, the Home stops on its sections.** The owner said the scroll ran past every block. The page now uses
  scroll snapping by proximity: a wheel or a swipe that ends near a section settles on it. The stop is measured from the heading, so every
  heading lands 48 px under the menu (28 px on a phone) whatever space its section keeps above it. The first build
  stopped on the edge of the section, and a section with no space of its own put its heading against the menu.
  It is never mandatory, so a long section, the pinned tools above all, scrolls freely inside. It is off for a visitor
  who asked for less motion and it applies to the Home only.
- **2026-12-28, What is broken is a list of six names and one lit stage (superseded the same day by the six tiles above).** The owner called the count with two arrows
  amateur and the two flat panels weak, and picked Ramp, Clay and Unify as the bar: a stage with its own light, one object
  with weight, small exact pieces of interface, a lot of air. The visitor now picks a problem by name. On a computer the
  six names stand in one column with a thin marker on the open one, and each closed name carries its two figures, the old
  one struck through. Beside them is the stage: a grey studio lit from one corner, the object of the problem with its
  shadow on the floor, the figure today and after the fix set straight on the stage, and two small cards that overlap, a
  chart and one decision with the lime button. On a phone the stage opens under its name. Both figures of a problem use
  one measure (26 h and 1 h, 190 EUR and 95 EUR), so they compare at a glance, and the stage says "Sample data" in every
  language. The button on the card is drawn and does nothing when pressed. This is the one place on Home where cards
  have a shadow and a surface is a gradient: the stage is a scene, like the renders, and the rule against shadowed cards
  still holds for every block of the page itself. The dark theme keeps the stage as a dark studio with dark cards.
  Rejected on the way: tilted screens and an app window with tabs, then a board of seven older variants and a toggle
  that hid the state after the fix.
- **2026-12-27, What is broken is one scene at a time: Today and After the fix.** The owner turned down the six tiles
  once they were live ("amateur, above all on a phone") and chose this out of three mockups, then asked for more drawing
  and less text in it. A scene is two panels side by side. Each holds one small drawing in the language of the tools
  section (thin outlines, pills, grey bars), one large figure and one sentence; lime marks one thing per panel. The
  figures are made up, so the first panel says "Example" in every language, and they carry no currency sign or
  thousands separator so they read the same everywhere. A computer shows one scene beside its name, its sentence and
  its link; six bars, a count and two arrows change it. A phone shows the scenes as a row to swipe, the next one in
  sight, and the same controls and the arrow keys move it. All six scenes are in the page from the start.
  Rejected on the way: a table of all six with a figure pair in each row, an accordion of six names, grey gradient
  panels with black chips, and panels that held only rows of text ("not graphic enough").
- **2026-12-25, What is broken is six tiles the visitor picks from.** The owner's question was whether a visitor
  understands that they are here to find their own problem. So the name of the problem is the largest thing on a tile,
  the lead says "Find your problem", and under each name stands one sentence about what is done with it and one link.
  Two tiles are wide and four are narrow, in the order 01 to 06. Each tile carries the object of the covers that stands
  for its problem (`objects.ts`), with one lime light behind it, which is the owner's choice over the rule on glow above.
  The tile you point at or reach with the keyboard lights up and the other five fade and blur; a touch screen shows all
  six at full strength, and with reduced motion nothing blurs or moves. The I am switch left the section.
  Rejected by the owner on the way: the app window with a table, side menu and tabs (generic), six broken sentences
  drawn letter by letter, a dark section, rendered icons, generated backgrounds, three equal columns with index
  numbers, a figure on every tile ("why the numbers"), a compact list and a tab selector.
- **2026-12-25, the Book a call mails are tickets.** The owner turned down three HTML versions: a flat number on lime
  beside the title, the date as rendered cubes over the full width, and small cubes beside the title. He picked this one.
  Every mail opens with a black ticket (`functions/_utils/lead-mail-html.ts`): a head, one big thing, and under a dotted
  tear line with two notches the facts. For the visitor it is the same ticket as in the booking window, so its head is the
  owner's photo with "1:1 call", and the letter under it is signed without a second photo; an alert has the logo there.
  The big thing is the hour for a visitor with a time, "Pick a time" for one without, and the person's name in an alert to
  the owner, with what happened above it. A white card under it holds the letter or the form. Lime is only in the logo and
  on the button. No cubes, no icons. The alerts are in Polish. The letter with the brief stays plain text, because it is a
  personal letter.
- **2026-12-25, Book a call is a ticket.** The owner chose a ticket for the mails after the call is booked and wanted the whole
  path to read as one: a personal, one to one event. The window is the ticket now (`book.tsx`, `book.css`). Its black half
  holds the host with his photo, the day and the hour in the largest type of the window, and stays through all three steps;
  the hour is faint until it is picked. When the call is booked the lower half turns black, with the name of the guest, and
  the mail shows the same ticket. The rendered cubes are gone from the window, and so are their pictures and their script.
  No ticket numbers and no "two places left": it feels exclusive because it is personal, not because of a made-up shortage.
  The buttons keep plain words. This replaces the refusal of large type below: then it was the number of the day.
- **2026-12-25, Book a call asks for a time, a name and an email.** The owner found the window of 2026-12-24 too complicated: two
  halves, a month grid, twenty-four hours at once, seven fields. Now it is one narrow window, the same on a phone and on a
  computer: a black strip with the date in words and as cubes, under it five working days and the full hours of one of them, then
  name, work email and an optional topic. Weekends and half hours show only when nothing else is free (`offer` in `book-cal.ts`).
  Gone: company, team size, the newsletter box, the chips and the split into morning, afternoon and evening. What the link knows
  (problem, role, path) still goes along with the lead. Do not bring a field back because it would be nice to know.
- **2026-12-24, one booking window on both halves of the site.** The Astro pages opened Cal.com's own grey popup while the
  React pages had ours. Both open the same window now (`CalEmbed.astro`, `book-astro.tsx`). An Astro page loads its code, its
  styles and its words only on the click, and a window that does not load sends the visitor to Contact. What the window
  inherits from an Astro page is evened out in `book-astro.css`; a test compares the two windows value by value.
- **2026-12-24, Book a call starts with the calendar, and the day is an object.** The old path asked for four fields first and
  then opened Cal.com in a frame with its own type and greys. Now: the time, one form, the confirmation, all drawn by us
  (`book.tsx`, `book-cal.ts`). The left side is black in both themes and holds the picked day as two rendered cubes in a lime
  cradle (`scripts/render-booking-cubes.py`). Everything else is the rest of the site: `.q-btn`, the
  field of the newsletter form, and one flat choice for days, hours and team sizes, the one of the brief on Contact: a line
  around it, lime when picked. The booked screen gives the whole window to the cubes. A phone gets the whole screen with the
  date as a strip on top. The owner turned down a first version without an object, cubes standing at an angle (they stand
  straight, equal and level now), a version with the number of the day as large type, and raised keys for days and hours:
  only the cubes have depth. Only the cubes of the picked day are loaded, after the window opens.
- **2026-12-27, Pick a way in stands on a band.** Cases, the plans, People and Read more were four white sections with cards in a row, and the owner said nothing parted them. The plans now stand on the off-white (`--paper-2`), edge to edge, as `.hs--band`. The covers start from white so they hold against the band, and the buttons that turn the carousel are filled with the paper. Thin lines between the sections were shown as well and turned down. Superseded on 2026-12-28: the grey ground now belongs to the proof, see the entry above.
- **2026-12-27, the plans of Pick a way in are set like the cards of Cases.** The first carousel went live with its own corner (20px), a heavy shadow, larger type and a sentence under the heading. The owner said it did not fit the type and the layouts of the rest of the Home. The turn in depth stays. A plan is now one column of the grid of Cases wide, with the corner, the edge, the title size and the body size of a card of Cases, and the plans to the sides end on the gutters of the page. The sentence under the heading is gone, as in Cases and People. The buttons that turn it are square like the other small controls. A version with three flat cards and no turn was turned down: the depth was the point.
- **2026-12-27, Pick a way in turns like a carousel.** The owner scored the three plans with coloured tabs 4 of 10: the objects were small and had nothing behind them. Each plan now opens with a cover built like the covers of the articles: the object of the plan, large, on a grey studio field with a lime glow, and the time it takes where a price would stand. The plan in front is sharp; its neighbours stand turned and blurred behind it and come forward on a click, on the two round buttons, or when the keyboard reaches them. Under 1200px the plans are a row to swipe, which cut the section on a phone from about 2100px to about 900px. The box by "You keep" and the mark in a circle by every point stay. The line with the price ("On request") is gone, since it said the same on every plan. The owner turned down rendered 3D objects in place of the drawn ones, and a cover with the figure as giant type (too much text, digits where the symbols were). A version with the small icons and the frame of "You keep" taken out went the same way.
- **2026-12-24, What is broken and Pick a way in, polish.** The scene window stands on the dark plate with no dark veil over
  the table: the veil read as a fault. No text in a scene is under 12px. Money is written the way the language of the page
  writes it. In Polish a one-letter word never ends a line (`holdShortWords`). The colour of a plan stays behind its tab.
- **2026-12-24, AI Wrapped is a plain item of the header, with a small lime "Hot".** The owner turned down the outlined pill with the question in it ("AI Wrapped: how old are you with AI?"): it had the only outline in the bar, a box in a box, and was louder than the menu and the booking button. The item is now set like About beside it, with the tag of the menu panels. A narrow phone shows "Wrapped". The question stays in the menu panel and on the page. This replaces the four states of the pill described on 2026-12-21.
- **2026-12-23, AI Systems shows AI instead of explaining it.** The owner called the old page weak, not graphic and wordy: a fake terminal, four principles, a list of tools that had gone stale and six grey cards. It now opens on five arches, each held by a lime keystone, with a steel bolt nobody needed lying in front (`scripts/render-arches.py`); the still is the page, and a one second film of the front keystone lies over it where motion is welcome. Then the agent in four pictures, the apps of the Home and one quote. The first version had the loop in six blocks of icons and a drawing of a folder; the owner called both filler. As on the AI pages of Ramp, Linear and Attio, a picture now holds one small piece of the program with real words in it, much air around it and a short caption under it. Also rejected on the way: a whole table beside a whole email, three equal cards, an oversized button and a lime field behind the scene. The page is one component in nine languages, with its texts in `src/data/aiSystemsPage.ts`. The apps are the section of the Home itself, taken from its prerendered page at build time (`src/lib/homeApps.ts`), so there is one of it. Rejected by the owner: bare screenshots of the apps, which were unreadable on a phone and looked like nothing else on the site.
- **2026-12-23, AI Espresso and Solutions open on renders of one family.** Both come from Blender with the same light and materials: glossy black and white, one lime, soft shadows. AI Espresso shows three espressos with a maker's mark in lime foam (`scripts/render-espresso-cups/`) and the closing sign-up shows the black one. Solutions shows six blocks with the names of the six problems on them (`six-blocks.tsx`, `scripts/render-broken-blocks.py`); one is broken, and each block is a link to its page. The names are text on the picture, so nine languages work. One round breaks the blocks in turn, pointing at one breaks that one, and with less motion or on a phone the picture stands still. The heights of the blocks mean nothing, so no number stands on them. Rejected by the owner: cards of news floating over the cup, a drawn coffee with a timer, and flat drawn bars. Rejected on the way: a lime rim of coffee, which looks like matcha. This replaces the pipe and the single cup below.
- **2026-12-22, AI Wrapped is a story over the whole screen, and a set of cards.** A pasted answer opens as a story: one card a fact, each with its own object and its own movement, on a screen that is never the colour of the card. The cards stay as a pile and the pile opens into a fan at the end, where one can be saved or shared. It replaces the two slides that played inside the picture. One clock drives it, so a pause holds the drawing as well; with reduced motion only the visitor turns the cards. No card says how rare it is or how anybody else did: nothing is collected, so nothing can be compared.
- **2026-12-23, the footer loses its second list.** The groups Articles and More under the columns are gone, at the owner's word: AI Systems, Model comparisons and All insights are in the menu on every page, and the four articles have links of their own from the pages around them. Tools and Now have no other link from every page, so they sit in the last row beside Privacy. This replaces the two labelled groups of 2026-12-21; the bare social marks stay.
- **2026-12-23, `/models/` is a landing page that tells why it exists.** The owner rejected the first scroll story: four giant names on black that explained nothing, with films that stood still on their phone. Read for it: Veo, Google Flow, Seedance 2.0, Ray 3.2, Runway, AirPods Pro, Linear. They say one thing for each screen and show it at once. Ours has seven chapters (`src/components/hub/Story.astro`): what is inside, the best model for each job, what one report costs, two or three side by side, a page for every model, where the points come from, and the prompt again. Each shows real data and ends in a link. The films there are pictures on a canvas that follow the scroll (`src/lib/frames.ts`, `scripts/pack-frames.mjs`), because an iPhone that saves battery refuses to play a video; the opening switches to the same pictures when `play()` is refused. With less motion the picture changes only with the words. Rejected: a room of black with a word on it.
- **2026-12-27, one cup for AI Espresso outside its own page.** The footer, the menu and the share picture each showed something else (a small cup, a cost chart, a drawn cup with English words in every language). All three now use one render, a lime cup from above on a graphite saucer (`scripts/render-espresso-cups/top.py`). Words stand beside the cup, never on it, and the share picture sets them per language.
- **2026-12-23, the encyclopedia ends the way it opens.** The last screen of `/models/` first repeated the fifteen jobs, as black buttons and then as a ruled list; the owner called the first strange blocks and the second flat. It was the third list of the same jobs on one page. Now it is the opening turned round: the same hall in lime with one black block, and the same prompt, which works from there. Headings say what is in the section ("What one report costs"), because the owner read the first set ("Do not take my word for it.") as slop. In the same review the drawn cup in the AI Espresso bar above the footer gave way to the rendered cup of the newsletter page (`cup-3d-foot.webp`, no shadow, for the dark ground), on both halves of the site.
- **2026-12-22, the encyclopedia opens on a film, and the comparison has a keyboard.** The owner found `/models/` flat and asked for an opening on the level of a model launch. Seen for it: Seedance 2.5, Kling 4.5, Ray 3.2, Veo 3.1, Google Flow, Runway Gen-4.5, Gemini, iPhone and Teenage Engineering. What they share is one object across the whole width, a few words, and movement that says what the product is. Ours starts over a dark hall of hundreds of blocks with one lit in lime, comes down to a row of volumes with one maker on each, and lets two of them take their turn: many models, then the one for the job. The films come from Gemini after our brief and stills; every mark was checked frame by frame, the mark of Claude was redrawn wrong when it lit up and was replaced with the real one, and the green was lifted to the site's lime. The film with columns lost its logos, because heights next to logos read as a ranking nobody measured. The question and the prompt stand on it, in a black room in both themes. The films are decoration: with less motion or data saving they stay on their first picture, and a new film only has to replace `public/models/film/makers.mp4` and `makers.webp`. On `/models/compare/` a rendered keyboard (`scripts/render-model-keys.py`, `Keys.astro`) has one key for each maker: the compared ones are down, the winner's is lime, the others are black in the light theme and white in the dark one. Rejected on sight: 15 pictures made for an invented coffee brand, because it was a collage about the coffee and not about the models.
- **2026-12-22, the model picker does one thing.** `/models/` picks a model for a job. The full list by type and the side by side table left it, because `/models/all/` and `/models/compare/` already do both. Four cards lead there, and each shows a piece of the page it opens, drawn from the live data: a table crop, a film of two keys taking turns, the makers as keys, three steps. Captions on all model pages are 14px and the smallest label is 13px (`.m-pg`), because 12px was hard to read. A single video sits beside its title in one panel, so no empty column is left. Rejected: grey cards with only a heading and a line of text.
- **2026-12-22, every page for two models opens on its own picture.** On `/models/compare/<a>-vs-<b>/` the first screen is one fact about the two, drawn to the edges in the language of the covers (`PairArt.astro`): the score on a seam, two prices in true proportion, two scores, the minutes of a task on a dial, a key for every job, one maker's mark cut in two, or two coins whose areas compare the way the prices do. It is HTML, so its numbers come from the data, and links to other pairs show the same picture. Two pairs never share a composition: a new pair needs a new one. Rejected by the owner: the same split of two flat colours with a giant number on every pair, and rows of small identical coins. Below it: when to take which, one axis with the lead in every job (gaps of 2 points or less are grey), a race at the measured writing speed, and the price of a finished task. Lime is the winning side, so the closing panel is grey.
- **2026-12-22, mail titles in the site's typeface, as pictures.** Gmail drops the web font, and the owner rejected the confirmation in Arial. The confirmation and the welcome note open on one black head with the title drawn in wojciech-io, and the confirm button is a picture of itself; alt text carries the words. Running text cannot be a picture, so its fallback starts with Google Sans, which Gmail loads for itself. This is the exception to "no words in a picture": these mails exist in English only.
- **2026-12-22, Solutions opens on a broken pipe, and the problems are pictures.** The first screen is grey from edge to edge with a rendered pipe that lost a piece and the money falling out; the page's one lime area stays the closing panel. The six problems are two to a row, each led by its cover at full size. Rejected by the owner: the list of six rows with a small picture, a heading and two columns of text.
- **2026-12-22, AI Espresso opens on lime with a real cup.** The owner called the page ugly and not graphic. The first screen is lime from edge to edge in both themes, with a rendered 3D cup (black, white, lime spoon) and the three stories of one issue as slips around it. No words are baked into a picture, because the old one said "3 stories a day" in all nine languages. The tools are one large line of type, not 32 tiles. The closing sign-up is grey, so the page has one lime area.
- **2026-12-22, the closing panel gets a picture.** The panel that ends a page had an empty right half and its buttons far from the text. The words and the buttons now stand together on the left and one picture leaves through the edge: a calendar with "30 min" on lime where the page asks for a call, a keyboard of tools with one lime key on black where the page is about tools (AI systems, the stack, the apps). The owner approved both, each in its own place. `src/styles/closing.css` serves both halves of the site. Gone: the "Next step" label and the small portrait. Rejected: his cut-out portrait in the panel, and a giant "30", which says less without its unit.
- **2026-12-21, the Wrapped pill on a phone, and what it promises.** The pill asks the question Wrapped answers, how old you are with AI (the AI age), in four states by the room the bar has: the long label, the hook in an outlined pill, the hook without the outline, and the bare name "Wrapped" (menu.css, thresholds measured per state and carrying 6% for Linux). Below 560px Search leaves the bar and is the first row of the phone menu, because the Spanish booking button alone is 158px and left 56px of the cell at 375px; the booking button is never shortened or hidden. The first screen of the phone menu also carries a flat grey row for Wrapped (tag, name, one line) under About, in every language and at every width, and the bar does not repeat it while the menu is open. The menu cover of Wrapped carries the badge of the sample year, so the picture shows the AI type and the AI age. The words are a question, not a label: a first version said "AI type and age" and read as a field name, so it became "Your AI age?" in the pill and "How old are you with AI? One question, one picture" in the menu. Reason: at 375px the pill had vanished in Polish, German, Danish, Norwegian, Italian and Spanish, and nowhere on the site did it say what Wrapped tells you. Rejected: a lone lime tag with no word, a second line under the bar (it moves every page down), a shorter booking label, an arrow or an icon tile on the row.
- **2026-12-21, one rhythm on the Home.** Every gap between two Home sections is one `--section` (`tokens.css`), measured from the last thing you see in one section to the first in the next; no section keeps a fixed padding of its own. The pipeline's sticky stage fills the window, so it hands the empty rest under its last card to the next section (`--pq-tail`). The owner had measured 46 to 264 px between sections at 1024 px. In the same review: the references row is two quotes and a third card with the count and faces of everyone else, linking to all of them, because two cards and an empty column read as "only two people"; card titles and quotes wrap `pretty`, headings and short two-line labels `balance`; the AI Espresso bar shows the drawn cup object (square, whole) instead of the 16:10 cover cut to 4:3, with the title on the line of the e-mail field. Not chosen: a third quote picked without the owner, two cards stretched to the full width, a square crop of the cover (the cup is cut in the file itself).
- **2026-12-21, the footer: bare social marks, a heading on every group.** The seven social marks are plain 22px glyphs in a 44px tap target with no tile behind them (up to 24px an icon is bare, see 2026-12-17), and the first glyph sits on the text edge. The articles and the pages that have no column (AI Systems, Model comparisons, Tools, Now) are two labelled groups, Articles and More, in one row each on a wide screen with the links starting on one line; on a phone the articles are a ruled single column and the pages a two-column grid. Reason: nine links in one unlabelled run, with no grouping, looked unfinished next to the icon columns above them, and a live look at Linear's phone footer showed every link group under its own heading in two columns. Phone columns keep their line icons; a long label (German, Spanish, Norwegian, Danish at 360 to 375px) may wrap to two balanced lines, and the row grows so two wrapped neighbours never touch. Rejected: dropping the icons from the footer columns on phones, one unlabelled list of all nine links, a tile behind a 22px mark.
- **2026-12-19, the AI Espresso mails look like the site.** One template for the confirmation, the welcome note and the issue (`apps/subscribe/src/email/`, `docs/ai-espresso-email.md`): white cards on a grey page, the typeface and the covers' language in pictures because Gmail and Outlook load no web font, a black company tile beside every story, the podcast's own cover on a black card and the 30-minute call on lime at the end. The first version, one white sheet with small keys, was rated average against the benchmark newsletters.
- **2026-12-17, no arrows on buttons or links.** A button says what it does in words and nothing else: no arrow, chevron, ↗ or round icon chip, whatever its colour (lime, ink, ghost, outline), and every button keeps a centred label and the height of its neighbours. An internal text link (All cases, View all, Read the story) has no arrow either; when it stands alone it is underlined in `--line-strong` and the line darkens on hover, and inside a card the card itself is the target. A text link that leaves the site may keep a small ↗ after the words, at text size and in the text colour, never in a circle. Reason: the owner called the arrows weak AI slop, and a live check of 13 product sites the same day found 11 with no arrow on their main buttons (Linear, Vercel, Framer, Ramp, Clay, PostHog, Attio, Resend, Mercury, Cursor among them); only Stripe puts its chevron on almost every button. Arrows stay where they mean a direction: carousel and previous or next controls, Back, Back to top, the send button of the prompt, menu and breadcrumb chevrons, key hints, and arrows inside the drawn diagrams. Rejected: an arrow that slides on hover, an arrow or ↗ in a round chip at the end of a button.
- **2026-12-17, no arrows on cards.** A card that is one link (related reading, a case, an app, a way to get in touch, a row on the 404 page, the "All on LinkedIn" tile) has no arrow, chevron or chip, and a case card has no "Read the case" line: the whole card is the target. On hover and on keyboard focus the card takes a light tint of the ink colour and its title is underlined; the focus outline stays. Reason: the owner asked how the best sites do it, and a live check of the same 13 product sites found no arrow at rest on blog cards on all 13 and on app tiles on 6 of 8; case cards were split, half with nothing and half with a small "Read story →" line, and only 3 sites used a round arrow chip. Rejected: the lime fill and lift on hover, an arrow that appears only on hover, a "Read the case" line.
- **2026-12-17, icons and pictures in the language of the covers.** The owner approved the covers and asked for the rest to follow them. Three sizes: a plain line in the text colour up to 24px; a key (`.ky` in `apps/revolution-home/src/keys.css`) from 36 to 72px for an icon or a maker's mark, white or graphite, lime or the maker's own colour only on the one that is picked; an object (`data/objects.ts`, drawn by `obj.tsx` and `Obj.astro`) from 96px, one per card, with lime on the part that matters. This is the one exception to "three equal tiles with an icon each": an object stands for what that card sells, never for decoration. Rejected: the rendered 3D tiles, the dark photos of a cup, a book and a shelf on the Home, numbered pills on the service cards.
- **2026-12-16, one menu for both halves.** The React and the Astro pages draw the same header from `src/lib/menu/` and `src/styles/menu.css`. A panel is plain links on the left and one large picture on the right; the picture changes with the link under the pointer and takes a light or a dark ground with the theme. The phone menu has two levels: large names first, then one picture and the links of a group. Pictures are single full-frame compositions in `public/revolution/h/menu/`, each saved twice (`-light`, `-dark`). Rejected: tiles with small drawn charts or icons, small dark thumbnails beside links, stock photos, a portrait in the menu, and the sign-up form inside a panel (it stays on `/newsletter/` and in the closing block).
- **2026-12-16, one look with the new site.** The Astro pages take their colours, type and radii from `apps/revolution-home/src/tokens.css`, the file the React pages use. One typeface (wojciech-io) in three weights, with its own Arabic and Japanese parts; code keeps a system monospace. Panels are a flat grey fill with no border and an 8px corner. One lime panel closes a page. Light is the default and the system setting is ignored; only the visitor's own choice (`ws-theme`) changes it. Dropped: the serif for figures, the monospace labels, uppercase eyebrows, the warm paper colour and gold on `/ar/`.

- **2026-10-20, widgets v3.** Replaced the v2 look (filled rounded panels, sans numerals, coloured pills) with three registers. Reason: the owner called v2 generic, and community research on AI-built sites names the default component-kit look as the single most recognisable tell. Rejected: keeping the v2 panels and only recolouring them; a fourth, decorative serif display face for headings (cost and drift); bar charts for two-value comparisons.
- **2026-10-20, article layout.** The sticky "On this page" rail is now an in-column list (open on wide screens, closed on a phone, which had none before). Reason: the right margin now belongs to margin notes, and notes aligned to their paragraphs need that space. Rejected: moving the rail to the left (no room inside the 6xl container), widening the container for articles (content stays in `max-w-6xl`).
- **2026-10-20, Newsreader.** One weight, no italic. An italic file costs 24 KB for a handful of words; "vs." is set upright.

## Review rubric

Score a new or changed widget before merging. Anything below 12 of 16 goes back.

| Question | 0 | 1 | 2 |
|---|---|---|---|
| Does it use only hairlines, space and the flat grey fill? | shadow or border box | partly | yes |
| Does it carry exactly one mark? | none or several | one but off-role | one, on the right element |
| Is every number sourced and dated? | no | some | all |
| Does it stay in its register's type roles? | invents sizes | one stray | none |
| Does it work at 390px without a second layout? | breaks | scrolls or wraps badly | container query stacks it cleanly |
| Is it complete with scripts off and motion reduced? | blank | partly | fully |
| Does the text say something the heading does not? | restates | partly | adds |
| Could it be mistaken for another site's widget? | easily | maybe | no |

## What enforces this

- `src/__tests__/widgets-stylesheet.test.ts`: every widget imports the one stylesheet, has no style block, defines every `w-` class it uses, starts scripts on page load, and the stylesheet has no filled rounded card, no unloaded font weight, and the serif only in the roles above.
- `tests/built/widgets-render.test.ts`: no `[object Object]`, no `undefined`, no empty widget heading in any built page.
- `tests/e2e/typography-budget.spec.ts`: no more than 24 distinct text styles on the budget page.
- axe on the fixture and on real articles, in both themes, at 1280 and 390 pixels.

## Where things live

| What | Where |
|---|---|
| Tokens | `src/styles/tokens.css` |
| Fonts | `src/styles/global.css`, files in `public/fonts/` |
| Widget stylesheet | `packages/mdx-components/styles/widgets.css` |
| Widget components | `packages/mdx-components/components/` |
| Article layout and margin column | `src/pages/insights/[slug].astro`, `src/pages/[locale]/insights/[slug].astro` |
| In-column contents list | `src/components/article/ArticleToc.astro` |
