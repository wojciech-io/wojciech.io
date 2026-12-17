import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CROSS_ORIGIN_EMBED_PREFIXES, resourcePolicyFor } from '../lib/securityHeaders';

describe('email signature images can be embedded by mail clients', () => {
  it('serves /images/email/* with cross-origin resource policy', () => {
    expect(resourcePolicyFor('/images/email/signature-card.png')).toBe('cross-origin');
    expect(resourcePolicyFor('/images/email/signature-portrait.png')).toBe('cross-origin');
  });

  it('keeps every other path same-origin', () => {
    for (const path of ['/', '/images/wojciech-avatar-2026-384.webp', '/images/emailx/a.png', '/og/site/en/index.jpg']) {
      expect(resourcePolicyFor(path), path).toBe('same-origin');
    }
  });

  it('declares the same exception in public/_headers', () => {
    const headers = readFileSync(join(process.cwd(), 'public/_headers'), 'utf8');
    for (const prefix of CROSS_ORIGIN_EMBED_PREFIXES) {
      const block = headers.split(`\n${prefix}*\n`)[1]?.split(/\n\n/)[0] ?? '';
      expect(block, `${prefix}* block missing`).toContain('! Cross-Origin-Resource-Policy');
      expect(block).toContain('Cross-Origin-Resource-Policy: cross-origin');
    }
  });
});
