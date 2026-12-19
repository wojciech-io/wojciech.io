// Writes new rows into one list file of src/data/model-lists and leaves its header as it is.
import { readFileSync, writeFileSync } from 'node:fs';

export const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
export const today = () => new Date().toLocaleDateString('sv-SE');

/** `lines`: the new rows, best first. A row the page no longer has is kept at its old numbers and returned as `lost`.
 *  Fewer than half the rows of the file is read as a broken page: nothing is written and it throws. */
export function rewrite(file, lines, dated) {
  const all = readFileSync(file, 'utf8').split('\n').filter((l) => l.trim());
  const head = all.filter((l) => l.startsWith('#')); const had = all.filter((l) => !l.startsWith('#'));
  const name = (l) => key(l.split('|')[0]);
  const found = new Set(lines.map(name)); const lost = had.filter((l) => !found.has(name(l)));
  if (had.length - lost.length < had.length / 2) throw new Error(`only ${had.length - lost.length} of ${had.length} rows found again`);
  const stamped = head.map((l) => (l.startsWith('# read:') ? `# read: ${today()}` : l.startsWith('# dated:') && dated ? `# dated: ${dated}` : l));
  writeFileSync(file, `${[...stamped, ...lines, ...lost].join('\n')}\n`);
  return lost.map((l) => l.split('|')[0]);
}
