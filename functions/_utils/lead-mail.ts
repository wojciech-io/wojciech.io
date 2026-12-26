// Emails of the lead pipeline, sent through Resend. The words live here, once, as
// the plain part; lead-mail-html.ts sets the same words in the look of the site.
// Mail 3 stays plain text: it is a personal letter that he edits and sends.
//
// Automatic: mail 1 (confirmation to the lead) and the alerts to Wojciech.
// Mail 3 (the draft with the brief link) is only ever sent from Wojciech's
// draft page, by his click, or by him from his own mailbox.
//
// Sender and alert recipient are configuration (question 19 is still open):
//   LEAD_FROM      e.g. "Wojciech Luszczynski <hello@wojciech.io>"
//   LEAD_ALERT_TO  where alerts go
//   LEAD_REPLY_TO  optional reply-to for mails to leads
// Without RESEND_API_KEY, LEAD_FROM or a recipient nothing is sent.

import { CAL_URL, PROBLEMS, SITE, firstName, formatMeeting, type PickedTime, type ProblemSlug } from './lead-core';
import type { LeadRow } from './lead-db';
import { alertHtml, briefFailedHtml, confirmationHtml, draftReadyHtml } from './lead-mail-html';

export interface MailEnv {
  RESEND_API_KEY?: string;
  LEAD_FROM?: string;
  LEAD_ALERT_TO?: string;
  LEAD_REPLY_TO?: string;
  LEADS_SHEET_URL?: string;
}

export interface Mail {
  to: string;
  subject: string;
  text: string;
  /** The same mail with its looks on. `text` always goes along for the programs that show no HTML. */
  html?: string;
  replyTo?: string;
}

export type SendResult = { ok: true; id: string | null } | { ok: false; reason: 'not_configured' | 'failed' };

export async function sendMail(env: MailEnv, mail: Mail): Promise<SendResult> {
  const key = env.RESEND_API_KEY?.trim();
  const from = env.LEAD_FROM?.trim();
  if (!key || !from || !mail.to) return { ok: false, reason: 'not_configured' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject.replace(/[\r\n]+/g, ' '),
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      console.error('lead: resend status', res.status);
      return { ok: false, reason: 'failed' };
    }
    const body = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: body.id ?? null };
  } catch (e) {
    console.error('lead: resend error', e instanceof Error ? e.constructor.name : typeof e);
    return { ok: false, reason: 'failed' };
  }
}

// ---------------------------------------------------------------------------
// Helpers

export function problemName(slug: string | null, lang: 'en' | 'pl' = 'en'): string | null {
  const p = slug ? PROBLEMS[slug as ProblemSlug] : undefined;
  if (!p) return null;
  return lang === 'pl' ? p.pl : p.name;
}

function lower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Cal.com link that carries the lead id, so a later booking finds its lead. */
export function calLinkFor(lead: Pick<LeadRow, 'id'>): string {
  return `${CAL_URL}?metadata%5BleadId%5D=${encodeURIComponent(lead.id)}`;
}

export function briefUrl(token: string): string {
  return `${SITE}/brief/${token}`;
}

function isBooked(lead: LeadRow): boolean {
  return !!lead.meeting_at && Date.parse(lead.meeting_at) > Date.now();
}

/** The company to write about, or null when only a private address is known: then `company` holds the person's name. */
const companyOf = (lead: LeadRow): string | null => (lead.company && lead.company !== lead.name ? lead.company : null);

// ---------------------------------------------------------------------------
// Mail 1: confirmation to the lead (automatic)

export function confirmationMail(lead: LeadRow): Mail {
  const name = firstName(lead.name);
  const p = problemName(lead.problem, lead.lang);
  const pl = lead.lang === 'pl';
  const meeting = isBooked(lead) ? formatMeeting(lead.meeting_at!, lead.meeting_tz, lead.lang) : null;
  const at = companyOf(lead);
  const w = pl
    ? {
        hello: `Cześć ${name},`,
        topic: p ? `piszesz, że ${p}. Od tego zaczniemy rozmowę.` : lead.question ? 'dzięki za wiadomość. Od niej zaczniemy rozmowę.' : 'dzięki za zgłoszenie. Zaczniemy od tego, co chcesz naprawić.',
        next: meeting ? `Wcześniej wyślę Ci jedną stronę z tym, co sprawdziłbym najpierw${at ? ` w ${at}` : ''}.` : 'Wybierz godzinę, a dostaniesz zaproszenie z linkiem do rozmowy.',
        when: meeting ? `Rozmowa: ${meeting}. 30 minut na Google Meet, link jest w zaproszeniu.` : `Otwórz kalendarz: ${calLinkFor(lead)}\n30 minut na Google Meet.`,
      }
    : {
        hello: `Hi ${name},`,
        topic: p ? `Your topic: ${lower(p)}. We will start there.` : lead.question ? 'Thanks for the note. We will start with it.' : 'Thanks for asking for a call. We will start with what you want fixed.',
        next: meeting ? `Before the call I will send you one page with what I would check first${at ? ` at ${at}` : ''}.` : 'Pick a time and you will get an invitation with the link to the call.',
        when: meeting ? `We talk on ${meeting}. 30 minutes on Google Meet, the link is in the invitation.` : `Open my calendar: ${calLinkFor(lead)}\n30 minutes on Google Meet.`,
      };
  const subject = pl ? 'Twoja prośba o rozmowę dotarła' : 'Your call request is in';
  return {
    to: lead.email,
    subject,
    text: [w.hello, w.topic, ...(meeting ? [w.when, w.next] : [w.next, w.when]), 'Wojciech Luszczynski\nwojciech.io'].join('\n\n'),
    html: confirmationHtml({ lang: lead.lang, subject, guest: lead.name, letter: [w.hello, w.topic, w.next], meeting, calLink: calLinkFor(lead) }),
  };
}

// ---------------------------------------------------------------------------
// Mail 2: alert to Wojciech (automatic), in Polish. Readable on a phone.

const ROLES_PL: Record<string, string> = { founder: 'Założyciel lub CEO', sales: 'Sprzedaż', marketing: 'Marketing', revops: 'RevOps' };
const PATHS_PL: Record<string, string> = { audit: 'Audyt', build: 'Budowa', fractional: 'Fractional' };
const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const problemPl = (lead: LeadRow): string | null => { const p = problemName(lead.problem, 'pl'); return p && upper(p); };
const teamPl = (size: string | null): string | null => (size ? (size.endsWith('+') ? `ponad ${size.slice(0, -1)} osób` : `${size.replace(' to ', ' do ')} osób`) : null);
/** The meeting as Wojciech reads it, or null without one. A past one stays: the form's facts do not expire. */
const meetingPl = (lead: LeadRow): string | null => (lead.meeting_at ? formatMeeting(lead.meeting_at, lead.meeting_tz, 'pl') : null);

/** What the form said, row by row, without the empty ones. */
export function leadRows(lead: LeadRow, meeting = meetingPl(lead)): [string, string][] {
  const rows: [string, string | null][] = [
    ['Imię', lead.name],
    ['E-mail', lead.email + (lead.free_email ? ' (prywatny)' : '')],
    ['Firma', companyOf(lead)],
    ['Strona', lead.company_domain],
    ['Zespół', teamPl(lead.team_size)],
    ['Problem', problemPl(lead)],
    ['Rola', lead.role ? ROLES_PL[lead.role] ?? lead.role : null],
    ['Współpraca', lead.path ? PATHS_PL[lead.path] ?? lead.path : null],
    ['Newsletter', lead.newsletter ? 'chce AI Espresso' : null],
    ['Termin', meeting ?? 'jeszcze nieumówiony'],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

export function leadFacts(lead: LeadRow, meeting = meetingPl(lead)): string {
  const lines = leadRows(lead, meeting).map(([k, v]) => `${k}: ${v}`);
  if (lead.question) lines.push('', 'Wiadomość:', lead.question);
  return lines.join('\n');
}

export function alertMail(lead: LeadRow, to: string, opts: { sheetUrl?: string; draftUrl?: string; picked?: PickedTime | null } = {}): Mail {
  const p = problemPl(lead);
  // The form is sent just before Cal.com gets the booking, so this time is still to be confirmed.
  const booked = meetingPl(lead);
  const picked = !booked && opts.picked ? formatMeeting(opts.picked.at, opts.picked.timeZone, 'pl') : null;
  const tail: string[] = [];
  if (opts.draftUrl) tail.push(`Szkic odpowiedzi (gotowy w ciągu 15 minut): ${opts.draftUrl}`);
  if (opts.sheetUrl) tail.push(`Arkusz: ${opts.sheetUrl}`);
  const subject = ['Nowe zgłoszenie', lead.company, p].filter(Boolean).join(' · ');
  return {
    to,
    subject,
    text: [leadFacts(lead, picked ? `${picked} (czeka na potwierdzenie z Cal.com)` : booked), tail.join('\n')].filter(Boolean).join('\n\n'),
    html: alertHtml({ subject, lead, rows: leadRows(lead), meeting: booked ?? picked, waiting: !!picked, sheetUrl: opts.sheetUrl, draftUrl: opts.draftUrl }),
  };
}

// ---------------------------------------------------------------------------
// Mail 3: the draft to the lead. Built here, sent only by Wojciech.

export function draftMail(lead: LeadRow, briefLink: string): Mail {
  const name = firstName(lead.name);
  const p = problemName(lead.problem, lead.lang);
  if (lead.lang === 'pl') {
    const next = isBooked(lead)
      ? `Do zobaczenia ${formatMeeting(lead.meeting_at!, lead.meeting_tz, 'pl')}. Link do Meet: ${lead.meeting_url || 'w zaproszeniu w kalendarzu'}`
      : `Jeśli to warte 30 minut, wybierz termin tutaj: ${calLinkFor(lead)}`;
    return {
      to: lead.email,
      subject: companyOf(lead) ? `${lead.company}: od czego zacząć` : 'Od czego zacząć',
      text: [
        `Cześć ${name},`,
        companyOf(lead) ? `przed naszą rozmową przejrzałem stronę ${lead.company}. Twój jednostronicowy brief jest tutaj: ${briefLink}` : `Twój jednostronicowy brief przed naszą rozmową jest tutaj: ${briefLink}`,
        `Są w nim miejsca, w których najpewniej zaczyna się problem${p ? ` „${p}”` : ''}, i sposób sprawdzenia każdego z nich. ${companyOf(lead) ? 'Widziałem tylko Twoją stronę i notatkę' : 'Widziałem tylko Twoją notatkę'}, więc traktuj je jako pytania na rozmowę.`,
        next,
        'Wojciech',
      ].join('\n\n'),
    };
  }
  const next = isBooked(lead)
    ? `See you on ${formatMeeting(lead.meeting_at!, lead.meeting_tz)}. Meet link: ${lead.meeting_url || 'in the calendar invite'}`
    : `If it is worth 30 minutes, pick a time here: ${calLinkFor(lead)}`;
  return {
    to: lead.email,
    subject: companyOf(lead) ? `${lead.company}: what I would check first` : 'What I would check first',
    text: [
      `Hi ${name},`,
      companyOf(lead) ? `I looked at ${lead.company} before our call. Your one-page brief is here: ${briefLink}` : `Your one-page brief before our call is here: ${briefLink}`,
      `It lists the places where ${p ? lower(p) : 'the problem'} most likely starts, and how I would check each one. I only saw ${companyOf(lead) ? 'your website and your note' : 'your note'}, so treat them as questions for the call.`,
      next,
      'Wojciech',
    ].join('\n\n'),
  };
}

/** mailto: that opens mail 3 in Wojciech's own mail app, ready to edit and send. */
export function mailtoFor(mail: Mail): string {
  return `mailto:${encodeURIComponent(mail.to)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.text)}`;
}

// ---------------------------------------------------------------------------
// Alerts after the brief run

/** The notes of the brief run are English, because the draft page shows them too. In the mail they are Polish; one that
    is not known here goes through as it is. */
const NOTES: [RegExp, string][] = [
  [/^The website (\S+) did not answer, so the brief uses the note only\.$/, 'Strona $1 nie odpowiedziała, więc brief opiera się tylko na wiadomości.'],
  [/^Free mail domain and no company website: the brief uses the note only\.$/, 'Prywatny adres i brak strony firmy: brief opiera się tylko na wiadomości.'],
  [/^Observations were dropped: there was no company website to cite\.$/, 'Bez uwag o stronie firmy, bo nie było jej skąd zacytować.'],
  [/^Only (\d+) observation\(s\) from the website\.$/, 'Mało uwag ze strony firmy, liczba: $1.'],
  [/^no model key configured$/, 'brak klucza do modelu'],
  [/^model_unavailable$/, 'model jest niedostępny'],
  [/^model_error$/, 'model zwrócił błąd'],
  [/^refusal$/, 'model odmówił odpowiedzi'],
  [/^rejected: /, 'brief nie przeszedł kontroli: '],
];
const polish = (s: string): string => { const n = NOTES.find(([re]) => re.test(s)); return n ? s.replace(n[0], n[1]) : s; };

export function draftReadyMail(lead: LeadRow, to: string, draft: Mail, draftPage: string, notes: string[]): Mail {
  const subject = `Szkic gotowy · ${lead.company}`;
  const flags = notes.map(polish);
  const meeting = meetingPl(lead);
  return {
    to,
    subject,
    html: draftReadyHtml({ subject, lead, meeting, draft, draftPage, flags }),
    text: [
      `Szkic gotowy: ${lead.name}${companyOf(lead) ? `, ${lead.company}` : ''}\nTermin: ${meeting ?? 'jeszcze nieumówiony'}`,
      `Przeczytaj, popraw i wyślij: ${draftPage}`,
      flags.length ? `Sprawdź przed wysłaniem:\n${flags.map((f) => `- ${f}`).join('\n')}` : '',
      '--- szkic ---',
      `Do: ${draft.to}\nTemat: ${draft.subject}\n\n${draft.text}`,
    ].filter(Boolean).join('\n\n'),
  };
}

export function briefFailedMail(lead: LeadRow, to: string, reason: string, draftPage?: string): Mail {
  const subject = `Brief nieudany · ${lead.company}`;
  const intro = `Brief się nie udał: ${polish(reason).replace(/\.$/, '')}. Klient go nie dostał, więc napisz do niego.`;
  return {
    to,
    subject,
    html: briefFailedHtml({ subject, lead, intro, rows: leadRows(lead), meeting: meetingPl(lead), draftPage }),
    text: [
      intro,
      leadFacts(lead),
      draftPage ? `Strona szkicu: ${draftPage}` : '',
    ].filter(Boolean).join('\n\n'),
  };
}
