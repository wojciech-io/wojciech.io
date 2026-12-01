import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The three result panels on the preview Home (+80% / +25% / +30%): the number is the picture, set large on solid ink, and the real
 * photo from a talk has its own half with a caption, so no text lies on a photo. The client mark is an SVG on a light plate. There is
 * no drawn chart: the old bars showed an index (100 to 180) that is not in any source. Only the source numbers stay.
 */

const dir = join(__dirname, '..', '..', 'public', 'revolution');
const html = readFileSync(join(dir, 'index.html'), 'utf8');
const css = readFileSync(join(dir, 'assets', 'g22', 'home-r4.css'), 'utf8');

const start = html.indexOf('<div class="ms__lz">');
const block = html.slice(start, html.indexOf('<blockquote class="ms__q">', start));
const cards = block.split('<a class="lz ').slice(1);

const cssStart = css.indexOf('/* What I do, proof per lens');
const cardCss = css.slice(cssStart, css.indexOf('/* the note:', cssStart));

describe('Home result panels', () => {
  it('has three panels: GTM, Marketing, Growth', () => {
    expect(cards).toHaveLength(3);
    expect(cards[0]).toContain('href="gtm.html"');
    expect(cards[1]).toContain('href="marketing.html"');
    expect(cards[2]).toContain('href="growth.html"');
  });

  it('keeps the source numbers and drops the drawn chart', () => {
    expect(cards[0]).toContain('<b class="lz__n"><i>+</i>80<i>%</i></b>');
    expect(cards[1]).toContain('<b class="lz__n"><i>+</i>25<i>%</i></b>');
    expect(cards[2]).toContain('<b class="lz__n"><i>+</i>30<i>%</i></b>');
    expect(cards[0]).toContain('Traffic up 50%');
    expect(block).not.toMatch(/lz__chart|lz__bar|lz__ax|lz__ix|role="img"|--h:/);
    expect(cardCss).not.toMatch(/lz__bar|lz__chart|lz-grow/);
    // the index values (100 start, 180 / 125 / 130 end) were invented for the chart
    expect(block).not.toMatch(/>(100|125|130|180)</);
  });

  it.each([0, 1, 2])('panel %i has a real photo with a caption, in its own half', (i) => {
    const m = cards[i].match(
      /<figure class="lz__fig"><span class="lz__ph"><img class="lz__bg" src="(assets\/real\/lz-[a-z]+\.webp)" alt="" width="(\d+)" height="(\d+)" [^>]*><\/span><figcaption>InfoShare[^<]*<\/figcaption><\/figure>/,
    );
    expect(m, 'figure markup').not.toBeNull();
    expect(existsSync(join(dir, m![1]))).toBe(true);
    // photos from the talks only: never the generated lens teams or the generated portraits
    expect(m![1]).toMatch(/lz-(conference|stage|audience)\.webp$/);
  });

  it('uses each photo once', () => {
    const srcs = cards.map((c) => c.match(/class="lz__bg" src="([^"]+)"/)![1]);
    expect(new Set(srcs).size).toBe(3);
  });

  it.each([0, 1, 2])('panel %i has its client mark as an SVG on the plate', (i) => {
    const m = cards[i].match(/<span class="lz__logo"><img src="(assets\/logos\/lz\/[a-z]+\.svg)" alt="([A-Za-z]+)" width="\d+" height="\d+"/);
    expect(m, 'logo markup').not.toBeNull();
    const file = join(dir, m![1]);
    expect(existsSync(file)).toBe(true);
    const svg = readFileSync(file, 'utf8');
    expect(svg).toMatch(/^<svg [^>]*viewBox="[\d. -]+"/);
    expect(svg).not.toMatch(/<image|<script|href=/);
  });

  it('the plate is one height for all three marks, and each mark sets its own height', () => {
    expect(cardCss).toMatch(/\.lz__logo\{[^}]*height:40px/);
    expect(cardCss).toMatch(/\.lz__logo img\{[^}]*height:var\(--lh,18px\)/);
    expect(cardCss).toMatch(/\.lz--a\{[^}]*--lh:\d+px/);
    expect(cardCss).toMatch(/\.lz--b\{[^}]*--lh:\d+px/);
    expect(cardCss).toMatch(/\.lz--c\{[^}]*--lh:\d+px/);
  });

  it('no text lies on a photo: no overlay, and the surfaces are flat (no gradient, glow, blur or shadow)', () => {
    expect(cardCss).not.toMatch(/\.lz::before|\.lz::after|rgb\(16 18 12\/\.\d+\)/);
    expect(cardCss).not.toMatch(/gradient\(|blur\(|text-shadow|box-shadow/);
  });

  it('the panels stack (sticky) only where one fits the screen and motion is welcome, and the section clips instead of hiding', () => {
    expect(cardCss).toMatch(/@media \(min-width:901px\) and \(min-height:680px\) and \(prefers-reduced-motion:no-preference\)\{\s*html body \.ms \.lz\{position:sticky;top:calc\(88px \+ var\(--i,0\) \* 14px\)\}/);
    expect(css).toMatch(/@media \(max-width:767px\) and \(min-height:720px\) and \(prefers-reduced-motion:no-preference\)\{\s*html body \.ms \.lz\{position:sticky/);
    // overflow:hidden on the section would make it the scroller the panels stick to
    expect(cardCss).toContain('html body .s.ms{overflow:clip}');
  });

  it('the note under the panels sits after them, outside the stacking container', () => {
    const note = html.indexOf('<blockquote class="ms__q">');
    const lastFigure = html.lastIndexOf('</figure>', note);
    expect(lastFigure).toBeGreaterThan(start);
    expect(html.slice(lastFigure, note)).toContain('</div>');
  });
});
