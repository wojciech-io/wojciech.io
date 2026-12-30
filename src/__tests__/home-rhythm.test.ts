import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The Home review of 21.12.2026: empty Wrapped frames, uneven gaps between sections, a references row that read as
 * "only two people", headings that wrapped with room to spare, and an AI Espresso bar with a cut cover.
 */

const root = join(__dirname, '..', '..');
const src = join(root, 'apps', 'revolution-home', 'src');
const read = (...p: string[]) => readFileSync(join(...p), 'utf8');
/** The declarations of the first rule whose selector is exactly `sel`. */
const rule = (css: string, sel: string) => {
  const at = css.split('\n').find((l) => l.startsWith(`${sel} {`));
  return at ? at.slice(at.indexOf('{') + 1, at.indexOf('}')) : '';
};

describe('AI Wrapped on the Home', () => {
  const tsx = read(src, 'wrapped-promo.tsx');
  const langs = JSON.parse(tsx.match(/const LANGS = (\[[^\]]+\])/)![1].replaceAll("'", '"')) as string[];

  it('asks only for pictures that exist, in every language and both themes', () => {
    // Layers and Tools follow the theme, Map is always the dark one: there is no map-<lang>-light.
    expect(tsx).toMatch(/card\('m', 'map', true\)/);
    const wanted = langs.flatMap((l) => [
      ...['layers', 'tools'].flatMap((v) => ['light', 'dark'].map((t) => `${v}-${l}-${t}.webp`)),
      `map-${l}-dark.webp`,
    ]);
    expect(wanted.filter((f) => !existsSync(join(root, 'public', 'revolution', 'h', 'wrapped', f)))).toEqual([]);
  });

  it('gives away the hook in every language: the AI age, the persona and the shares, no brand of another product', () => {
    const heading = tsx.match(/<h2 className="h2" id="wrp-h">([^<]*<mark>[^<]*<\/mark>)<\/h2>/)![1];
    const copy = tsx.match(/<p className="wrp__p">([^<]+)<\/p>/)![1];
    const button = tsx.match(/data-mp-location="home_wrapped">([^<]+)<\/a>/)![1];
    expect(heading).toBe('How old are you <mark>in AI?</mark>');
    expect(copy).toMatch(/AI persona.*AI age.*share of every topic/);
    expect(button).toBe('Reveal your AI age');
    const tables = ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
    for (const l of tables) {
      const t = JSON.parse(read(root, 'src', 'data', 'revolution-i18n', `${l}.json`)) as Record<string, string>;
      for (const k of [heading, copy, button]) {
        expect(t[k], `${l}: ${k}`).toBeTruthy();
        expect(t[k], `${l}: ${k}`).not.toMatch(/spotify/i);
        expect(t[k], `${l}: ${k}`).not.toMatch(/—|–/);
      }
      expect(t[heading], l).toMatch(/<mark>[^<]+<\/mark>/);
      expect(t[copy], l).toMatch(/2026/);
      // the old wording is gone from the table, not left behind as a dead key
      expect(t['A year of chats. <mark>One picture.</mark>'], l).toBeUndefined();
      expect(t['Make your picture'], l).toBeUndefined();
    }
  });

  it('draws the persona badge bigger on the pictures it shows small, and leaves /wrapped/ as it was', () => {
    const script = read(root, 'apps', 'revolution-home', 'scripts', 'wrapped-pictures.mjs');
    const sizes = JSON.parse(script.match(/const BADGE = (\{[^}]+\})/)![1].replace(/(\w+):/g, '"$1":')) as Record<string, number>;
    for (const v of ['map', 'layers', 'tools']) expect(sizes[v], v).toBeGreaterThan(1.2);
    // 1 is the size on /wrapped/ itself: the visitor's own picture does not change
    expect(read(root, 'src', 'lib', 'wrapped', 'index.ts')).toMatch(/badge = 1 \}: Options/);
    expect(read(root, 'src', 'lib', 'wrapped', 'badge.ts')).toMatch(/grow = 1\)/);
  });
});

describe('one rhythm between the Home sections', () => {
  const css = {
    wrp: rule(read(src, 'wrapped-promo.css'), '.wrp'),
    brk: rule(read(src, 'broken.css'), '.brk'),
    pq: rule(read(src, 'pipeline.css'), '.pq'),
    apps: rule(read(src, 'app.css'), '.apps'),
    reads: rule(read(src, 'app.css'), '.reads'),
    hs: rule(read(src, 'home-sections.css'), '.hs'),
  };

  it.each(Object.entries(css))('%s takes its vertical space from --section', (_, decl) => {
    const space = decl.split(';').filter((d) => /^\s*(padding|margin)(-block|-top|-bottom)?\s*:/.test(d));
    expect(space.length).toBeGreaterThan(0);
    for (const d of space) expect(d).toMatch(/var\(--section\)|:\s*0\s*$/);
  });

  it('keeps no fixed section padding in the phone overrides', () => {
    expect(read(src, 'app.css')).not.toMatch(/\.apps \{ padding-bottom: \d+px/);
    expect(read(src, 'wrapped-promo.css')).not.toMatch(/\.wrp \{ padding-top: \d+px/);
  });

  it('lets the pipeline hand its empty tail to the next section', () => {
    expect(css.pq).toMatch(/--pq-tail/);
    expect(read(src, 'pipeline.tsx')).toMatch(/setProperty\('--pq-tail'/);
  });
});

describe('What is broken, Read more and the stops of the Home (28.12.2026)', () => {
  const main = read(src, 'main.tsx');
  const broken = read(src, 'broken.tsx');
  const css = read(src, 'broken.css');
  const sections = read(src, 'home-sections.css');

  it('draws the six problems as tiles that link to their pages, with no stage and nothing to open', () => {
    expect(broken).toMatch(/PROBLEMS\.map\(\(p\) => \(\s*<li key=\{p\.slug\} className="brk-t">/);
    expect(broken).toMatch(/className="brk-t__go"[^>]*href=\{SOLUTION\(p\.slug\)\}/);
    expect(broken).not.toMatch(/aria-expanded|brk__st|<button/);
    // one line above the tiles says that the figures are an example
    expect(broken).toMatch(/hs__lede">[^<]*shows an example/);
    // the pair of figures says what it measures, above the figures
    expect(broken).toMatch(/<p className="brk-t__q">\{p\.ask\}<\/p><dl>/);
  });

  it('brings the tile under the pointer or the keyboard forward and dims the rest', () => {
    const hover = css.slice(css.indexOf('@media (hover: hover) and (min-width: 900px)'));
    expect(hover).toMatch(/\.brk__ts:has\(\.brk-t:hover\) \.brk-t:not\(:hover\), \.brk__ts:has\(\.brk-t:focus-within\)[^{]*\{ opacity: \.5; \}/);
    // the other five stay readable: dimmed, never blurred
    expect(css).not.toMatch(/blur\(/);
    expect(hover).toMatch(/\.brk-t:hover, \.brk-t:focus-within \{[^}]*transform: scale\(1\.0\d+\)/);
    expect(css).toMatch(/prefers-reduced-motion: reduce[^\n]*transform: none !important/);
  });

  it('shows AI Espresso once: Read more is three articles and a way to the rest', () => {
    const reads = main.slice(main.indexOf('function Reads'), main.indexOf('function End'));
    expect(reads).toContain('posts={__HOME_READS__}');
    expect(reads).toContain("href={R('insights.html')}");
    expect(read(src, 'reads.tsx')).toContain('className="sec-all"');
    expect(reads).not.toMatch(/newsletter|AI Espresso<|library\.html/);
    expect(reads).toContain("mp('insights.html', 'reads')");
  });

  it('stops on sections by proximity and never by force', () => {
    expect(sections).toMatch(/prefers-reduced-motion: no-preference\) \{\s*html:has\(#root \.brk\) \{ scroll-snap-type: y proximity;/);
    expect(sections).not.toMatch(/scroll-snap-type: y mandatory/);
    // the stop is measured from the heading, so it never lands under the menu
    expect(sections).toMatch(/:is\(\.brk, \.hs-proof, \.hs, \.reads\) h2 \{ scroll-snap-align: start; scroll-margin-top: 48px; \}/);
  });
});

/** A hex colour whose three channels are within a few steps of each other. */
const isGrey = (c: string) => { const h = c.slice(1), n = h.length === 3 ? [...h].map((x) => parseInt(x + x, 16)) : [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...n) - Math.min(...n) <= 6; };

describe('Apps I built as four cards (28.12.2026)', () => {
  const tsx = read(src, 'app-cards.tsx'), css = read(src, 'app-cards.css'), main = read(src, 'main.tsx');

  it('shows the cards on the Home, not the window with tabs', () => {
    expect(main).toMatch(/<AppCards \/>/);
    expect(main).not.toMatch(/<Apps \/>/);
    expect(tsx).not.toMatch(/role="tab/);
  });

  it('draws the covers from the sample data of the demos, and the state of an app says what it is', () => {
    expect(tsx).toMatch(/from '\.\/data\/app-windows'/);
    expect(tsx).toMatch(/from '\.\/data\/hero-story'/);
    expect(tsx).toMatch(/'Live demo' \? 'Open the live demo' : 'Open the prototype'/);
  });

  it('keeps the cover out of the reading order and makes the whole card one link', () => {
    expect(tsx).toMatch(/className="apc-t__cover" aria-hidden="true"/);
    expect(css).toMatch(/^\.apc-t__go::after \{ content: ""; position: absolute; inset: 0; \}/m);
    expect(css).toMatch(/\.apc-t:has\(\.apc-t__go:focus-visible\) \{ outline: 2px solid var\(--ink\)/);
  });

  it('dims the other cards and never blurs them', () => {
    expect(css).toMatch(/\.apc__ts:has\(\.apc-t:hover\) \.apc-t:not\(:hover\)[^{]*\{ opacity: \.5; \}/);
    expect(css.replace(/\.apc-mail[^}]*\}/g, '')).not.toMatch(/blur\(/);
  });

  it('is a row to swipe on a phone and stands still with less motion', () => {
    expect(css).toMatch(/@media \(max-width: 899px\) \{\n  \.apc__ts \{[^}]*scroll-snap-type: x mandatory/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^\n]*transform: none !important/);
  });

  it('uses lime and greys only', () => {
    const colours = [...css.matchAll(/#[0-9A-Fa-f]{3,8}\b/g)].map((m) => m[0].toUpperCase());
    for (const c of colours) expect(c === '#FFF' || c === '#FFFFFF' || /^#([0-9A-F])\1{0,5}$/.test(c) || /^#([0-9A-F]{2})\1\1$/.test(c) || isGrey(c), c).toBe(true);
  });
});

describe('the way to the rest of a section (30.12.2026)', () => {
  it('is one link of one look, after the cards, in the apps, the cases and the articles', () => {
    for (const f of ['main.tsx', 'cases.tsx', 'reads.tsx']) expect(read(src, f), f).toMatch(/(<AppCards \/>|<\/ul>|<\/div>)\s*(\{!full && )?<a className="sec-all"/);
  });

  it('shows all three plans at once: no arrows, no blur', () => {
    expect(read(src, 'paths.tsx')).not.toMatch(/<button/);
    expect(read(src, 'home-sections.css')).not.toMatch(/blur\(/);
  });
});

describe('the four parts of the Home', () => {
  const main = read(src, 'main.tsx');
  const sections = read(src, 'home-sections.css');
  const blocks = main.slice(main.indexOf('function HomeBlocks'));

  it('runs problem, proof, offer, reading in that order', () => {
    const order = ['<Pipeline', 'className="hs-proof"', 'id="work"', '<Cases />', '<Receipts />', '</div>', '<Paths />', '<People />', '<WrappedPromo', '<Reads />', '<End '];
    // each one is looked for after the one before it
    let from = 0;
    const missing = order.filter((t) => { const i = blocks.indexOf(t, from); if (i >= 0) from = i + t.length; return i < 0; });
    expect(missing).toEqual([]);
    // What is broken opens the page after the logos; AI Wrapped is drawn once, in the reading
    expect(main.match(/<WrappedPromo/g)).toHaveLength(1);
    expect(main).toMatch(/<Broken ask=.*\/>\s*<HomeBlocks/);
  });

  it('paints the proof on one grey ground from edge to edge, with paper frames on it', () => {
    expect(rule(sections, '.hs-proof')).toMatch(/margin-top: var\(--section\); background: var\(--paper-2\)/);
    expect(rule(sections, '.hs-proof .app')).toMatch(/background: var\(--paper\)/);
    expect(rule(sections, '.hs-case')).toMatch(/background: var\(--paper\)/);
    expect(rule(sections, '.hs-proof + .hs')).toMatch(/padding-top: var\(--section-edge\)/);
    // the band of 27.12 is gone: one section alone no longer changes the ground
    expect(sections + read(src, 'paths.tsx')).not.toMatch(/hs--band/);
  });

  it('gives every section heading the marker and no small label above it', () => {
    for (const f of ['broken.tsx', 'paths.tsx', 'cases.tsx', 'people.tsx', 'receipts.tsx']) {
      const tsx = read(src, f);
      expect(tsx, f).toMatch(/<h2 [^>]*>[^<]*<mark>[^<]+<\/mark>[^<]*<\/h2>/);
      expect(tsx, f).not.toMatch(/className="eyebrow"/);
    }
    for (const id of ['paths-h', 'cases-h', 'people-h']) {
      const key = [...['paths.tsx', 'cases.tsx', 'people.tsx'].map((f) => read(src, f))].join('').match(new RegExp(`id="${id}">(.+?)</h2>`))![1];
      for (const l of ['pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar']) {
        const t = JSON.parse(read(root, 'src', 'data', 'revolution-i18n', `${l}.json`)) as Record<string, string>;
        expect(t[key], `${l}: ${key}`).toMatch(/<mark>[^<]+<\/mark>/);
      }
    }
  });
});

describe('People on the Home', () => {
  const people = read(src, 'people.tsx');
  const sections = read(src, 'home-sections.css');

  it('sets the voices side by side and links to the remaining references', () => {
    expect(people).toContain('href="about.html#references"');
    expect(people).toContain('${more} more people I worked with');
    expect(rule(sections, '.hs-voices')).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(rule(sections, '.hs-faces img')).toContain('filter: grayscale(1)');
  });

  it('keeps the original left to right on the right edge of an Arabic page', () => {
    expect(people).toContain('lang="en" dir="ltr">“{p.text}”');
    expect(rule(sections, '[dir="rtl"] .hs-person blockquote[dir="ltr"]')).toContain('text-align: right');
  });

  it('lets a section heading take the whole row', () => {
    expect(rule(sections, '.hs__top')).not.toMatch(/max-width/);
  });

  it('wraps card titles and quotes pretty, not balanced', () => {
    expect(rule(sections, '.hs-case__h')).toMatch(/text-wrap: pretty/);
    expect(rule(sections, '.hs-path__h')).toMatch(/text-wrap: pretty/);
    expect(read(src, 'app.css')).toMatch(/:where\(p, li, td, th, blockquote\) \{ text-wrap: pretty; \}/);
  });
});

describe('the AI Espresso bar', () => {
  const react = read(src, 'main.tsx');
  const astro = read(root, 'src', 'components', 'layout', 'FooterNewsletter.astro');

  it('shows the rendered cup of the newsletter page in both halves of the site', () => {
    expect(react).toMatch(/<img className="fnl__cup" src="\/revolution\/h\/espresso\/cup-top-dark\.webp" alt=""/);
    expect(astro).toMatch(/<img class="fnl__cup" src="\/revolution\/h\/espresso\/cup-top-dark\.webp" alt=""/);
    expect(react).not.toMatch(/fnl[\s\S]{0,200}resource-newsletter-d-s/);
    expect(astro).not.toMatch(/resource-newsletter-d-s/);
  });

  it('draws one panel with the cup cut by its edge in both stylesheets', () => {
    for (const css of [read(src, 'footer.css'), read(root, 'src', 'styles', 'chrome-astro.css')]) {
      expect(rule(css, '.fnl')).toMatch(/overflow: hidden/);
      expect(rule(css, '.fnl__cup')).toMatch(/position: absolute; z-index: -1/);
      // the consent keeps its 44 px tap target
      expect(rule(css, '.fnl .q-nlf__c')).toMatch(/min-height: 44px; align-content: start/);
    }
  });
});
