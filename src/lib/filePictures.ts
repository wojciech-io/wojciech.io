// What the picture of a download shows (components/resources/FilePicture.astro). Every word and number on it is read out of
// the file itself at build time, in the language of the page, so a picture cannot say something the file does not.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import type { LeadMagnet, MagnetFile } from '../data/leadMagnets';

export type Point = { n: string; t: string };
export type FilePicture =
  | { kind: 'points'; points: Point[] }
  /** `on`: the row that carries the lime. `cols`: the widths of the columns, as in CSS. */
  | { kind: 'table'; head: string[]; rows: string[][]; on: number; cols: string }
  | { kind: 'moves'; rows: string[][]; on: number }
  | { kind: 'code'; head: string; rows: string[]; on: number; end?: string }
  | { kind: 'bars'; head: string; rows: { t: string; v: string; share: number; more: number }[] };

const read = (href: string) => readFileSync(join(process.cwd(), 'public', href), 'utf8').replace(/^\uFEFF/, '');

/** Rows of a CSV with quoted cells. The translated files of some languages use a semicolon. */
export function csvRows(text: string): string[][] {
  const cut = text.split('\n', 1)[0].includes(';') ? ';' : ',';
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  const push = () => { rows[rows.length - 1].push(cell); cell = ''; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === cut) push();
    else if (c === '\n') { push(); rows.push([]); } else if (c !== '\r') cell += c;
  }
  if (cell || rows[rows.length - 1].length) push();
  return rows.filter((r) => r.length > 1);
}

/** "runs_with_mention" as a person would write it, and without "(fictional)": the page says it once. */
const words = (x: string) => x.replace(/_/g, ' ').replace(/\s*[(（][^()（）]*[)）]\s*$/, '');
const num = (x: string) => Number(x.replace(',', '.'));
const pick = (rows: string[][], cols: number[]) => rows.map((r) => cols.map((c) => words(r[c])));
/** "7. One rule decides" is point 7. A point without a number keeps none. */
const point = (x: string): Point => { const [, n = '', t] = /^(?:(\d+)\.\s*)?(.*?)[.。]?$/.exec(x)!; return { n, t }; };

export function filePicture(magnet: LeadMagnet, file: MagnetFile): FilePicture {
  const name = basename(file.href);
  const table = (cols: number[], widths: string, from: number, to: number, on: number): FilePicture => {
    const [head, ...rows] = csvRows(read(file.href));
    return { kind: 'table', head: pick([head], cols)[0], rows: pick(rows.slice(from, to), cols), on, cols: widths };
  };
  switch (name) {
    case 'test-submission-sheet.csv': return table([0, 5, 20], '6em 1fr 8em', 0, 4, 2);
    case 'monthly-run-log-template.csv': return table([4, 7, 10], '6em 1fr 1fr', 0, 3, 1);
    case 'test-set-30-questions.csv': return { kind: 'points', points: csvRows(read(file.href)).slice(1, 4).map((r) => ({ n: r[0], t: r[4] })) };
    case 'redirect-map-template.csv': return { kind: 'moves', rows: csvRows(read(file.href)).slice(3, 6).map((r) => [r[0], r[6], r[7]]), on: 0 };
    case 'monthly-summary-template.csv': {
      const [head, ...rows] = csvRows(read(file.href));
      return { kind: 'bars', head: words(head[5]), rows: rows.map((r) => ({ t: r[0], v: `${r[5]} / ${r[2]}`, share: num(r[5]) / num(r[2]), more: 0 })) };
    }
    // a workbook is not text: its rows are the rows of the sample beside it
    case 'saas-tool-cost-ledger.xlsx': {
      const [head, ...rows] = csvRows(read(join(dirname(file.href), 'tool-cost-ledger-sample.csv')));
      return { kind: 'table', head: pick([head], [0, 3])[0].concat('EUR'), rows: pick([rows[0], rows[2], rows[5], rows[4]], [0, 3, 11]), on: 2, cols: '1fr 9em 5em' };
    }
    case 'tool-cost-ledger-sample.csv': {
      const [head, ...rows] = csvRows(read(file.href));
      const top = Math.max(...rows.map((r) => num(r[12]) || 0));
      return { kind: 'bars', head: head[12], rows: rows.filter((r) => num(r[12]) > num(r[11]) && num(r[11]) > 0).slice(0, 2).map((r) => ({ t: r[0], v: r[12], share: num(r[11]) / top, more: (num(r[12]) - num(r[11])) / top })) };
    }
    case 'write-proposal.schema.json': {
      const status = JSON.parse(read(file.href)).properties.fields.items.properties.status.enum as string[];
      return { kind: 'code', head: '"status"', rows: status.map((x) => `"${x}"`), on: status.indexOf('missing') };
    }
    case 'example-proposal.json': {
      const fields = JSON.parse(read(file.href)).fields as { field: string; status: string }[];
      return { kind: 'table', head: ['field', 'status'], rows: fields.map((f) => [f.field, f.status]), on: fields.findIndex((f) => f.status === 'missing'), cols: '1fr 9em' };
    }
    case 'evaluator-prompt.md': {
      const codes = ['unsupported', 'mislabelled', 'source_instruction'].filter((c) => read(file.href).includes(`\`${c}\``));
      return { kind: 'code', head: 'block', rows: codes, on: 0 };
    }
    default:
      if (!name.endsWith('.md') || !existsSync(join(process.cwd(), 'public', file.href))) throw new Error(`No picture for ${file.href}: add one to src/lib/filePictures.ts`);
      return { kind: 'points', points: magnet.points.map(point) };
  }
}
