import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEAD_MAGNETS } from '../data/leadMagnets';
import { RESOURCES, RESOURCES_AR, localizedResources } from '../data/resources';
import { NON_EN_LOCALES } from '../data/locale-codes';
import { drawnCover } from '../lib/coverFiles';

const PUBLIC_DIR = join(process.cwd(), 'public');

describe('lead magnets', () => {
  it('has unique slugs', () => {
    const slugs = LEAD_MAGNETS.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('keeps every download on disk', () => {
    for (const magnet of LEAD_MAGNETS) {
      expect(magnet.files.length, magnet.slug).toBeGreaterThan(0);
      for (const file of magnet.files) {
        expect(existsSync(join(PUBLIC_DIR, file.href)), file.href).toBe(true);
      }
    }
  });

  it('lists four to six points on what the reader gets', () => {
    for (const magnet of LEAD_MAGNETS) {
      expect(magnet.gets.length, magnet.slug).toBeGreaterThanOrEqual(4);
      expect(magnet.gets.length, magnet.slug).toBeLessThanOrEqual(6);
    }
  });

  it('keeps visible copy free of em dashes and the unpublished company name', () => {
    for (const magnet of LEAD_MAGNETS) {
      const text = JSON.stringify(magnet);
      expect(text, magnet.slug).not.toContain('—');
      expect(text.toLowerCase(), magnet.slug).not.toContain('definic');
    }
  });

  it('keeps meta description within search snippet length', () => {
    for (const magnet of LEAD_MAGNETS) {
      expect(magnet.meta.description.length, magnet.slug).toBeLessThanOrEqual(160);
    }
  });

  it('makes no outcome claims with percentages', () => {
    for (const magnet of LEAD_MAGNETS) {
      expect(JSON.stringify(magnet), magnet.slug).not.toMatch(/\d\s?%/);
    }
  });

  it('shows sample points that are in the files, a picture and real dates', () => {
    const plain = (x: string) => x.replace(/[*“”"]/g, '').replace(/\s+/g, ' ');
    for (const magnet of LEAD_MAGNETS) {
      const text = plain(magnet.files.filter((f) => f.href.endsWith('.md')).map((f) => readFileSync(join(PUBLIC_DIR, f.href), 'utf8')).join('\n'));
      expect(magnet.sample.items, magnet.slug).toHaveLength(3);
      for (const item of magnet.sample.items) expect(text, magnet.slug).toContain(plain(item.t));
      expect(drawnCover(magnet.cover), magnet.slug).not.toBeNull();
      expect(magnet.updated >= magnet.published, magnet.slug).toBe(true);
      expect(magnet.updated <= new Date().toISOString().slice(0, 10), magnet.slug).toBe(true);
    }
  });

  it('are all on the list of every language, each card with a picture', () => {
    for (const list of [RESOURCES, RESOURCES_AR, ...NON_EN_LOCALES.map(localizedResources)]) {
      expect(list).toHaveLength(RESOURCES.length);
      for (const magnet of LEAD_MAGNETS) expect(list.map((r) => r.href)).toContain(`/resources/${magnet.slug}/`);
      for (const r of list) expect(drawnCover(r.cover), r.title).not.toBeNull();
    }
  });
});
