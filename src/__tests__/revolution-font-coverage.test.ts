import { readFileSync } from 'node:fs';
import { create } from 'fontkitten';
import { describe, expect, it } from 'vitest';

/** Every character of every translation must exist in the site's own typeface, or the browser mixes in another font. */
const FONTS = 'public/revolution/h/wojciech-io';
const charsOf = (name: string): number[] => {
  const font = create(readFileSync(`${FONTS}-${name}.woff2`));
  return 'characterSet' in font ? font.characterSet : [];
};
const EXTRA: Record<string, string> = { ar: 'arabic-', jp: 'japanese-' };

describe('wojciech-io covers every translation', () => {
  it.each(['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'])('%s', (lang) => {
    const texts = Object.values(JSON.parse(readFileSync(`src/data/revolution-i18n/${lang}.json`, 'utf8')) as Record<string, string>);
    const used = new Set(texts.join('').match(/[^\s\p{C}]/gu));
    for (const weight of ['400', '600']) {
      const has = new Set([...charsOf(weight), ...(EXTRA[lang] ? charsOf(EXTRA[lang] + weight) : [])]);
      const missing = [...used].filter((char) => !has.has(char.codePointAt(0) ?? 0));
      expect(missing, `missing in weight ${weight}`).toEqual([]);
    }
  });
});
