import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { roles } from '../../apps/revolution-home/src/data/about';
import { COMPANIES, companyHref } from '../../apps/revolution-home/src/data/companies';
import { LENSES } from '../../apps/revolution-home/src/data/lens';
import { APP_SCREENS, CASE_COVERS, COMPANY_COVERS, nextPicture } from '../../apps/revolution-home/src/data/next-pictures';
import { proofPicture } from '../../apps/revolution-home/src/data/proof-pictures';
import notes from '../../apps/revolution-home/src/data/notes.json';
import { SOLUTIONS } from '../../apps/revolution-home/src/data/solutions';

const h = join(process.cwd(), 'public/revolution/h');
const files = (href: string) => {
  const p = nextPicture(href);
  if (!p) return [];
  if (p.kind === 'cover') return ['', '-s', '-d', '-d-s'].map((v) => `covers/${p.id}${v}.webp`);
  return ['', '-dark'].map((v) => `library/tools/${p.id}${v}.webp`);
};

/** Every card that leads on from a page shows a picture of the page it opens, in both themes. */
describe('pictures on the next cards', () => {
  const hrefs = [
    ...Object.values(notes as Record<string, { next?: { href: string }[] }>).flatMap((n) => (n.next ?? []).map((x) => x.href)),
    ...Object.values(LENSES).flatMap((l) => l.related.map(([, , href]) => href)),
    ...COMPANIES.flatMap((c) => [companyHref(c.slug), ...(c.read ?? []).map(([, , href]) => href)]),
    ...SOLUTIONS.map((s) => `solutions/${s.slug}.html`), 'solutions.html', 'solutions.html?role=ceo', 'cases.html',
  ];
  it('points only at pictures that exist', () => {
    const all = hrefs.flatMap(files);
    expect(all.length).toBeGreaterThan(60);
    expect(all.filter((f) => !existsSync(join(h, f)))).toEqual([]);
  });
  it('leaves no card without a picture', () => {
    expect([...new Set(hrefs.filter((x) => !nextPicture(x)))]).toEqual([]);
  });
  it('leaves no proof without a picture that exists in both themes', () => {
    const scenes = readFileSync(join(process.cwd(), 'apps/revolution-home/src/app-cards.tsx'), 'utf8');
    const missing = [...new Set(SOLUTIONS.flatMap((s) => s.proof.map((p) => p.href)))].filter((href) => {
      const p = proofPicture(href);
      if (!p) return true;
      if (p.kind === 'app') return !scenes.includes(`  ${p.scene}: <`);
      const all = ['', '-s', '-d', '-d-s'].map((v) => `covers/${p.id}${v}.webp`);
      return !all.every((f) => existsSync(join(h, f)));
    });
    expect(missing).toEqual([]);
  });
  it('gives a case the cover it has on the Home', () => {
    const home = readFileSync(join(process.cwd(), 'apps/revolution-home/src/cases.tsx'), 'utf8');
    const pics = Object.fromEntries([...home.matchAll(/slug: '([^']+)', pic: '([^']+)'/g)].map((m) => [m[1], m[2]]));
    expect(CASE_COVERS).toEqual({ ...pics, 'lifecycle-intervention-design': 'lifecycle-intervention-design' });
  });
  it('uses the company and app pictures of their own pages', () => {
    expect(Object.values(COMPANY_COVERS).sort()).toEqual(roles.map((r) => `work-${r.key}`).sort());
    const library = readFileSync(join(process.cwd(), 'apps/revolution-home/src/data/library.json'), 'utf8');
    expect(Object.values(APP_SCREENS).filter((f) => f !== 'adsai' && !library.includes(`tools/${f}.webp`))).toEqual([]);
  });
});
