import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEAD_MAGNETS } from '../data/leadMagnets';
import { MAGNETS_BY_LANG } from '../data/leadMagnetsByLang';
import { RESOURCES, RESOURCES_AR, localizedResources } from '../data/resources';
import { NON_EN_LOCALES } from '../data/locale-codes';
import { drawnCover } from '../lib/coverFiles';
import { filePicture } from '../lib/filePictures';

const PUBLIC_DIR = join(process.cwd(), 'public');
/** English first, then every translation: the same rules hold for each. */
const ALL = [LEAD_MAGNETS, ...Object.values(MAGNETS_BY_LANG)].flat();

describe('lead magnets', () => {
  it('has unique slugs', () => {
    const slugs = LEAD_MAGNETS.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('keeps every download on disk', () => {
    for (const magnet of ALL) {
      expect(magnet.files.length, magnet.slug).toBeGreaterThan(0);
      for (const file of magnet.files) {
        expect(existsSync(join(PUBLIC_DIR, file.href)), file.href).toBe(true);
      }
    }
  });

  it('keeps visible copy free of em dashes and the unpublished company name', () => {
    for (const magnet of ALL) {
      const text = JSON.stringify(magnet);
      expect(text, magnet.slug).not.toContain('—');
      // The whole word: Polish "definicje" is fine.
      expect(text, magnet.slug).not.toMatch(/\bdefinic\b/i);
    }
  });

  it('keeps meta description within search snippet length', () => {
    for (const magnet of ALL) {
      expect(magnet.meta.description.length, magnet.slug).toBeLessThanOrEqual(160);
    }
  });

  it('makes no outcome claims with percentages', () => {
    for (const magnet of ALL) {
      expect(JSON.stringify(magnet), magnet.slug).not.toMatch(/\d\s?%/);
    }
  });

  it('shows sample points that are in the files, a picture and real dates', () => {
    const plain = (x: string) => x.replace(/[*“”"]/g, '').replace(/\s+/g, ' ');
    for (const magnet of ALL) {
      const text = plain(magnet.files.filter((f) => f.href.endsWith('.md')).map((f) => readFileSync(join(PUBLIC_DIR, f.href), 'utf8')).join('\n'));
      expect(magnet.points, magnet.slug).toHaveLength(3);
      for (const point of magnet.points) expect(text, magnet.slug).toContain(plain(point));
      expect(drawnCover(magnet.cover), magnet.slug).not.toBeNull();
      expect(magnet.updated >= magnet.published, magnet.slug).toBe(true);
      expect(magnet.updated <= new Date().toISOString().slice(0, 10), magnet.slug).toBe(true);
    }
  });

  it('has a picture for every file, with rows of that file', () => {
    for (const magnet of ALL) {
      for (const file of magnet.files) {
        const pic = filePicture(magnet, file);
        expect(pic.kind === 'points' ? pic.points.length : pic.rows.length, file.href).toBeGreaterThan(1);
        expect(JSON.stringify(pic), file.href).not.toMatch(/undefined|NaN|\[\]/);
      }
    }
  });

  it('are all on the list of every language, each card with a picture', () => {
    const lists = [['en', RESOURCES], ['ar', RESOURCES_AR], ...NON_EN_LOCALES.map((l) => [l, localizedResources(l)] as const)] as const;
    for (const [lang, list] of lists) {
      expect(list).toHaveLength(RESOURCES.length);
      const base = lang === 'en' ? '' : `/${lang}`;
      for (const magnet of LEAD_MAGNETS) expect(list.map((r) => r.href), lang).toContain(`${base}/resources/${magnet.slug}/`);
      for (const r of list) expect(drawnCover(r.cover), r.title).not.toBeNull();
    }
  });

  it.each(Object.entries(MAGNETS_BY_LANG))('%s has every download with files and links of its own', (lang, magnets) => {
    expect(magnets.map((m) => m.slug)).toEqual(LEAD_MAGNETS.map((m) => m.slug));
    magnets.forEach((magnet, i) => {
      const en = LEAD_MAGNETS[i];
      expect(magnet.gated).toBe(en.gated);
      expect(magnet.files.map((f) => f.href), magnet.slug).toEqual(en.files.map((f) => f.href.replace('/downloads/', `/downloads/${lang}/`)));
      expect(magnet.related.map((r) => r.href), magnet.slug).toEqual(en.related.map((r) => `/${lang}${r.href}`));
      expect(magnet.title.length, magnet.slug).toBeLessThanOrEqual(60);
      expect(magnet.meta.title.length, magnet.slug).toBeLessThanOrEqual(60);
    });
  });
});
