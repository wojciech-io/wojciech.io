import { describe, expect, it } from 'vitest';
import './lead-helpers';
import {
  ERRORS,
  calSignature,
  cleanHost,
  companyDomain,
  csvCell,
  detectLang,
  draftToken,
  isBriefTokenShape,
  isFreeEmail,
  newBriefToken,
  parseLead,
  secretMatches,
  verifyCalSignature,
  verifyDraftToken,
} from '../../functions/_utils/lead-core';
import { leadBody } from './lead-helpers';

/**
 * The pure parts of the lead pipeline: what step 1 accepts, how the company
 * site is found, and the tokens that guard the private pages.
 */

describe('parseLead: validation of step 1', () => {
  it('accepts a full form', () => {
    const r = parseLead(leadBody());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spam).toBe(false);
    expect(r.lead).toMatchObject({ name: 'Ada Tester', email: 'ada@acme.example.test', teamSize: '20 to 100', problem: 'leads-go-cold', role: 'sales', path: 'build', newsletter: false });
  });

  it('returns the error texts of the spec, per field', () => {
    const r = parseLead({ consent: true });
    expect(r).toEqual({ ok: false, error: 'invalid', fields: { name: ERRORS.name, email: ERRORS.email } });
    expect(ERRORS).toEqual({ name: 'Add your name', email: 'Add an email I can reply to' });
  });

  it('refuses an email it cannot reply to', () => {
    for (const email of ['ada', 'ada@', 'ada@acme', 'a b@acme.com', 'ada@acme.com\nBcc: x@y.com']) {
      const r = parseLead(leadBody({ email }));
      expect(r.ok, email).toBe(false);
    }
  });

  it('takes a name and an email alone: the domain stands for the company, a private address leaves the name', () => {
    const alone = (email: string) => {
      const r = parseLead({ name: 'Ada Tester', email, consent: true });
      return r.ok && [r.lead.company, r.lead.teamSize];
    };
    expect(alone('ada@acme.com')).toEqual(['acme.com', '']);
    expect(alone('ada@gmail.com')).toEqual(['Ada Tester', '']);
    const odd = parseLead(leadBody({ teamSize: '7' }));
    expect(odd.ok && odd.lead.teamSize).toBe('');
  });

  it('accepts a free mail address (a flag later, never a block)', () => {
    expect(parseLead(leadBody({ email: 'ada@gmail.com' })).ok).toBe(true);
    expect(isFreeEmail('ada@gmail.com')).toBe(true);
    expect(isFreeEmail('ada@acme.com')).toBe(false);
  });

  it('requires consent: true from the button next to the notice', () => {
    expect(parseLead(leadBody({ consent: undefined }))).toEqual({ ok: false, error: 'consent' });
    expect(parseLead(leadBody({ consent: 'true' }))).toEqual({ ok: false, error: 'consent' });
  });

  it('marks a filled honeypot as spam', () => {
    const r = parseLead(leadBody({ website: 'http://spam.example' }));
    expect(r.ok && r.spam).toBe(true);
  });

  it('drops chip values that are not on the lists instead of storing them', () => {
    const r = parseLead(leadBody({ problem: '<script>', role: 'ceo', path: 'everything' }));
    expect(r.ok && [r.lead.problem, r.lead.role, r.lead.path]).toEqual([null, null, null]);
  });

  it('keeps line breaks only in the question and strips control characters', () => {
    const r = parseLead(leadBody({ name: 'Ada\r\nBcc: x', question: 'line one\nline two\u0007' }));
    expect(r.ok && r.lead.name).toBe('Ada Bcc: x');
    expect(r.ok && r.lead.question).toBe('line one\nline two');
  });

  it('refuses oversize fields and junk bodies', () => {
    expect(parseLead(leadBody({ name: 'x'.repeat(101) })).ok).toBe(false);
    expect(parseLead(leadBody({ question: 'x'.repeat(1001) }))).toEqual({ ok: false, error: 'bad_request' });
    expect(parseLead(null)).toEqual({ ok: false, error: 'bad_request' });
    expect(parseLead([leadBody()])).toEqual({ ok: false, error: 'bad_request' });
  });
});

describe('company domain', () => {
  it('takes the work email domain, else a domain typed as the company', () => {
    expect(companyDomain('ada@acme.com', 'Acme')).toBe('acme.com');
    expect(companyDomain('ada@gmail.com', 'acme.io')).toBe('acme.io');
    expect(companyDomain('ada@gmail.com', 'https://www.acme.io/about')).toBe('acme.io');
    expect(companyDomain('ada@gmail.com', 'Acme Inc')).toBeNull();
  });

  it('never gives a host that points inside a network', () => {
    for (const bad of ['127.0.0.1', '10.0.0.1', 'localhost', 'acme.local', 'acme.internal', 'acme.com:8080', '[::1]', 'acme', '169.254.169.254']) {
      expect(cleanHost(bad), bad).toBeNull();
    }
  });
});

describe('language of the brief', () => {
  it('is Polish when the question is', () => {
    expect(detectLang('Dlaczego leady nie odpisują po demo?')).toBe('pl');
    expect(detectLang('Mamy problem z lejkiem, nie wiem gdzie jest')).toBe('pl');
    expect(detectLang('Our leads stop replying after the demo.')).toBe('en');
    expect(detectLang(null)).toBe('en');
  });
});

describe('tokens', () => {
  it('brief tokens are 256 random bits in base64url, never repeated', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const t = newBriefToken();
      expect(isBriefTokenShape(t)).toBe(true);
      seen.add(t);
    }
    expect(seen.size).toBe(200);
    expect(isBriefTokenShape('abc')).toBe(false);
    expect(isBriefTokenShape(`${newBriefToken()}/../x`)).toBe(false);
  });

  it('draft tokens are bound to one lead and one secret', async () => {
    const t = await draftToken('secret-a', 'lead-1');
    expect(await verifyDraftToken('secret-a', 'lead-1', t)).toBe(true);
    expect(await verifyDraftToken('secret-a', 'lead-2', t)).toBe(false);
    expect(await verifyDraftToken('secret-b', 'lead-1', t)).toBe(false);
    expect(await verifyDraftToken(undefined, 'lead-1', t)).toBe(false);
    expect(await verifyDraftToken('secret-a', 'lead-1', null)).toBe(false);
  });

  it('a shared secret never matches when it is unset or empty', () => {
    expect(secretMatches(undefined, '')).toBe(false);
    expect(secretMatches('', '')).toBe(false);
    expect(secretMatches('abc', 'abd')).toBe(false);
    expect(secretMatches('abc', 'abc')).toBe(true);
  });
});

describe('Cal.com webhook signature', () => {
  const body = JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: { uid: 'x' } });

  it('accepts the hex HMAC-SHA256 of the raw body', async () => {
    const sig = await calSignature('whsec-test', body);
    expect(sig).toMatch(/^[0-9a-f]{64}$/);
    expect(await verifyCalSignature('whsec-test', body, sig)).toBe(true);
    expect(await verifyCalSignature('whsec-test', body, sig.toUpperCase())).toBe(true);
  });

  it('refuses a missing, malformed, wrong-key or tampered signature', async () => {
    const sig = await calSignature('whsec-test', body);
    expect(await verifyCalSignature('whsec-test', body, null)).toBe(false);
    expect(await verifyCalSignature('whsec-test', body, 'nope')).toBe(false);
    expect(await verifyCalSignature('whsec-other', body, sig)).toBe(false);
    expect(await verifyCalSignature('whsec-test', body.replace('x', 'y'), sig)).toBe(false);
    expect(await verifyCalSignature(undefined, body, sig)).toBe(false);
  });
});

describe('CSV cells for the sheet', () => {
  it('quotes commas, quotes and line breaks', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('one\ntwo')).toBe('"one\ntwo"');
    expect(csvCell(null)).toBe('');
  });

  it('never lets a cell start a formula', () => {
    expect(csvCell('=IMPORTXML("http://evil")')).toBe(`"'=IMPORTXML(""http://evil"")"`);
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('-1')).toBe("'-1");
    expect(csvCell('@SUM(A1)')).toBe("'@SUM(A1)");
  });
});
