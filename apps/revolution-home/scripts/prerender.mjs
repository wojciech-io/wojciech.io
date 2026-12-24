#!/usr/bin/env node
/**
 * Prerenders the React pages of the /revolution/ preview into their shells.
 *
 *   npm run build:home && node apps/revolution-home/scripts/prerender.mjs [index.html about.html ...]
 *
 * Every `public/revolution/*.html` (and one folder down: work/, insights/, apps/) that loads assets/home/home.js is opened in headless Chromium at
 * 1440×900. The rendered `#root` is written back into the shell, so crawlers, readers without JavaScript and
 * the translation build (src/lib/revolutionLocalePages.ts) see the real content. The output is committed;
 * run this after a change to the app's text or markup.
 *
 * On load React renders the page again and replaces this markup (src/boot.tsx carries the entrance
 * animations over, so nothing replays). Until then:
 *   - clicks and typed text are kept by a small inline script (early.mjs) and handed over after the mount;
 *   - phones get the phone hero, prerendered at 390×844 and shown below 900 px instead of the desktop one;
 *   - the Home holds all three heroes of the test (src/hero-test.ts): a in the page, b and c in <template>s, which
 *     load nothing; the head picks one and a script behind the hero puts it in place before the first paint;
 *   - the desktop hero is scaled to the window by a small inline script, as React does;
 *   - the hero video, pointer parallax and scroll reveals are left out (React starts them).
 *
 * A full run (no page names) also walks every state React can draw on each page (menus, the answer panel,
 * the scroll story, the carousels, the other apps of app.html) and writes the strings that only show there
 * to src/data/revolution-i18n/_states.json, so the string tables cover them too.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { keysOf, shapeOf } from '../../../src/lib/revolutionI18n.ts';
import { TRANSLATED_PAGES } from '../../../src/data/revolution-i18n/locales.ts';
import { withEarly } from './early.mjs';
import { heroScript } from '../src/hero-test.ts';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const PAGES = join(PUBLIC, 'revolution');
const STATES = join(ROOT, 'src/data/revolution-i18n/_states.json');
const ENTRY = '/revolution/assets/home/home.js';

if (!existsSync(join(PUBLIC, ENTRY))) {
  console.error('assets/home/home.js is missing: run `npm run build:home` first.');
  process.exit(1);
}

/** Shells at the top and one folder down (work/, insights/, apps/), as `gtm.html` or `work/x.html`. */
const shells = readdirSync(PAGES, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? readdirSync(join(PAGES, e.name)).map((f) => `${e.name}/${f}`) : [e.name]))
  .filter((f) => f.endsWith('.html') && readFileSync(join(PAGES, f), 'utf8').includes(ENTRY));
const wanted = process.argv.slice(2);
const pages = wanted.length ? shells.filter((p) => wanted.includes(p)) : shells;

/* ---------------------------------------------------------------- public/ served from disk, no port */

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4' };
const origin = 'http://revolution.test';
/** SignUp (pages3.tsx) posts only on a wojciech.io host. This name does not exist and every request is answered here. */
const signUpOrigin = 'http://revolution-tour.wojciech.io';
let asks = 0;
/** How the stand-in for Cal.com answers the Book a call dialog, set by bookStates(). */
const cal = { slots: 'week', booking: 'ok' };
let leadDown = false;
async function serveCal(route) {
  const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const answer = (status, body) => route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
  if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
  if (route.request().url().includes('/v2/slots')) {
    if (cal.slots === 'slow') await new Promise((r) => setTimeout(r, 1500));
    if (cal.slots === 'error') return answer(500, {});
    const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    const list = cal.slots === 'none' ? [] : cal.slots === 'late' ? [40] : [1, 2, 3, 4, 5, 6, 7];
    return answer(200, { data: Object.fromEntries(list.map((n) => [day(n), ['09:00', '14:00', '18:00'].map((t) => ({ start: `${day(n)}T${t}:00.000Z` }))])) });
  }
  if (cal.booking === 'slow') await new Promise((r) => setTimeout(r, 1500));
  if (cal.booking === 'silent') return route.abort();
  if (cal.booking === 'refused') return answer(400, { error: { message: 'no' } });
  if (cal.booking === 'taken') return answer(409, {});
  return answer(201, { status: 'success', data: { uid: 'tour' } });
}
let signUps = 0;
async function serve(route) {
  const url = new URL(route.request().url());
  if (url.hostname === 'api.cal.com') return serveCal(route);
  if (url.origin !== origin && url.origin !== signUpOrigin) return route.abort();
  const path = decodeURIComponent(url.pathname);
  if (path === '/api/ask') {
    // The answer panel: one answer that is only the booking link, then "live answers are off".
    asks += 1;
    await new Promise((r) => setTimeout(r, 600));
    return asks === 1 ? route.fulfill({ status: 200, contentType: 'text/plain', body: 'https://cal.com/wojciech-luszczynski/30-minutes' }) : route.fulfill({ status: 503, body: '' });
  }
  if (path === '/api/lead') return leadDown ? route.abort() : route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"id":"00000000-0000-4000-8000-000000000000"}' });
  // The newsletter form: one failure, then the confirmation mail is "sent".
  if (path === '/api/subscribe') return route.fulfill({ status: (signUps += 1) === 1 ? 500 : 200, contentType: 'application/json', body: '{"ok":true}' });
  let file = normalize(join(PUBLIC, path));
  if (!file.startsWith(PUBLIC)) return route.fulfill({ status: 403, body: '' });
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
}

/* ---------------------------------------------------------------- browser */

const browser = await chromium.launch();
/** Same people order and same picks on every run, so the committed markup only changes with the app. */
const SEEDED = `(() => { let s = 20261214; Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); try { localStorage.setItem('ws-theme', 'light'); } catch {} })()`;

async function open(page, width, height, stored = '', at = origin) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: 'light', reducedMotion: 'no-preference' });
  await ctx.addInitScript(SEEDED);
  if (stored) await ctx.addInitScript(stored);
  await ctx.route('**/*', serve);
  const tab = await ctx.newPage();
  const errors = [];
  tab.on('pageerror', (e) => errors.push(e.message));
  await tab.goto(`${at}/revolution/${page}`, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(1500);
  if (errors.length) throw new Error(`${page} at ${width}px: ${errors.join('; ')}`);
  return { ctx, tab };
}

/** The markup of #root as it stands, without what React starts on its own. */
const cleanRoot = (extra) => {
  const root = document.getElementById('root').cloneNode(true);
  root.querySelectorAll('video').forEach((v) => v.remove());
  root.querySelectorAll('[data-rev-demo][data-ready]').forEach((e) => e.removeAttribute('data-ready'));
  root.querySelectorAll('.me.is-on').forEach((e) => e.classList.remove('is-on'));
  root.querySelectorAll('.in').forEach((e) => e.classList.remove('in'));
  root.querySelectorAll('[style]').forEach((e) => {
    for (const p of ['--px', '--py', '--sc', '--tx', '--ty']) e.style.removeProperty(p);
    if (!e.getAttribute('style')) e.removeAttribute('style');
  });
  root.querySelectorAll(':scope > style, :scope script').forEach((e) => e.remove());
  if (extra) root.querySelector('section.hero')?.insertAdjacentHTML('afterend', extra);
  return root.innerHTML;
};

/** Pre-mount only (React drops it with the rest): one hero per width, the desktop one scaled like Hero() does. */
const HERO_CSS = '<style>@media (max-width:899px){#root>main>.hero{display:none}}@media (min-width:900px){#root>main>.mhero{display:none}}html:is([data-hero=b],[data-hero=c]) #root>main>:is(.hero,.mhero){display:none}</style>';
/** Pre-mount too: version b or c of the test takes the place of a. The templates stay inert for everyone else. */
const HERO_SWAP = `<script>(function(){var h=document.documentElement.dataset.hero;if(h!=='b'&&h!=='c')return;var q=function(s){return document.querySelector(s)},t=q('template[data-hero="'+h+'"][data-w="'+(matchMedia('(max-width: 899px)').matches?'phone':'wide')+'"]'),a=q('#root .hero'),m=q('#root .mhero');if(!t||!a)return;a.replaceWith(t.content.cloneNode(true));if(m)m.remove()})()</script>`;
/** In b the prompt stands under the six problems, further down than the swap above runs, so it has its own. */
const ASK_SWAP = `<script>(function(){if(document.documentElement.dataset.hero!=='b')return;var t=document.querySelector('template[data-hero-ask]'),s=document.querySelector('#root .brk');if(t&&s&&!s.querySelector('.brk__ask'))s.append(t.content.cloneNode(true))})()</script>`;
/** The scene of b stands still at its first frame, the one React draws before it starts. */
const NO_SCENE = `window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };`;

/** Versions b and c as templates, for wide screens and phones, and the prompt of b for the end of the page. */
async function heroTemplates() {
  let out = '', ask = '';
  for (const [h, sel] of [['b', '.hb'], ['c', '.hc']]) {
    for (const [w, width, height] of [['wide', 1440, 900], ['phone', 390, 844]]) {
      const { ctx, tab } = await open(`index.html?hero=${h}`, width, height, NO_SCENE);
      const html = await tab.evaluate((s) => {
        const c = document.querySelector(`#root ${s}`).cloneNode(true);
        c.querySelectorAll('video').forEach((v) => v.remove());
        c.querySelectorAll('.me.is-on').forEach((e) => e.classList.remove('is-on'));
        // the cards, the wire and the lines of c are React's: they arrive when it starts
        c.querySelectorAll('.hc__sys, .hc-wire, .hc__bg').forEach((e) => e.remove());
        c.querySelectorAll('.hc__person[style]').forEach((e) => e.removeAttribute('style'));
        return c.outerHTML;
      }, sel);
      out += `<template data-hero="${h}" data-w="${w}">${asHeading(html)}</template>`;
      if (h === 'b' && w === 'wide') ask = await tab.evaluate(() => document.querySelector('#root .brk__ask').outerHTML);
      await ctx.close();
    }
  }
  return { heroes: out + HERO_SWAP, ask: `<template data-hero-ask>${ask}</template>${ASK_SWAP}` };
}

/**
 * The raw page has one <h1>: the hero of wide screens. The phone hero and the hidden versions b and c carry the same
 * level as an ARIA heading, so a reader that does not run scripts finds one headline, and screen readers still find
 * the heading of the hero they see. React renders a real <h1> for the hero it shows. app.css styles both alike.
 */
const asHeading = (html) => html.replace(/<h1\b/g, '<div role="heading" aria-level="1"').replace(/<\/h1>/g, '</div>');

/** Every string of b and c: their scenes walk through three people on their own, so they are watched, not clicked. */
async function heroStates() {
  const snaps = new Set();
  for (const h of ['b', 'c']) {
    for (const [width, height, seconds] of [[1440, 900, 40], [390, 844, 6]]) {
      const { ctx, tab } = await open(`index.html?hero=${h}`, width, height);
      for (let i = 0; i < seconds * 4; i += 1) {
        snaps.add(await tab.evaluate(() => document.querySelector('#root .hb, #root .hc').outerHTML + (document.querySelector('#root .brk__ask')?.outerHTML ?? '')));
        await tab.waitForTimeout(250);
      }
      await ctx.close();
    }
  }
  return snaps;
}
/* The strip of logos (92 px on a computer) closes the first screen under every hero: keep in step with LOGOS_H in main.tsx and --logos-h in app.css. */
const HERO_FIT = `<script>(function(){var h=document.querySelector('#root .hero');if(!h)return;var s=Math.min(document.documentElement.clientWidth/1440,Math.max(innerHeight-92,548)/900);h.style.height=Math.round(900*s)+'px';h.firstElementChild.style.setProperty('--s',s)})()</script>`;
/** app.html picks its app from ?app=; another app than the prerendered one waits for React instead of flashing. */
const APP_GUARD = (k) => `<script>(function(){if((new URLSearchParams(location.search).get('app')||'${k}')!=='${k}')document.documentElement.classList.add('pre-other')})()</script><style>.pre-other #root>*{visibility:hidden}</style>`;

function writeShell(page, markup) {
  const file = join(PAGES, page);
  const html = readFileSync(file, 'utf8');
  const open = html.indexOf('<div id="root">');
  const script = html.indexOf(`<script type="module" src="${ENTRY}"`);
  const close = html.lastIndexOf('</div>', script);
  if (open < 0 || script < 0 || close < open) throw new Error(`${page}: no <div id="root"> before the module script`);
  writeFileSync(file, withEarly(`${html.slice(0, open)}<div id="root">${markup}</div>\n${html.slice(script)}`));
}

/** The pick of the hero test in the head of the Home (src/hero-test.ts). Written first: the pages below are opened with it. */
function writeHeroScript() {
  const file = join(PAGES, 'index.html');
  const html = readFileSync(file, 'utf8');
  const slot = /<script data-hero-test>[\s\S]*?<\/script>|<link rel="preload"[^>]*as="image"[^>]*>/;
  if (!slot.test(html)) throw new Error('index.html: no place for the hero script in the head');
  writeFileSync(file, html.replace(slot, () => `<script data-hero-test>${heroScript()}</script>`));
}

/** Every string React draws on a page in any state: menus, the answer panel, the scroll story, carousels. */
async function statesOf(tab) {
  const snaps = new Set();
  const snap = async () => snaps.add(await tab.evaluate(() => document.getElementById('root').innerHTML));
  const H = await tab.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= H; y += 120) {
    await tab.evaluate((v) => scrollTo(0, v), y);
    await tab.waitForTimeout(70);
    await snap();
  }
  await tab.evaluate(() => scrollTo(0, 0));
  // every button once, in the order they stand; the list changes as menus open, so the next unclicked one is looked up
  // each time (by node, not by position: an opened menu shifts positions and used to make the tour skip buttons)
  const count = await tab.evaluate(() => document.querySelectorAll('#root button').length);
  for (let i = 0; i < count * 3; i += 1) {
    const clicked = await tab.evaluate(() => {
      window.__toured ??= new WeakSet();
      const b = [...document.querySelectorAll('#root button')].find((x) => !x.disabled && !window.__toured.has(x));
      if (!b) return false;
      window.__toured.add(b);
      b.click();
      return true;
    });
    if (!clicked) break;
    // four looks, so a short step of a scene a click starts (the walk of a proof) is not missed between two of them
    for (const ms of [160, 230, 230, 240]) {
      await tab.waitForTimeout(ms);
      await snap();
    }
  }
  // the answer panel: the hero prompt has no chips any more, so ask it twice by typing (the first answer carries
  // the booking link, the second finds live answers off)
  for (let i = 0; i < 2; i += 1) {
    const box = tab.locator('#root .ask input').first();
    if (!(await box.count())) break;
    await box.fill('Leads go cold');
    await box.press('Enter');
    await tab.waitForTimeout(40);
    await snap();
    await tab.waitForTimeout(700);
    await snap();
  }
  // the phone menu and the answer panel's follow-up state
  await tab.setViewportSize({ width: 390, height: 844 });
  await tab.waitForTimeout(200);
  await tab.evaluate(() => document.querySelector('.nav__menu')?.click());
  await tab.waitForTimeout(300);
  await snap();
  return snaps;
}

/** The keys of BOOK_PROBLEMS, BOOK_ROLES and BOOK_PATHS in src/book.tsx: every chip the dialog can show. */
const BOOK_CHIPS = {
  problem: ['leads-go-cold', 'ad-budget-leaks', 'funnel-drops', 'nobody-trusts-the-number', 'crm-is-a-mess', 'internal-tool'],
  role: ['founder', 'sales', 'marketing', 'revops'],
  path: ['audit', 'build', 'fractional'],
};

/** Every string of the Book a call dialog (book-dialog.tsx), which draws nothing until it opens. Nothing reaches Cal.com. */
async function bookStates() {
  const { ctx, tab } = await open('index.html?hero=a', 1440, 900);
  const snaps = new Set();
  // dates, times, cities and what the visitor typed are not strings to translate: book.tsx marks them with data-own
  const snap = async () => snaps.add(await tab.evaluate(() => {
    const d = document.querySelector('.bk-dialog').cloneNode(true);
    d.querySelectorAll('[data-own]').forEach((e) => e.remove());
    return d.outerHTML;
  }));
  const book = async (chips, answers = {}) => {
    Object.assign(cal, { slots: 'week', booking: 'ok' }, answers);
    await tab.evaluate((c) => {
      document.querySelector('.bk-dialog .bk-close')?.click();
      const a = document.createElement('a');
      a.href = '#book';
      Object.assign(a.dataset, c);
      document.getElementById('root').append(a);
      a.click();
      a.remove();
    }, chips);
    await tab.waitForTimeout(300);
    await snap();
  };
  const press = async (sel) => {
    await tab.click(`.bk-dialog ${sel}`);
    await tab.waitForTimeout(300);
    await snap();
  };
  const fill = async () => {
    await tab.fill('.bk-dialog input[name="name"]', 'Ada');
    await tab.fill('.bk-dialog input[name="company"]', 'Acme');
    await tab.fill('.bk-dialog input[name="email"]', 'ada@example.test');
    await tab.check('.bk-dialog input[name="teamSize"]', { force: true });
  };
  // the calendar: no answer yet, no answer at all, nothing free, nothing free on this page
  for (const slots of ['slow', 'error', 'none', 'late']) await book({}, { slots });
  await press('.bk-nav button:not([disabled])');
  // every chip once, on the form
  for (let i = 0; i < BOOK_CHIPS.problem.length; i += 1) {
    await book({ bookProblem: BOOK_CHIPS.problem[i], bookRole: BOOK_CHIPS.role[i % 4], bookPath: BOOK_CHIPS.path[i % 3] });
    await press('[data-at]');
  }
  // the four errors, then each way a booking can fail
  await press('.bk-foot .q-btn');
  for (const booking of ['refused', 'silent', 'taken', 'slow']) {
    await book({}, { booking });
    await press('[data-at]');
    await fill();
    await press('.bk-foot .q-btn');
  }
  leadDown = true;
  await book({}, { booking: 'silent' });
  await press('[data-at]');
  await fill();
  await press('.bk-foot .q-btn');
  leadDown = false;
  // booked, once for every day of the week
  for (let i = 0; i < 7; i += 1) {
    await book({});
    await tab.locator('.bk-dialog [data-day][aria-disabled="false"]').nth(i).click();
    await press('[data-at]');
    await fill();
    await press('.bk-foot .q-btn');
    if (!(await tab.locator('.bk-dialog .bk-done').count())) throw new Error('the booking tour did not reach the confirmation');
  }
  await ctx.close();
  return snaps;
}

/** Every string of the newsletter form (SignUp in src/pages3.tsx), which also stands in the menu of every page. */
async function signUpStates() {
  const { ctx, tab } = await open('newsletter.html', 1440, 900, '', signUpOrigin);
  const snaps = new Set();
  const form = tab.locator('form.q-nlf').first();
  const submit = async () => {
    await form.locator('button').click();
    await tab.waitForTimeout(300);
    snaps.add(await tab.evaluate(() => document.getElementById('root').innerHTML));
  };
  await submit();
  await form.locator('input[type="email"]').fill('ada@example.test');
  await submit();
  await form.locator('input[type="checkbox"]').check();
  await submit();
  await submit();
  await ctx.close();
  return snaps;
}

/**
 * Pages that draw other content from a query or from what the browser has stored: each variant, a page and a
 * script run before the app, is toured for its strings, not written.
 */
const VARIANTS = {
  'app.html': ['spendra', 'dacapo', 'woody'].map((k) => [`app.html?app=${k}`]),
  // the landing spot of the double opt-in link: "You’re in" instead of the top form
  'newsletter.html': [['newsletter.html?confirmed=1']],
  'cookies.html': [
    `try { localStorage.setItem('cookie-consent', 'accepted'); localStorage.removeItem('ws-theme'); } catch {}`,
    `try { localStorage.setItem('cookie-consent', 'declined'); localStorage.setItem('ws-theme', 'dark'); } catch {}`,
    `Storage.prototype.getItem = () => { throw new Error('blocked'); };`,
  ].map((stored) => ['cookies.html', stored]),
};
/** Strings are only collected on a full run, so a partial run never shrinks _states.json. */
const full = process.argv.length <= 2;
const base = new Set();
const snaps = new Set();
if (pages.includes('index.html')) writeHeroScript();
for (const page of pages) {
  const url = page === 'index.html' ? 'index.html?hero=a' : page;
  const { ctx, tab } = await open(url, 1440, 900);
  let phoneHero = '';
  if (await tab.evaluate(() => !!document.querySelector('#root section.hero'))) {
    const phone = await open(url, 390, 844);
    phoneHero = await phone.tab.evaluate(() => {
      const el = document.querySelector('#root section.mhero');
      if (!el) return '';
      const c = el.cloneNode(true);
      c.querySelectorAll('video').forEach((v) => v.remove());
      c.querySelectorAll('.me.is-on').forEach((e) => e.classList.remove('is-on'));
      return c.outerHTML;
    });
    await phone.ctx.close();
  }
  let markup = await tab.evaluate(cleanRoot, phoneHero);
  if (phoneHero) {
    // lazy: the photo of a hidden hero is never fetched; for the version that is shown the head preloads it
    const a = asHeading(phoneHero.replace('<img ', '<img loading="lazy" '));
    const { heroes, ask } = await heroTemplates();
    markup = HERO_CSS + markup.replace(phoneHero, () => `${HERO_FIT}${a}${heroes}`).replace(/(<section class="hero"[\s\S]*?<div class="person"><(?:span class="me"><)?img )/, '$1loading="lazy" ') + ask;
  }
  if (page === 'app.html') {
    const k = await tab.evaluate(() => new URLSearchParams(location.search).get('app') ?? 'relora');
    markup = APP_GUARD(k) + markup;
  }
  writeShell(page, markup);
  console.log(`${page}: ${(markup.length / 1024).toFixed(0)} KB of markup`);
  if (full && TRANSLATED_PAGES.includes(page)) {
    for (const k of keysOf(readFileSync(join(PAGES, page), 'utf8'))) base.add(k);
    for (const s of await statesOf(tab)) snaps.add(s);
    if (page === 'index.html') for (const s of [...await bookStates(), ...await heroStates(), ...await signUpStates()]) snaps.add(s);
    for (const [v, stored] of VARIANTS[page] ?? []) {
      const other = await open(v, 1440, 900, stored);
      for (const s of await statesOf(other.tab)) snaps.add(s);
      await other.ctx.close();
    }
  }
  await ctx.close();
}

if (full) {
  const found = new Set();
  for (const s of snaps) for (const k of keysOf(`<div id="root">${s}</div>`)) if (!base.has(k)) found.add(k);
  // a number that ticks ("€113 today", "€127 today") needs one entry: the tables match the rest by shape
  const seen = new Set([...base].map(shapeOf));
  const list = [...found].sort((a, b) => a.localeCompare(b, 'en')).filter((k) => !seen.has(shapeOf(k)) && seen.add(shapeOf(k)));
  writeFileSync(STATES, `${JSON.stringify(list, null, 1)}\n`);
  console.log(`_states.json: ${list.length} strings that only show after an interaction or in a page variant`);
}
await browser.close();
