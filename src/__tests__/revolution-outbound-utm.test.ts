import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { initOutboundTelemetry, utmContent } from '../../apps/revolution-home/src/outbound';

/*
 * utm_content of an outbound click: a link's `data-utm-content` (a fixed slug such as `logo-tekhuset`, the same
 * in every language) wins; without it the label stays as before (aria-label, then text, then href).
 * The click handler runs here against a stubbed window and document: the test environment has no DOM.
 */
type Attrs = Record<string, string>;
const anchor = (href: string, attrs: Attrs = {}, text = '') => {
  const all: Attrs = { href, ...attrs };
  return {
    getAttribute: (name: string) => (name in all ? all[name] : null),
    textContent: text,
    href,
  };
};

describe('utmContent', () => {
  it('takes data-utm-content when the link has it', () => {
    expect(utmContent(anchor('https://www.tekhuset.no', { 'data-utm-content': 'logo-tekhuset' }), 'Tekhuset')).toBe('logo-tekhuset');
  });

  it('falls back to the label without it, or when it is blank', () => {
    expect(utmContent(anchor('https://example.com'), 'Read more')).toBe('Read more');
    expect(utmContent(anchor('https://example.com', { 'data-utm-content': '  ' }), 'Read more')).toBe('Read more');
  });
});

describe('the outbound click handler', () => {
  let click: (event: unknown) => void;
  const events: CustomEvent[] = [];

  beforeEach(() => {
    events.length = 0;
    vi.stubGlobal('window', {
      location: { hostname: 'wojciech.io', origin: 'https://wojciech.io', href: 'https://wojciech.io/about/', pathname: '/about/' },
      dispatchEvent: (e: CustomEvent) => events.push(e),
    });
    vi.stubGlobal('location', { href: 'https://wojciech.io/about/' });
    vi.stubGlobal('document', { addEventListener: (_type: string, fn: (event: unknown) => void) => { click = fn; } });
    initOutboundTelemetry();
  });

  afterEach(() => vi.unstubAllGlobals());

  const clickOn = (a: ReturnType<typeof anchor>) => {
    click({ target: { closest: () => a } });
    return new URL(a.href);
  };

  it('puts the data-utm-content slug into utm_content', () => {
    const a = anchor('https://www.tekhuset.no', { 'data-utm-content': 'logo-tekhuset' });
    const url = clickOn(a);
    expect(url.searchParams.get('utm_content')).toBe('logo-tekhuset');
    expect(url.searchParams.get('utm_source')).toBe('wojciech.io');
    expect(url.searchParams.get('utm_medium')).toBe('referral');
    expect(url.searchParams.get('utm_campaign')).toBe('outbound');
    expect(events).toHaveLength(1);
  });

  it('keeps the label as utm_content for a link without it', () => {
    const url = clickOn(anchor('https://example.com/post', { 'aria-label': 'Read the post' }, 'Read'));
    expect(url.searchParams.get('utm_content')).toBe('Read the post');
  });

  it('leaves an utm_content already in the link alone', () => {
    const url = clickOn(anchor('https://example.com/?utm_content=own', { 'data-utm-content': 'logo-x' }));
    expect(url.searchParams.get('utm_content')).toBe('own');
  });
});

describe('the Astro copy (OutboundTelemetry.astro)', () => {
  it('reads data-utm-content the same way', () => {
    const astro = readFileSync('packages/ui/components/OutboundTelemetry.astro', 'utf8');
    expect(astro).toContain("cleanLabel(anchor.getAttribute('data-utm-content')) || label");
    expect(astro).toContain('ensureUtmParams(url, utmContent(anchor, label))');
  });
});
