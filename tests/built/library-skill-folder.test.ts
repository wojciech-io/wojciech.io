import { describe, it, expect, beforeAll } from 'vitest';
import { html, requireDist } from './helpers';

/**
 * The five skills from the old public repository keep their tiles in the library, and the note under them points at the
 * free folder page in the language of the library page (packHref() in the app, localizePackLinks() in the build).
 */
const LANGS = ['', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];

describe('the old GTM skills in the library', () => {
  beforeAll(() => requireDist());

  it.each(LANGS)('point at the folder page in the same language (%s)', (lang) => {
    const doc = html(lang ? `/${lang}/library/` : '/library/');
    const links = [...doc.matchAll(/class="lb-newer"><span>[^<]+<\/span><a href="([^"]+)">[^<]+<\/a>/g)].map((m) => m[1]);
    expect(links).toHaveLength(1);
    expect(new Set(links)).toEqual(new Set([lang ? `/${lang}/packs/gtm-agent/` : '/packs/gtm-agent/']));
    expect(() => html(links[0])).not.toThrow();
  });
});
