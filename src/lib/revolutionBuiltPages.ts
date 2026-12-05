import { readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PAGE_SCRIPT = /<script type="module" src="\/_astro\/page\.[\w-]+\.js"><\/script>/;

/**
 * Preview pages keep their addresses, /revolution/<page>.html, while the rest of the site builds
 * directories. After the build every preview page that Astro rendered as <page>/index.html is moved to
 * <page>.html, before the translated copies and the asset versions are made.
 */
export function flattenPreviewPages(distDir: string, sourceDir = join(process.cwd(), 'src', 'revolution', 'notes'), section = 'insights'): number {
  const slugs = readdirSync(sourceDir).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
  for (const slug of slugs) {
    const dir = join(distDir, 'revolution', section, slug);
    const built = join(dir, 'index.html');
    const target = `${dir}.html`;
    let source: string;
    try {
      source = readFileSync(built, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new Error(`revolution preview: ${section}/${slug} was not built`);
      throw error;
    }
    // The Sentry and prefetch integrations add one module script to every page Astro renders. The preview
    // never loaded it, so it comes off; any other bundled asset would change the page and fails the build.
    const html = source.replace(PAGE_SCRIPT, '');
    if (html.includes('/_astro/')) throw new Error(`revolution preview: ${section}/${slug} pulls a bundled asset`);
    try {
      // "wx" fails when the file exists, so there is no separate check that could go stale.
      writeFileSync(target, html, { flag: 'wx' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`revolution preview: ${section}/${slug}.html also exists in public/`);
      throw error;
    }
    unlinkSync(built);
    rmdirSync(dir);
  }
  return slugs.length;
}
