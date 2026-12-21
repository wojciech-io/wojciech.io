import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, html, requireDist } from './helpers';

/**
 * The privacy link next to every free folder form has to land on a section that exists.
 *
 * The folder pages link to /<lang>/privacy/#packs. In December the privacy pages moved to the
 * revolution app (apps/revolution-home/src/pages3.tsx), and the section was first added to the
 * old Astro pages, which nobody sees any more: the link pointed at nothing. This reads the
 * privacy page as it is served from dist/, so it fails whichever template stops carrying the
 * anchor.
 */

/** Every built folder page: dist/packs/<id>/ and dist/<lang>/packs/<id>/. */
function packPages(): string[] {
  const out: string[] = [];
  const add = (prefix: string) => {
    const dir = join(DIST, prefix, 'packs');
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && existsSync(join(dir, e.name, 'index.html'))) out.push(`/${prefix ? `${prefix}/` : ''}packs/${e.name}/`);
  };
  add('');
  for (const e of readdirSync(DIST, { withFileTypes: true })) if (e.isDirectory() && /^[a-z]{2}$/.test(e.name)) add(e.name);
  return out;
}

/** Links to a privacy page with a fragment, as path and anchor. */
function privacyLinks(doc: string): { path: string; anchor: string }[] {
  return [...doc.matchAll(/href="((?:\/[a-z]{2})?\/privacy\/)#([\w-]+)"/g)].map(([, path, anchor]) => ({ path, anchor }));
}

describe('the privacy link next to each folder form', () => {
  let pages: string[] = [];
  beforeAll(() => { requireDist(); pages = packPages(); });

  it('finds the folder page in all nine languages', () => {
    expect(pages.filter((p) => p.endsWith('/packs/gtm-agent/'))).toHaveLength(9);
  });

  it('points at an anchor that the served privacy page carries', () => {
    const broken: string[] = [];
    for (const page of pages) {
      const links = privacyLinks(html(page));
      if (!links.length) broken.push(`${page}: no privacy link with an anchor`);
      for (const { path, anchor } of links) {
        const target = html(path);
        if (!new RegExp(`\\sid="${anchor}"`).test(target)) broken.push(`${page} -> ${path}#${anchor}: no id="${anchor}"`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('sends each language to its own privacy page', () => {
    for (const page of pages) {
      const lang = /^\/([a-z]{2})\/packs\//.exec(page)?.[1];
      for (const { path } of privacyLinks(html(page))) expect(path, page).toBe(lang ? `/${lang}/privacy/` : '/privacy/');
    }
  });
});
