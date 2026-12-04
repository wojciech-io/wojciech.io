import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Tools with a real dark mode have a second capture that assets/frames/modes.js swaps in. */
const root = join(__dirname, '..', '..', 'public', 'revolution');
const DUAL = /<img\b[^>]*src="(?:\.\.\/)?assets\/real\/(app-(?:woody|recruitify|starter)-[a-z-]+)\.webp"[^>]*>/g;
const SOURCE = /<source\b[^>]*srcset="(?:\.\.\/)?assets\/real\/(app-(?:woody|recruitify|starter)-[a-z-]+)\.webp"/g;
const pages = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pages(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );
const checked = pages(root);

describe('revolution preview: interfaces follow the page mode', () => {
  const found = checked.map((f) => ({ f: relative(root, f), html: readFileSync(f, 'utf8') }))
    .map((p) => ({ ...p, imgs: [...p.html.matchAll(DUAL)] }))
    .filter((p) => p.imgs.length);

  it('has a dark file for every capture it shows', () => {
    const missing = found.flatMap((p) => p.imgs.map((m) => m[1]!))
      .filter((name) => !existsSync(join(root, 'assets', 'real', `${name}-dk.webp`)));
    expect([...new Set(missing)]).toEqual([]);
  });

  it('has a dark file for every narrow-screen crop in a <source>', () => {
    const crops = checked.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(SOURCE)].map((m) => m[1]!));
    expect(crops.length).toBeGreaterThan(0);
    expect([...new Set(crops.filter((name) => !existsSync(join(root, 'assets', 'real', `${name}-dk.webp`))))]).toEqual([]);
  });

  it('loads the switcher in the head and keeps those images lazy, so one variant is requested', () => {
    const noScript = found.filter((p) => !/<script src="(?:\.\.\/)?assets\/frames\/modes\.js"><\/script>[\s\S]*<body/.test(p.html)).map((p) => p.f);
    const eager = found.filter((p) => p.imgs.some((m) => !m[0].includes('loading="lazy"'))).map((p) => p.f);
    expect(noScript).toEqual([]);
    expect(eager).toEqual([]);
    expect(found.length).toBeGreaterThan(4);
  });
});
