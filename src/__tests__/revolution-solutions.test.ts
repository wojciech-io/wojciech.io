import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOLUTIONS, INDEX, ROLES, urlOf } from '../../apps/revolution-home/src/data/solutions';
import { FILMS, FULL, LINES } from '../../apps/revolution-home/src/data/films';

/*
 * The problem pages of the /revolution/ preview: public/revolution/solutions.html and solutions/<slug>.html.
 * Their <head> is written by apps/revolution-home/scripts/solution-shells.mjs and their #root by prerender.mjs.
 * Search engines and answer engines read both, so each page must carry its own title, description and canonical,
 * JSON-LD that parses and matches what the page shows, and the content itself before any script runs.
 */

const PAGES = join(__dirname, '..', '..', 'public', 'revolution');
const read = (file: string) => readFileSync(join(PAGES, file), 'utf8');
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function head(html: string) {
  const h = html.slice(0, html.indexOf('</head>'));
  return {
    title: decode(h.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
    description: decode(h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''),
    canonical: h.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '',
    canonicals: (h.match(/rel="canonical"/g) ?? []).length,
    ld: [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, unknown>),
  };
}
/** The prerendered page as text: what a reader without JavaScript sees. The body holds no inline script or style. */
function rootText(html: string) {
  const root = html.slice(html.indexOf('<div id="root">'), html.indexOf('</body>'));
  return decode(root.split('<').map((part) => part.slice(part.indexOf('>') + 1)).join(' ')).replace(/\s+/g, ' ');
}
type Crumb = { '@type': string; position: number; name: string; item: string };
const ofType = (ld: Record<string, unknown>[], t: string) => ld.find((x) => x['@type'] === t);

const pages = [
  { file: 'solutions.html', title: INDEX.title, description: INDEX.description, url: urlOf(), h1: INDEX.h1, faq: [] as [string, string][], crumbs: 2 },
  ...SOLUTIONS.map((s) => ({ file: `solutions/${s.slug}.html`, title: s.title, description: s.description, url: urlOf(s.slug), h1: s.h1, faq: s.faq, crumbs: 3 })),
];

describe('problem pages of the /revolution/ preview', () => {
  it('has six problems with the slugs of the content spec', () => {
    expect(SOLUTIONS.map((s) => s.slug)).toEqual(['leads-go-cold', 'ad-budget-leaks', 'funnel-drops', 'nobody-trusts-the-number', 'crm-is-a-mess', 'internal-tool']);
  });

  it.each(pages.map((p) => [p.file, p] as const))('%s exists and loads the React page', (file) => {
    expect(existsSync(join(PAGES, file))).toBe(true);
    expect(read(file)).toContain('<script type="module" src="/revolution/assets/home/home.js">');
  });

  it.each(pages.map((p) => [p.file, p] as const))('%s has its title, description and one canonical', (file, p) => {
    const h = head(read(file));
    expect(h.title).toBe(p.title);
    expect(h.description).toBe(p.description);
    expect(h.description.length).toBeGreaterThan(50);
    expect(h.description.length).toBeLessThanOrEqual(160);
    expect(h.canonicals).toBe(1);
    expect(h.canonical).toBe(p.url);
    expect(h.canonical).toMatch(/^https:\/\/wojciech\.io\/revolution\/solutions(\/[a-z-]+)?\.html$/);
  });

  it('gives every page a title and a description of its own', () => {
    const heads = pages.map((p) => head(read(p.file)));
    expect(new Set(heads.map((h) => h.title)).size).toBe(pages.length);
    expect(new Set(heads.map((h) => h.description)).size).toBe(pages.length);
  });

  it.each(pages.map((p) => [p.file, p] as const))('%s has a BreadcrumbList that ends at the page', (file, p) => {
    const ld = head(read(file)).ld;
    for (const x of ld) expect(x['@context']).toBe('https://schema.org');
    const bc = ofType(ld, 'BreadcrumbList');
    expect(bc).toBeDefined();
    const items = bc!.itemListElement as Crumb[];
    expect(items).toHaveLength(p.crumbs);
    items.forEach((c, i) => {
      expect(c['@type']).toBe('ListItem');
      expect(c.position).toBe(i + 1);
      expect(c.name).toBeTruthy();
      expect(c.item).toMatch(/^https:\/\/wojciech\.io\/revolution\//);
    });
    expect(items.at(-1)!.item).toBe(p.url);
  });

  it.each(SOLUTIONS.map((s) => [s.slug, s] as const))('solutions/%s.html has a FAQPage that matches the visible FAQ', (slug, s) => {
    const html = read(`solutions/${slug}.html`);
    const faq = ofType(head(html).ld, 'FAQPage');
    expect(faq).toBeDefined();
    const qs = faq!.mainEntity as { '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }[];
    expect(qs.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(s.faq);
    const text = rootText(html);
    for (const q of qs) {
      expect(q['@type']).toBe('Question');
      expect(q.acceptedAnswer['@type']).toBe('Answer');
      expect(text, q.name).toContain(q.name);
      expect(text, q.name).toContain(q.acceptedAnswer.text);
    }
  });

  it('lists every problem on the index, in its ItemList and on the page', () => {
    const html = read('solutions.html');
    const list = ofType(head(html).ld, 'ItemList');
    expect((list!.itemListElement as { url: string }[]).map((x) => x.url)).toEqual(SOLUTIONS.map((s) => urlOf(s.slug)));
    for (const s of SOLUTIONS) expect(html).toContain(`href="solutions/${s.slug}.html"`);
  });

  it.each(pages.map((p) => [p.file, p] as const))('%s is prerendered: the H1 is in the HTML', (file, p) => {
    expect(read(file)).toContain(`<h1 class="q-h1 s-h1">${p.h1}</h1>`);
  });

  it.each(SOLUTIONS.map((s) => [s.slug, s] as const))('solutions/%s.html opens with its scene, then what I build with its proof, and a tagged Book a call', (slug, s) => {
    const html = read(`solutions/${slug}.html`);
    const text = rootText(html);
    expect(text).toContain(s.lede);
    for (const v of ['l', 'd', 'lm', 'dm']) expect(html).toContain(`/revolution/h/films/${slug}-${v}.webp`);
    expect(html, 'the film is started by React and never part of the prerendered page').not.toContain('<video');
    for (const b of s.builds.items) expect(text).toContain(b);
    for (const p of s.proof) expect(text).toContain(p.title);
    // Cut by the owner on 27.12.2026: the role lines stay on the index, the ways to work together stay on the Home.
    for (const r of ROLES) expect(text).not.toContain(s.roles[r.id]);
    expect(text).not.toContain('How we can work');
    expect(html).toContain(`data-mp-cta="Book a call" data-mp-location="solutions_${slug}"`);
    expect(text).toContain('Sample data');
  });

  // Content decisions of 15.12.2026 (TRESC-HOME.md, questions 3 and 5): the /work cases stay anonymous, so no proof
  // card names SentiOne, Tekhuset or Symfonia, and the Symfonia +30% never appears on the site.
  it('keeps every case anonymous and the Symfonia figure off the pages', () => {
    for (const s of SOLUTIONS) for (const p of s.proof) {
      expect(`${p.title} ${p.status} ${p.line}`, p.href).not.toMatch(/SentiOne|Tekhuset|Symfonia/i);
    }
    for (const p of pages) expect(rootText(read(p.file)), p.file).not.toContain('+30%');
  });

  it.each(pages.map((p) => [p.file] as const))('%s shows no placeholder, no em dash and never the employer name', (file) => {
    const html = read(file);
    const text = rootText(html) + head(html).title + head(html).description;
    expect(text).not.toMatch(/\[[^\]]*\]/);
    expect(text).not.toMatch(/TBD|undefined|\[object Object\]/);
    expect(text).not.toContain('—');
    expect(text.toLowerCase()).not.toContain('definic');
  });
});

describe('the scene on every problem page', () => {
  const films = join(PAGES, 'h/films');
  it.each(Object.keys(FILMS))('%s has a still for every version and a file for every film it names', (slug) => {
    for (const v of ['l', 'd', 'lm', 'dm']) expect(existsSync(join(films, `${slug}-${v}.webp`)), `${slug}-${v}.webp`).toBe(true);
    for (const v of FILMS[slug] ?? []) expect(statSync(join(films, `${slug}-${v}.mp4`)).size, `${slug}-${v}.mp4`).toBeLessThan(3_000_000);
    for (const v of FILMS[slug] ?? []) expect(existsSync(join(films, `${slug}-${v}-0.webp`)), `${slug}-${v}-0.webp, the first frame`).toBe(true);
    if (FULL.has(slug)) for (const v of ['l-2x', 'd-2x']) expect(existsSync(join(films, `${slug}-${v}.webp`)), `${slug}-${v}.webp, for sharp screens`).toBe(true);
    const html = readFileSync(join(PAGES, slug === 'about' ? 'about.html' : `${SOLUTIONS.some((s) => s.slug === slug) ? 'solutions' : 'work'}/${slug}.html`), 'utf8');
    // on a company page the title itself stands on the scene (co-hero), so the two lines are not repeated there
    if (!html.includes('co-hero')) for (const line of [LINES[slug].problem, LINES[slug].fix]) expect(html, 'both lines are in the prerendered page').toContain(line);
  });
});
