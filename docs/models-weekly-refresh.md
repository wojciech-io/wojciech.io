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
