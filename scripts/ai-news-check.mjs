// Check the AI news log and print what /models/ could take from it. Reads only; writes nothing.
//
//   node scripts/ai-news-check.mjs          problems (exit 1 if any), then proposals for /models/
//
// The procedure that fills the log is docs/ai-news-log.md.
import { readLog, problems, proposals } from './ai-news-lib.mjs';

const entries = readLog();
const bad = problems(entries);
const ideas = proposals(entries);

console.log(`ai-news: ${entries.length} items in the log`);
if (bad.length) {
  console.log(`\nProblems (${bad.length}):`);
  for (const p of bad) console.log(`- ${p}`);
}
console.log(ideas.length ? `\nProposals for /models/ (${ideas.length}), nothing is changed:` : '\nNo proposals for /models/.');
for (const p of ideas) console.log(`- ${p}`);
process.exit(bad.length ? 1 : 0);
