import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addDays, book, byDay, dayKey, loadTimes, mondayOf, pageOf, parts, type Booking } from '../../apps/revolution-home/src/book-cal';
import { CITIES, cityOf, zoneList } from '../../apps/revolution-home/src/book-zones';

/** The Book a call dialog against a stand-in for Cal.com. No request leaves the machine. */
const AT = Date.parse('2027-01-05T09:00:00Z');
const LATER = Date.parse('2027-01-05T10:00:00Z');
const NOW = Date.parse('2026-12-24T12:00:00Z');
const slots = (...at: number[]) => ({ data: { '2027-01-05': at.map((t) => ({ start: new Date(t).toISOString() })) } });
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const booking: Booking = { at: AT, name: 'Ada Tester', email: 'ada@acme.example', timeZone: 'Europe/Warsaw', language: 'pl', notes: 'Company: Acme', leadId: '00000000-0000-4000-8000-000000000001' };

function calAnswers(post: () => Response | Promise<Response>, free: () => Response | Promise<Response> = () => json(200, slots(AT, LATER))) {
  const f = vi.fn(async (_url: string, init?: RequestInit) => (init?.method === 'POST' ? post() : free()));
  vi.stubGlobal('fetch', f);
  return f;
}
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const freeze = () => vi.useFakeTimers({ now: NOW, toFake: ['Date'] });

describe('days and times', () => {
  it('groups by the day of the chosen zone, not by UTC', () => {
    const late = Date.parse('2027-01-05T23:30:00Z');
    expect(Object.keys(byDay([late], 'Europe/Warsaw'))).toEqual(['2027-01-06']);
    expect(Object.keys(byDay([late], 'America/New_York'))).toEqual(['2027-01-05']);
    expect(dayKey(late, 'Asia/Tokyo')).toBe('2027-01-06');
  });
  it('starts the grid on Monday and keeps to its two pages, over a year and a clock change', () => {
    expect(mondayOf('2026-12-27')).toBe('2026-12-21');
    expect(mondayOf('2026-12-28')).toBe('2026-12-28');
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29');
    expect([pageOf('2027-01-24', '2026-12-21'), pageOf('2027-01-25', '2026-12-21'), pageOf('2027-06-01', '2026-12-21')]).toEqual([0, 1, 1]);
  });
  it('splits a day at noon and at five', () => {
    const at = (h: string) => Date.parse(`2027-01-05T${h}:00Z`);
    expect(parts(['00:00', '11:30', '12:00', '16:30', '17:00'].map(at), 'UTC').map((x) => x.length)).toEqual([2, 2, 1]);
  });
  it('has a picture for every day of a month', () => {
    for (let d = 1; d <= 31; d += 1) expect(existsSync(`public/revolution/assets/book/${String(d).padStart(2, '0')}.webp`), `day ${d}`).toBe(true);
    expect(existsSync('public/revolution/assets/book/blank.webp')).toBe(true);
  });
  it('names the cities in every language, the own zone first and once', () => {
    for (const [zone, names] of Object.entries(CITIES)) {
      expect(names.split('|'), zone).toHaveLength(8);
      expect(() => new Intl.DateTimeFormat('en', { timeZone: zone }), zone).not.toThrow();
    }
    expect([cityOf('Europe/Warsaw', 'pl'), cityOf('Europe/Warsaw', 'en'), cityOf('Europe/Kiev', 'pl'), cityOf('America/Argentina/Buenos_Aires', 'pl')]).toEqual(['Warszawa', 'Warsaw', 'Kijów', 'Buenos Aires']);
    expect(zoneList('Europe/Kiev').filter((z) => /Ki?y?i?ev|Kyiv/.test(z))).toEqual(['Europe/Kiev']);
  });
});

describe('free times', () => {
  it('asks without a key and leaves out what has passed', async () => {
    const f = calAnswers(() => json(500, {}), () => json(200, slots(LATER, AT, NOW - 1)));
    expect(await loadTimes(NOW)).toEqual([AT, LATER]);
    const [url, init] = f.mock.calls[0];
    expect(url).toMatch(/^https:\/\/api\.cal\.com\/v2\/slots\?.*start=2026-12-24&end=2027-03-04/);
    expect(JSON.stringify(init)).not.toMatch(/authorization|bearer|cal_live/i);
  });
  it('fails loudly when Cal.com is down or answers something else', async () => {
    calAnswers(() => json(500, {}), () => json(503, {}));
    await expect(loadTimes(NOW)).rejects.toThrow();
    calAnswers(() => json(500, {}), () => json(200, { status: 'error' }));
    await expect(loadTimes(NOW)).rejects.toThrow();
  });
});

describe('booking', () => {
  it('sends the time in UTC with the lead id, and returns the uid', async () => {
    const f = calAnswers(() => json(201, { status: 'success', data: { uid: 'abc' } }));
    expect(await book(booking)).toEqual({ kind: 'booked', uid: 'abc' });
    expect(JSON.parse(String(f.mock.calls[0][1]?.body))).toEqual({
      start: '2027-01-05T09:00:00.000Z', eventTypeSlug: '30-minutes', username: 'wojciech-luszczynski',
      attendee: { name: 'Ada Tester', email: 'ada@acme.example', timeZone: 'Europe/Warsaw', language: 'pl' },
      bookingFieldsResponses: { notes: 'Company: Acme' }, metadata: { leadId: booking.leadId },
    });
    expect(JSON.stringify(f.mock.calls[0][1]?.headers)).not.toMatch(/authorization/i);
  });
  it('books without a lead id when the lead could not be stored', async () => {
    const f = calAnswers(() => json(201, { data: { uid: 'abc' } }));
    await book({ ...booking, leadId: null });
    expect(JSON.parse(String(f.mock.calls[0][1]?.body))).not.toHaveProperty('metadata');
  });
  it('knows a taken time from the message, the status or the fresh list', async () => {
    freeze();
    calAnswers(() => json(400, { error: { message: 'User either already has booking at this time or is not available' } }));
    expect(await book(booking)).toEqual({ kind: 'taken', times: [LATER] });
    calAnswers(() => json(409, {}), () => json(500, {}));
    expect(await book(booking)).toEqual({ kind: 'taken', times: null });
    calAnswers(() => json(400, {}), () => json(200, slots(LATER)));
    expect(await book(booking)).toEqual({ kind: 'taken', times: [LATER] });
  });
  it('calls everything else a refusal', async () => {
    freeze();
    for (const status of [400, 401, 403, 429]) {
      calAnswers(() => json(status, { error: 'no' }));
      expect(await book(booking), String(status)).toEqual({ kind: 'refused' });
    }
  });
  it('never claims to know when no readable answer came back', async () => {
    calAnswers(() => Promise.reject(new TypeError('network')));
    expect(await book(booking)).toEqual({ kind: 'unsure' });
    calAnswers(() => json(502, {}));
    expect(await book(booking)).toEqual({ kind: 'unsure' });
    calAnswers(() => new Response('<html>', { status: 200 }));
    expect(await book(booking)).toEqual({ kind: 'unsure' });
  });
});
