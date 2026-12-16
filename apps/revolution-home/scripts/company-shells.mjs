#!/usr/bin/env node
/**
 * Writes the shells of the company pages from src/data/companies.ts: public/revolution/work/<slug>.html.
 *
 *   node apps/revolution-home/scripts/company-shells.mjs
 *   npm run build:home && node apps/revolution-home/scripts/prerender.mjs work/<slug>.html ...
 *
 * The same shell as the problem pages (shell.mjs): its own title, description, canonical, Open Graph tags and a
 * BreadcrumbList. Run this after a change to the data, then the prerender.
 */
import { shell, write } from './shell.mjs';
import { COMPANIES, companyHref, companyUrl, jsonLd } from '../src/data/companies.ts';

for (const c of COMPANIES) {
  write(companyHref(c.slug), shell({ title: `${c.title} · Wojciech Luszczynski`, description: c.description, url: companyUrl(c.slug), body: `data-page="company" data-company="${c.slug}"`, graph: jsonLd(c) }));
}
