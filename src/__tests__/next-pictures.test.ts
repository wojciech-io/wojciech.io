import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { roles } from '../../apps/revolution-home/src/data/about';
import { COMPANIES, companyHref } from '../../apps/revolution-home/src/data/companies';
import { LENSES } from '../../apps/revolution-home/src/data/lens';
import { APP_SCENES, CASE_COVERS, COMPANY_COVERS, LIBRARY_SCENES, STEP_SCENES, nextPicture } from '../../apps/revolution-home/src/data/next-pictures';
import { proofPicture } from '../../apps/revolution-home/src/data/proof-pictures';
import notes from '../../apps/revolution-home/src/data/notes.json';
import { SOLUTIONS } from '../../apps/revolution-home/src/data/solutions';

const h = join(process.cwd(), 'public/revolution/h');
const files = (href: string) => {
  const p = nextPicture(href);
  if (!p) return [];
  return p.kind === 'cover' ? ['', '-s', '-d', '-d-s'].map((v) => `covers/${p.id}${v}.webp`) : [];
};

/** The drawings of the apps, by the name they have in the two files that draw them. */
const drawings = ['app-cards', 'app-drawings'].map((f) => readFileSync(join(process.cwd(), `apps/revolution-home/src/${f}.tsx`), 'utf8')).join('\n');
const drawn = (scene: string) => drawings.includes(`  ${scene}: <`) || drawings.includes(`  '${scene}': <`);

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
    const missing = [...new Set(SOLUTIONS.flatMap((s) => s.proof.map((p) => p.href)))].filter((href) => {
      const p = proofPicture(href);
      if (!p) return true;
      if (p.kind === 'app') return !drawn(p.scene);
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
  it('uses the company pictures of their own pages', () => {
    expect(Object.values(COMPANY_COVERS).sort()).toEqual(roles.map((r) => `work-${r.key}`).sort());
  });
  it('has a drawing for every app, step, case and Library item that names one', () => {
    const named = [...Object.values(APP_SCENES), ...Object.values(STEP_SCENES).flat(), ...Object.values(LIBRARY_SCENES), ...Object.values(LENSES).flatMap((l) => l.case.cards.map(([scene]) => scene))];
    expect(named.filter((s) => !drawn(s))).toEqual([]);
  });
});
