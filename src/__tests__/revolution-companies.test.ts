import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMPANIES, companyHref, companyUrl } from '../../apps/revolution-home/src/data/companies';
import { references, roles } from '../../apps/revolution-home/src/data/about';
import { CASE_PICTURES, casePicture } from '../../apps/revolution-home/src/data/case-pictures';
import { FILMS } from '../../apps/revolution-home/src/data/films';
import { TRANSLATED_PAGES } from '../data/revolution-i18n/locales';

/*
 * The company pages of the /revolution/ preview: public/revolution/work/<slug>.html, written by
 * apps/revolution-home/scripts/company-shells.mjs (head) and prerender.mjs (#root).
 */

const PAGES = join(__dirname, '..', '..', 'public', 'revolution');
const read = (file: string) => readFileSync(join(PAGES, file), 'utf8');
const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const mainOf = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const textOf = (html: string) => decode(html.split('<').map((part) => part.slice(part.indexOf('>') + 1)).join(' ')).replace(/\s+/g, ' ');
const each = COMPANIES.map((c) => [c.slug, c] as const);

/** The anonymous practice cases that share the folder. */
const PRACTICE = ['form-to-crm-handoff', 'ecommerce-funnel-diagnosis', 'industry-landing-pages', 'lifecycle-intervention-design', 'multichannel-data-engine', 'website-migration', 'saas-website-rebuild', 'tool-cost-ledger'];

describe('company pages of the /revolution/ preview', () => {
  it('has one page for every role on About, each in the translation build', () => {
    expect(COMPANIES.map((c) => c.key).sort()).toEqual(roles.map((r) => r.key).sort());
    expect(new Set(COMPANIES.map((c) => c.slug)).size).toBe(COMPANIES.length);
    for (const c of COMPANIES) expect(TRANSLATED_PAGES).toContain(companyHref(c.slug));
  });

  it.each(each)('%s has its own title, description and canonical', (_slug, c) => {
    const html = read(companyHref(c.slug));
    expect(decode(html)).toContain(`<title>${c.title} · Wojciech Luszczynski</title>`);
    expect(decode(html)).toContain(`<meta name="description" content="${c.description}">`);
    expect(c.description.length).toBeLessThanOrEqual(160);
    expect(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]).toBe(companyUrl(c.slug));
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it.each(each)('%s is prerendered with its role, period and facts', (_slug, c) => {
    const text = textOf(mainOf(read(companyHref(c.slug))));
    const role = roles.find((r) => r.key === c.key)!;
    for (const x of [c.h1, c.line ?? c.lede, role.title, role.period, c.sector, ...c.did.flat()]) expect(text).toContain(x);
  });

  it.each(each)('%s names only people who are in the references, and only files that exist', (_slug, c) => {
    for (const n of c.refs ?? []) expect(references.map((r) => r.name)).toContain(n);
    // a company with a film shows its scene where the others show their case picture
    expect(read(companyHref(c.slug))).toContain(FILMS[c.slug] ? `/revolution/h/films/${c.slug}-l.webp` : `/revolution/h/covers/work-${c.key}.webp`);
    for (const [, , href] of c.read ?? []) if (!/^https?:/.test(href)) expect(existsSync(join(PAGES, href)), href).toBe(true);
  });

  // A percentage needs a definition and a source (TRESC-HOME 4.2): only the numbers in `stats` may carry one, and those name theirs.
  it.each(each)('%s shows no unconfirmed percentage, no Symfonia, no em dash and never the employer name', (_slug, c) => {
    const html = read(companyHref(c.slug));
    const text = `${textOf(mainOf(html))} ${c.title} ${c.description}`;
    const pct = (c.stats?.items ?? []).filter((i) => i[0].includes('%'));
    for (const i of pct) expect(i[3] ?? c.stats?.src, `${c.slug} ${i[0]}`).toBeTruthy();
    expect(pct.reduce((t, i) => t.replace(i[0], ''), text)).not.toMatch(/\d\s?%/);
    expect(text).not.toMatch(/symfonia/i);
    expect(text).not.toContain('—');
    expect(html.toLowerCase()).not.toContain('definic');
  });

  it('keeps the same rule on the Cases page, whose cards lead to these pages', () => {
    const text = textOf(mainOf(read('cases.html')));
    for (const c of COMPANIES) expect(text).toContain(c.name);
    expect(text).not.toMatch(/\d\s?%/);
  });

  it('has a picture for every card on the Cases page', () => {
    const html = read('cases.html');
    for (const key of CASE_PICTURES) {
      for (const d of ['', '-d']) {
        expect(html).toContain(`/covers/work-${key}${d}.webp`);
        expect(existsSync(join(PAGES, 'h', 'covers', `work-${key}${d}.webp`)), `${key}${d}`).toBe(true);
      }
      for (const w of [720, 1200] as const) expect(existsSync(join(PAGES, '..', casePicture(key, w))), `${key} ${w}`).toBe(true);
    }
  });

  // The practice cases are anonymous (TRESC-HOME, question 5): no link in either direction gives the company away.
  it('keeps the company pages and the anonymous cases apart', () => {
    for (const c of COMPANIES) for (const p of PRACTICE) expect(mainOf(read(companyHref(c.slug)))).not.toContain(`work/${p}.html`);
    for (const p of PRACTICE) {
      const main = mainOf(read(`work/${p}.html`));
      for (const c of COMPANIES) expect(main, p).not.toContain(companyHref(c.slug));
      for (const c of COMPANIES) expect(textOf(main), p).not.toContain(c.name);
    }
  });

  it('links every company from the Cases page', () => {
    const html = read('cases.html');
    for (const c of COMPANIES) expect(html).toContain(`href="${companyHref(c.slug)}"`);
  });
});
