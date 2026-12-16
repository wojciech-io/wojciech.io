import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromeSource } from '../../scripts/sync-preview-chrome.mjs';
import { isStandalonePage, previewPages } from './revolution-pages';
import { COUNTDOWN_COPY, COUNTDOWN_EVENT, COUNTDOWN_STORAGE_KEY, COUNTDOWN_TARGET } from '../data/countdown';

/*
 * The countdown has one source of truth, src/data/countdown.ts. The Astro bar renders from it. The
 * static preview pages cannot import it, so their shared chrome (scripts/sync-preview-chrome.mjs, read
 * here from the page it takes the chrome from) carries the same values as data-* attributes and text;
 * these tests fail when the two drift, and when a preview page loses what keeps the header clear of the
 * status area on a phone. The React Home has no countdown bar.
 */

const root = join(__dirname, '..', '..');
const revolution = join(root, 'public', 'revolution');
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8');
/** The static page the shared chrome is copied from. Null since the last one left; its checks are skipped then. */
const source = chromeSource();
const home = source?.html ?? '';

const LOCALES = ['en', 'pl', 'it', 'de', 'dk', 'no', 'jp', 'es', 'ar'];

/** The text and attributes of the static bar, read out of the chrome source (first occurrence wins). */
function staticBar() {
  const aside = home.match(/<aside class="cdb"[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? '';
  const attrs = new Map<string, string>();
  for (const m of aside.matchAll(/\b([\w-]+)="([^"]*)"/g)) if (!attrs.has(m[1])) attrs.set(m[1], m[2]);
  const texts = new Map<string, string>();
  for (const m of aside.matchAll(/<span class="([^"]*)"[^>]*>([^<]*)<\/span>/g)) if (!texts.has(m[1])) texts.set(m[1], m[2]);
  return { aside, attr: (name: string) => attrs.get(name), text: (cls: string) => texts.get(cls) };
}

describe('countdown target', () => {
  it('is 10 December 2026, 12:00 in Berlin', () => {
    expect(COUNTDOWN_TARGET).toBe('2026-12-10T12:00:00+01:00');
    expect(Date.parse(COUNTDOWN_TARGET)).toBe(Date.UTC(2026, 11, 10, 11, 0, 0));
    const berlin = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin',
      day: 'numeric',
      month: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).format(new Date(COUNTDOWN_TARGET));
    expect(berlin).toBe('10/12, 12:00');
  });

  it('has a storage key of its own, not the one of the earlier bars', () => {
    expect(COUNTDOWN_STORAGE_KEY).not.toBe('wio-anno-countdown-24-nov');
    // The bar that gave the date alone had this one; people who closed it should see the bar with the name.
    expect(COUNTDOWN_STORAGE_KEY).not.toBe('wio-countdown-2026-12-06');
    expect(COUNTDOWN_STORAGE_KEY).not.toBe('wio-countdown-2026-12-06-revolution');
    expect(COUNTDOWN_STORAGE_KEY).toMatch(/^wio-countdown-/);
  });
});

describe('countdown event name', () => {
  const NAMES: Record<string, string> = {
    en: 'Revolution',
    pl: 'Rewolucja',
    de: 'Revolution',
    dk: 'Revolution',
    no: 'Revolusjon',
    it: 'Rivoluzione',
    es: 'Revolución',
    jp: '革命',
    ar: 'ثورة',
  };

  it('is the Revolution in every language, spelled the way that language spells it', () => {
    for (const locale of LOCALES) expect(COUNTDOWN_COPY[locale].event, locale).toBe(NAMES[locale]);
  });

  it('is the English name for the static home, which cannot import the copy', () => {
    expect(COUNTDOWN_EVENT).toBe(COUNTDOWN_COPY.en.event);
  });

  it('is a name, not a sentence: short, with no date, no time and no claim about the content', () => {
    for (const locale of LOCALES) {
      const name = COUNTDOWN_COPY[locale].event;
      expect(name.length, locale).toBeLessThanOrEqual(12);
      expect(name, locale).not.toMatch(/\d|—|:/);
    }
  });
});

describe('countdown copy', () => {
  it('covers the nine languages, every field filled', () => {
    expect(Object.keys(COUNTDOWN_COPY).sort()).toEqual([...LOCALES].sort());
    for (const locale of LOCALES) {
      const c = COUNTDOWN_COPY[locale];
      for (const [field, value] of Object.entries(c)) {
        expect(value, `${locale}.${field}`).toMatch(/\S/);
      }
    }
  });

  it('states the date and the time and nothing that is not announced', () => {
    for (const locale of LOCALES) {
      const c = COUNTDOWN_COPY[locale];
      for (const field of ['date', 'dateShort', 'sr'] as const) {
        expect(c[field], `${locale}.${field}`).toMatch(/12:00/);
        expect(c[field], `${locale}.${field}`).toMatch(/10|12月10日/);
        expect(c[field], `${locale}.${field}`).not.toMatch(/revol|1\.? ?(dec|dez|dic|grud|des|12月1日)/i);
      }
    }
  });
});

describe.skipIf(!source)('static preview bar', () => {
  it('carries the same target, key and event as countdown.ts', () => {
    const { aside, attr, text } = staticBar();
    expect(aside, `no <aside class="cdb"> in public/revolution/${source?.id}.html`).not.toBe('');
    expect(attr('data-target')).toBe(COUNTDOWN_TARGET);
    expect(attr('data-key')).toBe(COUNTDOWN_STORAGE_KEY);
    expect(attr('data-event')).toBe(COUNTDOWN_EVENT);
    expect(text('cdb__ev') ?? '').toBe(COUNTDOWN_EVENT);
  });

  it('says the same date and time as the English copy', () => {
    const { text } = staticBar();
    expect(text('cdb__dl')).toBe(COUNTDOWN_COPY.en.date);
    expect(text('cdb__ds')).toBe(COUNTDOWN_COPY.en.dateShort);
    expect(text('cdb__sr')).toBe(COUNTDOWN_COPY.en.sr);
  });

  it('is a timer that does not announce every tick, with a button to dismiss it', () => {
    const { aside } = staticBar();
    expect(aside).toMatch(/role="timer" aria-live="off"/);
    expect(aside).toMatch(/<button class="cdb__x"[^>]*aria-label="[^"]+"/);
  });

  it('sits above the header in the markup, so keyboard order follows the screen', () => {
    expect(home.indexOf('<aside class="cdb"')).toBeGreaterThan(-1);
    expect(home.indexOf('<aside class="cdb"')).toBeLessThan(home.indexOf('<nav class="nav" id="nav"'));
  });

  it('is styled without glow or gradient', () => {
    const css = read('public', 'revolution', 'assets', 'g22', 'g22.css');
    const block = css.slice(css.indexOf('/* countdown bar:'), css.indexOf('/* ==== /SAFE AREAS + COUNTDOWN BAR ==== */'));
    expect(block.length).toBeGreaterThan(200);
    expect(block.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/gradient|box-shadow|text-shadow|filter\s*:|blur\(/);
  });
});

/** The two colours at the top edge, read out of g22.css: the older pages keep :root's, the Home takes its palette's. */
function topColours() {
  const css = read('public', 'revolution', 'assets', 'g22', 'g22.css');
  const hex = (m: RegExpMatchArray | null, label: string) => {
    expect(m, label).not.toBeNull();
    return (m as RegExpMatchArray)[1].toUpperCase();
  };
  const base = css.match(/:root\{--top-dark:(#[0-9A-Fa-f]{6});--top-light:(#[0-9A-Fa-f]{6});--top-surface:var\(--top-dark\)\}/);
  expect(base, ':root top tokens').not.toBeNull();
  expect(css).toMatch(/html\[data-mode="light"\]\{--top-surface:var\(--top-light\)\}/);
  // The Home: light is its Paper, dark is the black of its hero.
  expect(css).toMatch(/html\[data-mode="light"\]:has\(\.c3h\)\{--top-light:var\(--pal-paper\)\}/);
  const paper = hex(css.match(/html\[data-mode="light"\]:has\(\.c3h\)\{\s*--pal-paper:(#[0-9A-Fa-f]{6})/), 'Home --pal-paper');
  const heroBlack = hex(css.match(/html\[data-mode="dark"\]:has\(\.c3h\)\{--top-dark:(#[0-9A-Fa-f]{6})\}/), 'Home --top-dark');
  return {
    css,
    older: { dark: base![1].toUpperCase(), light: base![2].toUpperCase() },
    home: { dark: heroBlack, light: paper },
  };
}

/** The page colour of the React pages in each mode: `--paper` of apps/revolution-home/src/tokens.css. */
function reactPaper() {
  const css = read('apps', 'revolution-home', 'src', 'tokens.css');
  const light = css.match(/:root\s*\{[\s\S]*?--paper:\s*(#[0-9A-Fa-f]{6})/)?.[1];
  const dark = css.match(/:root\[data-theme="dark"\]\s*\{[\s\S]*?--paper:\s*(#[0-9A-Fa-f]{6})/)?.[1];
  expect(light, 'light --paper').toBeTruthy();
  expect(dark, 'dark --paper').toBeTruthy();
  return { light: light!.toUpperCase(), dark: dark!.toUpperCase() };
}

describe('status area and safe areas', () => {
  // the top-level pages and the detail pages in work/, apps/ and insights/
  const all = previewPages();
  // the standalone page is in the new look too, so it answers to the same two colours as the React pages
  const newLook = (p: (typeof all)[number]) => p.react || isStandalonePage(p.html);
  const pages = all.filter((p) => !newLook(p)).map((p) => p.page);
  const react = all.filter(newLook).map((p) => p.page);

  it('has preview pages of both kinds to check', () => {
    expect(all.length).toBeGreaterThanOrEqual(33);
    expect(react).toContain('index.html');
  });

  it.each(react)('%s (React): viewport-fit=cover and a theme-color for each mode, the page colour of that mode', (page) => {
    const html = readFileSync(join(revolution, page), 'utf8');
    const paper = reactPaper();
    expect(html.match(/<meta name="viewport"/g)).toHaveLength(1);
    expect(html).toMatch(/<meta name="viewport" content="[^"]*viewport-fit=cover[^"]*">/);
    expect(html.match(/<meta name="theme-color"/g)).toHaveLength(2);
    const upper = html.toUpperCase();
    expect(upper).toContain(`<META NAME="THEME-COLOR" MEDIA="(PREFERS-COLOR-SCHEME: LIGHT)" CONTENT="${paper.light}">`);
    expect(upper).toContain(`<META NAME="THEME-COLOR" MEDIA="(PREFERS-COLOR-SCHEME: DARK)" CONTENT="${paper.dark}">`);
  });

  it.each(pages)('%s: viewport-fit=cover and a theme-color for each mode', (page) => {
    const html = readFileSync(join(revolution, page), 'utf8');
    const { older } = topColours();
    const want = older;
    expect(html).toMatch(/<meta name="viewport" content="[^"]*viewport-fit=cover[^"]*">/);
    const upper = html.toUpperCase();
    expect(upper).toContain(`<META NAME="THEME-COLOR" MEDIA="(PREFERS-COLOR-SCHEME: LIGHT)" CONTENT="${want.light}">`);
    expect(upper).toContain(`<META NAME="THEME-COLOR" MEDIA="(PREFERS-COLOR-SCHEME: DARK)" CONTENT="${want.dark}">`);
    // The one-colour meta the page used to carry is gone.
    expect(html.match(/<meta name="theme-color"/g)).toHaveLength(2);
    // Manual light/dark switch re-colours it, with the same two colours.
    expect(html).toMatch(/addEventListener\("wl:mode",tc\)/);
    expect(html.toUpperCase()).toContain(`D.DATASET.MODE==="DARK"?"${want.dark}":"${want.light}"`);
  });

  it('theme-color is --top-surface, the colour under the status area, in both modes', () => {
    const { css, older, home: homeTop } = topColours();
    expect(older).toEqual({ dark: '#1C1F16', light: '#F4F4ED' });
    // The Home's dark is the black its hero is painted with.
    const heroCss = read('public', 'revolution', 'assets', 'g22', 'home-r7.css');
    expect(heroCss.toUpperCase()).toContain(`HTML[DATA-MODE="DARK"] .HERO{BACKGROUND:${homeTop.dark}}`);
    // Above the header Safari shows the body background: on a phone the Home's body is the top surface, so no strip of another colour sits above the bar.
    expect(css).toMatch(/@media \(max-width:767px\)\{html:has\(\.c3h\) body\{background:var\(--top-surface\)\}\}/);
    // The solid strip and the header surface read the same two tokens.
    expect(css).toMatch(/\.nav::after\{[^}]*background:var\(--top-dark\)/);
    expect(css).toMatch(/\.nav\[data-t="light"\]::after\{background:var\(--top-light\)\}/);
    // The bar itself has no colour of its own: surface from --top-surface, ink from the palette or the page ink.
    const bar = css.slice(css.indexOf('/* countdown bar:'), css.indexOf('/* ==== /SAFE AREAS + COUNTDOWN BAR ==== */')).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(bar).toMatch(/\.cdb\{[^}]*background:var\(--top-surface\)/);
    expect(bar).toMatch(/html\[data-mode="light"\] \.cdb\{color:var\(--pal-ink\)\}/);
    expect(bar).not.toMatch(/#1C1F16|#F4F4ED|#0B0D08|#F6F8EA/i);
    // The date is never lime on the light surface (1.05:1); dark olive keeps it above 4.5:1 on every page.
    expect(bar).toContain('html[data-mode="light"] .cdb__d{color:#435600}');
  });

  it('the home layout ships viewport-fit=cover (it drops the preview viewport meta)', () => {
    expect(read('src', 'layouts', 'RevolutionLayout.astro')).toMatch(/name="viewport" content="[^"]*viewport-fit=cover/);
  });

  it('g22.css gives the header the top inset and keeps the progress line full width', () => {
    const css = read('public', 'revolution', 'assets', 'g22', 'g22.css');
    expect(css).toMatch(/\.nav\{[^}]*safe-area-inset-top/);
    expect(css).toMatch(/\.nav__pg\{[^}]*safe-area-inset-left/);
    expect(css).toMatch(/html \.mn\.mn\{[^}]*safe-area-inset-bottom/);
  });

  it('on a phone the header is solid and nothing full-screen sits above it', () => {
    // Safari fills the status area with the colour of the fixed element at the top edge. A translucent header, or the
    // full-screen grain layered above it, makes it show the scrolled page there instead (the strip above the menu).
    const css = read('public', 'revolution', 'assets', 'g22', 'g22.css');
    const phone = css.slice(css.indexOf('/* phone: the header surface is solid'));
    expect(phone).toMatch(/\.nav\.bar\{background:var\(--top-dark\);[^}]*backdrop-filter:none/);
    expect(phone).toMatch(/\.nav\.bar\[data-t="light"\]\{background:var\(--top-light\)\}/);
    expect(phone).toMatch(/\.nav\{--nb:var\(--top-dark\)\}/);
    expect(phone).toMatch(/html::after\{display:none\}/);
  });

  it('the consent bar keeps clear of the home indicator', () => {
    expect(read('src', 'components', 'revolution', 'ConsentBar.astro')).toMatch(/safe-area-inset-bottom/);
  });
});
