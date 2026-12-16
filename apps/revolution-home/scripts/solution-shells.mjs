#!/usr/bin/env node
/**
 * Writes the shells of the problem pages from src/data/solutions.ts:
 *
 *   public/revolution/solutions.html            the index
 *   public/revolution/solutions/<slug>.html     one per problem
 *
 *   node apps/revolution-home/scripts/solution-shells.mjs
 *   npm run build:home && node apps/revolution-home/scripts/prerender.mjs solutions.html solutions/<slug>.html ...
 *
 * Each <head> gets its own title, description, canonical, Open Graph tags and JSON-LD (FAQPage and
 * BreadcrumbList; BreadcrumbList and ItemList on the index). Markup already prerendered into #root is kept, so
 * the two scripts can run in any order. Run this after a change to the data, then the prerender.
 */
import { shell, write } from './shell.mjs';
import { SOLUTIONS, INDEX, urlOf, jsonLd } from '../src/data/solutions.ts';

write('solutions.html', shell({ title: INDEX.title, description: INDEX.description, url: urlOf(), body: 'data-page="solutions"', graph: jsonLd() }));
for (const s of SOLUTIONS) {
  write(`solutions/${s.slug}.html`, shell({ title: s.title, description: s.description, url: urlOf(s.slug), body: `data-page="solution" data-solution="${s.slug}"`, graph: jsonLd(s.slug) }));
}
