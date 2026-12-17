import { describe, expect, it } from 'vitest';
import { PINTEREST_DOMAIN_VERIFY } from '../../src/data/site';
import { html, requireDist } from './helpers';

/** Pinterest claims the domain by reading this tag from the head of https://wojciech.io/ (src/data/site.ts). */

requireDist();
const TAG = new RegExp(`<meta name="p:domain_verify" content="${PINTEREST_DOMAIN_VERIFY}"\\s*/?>`, 'g');
const head = (doc: string) => doc.slice(0, doc.indexOf('</head>'));

describe('Pinterest domain verification', () => {
  it('is the claim code of the wojciechio profile', () => {
    expect(PINTEREST_DOMAIN_VERIFY).toBe('0ce53e0cc8549bc1f207313136a4ec4c');
  });

  it.each(['/', '/pl/', '/about/', '/insights/'])('%s has the tag once, in <head>', (path) => {
    const doc = html(path);
    expect(doc.match(TAG), `${path}: tag count in the page`).toHaveLength(1);
    expect(head(doc).match(TAG), `${path}: tag count in <head>`).toHaveLength(1);
  });
});
