import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, html, requireDist } from './helpers';
import { staticPages } from '../../src/__tests__/revolution-pages';
import { COUNTDOWN_COPY, COUNTDOWN_EVENT, COUNTDOWN_STORAGE_KEY, COUNTDOWN_TARGET } from '../../src/data/countdown';

/**
 * Until its date the countdown bar must be in the built HTML of the Astro pages, in every language they have, carrying the one target from src/data/countdown.ts. From its date on it must not be there at all: the script that hides it never runs for a crawler, so a build made after the date used to ship a clock reading "-- d -- h" as the first words of every page. Every page that uses Layout.astro
 * renders AnnouncementBar.astro; the React pages, `/` included since the switch of 16.12.2026, have no bar. The static preview pages carry a hand-written copy of
 * the bar (kept equal by src/__tests__/countdown.test.ts). The new Home at /revolution/ is a React page
 * without a bar. The old hero band with the 1 December copy must be gone everywhere.
 */

const ASTRO_PAGES = [
  { path: '/insights/', locale: 'en' },
  { path: '/pl/insights/', locale: 'pl' },
  { path: '/de/insights/', locale: 'de' },
  { path: '/it/insights/', locale: 'it' },
  { path: '/es/insights/', locale: 'es' },
];
/** A build made after the target renders no strip (AnnouncementBar.astro). */
const OVER = Date.now() >= Date.parse(COUNTDOWN_TARGET);
const REACT_PAGES = ['/', '/about/', '/work/', '/gtm/', '/pl/', '/ar/about/'];

const attr = (doc: string, name: string) => {
  for (const m of doc.matchAll(/\b([\w-]+)="([^"]*)"/g)) if (m[1] === name) return m[2];
  return undefined;
};

describe('countdown bar in the built site', () => {
  it('builds first', () => {
    requireDist();
  });

  it('/revolution/ (the new Home, React) ships viewport-fit=cover once and two theme colours', () => {
    const home = html('/revolution/');
    expect(home.match(/<meta name="viewport"/g)).toHaveLength(1);
    expect(home).toMatch(/<meta name="viewport" content="[^"]*viewport-fit=cover[^"]*"/);
    expect(home.match(/<meta name="theme-color"/g)).toHaveLength(2);
  });

  it.each(ASTRO_PAGES)('$path carries the strip in its own language until its date and none after it, no hero band', ({ path, locale }) => {
    const doc = html(path);
    if (OVER) {
      expect(doc, 'a strip for an event that has happened').not.toContain('id="wio-announcement"');
      expect(doc).not.toMatch(/-- d|role="timer"/);
      expect(doc).not.toMatch(/data-countdown=|class="rv /);
      return;
    }
    const bar = doc.match(/<aside[^>]*id="wio-announcement"[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? '';
    expect(bar, 'no countdown strip').not.toBe('');
    expect(attr(bar, 'data-target')).toBe(COUNTDOWN_TARGET);
    expect(attr(bar, 'data-key')).toBe(COUNTDOWN_STORAGE_KEY);
    const copy = COUNTDOWN_COPY[locale];
    // The name of the event comes first, then the date, so nobody has to guess what happens on it.
    expect(bar).toContain(`<strong class="cd-bar__ev"`);
    expect(bar).toContain(`>${copy.event}</strong>`);
    expect(bar.indexOf(copy.event)).toBeLessThan(bar.indexOf(copy.date));
    expect(bar).toContain(copy.date);
    expect(bar).toContain(copy.dateShort);
    expect(bar).toContain(copy.sr);
    expect(bar).toContain(`aria-label="${copy.close}"`);
    expect(bar).toMatch(/role="timer" aria-live="off"/);
    expect(doc).not.toMatch(/data-countdown=|class="rv /);
  });

  it.each(REACT_PAGES)('%s carries no strip: the date it counted to was the launch of this site', (path) => {
    expect(html(path)).not.toContain('id="wio-announcement"');
  });
});

/**
 * Every static preview page, the top-level ones and the detail pages in work/, apps/ and insights/, carries the same
 * bar above the same header, with the one target from src/data/countdown.ts. They share one chrome
 * (scripts/sync-preview-chrome.mjs); this reads them as built. Pages that moved to React leave the list.
 */
const previewPages = staticPages().map((p) => p.page);

describe('countdown bar on every static preview page', () => {
  it('no static detail page is left: they are React pages or forward to one', () => {
    expect(previewPages.filter((p) => p.includes('/'))).toEqual([]);
  });

  it.each(previewPages)('/revolution/%s carries the bar above the header', (page) => {
    requireDist();
    const doc = readFileSync(join(DIST, 'revolution', page), 'utf8');
    const aside = doc.match(/<aside class="cdb"[^>]*>/)?.[0] ?? '';
    expect(attr(aside, 'data-target')).toBe(COUNTDOWN_TARGET);
    expect(attr(aside, 'data-key')).toBe(COUNTDOWN_STORAGE_KEY);
    expect(attr(aside, 'data-event')).toBe(COUNTDOWN_EVENT);
    expect(doc).toContain(`<span class="cdb__ev">${COUNTDOWN_EVENT}</span>`);
    expect(doc).toMatch(/role="timer" aria-live="off"/);
    expect(doc.indexOf('<aside class="cdb"')).toBeLessThan(doc.indexOf('<nav class="nav" id="nav"'));
    // one bar, one header, one menu
    expect(doc.match(/<aside class="cdb"/g)).toHaveLength(1);
    expect(doc.match(/<nav class="nav" id="nav"/g)).toHaveLength(1);
    expect(doc.match(/<div class="mn" id="mn"/g)).toHaveLength(1);
  });

  it.each(previewPages.filter((p) => p.includes('/')))('/revolution/%s loads its chrome from assets built with a version', (page) => {
    requireDist();
    const doc = readFileSync(join(DIST, 'revolution', page), 'utf8');
    expect(doc).toMatch(/assets\/g22\/chrome\.css\?v=[0-9a-f]{8,}/);
    expect(doc).toMatch(/assets\/g22\/chrome\.js\?v=[0-9a-f]{8,}/);
  });
});
