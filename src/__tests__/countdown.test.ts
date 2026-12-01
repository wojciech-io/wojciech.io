import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { COUNTDOWN_COPY, COUNTDOWN_EVENT, COUNTDOWN_STORAGE_KEY, COUNTDOWN_TARGET } from '../data/countdown';

/*
 * The countdown has one source of truth, src/data/countdown.ts. The Astro bar renders from it. The
 * static home (public/revolution/index.html) cannot import it, so it carries the same values as
 * data-* attributes and text; these tests fail when the two drift, and when a preview page loses
 * what keeps the header clear of the status area on a phone.
 */

const root = join(__dirname, '..', '..');
const revolution = join(root, 'public', 'revolution');
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8');
const home = readFileSync(join(revolution, 'index.html'), 'utf8');

const LOCALES = ['en', 'pl', 'it', 'de', 'dk', 'no', 'jp', 'es', 'ar'];

/** The text and attributes of the static bar, read out of the home markup. */
function staticBar() {
  const aside = home.match(/<aside class="cdb"[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? '';
  const attr = (name: string) => aside.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
  const text = (cls: string) => aside.match(new RegExp(`<span class="${cls}"[^>]*>([^<]*)</span>`))?.[1];
  return { aside, attr, text };
}

describe('countdown target', () => {
  it('is 6 December 2026, 18:00 in Berlin', () => {
    expect(COUNTDOWN_TARGET).toBe('2026-12-06T18:00:00+01:00');
    expect(Date.parse(COUNTDOWN_TARGET)).toBe(Date.UTC(2026, 11, 6, 17, 0, 0));
    const berlin = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin',
      day: 'numeric',
      month: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).format(new Date(COUNTDOWN_TARGET));
    expect(berlin).toBe('06/12, 18:00');
  });

  it('has a storage key of its own, not the one of the earlier bar', () => {
    expect(COUNTDOWN_STORAGE_KEY).not.toBe('wio-anno-countdown-24-nov');
    expect(COUNTDOWN_STORAGE_KEY).toMatch(/^wio-countdown-/);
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
        expect(c[field], `${locale}.${field}`).toMatch(/18:00/);
        expect(c[field], `${locale}.${field}`).toMatch(/6|12月6日/);
        expect(c[field], `${locale}.${field}`).not.toMatch(/revol|1\.? ?(dec|dez|dic|grud|des|12月1日)/i);
      }
    }
  });
});

describe('static home bar', () => {
  it('carries the same target, key and event as countdown.ts', () => {
    const { aside, attr, text } = staticBar();
    expect(aside, 'no <aside class="cdb"> in public/revolution/index.html').not.toBe('');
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

describe('status area and safe areas', () => {
  const pages = readdirSync(revolution).filter((f) => f.endsWith('.html'));

  it('has preview pages to check', () => {
    expect(pages.length).toBeGreaterThanOrEqual(14);
  });

  it.each(pages)('%s: viewport-fit=cover and a theme-color for each mode', (page) => {
    const html = readFileSync(join(revolution, page), 'utf8');
    expect(html).toMatch(/<meta name="viewport" content="[^"]*viewport-fit=cover[^"]*">/);
    expect(html).toMatch(/<meta name="theme-color" media="\(prefers-color-scheme: light\)" content="#F4F4ED">/);
    expect(html).toMatch(/<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content="#1C1F16">/);
    // The one-colour meta the page used to carry is gone.
    expect(html.match(/<meta name="theme-color"/g)).toHaveLength(2);
    // Manual light/dark switch re-colours it.
    expect(html).toMatch(/addEventListener\("wl:mode",tc\)/);
  });

  it('theme-color is --top-surface, the colour under the status area, in both modes', () => {
    const css = read('public', 'revolution', 'assets', 'g22', 'g22.css');
    const dark = css.match(/:root\{--top-surface:(#[0-9A-Fa-f]{6})\}/)?.[1];
    const light = css.match(/html\[data-mode="light"\]\{--top-surface:(#[0-9A-Fa-f]{6})\}/)?.[1];
    expect(dark?.toUpperCase()).toBe('#1C1F16');
    expect(light?.toUpperCase()).toBe('#F4F4ED');
    for (const page of pages) {
      const html = readFileSync(join(revolution, page), 'utf8');
      expect(html, `${page} light`).toContain(`(prefers-color-scheme: light)" content="${light}"`);
      expect(html, `${page} dark`).toContain(`(prefers-color-scheme: dark)" content="${dark}"`);
      expect(html, `${page} script`).toContain(`d.dataset.mode==="dark"?"${dark}":"${light}"`);
    }
    // The solid strip under the status bar uses the same two colours as the header surface.
    expect(css).toMatch(/\.nav::after\{[^}]*background:#1C1F16/);
    expect(css).toMatch(/\.nav\[data-t="light"\]::after\{background:#F4F4ED\}/);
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
    expect(phone).toMatch(/\.nav\.bar\{background:#1C1F16;[^}]*backdrop-filter:none/);
    expect(phone).toMatch(/\.nav\.bar\[data-t="light"\]\{background:#F4F4ED\}/);
    expect(phone).toMatch(/\.nav\{--nb:#1C1F16\}/);
    expect(phone).toMatch(/html::after\{display:none\}/);
    expect(home).toMatch(/html::after\{content:"";position:fixed;inset:0;z-index:118/);
  });

  it('the consent bar keeps clear of the home indicator', () => {
    expect(read('src', 'components', 'revolution', 'ConsentBar.astro')).toMatch(/safe-area-inset-bottom/);
  });
});
