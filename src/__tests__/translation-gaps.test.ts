import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { boxLabel } from '../../packages/mdx-components/lib/labels';

const DIR = 'src/content/insights';
const LOCALES = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
const head = (file: string) => readFileSync(file, 'utf8').split('\n---')[0];
const questions = (text: string) => (text.match(/^ {2}- q:/gm) ?? []).length;
const hasSources = (text: string) => /^sources:/m.test(text);

describe('translated articles', () => {
  for (const file of readdirSync(DIR).filter((name) => name.endsWith('.mdx'))) {
    const original = head(`${DIR}/${file}`);
    it(`${file} has the same questions and a source list in every language`, () => {
      for (const locale of LOCALES) {
        const path = `${DIR}/${locale}/${file}`;
        if (!existsSync(path)) continue;
        expect(questions(head(path)), `${locale}: questions`).toBe(questions(original));
        if (hasSources(original)) expect(hasSources(head(path)), `${locale}: sources`).toBe(true);
      }
    });
  }

  it('never links to itself', () => {
    for (const locale of ['', ...LOCALES]) {
      const dir = locale ? `${DIR}/${locale}` : DIR;
      for (const file of readdirSync(dir).filter((name) => name.endsWith('.mdx'))) {
        const own = `](${locale ? `/${locale}` : ''}/insights/${file.slice(0, -4)}/)`;
        expect(readFileSync(`${dir}/${file}`, 'utf8').includes(own), `${dir}/${file}`).toBe(false);
      }
    }
  });
});

describe('boxLabel', () => {
  it('speaks the language of the page and falls back to English', () => {
    expect(boxLabel('takeaway', '/dk/insights/x/')).toBe('Det vigtigste');
    expect(boxLabel('warning', '/ar/insights/x/')).toBe('انتبه');
    expect(boxLabel('takeaway', '/insights/x/')).toBe('Key takeaway');
  });
});
