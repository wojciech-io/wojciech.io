import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PREVIEW_LOCALES } from '../../src/data/revolution-i18n/locales';
import { rootPath } from '../../src/lib/rootPages';
import { DIST, html, requireDist, text } from './helpers';

/**
 * The findings of the production audit of 17.12.2026, held fixed: one newsletter page, llms.txt and humans.txt that
 * match the site, no address that redirects where the final one is known, and one tracking label for the newsletter.
 */

requireDist();
const rules = new Map(text('/_redirects').split('\n').filter((l) => /^\//.test(l)).map((l) => { const [from, to, code] = l.trim().split(/\s+/); return [from, { to, code }]; }));
const langs = PREVIEW_LOCALES.map((l) => l.key);

/** Every built HTML page. */
const pages = (dir = DIST): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const at = join(dir, e.name);
  return e.isDirectory() ? pages(at) : e.name.endsWith('.html') ? [at] : [];
});

describe('one newsletter page', () => {
  it('/subscribe/ is not built and 301s to /newsletter/ in every language', () => {
    expect(existsSync(join(DIST, 'subscribe', 'index.html'))).toBe(false);
    for (const lang of langs) {
      const to = rootPath('newsletter.html', lang);
      const at = lang === 'en' ? '/subscribe' : `/${lang}/subscribe`;
      expect(rules.get(at), at).toEqual({ to, code: '301' });
      expect(rules.get(`${at}/`), `${at}/`).toEqual({ to, code: '301' });
      expect(html(to), to).toContain('<link rel="canonical"');
    }
  });

  it('no page links to /subscribe/ any more, and the sitemap lists /newsletter/', () => {
    const linking = pages().filter((f) => /href="(?:https:\/\/wojciech\.io)?\/subscribe\/?["?#]/.test(readFileSync(f, 'utf8')));
    expect(linking.map((f) => f.slice(DIST.length))).toEqual([]);
    const sitemap = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => text(`/${f}`)).join('\n');
    expect(sitemap).toContain('<loc>https://wojciech.io/newsletter/</loc>');
    expect(sitemap).not.toContain('/subscribe/');
  });

  it('the double opt-in link lands on /newsletter/, which shows the "You’re in" state for it', () => {
    const confirm = readFileSync('apps/subscribe/functions/api/confirm.ts', 'utf8');
    expect(confirm).toContain("const SITE_URL = 'https://wojciech.io/newsletter';");
    expect(readFileSync('apps/subscribe/public/_redirects', 'utf8')).toMatch(/^\/ https:\/\/wojciech\.io\/newsletter\/ 301$/m);
    expect(readFileSync('apps/revolution-home/src/espresso.tsx', 'utf8')).toContain("get('confirmed') !== '1'");
  });
});

describe('llms.txt and humans.txt', () => {
  const llms = text('/llms.txt');
  const humans = text('/humans.txt');

  it('llms.txt describes the site as it is', () => {
    expect(llms).not.toContain('There is no contact form');
    expect(llms).toMatch(/brief/);
    for (const gone of ['Wojciech Coach', 'Booking Engine', 'subscribe.wojciech.io', 'twitter.com']) expect(llms, gone).not.toContain(gone);
    for (const product of ['**Relora**', '**AdsAI**', '**Growth B2C**', '**Woody**']) expect(llms, product).toContain(product);
    for (const path of ['/solutions/', '/ai-systems/', '/newsletter/', '/ar/', '/now/', '/insights/']) expect(llms, path).toContain(`https://wojciech.io${path}`);
  });

  it('every wojciech.io link in llms.txt and llms-full.txt ends where it is served, with no redirect', () => {
    for (const file of ['/llms.txt', '/llms-full.txt']) {
      const links = [...text(file).matchAll(/https:\/\/wojciech\.io(\/[^\s)]*)/g)].map((m) => m[1].replace(/[.,:]$/, ''));
      const bare = links.filter((p) => !/\/$|\.\w+$/.test(p));
      expect(bare, file).toEqual([]);
    }
  });

  it('humans.txt has the years right and points at /newsletter/', () => {
    expect(humans).toContain('20 years in marketing: 10 in B2B SaaS, 10 in GTM');
    expect(humans).toContain('https://wojciech.io/newsletter/');
    expect(humans).toContain('https://x.com/w_luszczynski');
  });
});

describe('links that redirected', () => {
  it('the contact page shows the email without a link inside the button, so Cloudflare has none to break', () => {
    for (const lang of langs) {
      const doc = html(rootPath('contact.html', lang));
      const button = doc.match(/<button class="c-way"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
      expect(button, lang).toContain('hello<span>@</span>wojciech.io');
      expect(button, lang).not.toMatch(/<a\b/);
      expect(button, lang).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
    }
  });

  it('no page links a demo through index.html or X through twitter.com', () => {
    const bad = pages().filter((f) => !f.includes(`${join(DIST, 'revolution')}/`)).flatMap((f) => {
      const doc = readFileSync(f, 'utf8');
      return [/demos\/\w+\/index\.html/, /twitter\.com\/w_luszczynski/].filter((re) => re.test(doc)).map((re) => `${f.slice(DIST.length)} ${re}`);
    });
    expect(bad).toEqual([]);
  });

  it('share links of an article carry the network, social and share', () => {
    const doc = html('/insights/claude-code-vs-clay/');
    const tagged = (network: string) => encodeURIComponent(`https://wojciech.io/insights/claude-code-vs-clay/?utm_source=${network}&utm_medium=social&utm_campaign=share`);
    for (const network of ['linkedin', 'x', 'threads', 'reddit']) expect(doc, network).toContain(tagged(network));
  });
});

describe('newsletter tracking', () => {
  it('every page tags the newsletter "newsletter", the label that fires newsletter_cta_clicked', () => {
    const old = pages().filter((f) => !f.includes(`${join(DIST, 'revolution')}/`) && readFileSync(f, 'utf8').includes('data-mp-cta="AI Espresso"'));
    expect(old.map((f) => f.slice(DIST.length))).toEqual([]);
    expect(html('/')).toContain('data-mp-cta="newsletter"');
  });
});
