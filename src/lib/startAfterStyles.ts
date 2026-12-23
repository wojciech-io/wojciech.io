import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A page of the Home bundle (apps/revolution-home) is prerendered: it needs its stylesheet to show, and its scripts only
 * to take over. With `<script type="module">` and its preloads in the markup the browser asks for all of them at once and
 * Cloudflare sends them side by side whatever `fetchpriority` says (measured on 22.12.2026), so about 200 kB of script
 * held back the 80 kB stylesheet, and with it the first paint.
 *
 * An inline script below a stylesheet waits for that stylesheet. So the tags become one inline script that adds them:
 * the page paints first, then the same files load, in parallel as before. Clicks made in between are kept by early.ts.
 * The string table of a translated page (about 100 kB, preloaded in the head) waits the same way.
 * `data-src` keeps the address where a check of the page can read it.
 */
const HOME_SCRIPTS = /((?:<link rel="modulepreload" href="\/revolution\/assets\/home\/[^"]+">)*)<script type="module" src="(\/revolution\/assets\/home\/home\.js\?v=[0-9a-f]+)"><\/script>/g;

const TABLE = /<link rel="preload" href="([^"]+)" as="fetch" type="application\/json" crossorigin>\n?/;

export function startAfterStyles(html: string): string {
  if (html.search(HOME_SCRIPTS) < 0) return html;
  const table = TABLE.exec(html)?.[1];
  return html.replace(TABLE, '').replace(HOME_SCRIPTS, (_, links: string, entry: string) => {
    const chunks = [...links.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    return `<script data-src="${entry}">(function(d,c){c.forEach(function(u){var l=d.createElement('link');l.rel='modulepreload';l.href=u;d.head.appendChild(l)});`
      + (table ? `var t=d.createElement('link');t.rel='preload';t.as='fetch';t.type='application/json';t.crossOrigin='anonymous';t.href='${table}';d.head.appendChild(t);` : '')
      + `var s=d.createElement('script');s.type='module';s.src='${entry}';d.body.appendChild(s)})(document,${JSON.stringify(chunks)})</script>`;
  });
}

/** Every page under `dir`, in place. Returns the number of pages changed. */
export function startTreeAfterStyles(dir: string): number {
  let changed = 0;
  for (const name of readdirSync(dir, { recursive: true }) as string[]) {
    if (!name.endsWith('.html')) continue;
    const file = join(dir, name);
    const before = readFileSync(file, 'utf8');
    const after = startAfterStyles(before);
    if (after === before) continue;
    writeFileSync(file, after);
    changed += 1;
  }
  return changed;
}
