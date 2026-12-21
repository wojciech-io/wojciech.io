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

describe('People on the Home', () => {
  const people = read(src, 'people.tsx');
  const sections = read(src, 'home-sections.css');

  it('fills the third column with everyone else and links to all of them', () => {
    expect(people).toMatch(/className="hs-person hs-person--more" href="about\.html#references"/);
    expect(people).toMatch(/\$\{more\} more people I worked with/);
    expect(rule(sections, '.hs-people')).toMatch(/repeat\(3, minmax\(0, 1fr\)\)/);
    expect(rule(sections, '.hs-people')).not.toMatch(/max-width/);
    // grey faces, so eight colour photos do not outshout the two quotes
    expect(rule(sections, '.hs-person .hs-faces img')).toMatch(/filter: grayscale\(1\)/);
  });

  it('sets the English quotes left to right, on the right edge of an Arabic card', () => {
    // the quotes stay English in every language; in an RTL page the quotation marks and the full stop would land on the wrong sides
    expect(people).toMatch(/<blockquote lang="en" dir="ltr">“\{p\.text\}”<\/blockquote>/);
    expect(sections).toMatch(/^\[dir="rtl"\] \.hs-person blockquote\[dir="ltr"\] \{ text-align: right; \}$/m);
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

  it('draws the whole cup, square, in both halves of the site', () => {
    expect(react).toMatch(/<Obj n="cup" className="ob--night fnl__cup" \/>/);
    expect(astro).toMatch(/<Obj n="cup" id="fnl-cup" class="ob--night fnl__cup" \/>/);
    expect(react).not.toMatch(/fnl[\s\S]{0,200}resource-newsletter-d-s/);
    expect(astro).not.toMatch(/resource-newsletter-d-s/);
  });

  it('puts the title on the line of the e-mail field in both stylesheets', () => {
    for (const css of [read(src, 'footer.css'), read(root, 'src', 'styles', 'chrome-astro.css')]) {
      expect(rule(css, '.fnl')).toMatch(/--fnl-row: 52px/);
      expect(rule(css, '.fnl__pitch')).toMatch(/grid-template-rows: var\(--fnl-row\) auto/);
      expect(rule(css, '.fnl__t')).toMatch(/align-self: center/);
      // the consent keeps its 44 px tap target but not centred in it, so its first line stays on the line under the title
      expect(rule(css, '.fnl .q-nlf__c')).toMatch(/min-height: 44px; align-content: start/);
    }
  });
});
