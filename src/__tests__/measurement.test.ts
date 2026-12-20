import { describe, expect, it } from 'vitest';
import {
  applyInternalSwitch,
  INTERNAL_KEY,
  measurementAllowed,
  TEST_KEY,
  whyNotMeasured,
  type MeasureEnv,
} from '../utils/measurement';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36';

function memory(initial: Record<string, string> = {}): NonNullable<MeasureEnv['storage']> & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => { data[k] = v; },
    removeItem: (k: string) => { delete data[k]; },
  };
}

const env = (over: Partial<MeasureEnv> = {}): MeasureEnv => ({
  hostname: 'wojciech.io',
  userAgent: CHROME,
  webdriver: false,
  storage: memory(),
  search: '',
  ...over,
});

describe('which visits are measured', () => {
  it('measures an ordinary visit on the production hosts', () => {
    expect(whyNotMeasured(env())).toBeNull();
    expect(whyNotMeasured(env({ hostname: 'www.wojciech.io' }))).toBeNull();
    expect(measurementAllowed(env())).toBe(true);
  });

  it('does not measure the test hosts, previews or look-alike names', () => {
    for (const hostname of ['localhost', '127.0.0.1', 'wojciech-io.pages.dev', 'abc123.wojciech-io.pages.dev', 'gh.wojciech.io', 'wojciech.io.evil.example', 'notwojciech.io']) {
      expect(whyNotMeasured(env({ hostname })), hostname).toBe('host');
    }
  });

  it('does not measure automated browsers', () => {
    expect(whyNotMeasured(env({ webdriver: true }))).toBe('automation');
    expect(whyNotMeasured(env({ userAgent: CHROME.replace('Chrome/', 'HeadlessChrome/') }))).toBe('automation');
    expect(whyNotMeasured(env({ userAgent: `${CHROME} Chrome-Lighthouse` }))).toBe('automation');
  });

  it('keeps a browser marked internal silent, on any host', () => {
    expect(whyNotMeasured(env({ storage: memory({ [INTERNAL_KEY]: '1' }) }))).toBe('internal');
    expect(whyNotMeasured(env({ hostname: 'localhost', storage: memory({ [INTERNAL_KEY]: '1', [TEST_KEY]: '1' }) }))).toBe('internal');
  });

  it('lets a test switch measurement on where it is stubbed, and nothing else', () => {
    const storage = memory({ [TEST_KEY]: '1' });
    expect(whyNotMeasured(env({ hostname: 'localhost', webdriver: true, storage }))).toBeNull();
  });

  it('measures when storage is blocked, as before, on a production host', () => {
    expect(whyNotMeasured(env({ storage: null }))).toBeNull();
    const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
    expect(whyNotMeasured(env({ storage: throwing }))).toBeNull();
  });
});

describe('the internal switch', () => {
  it('?internal=1 stores the flag and silences that very visit', () => {
    const storage = memory();
    const e = env({ storage, search: '?internal=1' });
    expect(applyInternalSwitch(e)).toBe('on');
    expect(storage.data[INTERNAL_KEY]).toBe('1');
    // later pages carry no parameter and stay silent
    expect(whyNotMeasured(env({ storage, search: '' }))).toBe('internal');
  });

  it('?internal=0 removes the flag and measures again', () => {
    const storage = memory({ [INTERNAL_KEY]: '1' });
    expect(whyNotMeasured(env({ storage, search: '?internal=0' }))).toBeNull();
    expect(storage.data[INTERNAL_KEY]).toBeUndefined();
  });

  it('silences the visit even when storage is blocked', () => {
    expect(whyNotMeasured(env({ storage: null, search: '?internal=1' }))).toBe('internal');
  });

  it('ignores other values and other parameters', () => {
    const storage = memory();
    for (const search of ['?internal=yes', '?internal=', '?foo=1', '?utm_source=linkedin&internal=2']) {
      expect(applyInternalSwitch(env({ storage, search })), search).toBeNull();
    }
    expect(storage.data).toEqual({});
  });
});
