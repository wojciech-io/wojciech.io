// Shared pieces of the lead pipeline behind the "Book a call" form:
// the option lists, input validation, tokens and small response helpers.
// Everything here is plain logic with no I/O, so the tests can pin it down.
//
// The flow and the configuration live in docs/lead-pipeline.md.

import { b64uEncode, timingSafeEqualStr } from './crypto';

// ---------------------------------------------------------------------------
// Options the form offers. Slugs are the ?problem= and ?role= values.

export const PROBLEMS = {
  'leads-go-cold': {
    name: 'Leads go cold',
    pl: 'leady stygną',
    question: 'Why do leads stop replying after the first call?',
    build: 'Every lead gets an owner and a reply deadline; an agent drafts the reply from the call notes within the hour; nothing goes out before a person approves it.',
  },
  'ad-budget-leaks': {
    name: 'Ad budget leaks',
    pl: 'budżet reklamowy przecieka',
    question: 'We spend more on ads every quarter. Which part of it brings pipeline?',
    build: 'Ad platform spend joined to CRM stages per campaign; a daily view that names the campaign to pause.',
  },
  'funnel-drops': {
    name: 'Funnel drops',
    pl: 'lejek gubi ludzi',
    question: 'Traffic is fine. Demo requests are not. Where do people stop?',
    build: 'The funnel step by step from first visit to booked call or order, one event definition per step, and the step to test first.',
  },
  'nobody-trusts-the-number': {
    name: 'Nobody trusts the number',
    pl: 'nikt nie ufa liczbom',
    question: "Marketing, sales and finance each bring a different number to Monday's meeting.",
    build: 'One reporting model over ads, analytics and CRM; each source keeps its own refresh time; a late source is flagged, not mixed in.',
  },
  'crm-is-a-mess': {
    name: 'The CRM is a mess',
    pl: 'CRM to bałagan',
    question: 'Duplicates, deals without owners, stages nobody uses. Can we fix the CRM without starting over?',
    build: 'Duplicates merged, one owner per record, stages that match how the company sells, forms and tools that write to the CRM one way, a weekly check for records that break the rules.',
  },
  'internal-tool': {
    name: 'We need an internal tool',
    pl: 'brakuje narzędzia wewnętrznego',
    question: 'We need a tool that fits how we work, and IT has no time for it this year.',
    build: "A small app on the client's data with an approval step where it matters; code in the client's repository, docs and a handover.",
  },
} as const;
export type ProblemSlug = keyof typeof PROBLEMS;
export const PROBLEM_SLUGS = Object.keys(PROBLEMS) as ProblemSlug[];

export const ROLES = { founder: 'Founder or CEO', sales: 'Sales', marketing: 'Marketing', revops: 'RevOps' } as const;
export type RoleId = keyof typeof ROLES;

export const PATHS = { audit: 'Audit', build: 'Build', fractional: 'Fractional' } as const;
export type PathId = keyof typeof PATHS;

export const TEAM_SIZES = ['1 to 20', '20 to 100', '100 to 500', '500+'] as const;

/** Anonymous cases on /work, by the problem they show (TRESC-HOME 4.1). */
export const CASES: Record<string, { title: string; href: string; problems: ProblemSlug[] }> = {
  'form-to-crm-handoff': { title: 'Form-to-CRM handoff', href: '/revolution/work/form-to-crm-handoff', problems: ['crm-is-a-mess', 'leads-go-cold'] },
  'ecommerce-funnel-diagnosis': { title: 'Ecommerce funnel diagnosis', href: '/revolution/work/ecommerce-funnel-diagnosis', problems: ['funnel-drops'] },
  'multichannel-data-engine': { title: 'Multichannel data engine', href: '/revolution/work/multichannel-data-engine', problems: ['nobody-trusts-the-number', 'ad-budget-leaks'] },
  'industry-landing-pages': { title: 'Industry landing pages', href: '/revolution/work/industry-landing-pages', problems: ['funnel-drops'] },
  'website-migration': { title: 'Website migration', href: '/revolution/work/website-migration', problems: ['funnel-drops'] },
};

export const SITE = 'https://wojciech.io';
export const CAL_LINK = 'wojciech-luszczynski/30-minutes';
export const CAL_URL = `https://cal.com/${CAL_LINK}`;

/** Bump when the notice next to the "Book the call" button changes. */
export const CONSENT_VERSION = '2026-12-25';

export const BRIEF_TTL_DAYS = 30;
/** A lead and its brief are deleted this long after step 1. The privacy text names the same period. */
export const LEAD_RETENTION_MONTHS = 12;
/** The brief starts this long after step 1, so a booking is already in. */
export const BRIEF_DELAY_MIN = 10;

// ---------------------------------------------------------------------------
// Validation of step 1

export const ERRORS = {
  name: 'Add your name',
  email: 'Add an email I can reply to',
} as const;

export interface LeadInput {
  name: string;
  email: string;
  company: string;
  /** Empty when the form did not ask: the booking window asks for a name and an email only. */
  teamSize: (typeof TEAM_SIZES)[number] | '';
  problem: ProblemSlug | null;
  role: RoleId | null;
  path: PathId | null;
  question: string | null;
  newsletter: boolean;
}

/** The time picked in the booking window, before Cal.com has confirmed it. Only the alert shows it; it is not stored. */
export interface PickedTime {
  at: string;
  timeZone: string | null;
}

export type LeadParse =
  | { ok: true; lead: LeadInput; picked: PickedTime | null; spam: boolean }
  | { ok: false; error: 'bad_request' | 'invalid' | 'consent'; fields?: Partial<Record<keyof typeof ERRORS, string>> };

const EMAIL = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i;
// Control characters and the line breaks that could split an email header.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function text(v: unknown, max: number, { multiline = false } = {}): string | null {
  if (typeof v !== 'string') return null;
  let s = v.replace(CONTROL, '');
  if (!multiline) s = s.replace(/[\r\n]+/g, ' ');
  s = s.trim();
  if (!s || s.length > max) return null;
  return s;
}

function pick<T extends string>(v: unknown, allowed: readonly T[]): T | null {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : null;
}

/** A time to come, within a year, or null. A wrong one never turns the lead away. */
function pickedTime(at: unknown, timeZone: unknown): PickedTime | null {
  const iso = text(at, 40);
  const ms = iso ? Date.parse(iso) : NaN;
  const now = Date.now();
  if (!(ms > now && ms < now + 366 * 86_400_000)) return null;
  return { at: new Date(ms).toISOString(), timeZone: text(timeZone, 60) };
}

/**
 * Checks the JSON body of POST /api/lead. `website` is the honeypot: a field
 * people never see. A filled one marks the request as spam; the endpoint then
 * answers as if all went well and stores nothing.
 */
export function parseLead(raw: unknown): LeadParse {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'bad_request' };
  const r = raw as Record<string, unknown>;

  const spam = typeof r.website === 'string' && r.website.trim() !== '';

  const fields: Partial<Record<keyof typeof ERRORS, string>> = {};
  const name = text(r.name, 100);
  if (!name) fields.name = ERRORS.name;
  const emailRaw = text(r.email, 254);
  const email = emailRaw && EMAIL.test(emailRaw) ? emailRaw.toLowerCase() : null;
  if (!email) fields.email = ERRORS.email;
  if (Object.keys(fields).length) return { ok: false, error: 'invalid', fields };

  // The notice next to the button says what the data is for. The form sends
  // consent: true only from that button, so a request without it did not
  // come from the form as people see it.
  if (r.consent !== true) return { ok: false, error: 'consent' };

  const question = r.question == null || r.question === '' ? null : text(r.question, 1000, { multiline: true });
  if (r.question != null && r.question !== '' && !question) return { ok: false, error: 'bad_request' };

  return {
    ok: true,
    spam,
    picked: pickedTime(r.pickedAt, r.timeZone),
    lead: {
      name: name!,
      email: email!,
      company: text(r.company, 120) ?? companyDomain(email!, '') ?? name!,
      teamSize: pick(r.teamSize, TEAM_SIZES) ?? '',
      problem: pick(r.problem, PROBLEM_SLUGS),
      role: pick(r.role, Object.keys(ROLES) as RoleId[]),
      path: pick(r.path, Object.keys(PATHS) as PathId[]),
      question,
      newsletter: r.newsletter === true,
    },
  };
}

// ---------------------------------------------------------------------------
// Company domain and free mail providers

export const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'yahoo.com', 'ymail.com',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.de',
  'gmx.net', 'web.de', 't-online.de', 'mail.com', 'zoho.com', 'yandex.com', 'yandex.ru', 'hey.com',
  'fastmail.com', 'tutanota.com', 'tuta.io', 'wp.pl', 'o2.pl', 'onet.pl', 'op.pl', 'interia.pl', 'poczta.fm',
  'outlook.de', 'hotmail.co.uk', 'yahoo.co.uk', 'libero.it', 'orange.fr', 'free.fr', 'seznam.cz',
]);

const HOST = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** A public host name we may fetch: letters and dots, a real TLD, no IP, no port. */
export function cleanHost(value: string | null | undefined): string | null {
  if (!value) return null;
  let v = value.trim().toLowerCase();
  v = v.replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
  if (v.startsWith('www.')) v = v.slice(4);
  if (!HOST.test(v)) return null;
  if (/\.(local|localhost|internal|test|example|invalid|lan|home|corp)$/.test(v)) return null;
  return v;
}

export function emailDomain(email: string): string {
  return email.slice(email.lastIndexOf('@') + 1).toLowerCase();
}

export function isFreeEmail(email: string): boolean {
  return FREE_EMAIL_DOMAINS.has(emailDomain(email));
}

/** The work email's domain, else the Company field when someone typed a domain there. */
export function companyDomain(email: string, company: string): string | null {
  if (!isFreeEmail(email)) {
    const host = cleanHost(emailDomain(email));
    if (host) return host;
  }
  return /\s/.test(company.trim()) ? null : cleanHost(company);
}

// ---------------------------------------------------------------------------
// Language: a question written in Polish gets the brief and emails in Polish.

export function detectLang(question: string | null): 'en' | 'pl' {
  if (!question) return 'en';
  if (/[ąćęłńóśźż]/i.test(question)) return 'pl';
  const words = question.toLowerCase().match(/[a-ząćęłńóśźż]+/g) || [];
  const pl = new Set(['nie', 'jest', 'się', 'jak', 'czy', 'mamy', 'nasz', 'nasze', 'dlaczego', 'gdzie', 'leady', 'sprzedaż', 'który', 'oraz', 'albo', 'tylko', 'jakie', 'mam']);
  const hits = words.filter((w) => pl.has(w)).length;
  return hits >= 2 ? 'pl' : 'en';
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name.trim();
}

// ---------------------------------------------------------------------------
// Tokens

/** 256 random bits, base64url (43 characters). The whole secret of /brief/<token>. */
export function newBriefToken(): string {
  return b64uEncode(crypto.getRandomValues(new Uint8Array(32)));
}

export function isBriefTokenShape(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

async function hmacB64u(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return b64uEncode(new Uint8Array(sig));
}

/** The token on Wojciech's draft page for one lead: HMAC(LEAD_ACTION_SECRET, "draft:<id>"). */
export function draftToken(secret: string, leadId: string): Promise<string> {
  return hmacB64u(secret, `draft:${leadId}`);
}

export async function verifyDraftToken(secret: string | undefined, leadId: string, token: string | null): Promise<boolean> {
  if (!secret || !token || !leadId) return false;
  return timingSafeEqualStr(await draftToken(secret, leadId), token);
}

export async function draftUrl(secret: string, leadId: string): Promise<string> {
  return `${SITE}/api/leads/draft?id=${encodeURIComponent(leadId)}&t=${await draftToken(secret, leadId)}`;
}

/** Constant-time check of a shared secret (CSV token, cron secret). Empty never matches. */
export function secretMatches(expected: string | undefined, given: string | null): boolean {
  if (!expected || !given) return false;
  return timingSafeEqualStr(expected, given);
}

export function bearer(request: Request): string | null {
  const h = request.headers.get('authorization') || '';
  return h.toLowerCase().startsWith('bearer ') ? h.slice(7).trim() : null;
}

/** Cal.com signs the raw body: hex HMAC-SHA256 in X-Cal-Signature-256. */
export async function calSignature(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyCalSignature(secret: string | undefined, body: string, header: string | null): Promise<boolean> {
  if (!secret || !header) return false;
  const given = header.trim().toLowerCase().replace(/^sha256=/, '');
  if (!/^[0-9a-f]{64}$/.test(given)) return false;
  return timingSafeEqualStr(await calSignature(secret, body), given);
}

// ---------------------------------------------------------------------------
// Time

export function nowIso(): string {
  return new Date().toISOString();
}

export function addMinutes(iso: string, minutes: number): string {
  return new Date(Date.parse(iso) + minutes * 60_000).toISOString();
}

/** "Tuesday 22 December, 14:00 CET" in the attendee's time zone. */
export function formatMeeting(iso: string, timeZone: string | null, lang: 'en' | 'pl' = 'en'): string {
  const d = new Date(iso);
  let tz = timeZone || 'Europe/Berlin';
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
  } catch {
    tz = 'Europe/Berlin';
  }
  const locale = lang === 'pl' ? 'pl-PL' : 'en-GB';
  const day = new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(d).replace(',', '');
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  const zone = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'short' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value || tz;
  return `${day}, ${time} ${zone}`;
}

export function formatDay(iso: string, lang: 'en' | 'pl' = 'en'): string {
  return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date(iso));
}

// ---------------------------------------------------------------------------
// Responses

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...headers,
    },
  });
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Private pages: never cached, never indexed, no referrer to outside links. */
export const PRIVATE_PAGE_HEADERS: Record<string, string> = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'private, no-store',
  'x-robots-tag': 'noindex, nofollow, noarchive',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
};

// ---------------------------------------------------------------------------
// CSV for the Google Sheet

/** One CSV cell. A leading = + - @ is neutralised so Sheets never runs a cell as a formula. */
export function csvCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  s = s.replace(/\r\n?/g, '\n');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function csvRow(cells: unknown[]): string {
  return cells.map(csvCell).join(',');
}
