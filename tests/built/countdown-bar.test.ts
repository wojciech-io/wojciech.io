import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, html, requireDist } from './helpers';
import { COUNTDOWN_COPY, COUNTDOWN_EVENT, COUNTDOWN_STORAGE_KEY, COUNTDOWN_TARGET } from '../../src/data/countdown';

/**
 * The countdown bar must be in the built HTML of the home page and of every other page, in every
 * language, carrying the one target from src/data/countdown.ts. Every page that uses Layout.astro,
 * `/` included, renders AnnouncementBar.astro. The new Home is the static preview at /revolution/
 * (its bar is hand-written markup, kept equal by src/__tests__/countdown.test.ts). The old hero band
 * with the 1 December copy must be gone everywhere.
 */

const HOMES = [
  { path: '/', locale: 'en' },
  { path: '/pl/', locale: 'pl' },
  { path: '/de/', locale: 'de' },
  { path: '/dk/', locale: 'dk' },
  { path: '/no/', locale: 'no' },
  { path: '/jp/', locale: 'jp' },
  { path: '/it/', locale: 'it' },
  { path: '/es/', locale: 'es' },
  { path: '/ar/', locale: 'ar' },
];
const OTHER_PAGES = ['/gtm/', '/about/', '/work/', '/insights/', '/pl/about/', '/de/about/'];

const attr = (doc: string, name: string) => {
  for (const m of doc.matchAll(/\b([\w-]+)="([^"]*)"/g)) if (m[1] === name) return m[2];
  return undefined;
};

describe('countdown bar in the built site', () => {
  it('builds first', () => {
    requireDist();
  });

  it('/revolution/ (the new Home) ships viewport-fit=cover once, and the bar above the header', () => {
    const home = html('/revolution/');
    expect(home.match(/<meta name="viewport"/g)).toHaveLength(1);
    expect(home).toMatch(/<meta name="viewport" content="[^"]*viewport-fit=cover[^"]*"/);
    expect(home.match(/<meta name="theme-color"/g)).toHaveLength(2);
    const aside = home.match(/<aside class="cdb"[^>]*>/)?.[0] ?? '';
    expect(attr(aside, 'data-target')).toBe(COUNTDOWN_TARGET);
    expect(attr(aside, 'data-key')).toBe(COUNTDOWN_STORAGE_KEY);
    expect(attr(aside, 'data-event')).toBe(COUNTDOWN_EVENT);
    expect(home).toContain(`<span class="cdb__ev">${COUNTDOWN_EVENT}</span>`);
    expect(home.indexOf('<aside class="cdb"')).toBeLessThan(home.indexOf('<nav class="nav"'));
    expect(home).toMatch(/role="timer" aria-live="off"/);
  });

  it.each(HOMES)('$path carries the strip in its own language, no hero band', ({ path, locale }) => {
    const doc = html(path);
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

  it.each(OTHER_PAGES)('%s carries the strip, named', (path) => {
    const doc = html(path);
    expect(doc).toContain('id="wio-announcement"');
    expect(doc).toContain(`data-target="${COUNTDOWN_TARGET}"`);
    const locale = path.startsWith('/pl/') ? 'pl' : path.startsWith('/de/') ? 'de' : 'en';
    expect(doc).toContain(`>${COUNTDOWN_COPY[locale].event}</strong>`);
  });
});

/**
 * Every static preview page, the top-level ones and the detail pages in work/, apps/ and insights/, carries the same
 * bar above the same header, with the one target from src/data/countdown.ts. They are copies of the Home's chrome
 * (scripts/sync-preview-chrome.mjs); this reads them as built.
 */
const source = join(process.cwd(), 'public', 'revolution');
const previewPages = [
  ...readdirSync(source).filter((f) => f.endsWith('.html') && f !== 'index.html' && f !== 'system.html'),
  ...['work', 'apps'].flatMap((d) => readdirSync(join(source, d)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`)),
  // the notes are built by Astro and land at the same addresses
  ...readdirSync(join(process.cwd(), 'src', 'revolution', 'notes')).filter((f) => f.endsWith('.html')).map((f) => `insights/${f}`),
];

describe('countdown bar on every static preview page', () => {
  it('covers the 12 top-level and the 19 detail pages', () => {
    expect(previewPages.length).toBeGreaterThanOrEqual(31);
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
