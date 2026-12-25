/* Cal.com's public API for the Book a call dialog (book.tsx): the free times and the booking itself, from the browser and
   without a key. Everything here is plain logic with fetch passed through globalThis, so the tests can answer for Cal.com.

   Times are kept as milliseconds; a day is a "2026-12-29" key in the time zone the visitor looks at. */
const API = 'https://api.cal.com/v2';
const USER = 'wojciech-luszczynski';
const EVENT = '30-minutes';
/** How far ahead the free times are read. */
const DAYS_AHEAD = 70;
const SLOTS_TIMEOUT_MS = 12_000;
/** Longer: giving up on a booking that did go through is the expensive mistake. */
const BOOK_TIMEOUT_MS = 25_000;

/* ---- days ---- */
export const dayKey = (at: number, timeZone: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
/** Noon UTC of a day key: far from midnight, so adding days and formatting in UTC never slips. */
export const noon = (key: string): Date => new Date(`${key}T12:00:00Z`);
export const addDays = (key: string, n: number): string => new Date(+noon(key) + n * 86_400_000).toISOString().slice(0, 10);

export type Days = Record<string, number[]>;
export function byDay(times: number[], timeZone: string): Days {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  const days: Days = {};
  for (const t of times) (days[f.format(t)] ??= []).push(t);
  return days;
}
/**
 * What the window shows of the free times: working days and full hours, so a day is one short list. A visitor for whom
 * nothing is left that way (another time zone, a full calendar) gets every free time instead.
 */
export function offer(days: Days, timeZone: string): Days {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone, minute: 'numeric' });
  const out: Days = {};
  for (const [k, list] of Object.entries(days)) {
    if (noon(k).getUTCDay() % 6 === 0) continue;
    const full = list.filter((t) => Number(f.format(t)) === 0);
    out[k] = full.length ? full : list;
  }
  return Object.keys(out).length ? out : days;
}

/* ---- the two calls ---- */
/** Every free time from today to DAYS_AHEAD days on. Throws when Cal.com does not answer or answers something else. */
export async function loadTimes(now = Date.now()): Promise<number[]> {
  const from = new Date(now).toISOString().slice(0, 10);
  const q = new URLSearchParams({ eventTypeSlug: EVENT, username: USER, start: from, end: addDays(from, DAYS_AHEAD), timeZone: 'UTC' });
  const r = await fetch(`${API}/slots?${q}`, { headers: { 'cal-api-version': '2024-09-04' }, signal: AbortSignal.timeout(SLOTS_TIMEOUT_MS) });
  if (!r.ok) throw new Error(`slots: ${r.status}`);
  const { data } = (await r.json()) as { data?: Record<string, { start: string }[]> };
  if (!data || typeof data !== 'object') throw new Error('slots: no data');
  return Object.values(data).flat().map((s) => Date.parse(s.start)).filter((t) => t > now).sort((a, b) => a - b);
}

export interface Booking {
  at: number;
  name: string;
  email: string;
  timeZone: string;
  /** Language of Cal.com's emails to the visitor. */
  language: string;
  notes: string;
  /** Finds the lead again in functions/api/cal-webhook.ts. Null when the lead could not be stored. */
  leadId: string | null;
}
/**
 * booked: Cal.com said yes. taken: the time is gone, pick another. refused: Cal.com said no for another reason.
 * unsure: no readable answer came back, so the booking may or may not exist and must not be sent again blindly.
 */
export type Outcome = { kind: 'booked'; uid: string | null } | { kind: 'taken'; times: number[] | null } | { kind: 'refused' } | { kind: 'unsure' };

const TAKEN = /no_available_users|already has booking|booking_conflict|not available|already booked/i;

export async function book(b: Booking): Promise<Outcome> {
  let status: number;
  let text: string;
  try {
    const r = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cal-api-version': '2026-02-25' },
      signal: AbortSignal.timeout(BOOK_TIMEOUT_MS),
      body: JSON.stringify({
        start: new Date(b.at).toISOString(),
        eventTypeSlug: EVENT,
        username: USER,
        attendee: { name: b.name, email: b.email, timeZone: b.timeZone, language: b.language },
        ...(b.notes ? { bookingFieldsResponses: { notes: b.notes } } : {}),
        ...(b.leadId ? { metadata: { leadId: b.leadId } } : {}),
      }),
    });
    status = r.status;
    text = await r.text();
  } catch {
    return { kind: 'unsure' };
  }
  if (status >= 200 && status < 300) {
    try {
      const uid = (JSON.parse(text) as { data?: { uid?: unknown } }).data?.uid;
      return { kind: 'booked', uid: typeof uid === 'string' ? uid : null };
    } catch {
      return { kind: 'unsure' };
    }
  }
  const said = status === 409 || TAKEN.test(text);
  if (!said && status >= 500) return { kind: 'unsure' };
  // The free times are the better witness: a message can change its wording, a taken time is not on the list.
  const times = await loadTimes().catch(() => null);
  if (said || (times && !times.includes(b.at))) return { kind: 'taken', times: times && times.filter((t) => t !== b.at) };
  return { kind: 'refused' };
}
