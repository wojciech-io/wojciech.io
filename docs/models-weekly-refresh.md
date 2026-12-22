# Weekly refresh of the model pages

The pages under `/models/` are built from the text files in `src/data/model-lists/`.
One file is one public list: where it was read, when, on what terms and its rows.
This is the routine for reading them again. It runs every Saturday and ends in a
pull request. It never merges.

## Rules

- A number that was not read stays as it was. Never estimate, copy from another
  list or fill a gap.
- A page that asks for a login, shows a CAPTCHA, answers with a bot wall or
  forbids automated reading is not refreshed. Report it, do not work around it.
- A new list goes in only when its terms plainly allow reuse with credit, it
  measures the job it is attached to and it covers most of our models.
- Picks are never typed by hand. The rule is in `src/lib/models.ts`.
- No paid model API calls.

## Steps

Start from a new branch off the newest `origin/main`.

1. Read the lists. Each script writes into the list files and names what it
   could not read.

   ```bash
   NODE_USE_ENV_PROXY=1 node scripts/models-read-arena.mjs
   ```

   ```bash
   NODE_USE_ENV_PROXY=1 node scripts/models-read-aa.mjs
   ```

   ```bash
   NODE_USE_ENV_PROXY=1 node scripts/models-read-open.mjs
   ```

2. Look at what the scripts said:
   - a model "on the list with no price" stays out of that list until a price is
     read from its publisher;
   - a line "kept" at its old numbers is named in the pull request;
   - a new release from a maker we list is named in the pull request. It is added
     (one line in `_models.txt`, one in `_specs.txt`) only when it is a model
     people can use and at least one list has a number for it.
3. The list no script reads yet: `voice.txt`. Say in the pull request that it
   was not refreshed and keep its `# read:` date. `backend.txt` comes from the
   same Arena dataset as the vote lists, with its own price: the median dollars
   of one task. Its score is measured from the average model, which stands at 0.
4. Retired models: check the makers' deprecation pages for the models in
   `_models.txt`. A retired one gets the date in the last column. It stays on the
   lists and no pick names it.
5. Set `# checked:` in `_models.txt` to today and build:

   ```bash
   node scripts/models-build.mjs
   ```

6. Test and build the site:

   ```bash
   npx vitest run
   ```

   ```bash
   npm run build
   ```

   The build rewrites `src/data/shipped.json` and `src/data/stack-stats.json`.
   Do not commit them.

   The longer texts on each model page (`src/data/model-texts.json`) take their numbers from the data, so a new price, speed or rank needs
   no edit there. See "The longer texts" below. Run this to see which of them the
   new numbers left out, if any:

   ```bash
   npx vitest run src/__tests__/model-texts.test.ts
   ```

   It prints one line per text that is hidden and why. Name those in the pull
   request. Do not rewrite them in the same pull request.

   The pages are in eight more languages (`/pl/models/` and the others). Numbers,
   names and picks need nothing: the sentences around them are templates in
   `src/data/models-i18n/`. A list whose description (`test`) changed shows that
   description in English until it is translated. To translate it, set
   `DEEPL_API_KEY` in the environment and run the script; it sends only what is missing and drops what
   no page says any more:

   ```bash
   NODE_USE_ENV_PROXY=1 node --experimental-strip-types --no-warnings --import ./scripts/i18n/_register.mjs scripts/i18n/translate-models.mjs
   ```

7. Open a pull request. In it: which lists were read and their dates, which were
   not, which models are new or retired, and every pick that changed (compare the
   `/models/` answers with production). Do not merge.

## The longer texts

`src/data/model-texts.json` holds the lead, the short note, the "instead" line,
the use and skip lines and the questions for each model. No number is typed in
them. A number is a slot, filled from the data when the page is built:

| Slot | Gives |
|---|---|
| `{task}` `{minutes}` `{speed}` `{priceIn}` `{priceOut}` `{context}` `{index}` | the model's own cost of one task, minutes, speed, prices, context window, index |
| `{rank:copy}` `{of:copy}` | place and list size in a job (job ids: `images ads video voice copy articles stories research slides finance reports automation quick frontend backend`) |
| `{gpt-6-3-astra.task}` `{gpt-6-3-astra.rank:copy}` | the same, for another model by its slug |

A claim the data can prove or disprove (last place, cheaper than another model,
open weights, how many jobs it is ranked in) carries a marker that prints
nothing: `{?rank:copy=of:copy}`. A marker is `value op value` with `= != < <= > >=`;
a value is a slot without braces or a whole number, with `+n`, `-n` or `*n`.
Extra fields: `open` (1 or 0), `jobs` (jobs with a place), `best` and `worst`
(the job where the model has its best or worst place, compared with a bare job id).

The rule:

- A text is shown unless a marker is false or unreadable, or a slot has no
  value. Then that one text is left out, not the whole page.
- A digit typed into a text is still checked against the data, as before, so a
  stray number cannot go stale. Small numbers are written as words.
- A new claim that the data can test gets its marker when it is written. An
  evaluative word (solid, decent, weak) is not tested. Keep those to what stays
  true for months.
- Polish uses the same slots and markers. Nothing here needs DeepL.
- The other seven languages are translated from the English and show up on the page as
  soon as the file has them. `scripts/i18n/import-model-texts.mjs` puts them in and leaves
  out a text that lost a field, a slot or a marker, or that has a typed number. When an
  English text changes its slots, the test names the translations to update.
