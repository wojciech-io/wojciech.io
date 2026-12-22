import { describe, expect, it } from 'vitest';
import { startAfterStyles } from '../lib/startAfterStyles';

const link = (n: string) => `<link rel="modulepreload" href="/revolution/assets/home/chunks/${n}.js">`;
const page = `<head><link rel="stylesheet" href="/revolution/assets/home/home.css?v=1"></head><body><div id="root"></div>${link('react-A')}${link('shared-B')}<script type="module" src="/revolution/assets/home/home.js?v=0123456789"></script>\n</body>`;

describe('startAfterStyles', () => {
  it('leaves nothing for the preload scanner to fetch beside the stylesheet, and names every file it had', () => {
    const out = startAfterStyles(page);
    expect(out).not.toContain('<link rel="modulepreload"');
    expect(out).not.toContain('<script type="module"');
    expect(out).toContain('["/revolution/assets/home/chunks/react-A.js","/revolution/assets/home/chunks/shared-B.js"]');
    expect(out).toContain('data-home-entry="/revolution/assets/home/home.js?v=0123456789"');
    expect(out.indexOf('home.css'), 'below the stylesheet it waits for').toBeLessThan(out.indexOf('data-home-entry'));
  });

  it('adds the same tags when it runs', () => {
    const added: Record<string, string>[] = [];
    const place = { appendChild: (e: Record<string, string>) => added.push(e) };
    const code = /<script data-home-entry="[^"]*">([\s\S]*?)<\/script>/.exec(startAfterStyles(page))![1];
    new Function('document', code)({ head: place, body: place, createElement: (tag: string) => ({ tag }) });
    expect(added).toEqual([
      { tag: 'link', rel: 'modulepreload', href: '/revolution/assets/home/chunks/react-A.js' },
      { tag: 'link', rel: 'modulepreload', href: '/revolution/assets/home/chunks/shared-B.js' },
      { tag: 'script', type: 'module', src: '/revolution/assets/home/home.js?v=0123456789' },
    ]);
  });

  it('is idempotent and leaves other bundles alone', () => {
    const once = startAfterStyles(page);
    expect(startAfterStyles(once)).toBe(once);
    const demo = '<script type="module" src="/revolution/assets/demos/board.js?v=0123456789"></script>';
    expect(startAfterStyles(demo)).toBe(demo);
  });
});
