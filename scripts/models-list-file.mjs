// Writes new rows into one list file of src/data/model-lists and leaves its header as it is.
// The rows come from pages on the web, so each one is checked before anything is written: a row is a
// model name and numbers split by "|", on one line. A row that could open a comment, add a header line
// or break into a second line stops the whole file and nothing is written.
import { readFileSync, writeFileSync } from 'node:fs';

export const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
export const today = () => new Date().toLocaleDateString('sv-SE');

/* a name: no "#" or space first, no "|", no line break or other control character, at most 80 characters */
const NAME = /^[^#|\s\p{C}][^|\p{C}]{0,79}$/u;
/* a field after the name: a number, yes, no or nothing */
const FIELD = /^(-?\d+(\.\d+)?|yes|no)?$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** True for a row a list file can hold: "name|number|number", one line, nothing else. */
export function isRow(line) {
  if (typeof line !== 'string') return false;
  const [name, ...rest] = line.split('|');
  return rest.length >= 1 && NAME.test(name) && rest.every((f) => FIELD.test(f));
}

/** Throws on the first row or date a list file should not hold, so a page that changed shape writes nothing. */
export function check(lines, dated) {
  for (const l of lines) if (!isRow(l)) throw new Error(`not a list row: ${JSON.stringify(String(l)).slice(0, 80)}`);
  if (dated !== undefined && dated !== null && !DAY.test(String(dated))) throw new Error(`not a date: ${JSON.stringify(String(dated)).slice(0, 40)}`);
}

/** `lines`: the new rows, best first. A row the page no longer has is kept at its old numbers and returned as `lost`.
 *  Fewer than half the rows of the file is read as a broken page: nothing is written and it throws. */
export function rewrite(file, lines, dated) {
  check(lines, dated);
  const all = readFileSync(file, 'utf8').split('\n').filter((l) => l.trim());
  const head = all.filter((l) => l.startsWith('#')); const had = all.filter((l) => !l.startsWith('#'));
  const name = (l) => key(l.split('|')[0]);
  const found = new Set(lines.map(name)); const lost = had.filter((l) => !found.has(name(l)));
  if (had.length - lost.length < had.length / 2) throw new Error(`only ${had.length - lost.length} of ${had.length} rows found again`);
  const stamped = head.map((l) => (l.startsWith('# read:') ? `# read: ${today()}` : l.startsWith('# dated:') && dated ? `# dated: ${dated}` : l));
  writeFileSync(file, `${[...stamped, ...lines, ...lost].join('\n')}\n`);
  return lost.map((l) => l.split('|')[0]);
}
