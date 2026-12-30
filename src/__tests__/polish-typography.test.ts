import { describe, expect, it } from 'vitest';
import { holdShortWords } from '../../apps/revolution-home/src/i18n';
import { holdHeadings } from '../lib/holdHeadings';

const NB = '\u00a0';

describe('Polish one-letter words hold on to the next word', () => {
  it('binds every one, also two in a row, after a bracket and after a tag', () => {
    expect(holdShortWords('odpowiedź z Twoich notatek i w liczbach')).toBe(`odpowiedź z${NB}Twoich notatek i${NB}w${NB}liczbach`);
    expect(holdShortWords('W CRM (z datą) <b>w</b> <em>i tak</em>')).toBe(`W${NB}CRM (z${NB}datą) <b>w</b> <em>i${NB}tak</em>`);
  });
  it('leaves longer words and tags alone', () => {
    expect(holdShortWords('na stronie <a href="/pl/">tu</a>')).toBe('na stronie <a href="/pl/">tu</a>');
  });
});

describe('the headings of the Polish Astro pages', () => {
  it('hold one-letter words, and leave attributes and other text alone', () => {
    expect(holdHeadings('<h2 class="a b">Ta strona w dziewięciu <em title="i tu">i w</em> językach</h2><p>w tekście</p>'))
      .toBe(`<h2 class="a b">Ta strona w${NB}dziewięciu <em title="i tu">i${NB}w</em> językach</h2><p>w tekście</p>`);
  });
});
