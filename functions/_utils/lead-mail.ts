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

import { CAL_URL, PATHS, PROBLEMS, ROLES, SITE, firstName, formatMeeting, type ProblemSlug } from './lead-core';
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
  const w = pl
    ? {
        hello: `Cześć ${name},`,
        thanks: `${p ? `dzięki za wiadomość o tym, że ${p}` : lead.question ? 'dzięki za wiadomość' : 'dzięki za zgłoszenie'}. Każdą prośbę czytam sam przed rozmową.`,
        when: meeting ? `Termin rozmowy: ${meeting}. Link do Google Meet jest w zaproszeniu w kalendarzu.` : `Nie masz jeszcze terminu. Mój kalendarz jest tutaj: ${calLinkFor(lead)}`,
        brief: `Przed rozmową dostaniesz ode mnie jednostronicowy brief z tym, co sprawdziłbym najpierw${companyOf(lead) ? ` w ${lead.company}` : ''}.`,
      }
    : {
        hello: `Hi ${name},`,
        thanks: `${p ? `Thanks for the note. Your topic: ${lower(p)}` : lead.question ? 'Thanks for the note' : 'Thanks for asking for a call'}. I read every request myself before the call.`,
        when: meeting ? `We talk on ${meeting}. The Google Meet link is in the calendar invite.` : `You have not picked a time yet. My calendar is here: ${calLinkFor(lead)}`,
        brief: `Before the call you will get a one-page brief from me with what I would check first${companyOf(lead) ? ` at ${lead.company}` : ''}.`,
      };
  const subject = pl ? 'Twoja prośba o rozmowę dotarła' : 'Your call request is in';
  return {
    to: lead.email,
    subject,
    text: [w.hello, w.thanks, w.when, w.brief, 'Wojciech Luszczynski\nwojciech.io'].join('\n\n'),
    html: confirmationHtml({ lang: lead.lang, subject, hello: w.hello, thanks: w.thanks, brief: w.brief, meeting, calLink: calLinkFor(lead) }),
  };
}

// ---------------------------------------------------------------------------
// Mail 2: alert to Wojciech (automatic). Plain, readable on a phone.

/** What the form said, row by row, without the empty ones. */
export function leadRows(lead: LeadRow): [string, string][] {
  const rows: [string, string | null][] = [
    ['Name', lead.name],
    ['Email', lead.email + (lead.free_email ? ' (free mail domain)' : '')],
    ['Company', companyOf(lead)],
    ['Company domain', lead.company_domain],
    ['Team size', lead.team_size],
    ['Problem', problemName(lead.problem)],
    ['Role', lead.role ? ROLES[lead.role as keyof typeof ROLES] ?? lead.role : null],
    ['Path', lead.path ? PATHS[lead.path as keyof typeof PATHS] ?? lead.path : null],
    ['Newsletter', lead.newsletter ? 'yes, ticked AI Espresso' : 'no'],
    ['Meeting', lead.meeting_at ? formatMeeting(lead.meeting_at, lead.meeting_tz) : 'not booked yet'],
  ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

export function leadFacts(lead: LeadRow): string {
  const lines = leadRows(lead).map(([k, v]) => `${k}: ${v}`);
  lines.push('', 'Question, verbatim:', lead.question || '(none)');
  return lines.join('\n');
}

export function alertMail(lead: LeadRow, to: string, opts: { sheetUrl?: string; draftUrl?: string } = {}): Mail {
  const p = problemName(lead.problem) || 'no problem picked';
  const tail: string[] = [];
  if (opts.sheetUrl) tail.push(`Sheet: ${opts.sheetUrl}`);
  if (opts.draftUrl) tail.push(`Draft page (the brief lands here within 15 minutes): ${opts.draftUrl}`);
  const subject = `New call request · ${lead.company} · ${p}`;
  return {
    to,
    subject,
    text: [leadFacts(lead), tail.join('\n')].filter(Boolean).join('\n\n'),
    html: alertHtml({ subject, lead, rows: leadRows(lead), problem: p, ...opts }),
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

export function draftReadyMail(lead: LeadRow, to: string, draft: Mail, draftPage: string, flags: string[]): Mail {
  const subject = `Draft ready · ${lead.company}`;
  const intro = `The brief for ${lead.name}${companyOf(lead) ? ` at ${lead.company}` : ''} is ready. Read it, edit the draft and send it yourself.`;
  return {
    to,
    subject,
    html: draftReadyHtml({ subject, lead, meeting: isBooked(lead) ? formatMeeting(lead.meeting_at!, lead.meeting_tz) : null, intro, draft, draftPage, flags }),
    text: [
      intro,
      `Draft page (send, or mark as sent): ${draftPage}`,
      flags.length ? `Check before sending:\n${flags.map((f) => `- ${f}`).join('\n')}` : '',
      '--- draft ---',
      `To: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.text}`,
    ].filter(Boolean).join('\n\n'),
  };
}

export function briefFailedMail(lead: LeadRow, to: string, reason: string, draftPage?: string): Mail {
  const subject = `Brief failed · ${lead.company}`;
  const intro = `The one-pager for this lead could not be prepared (${reason}). Nothing was sent to them. Write to them yourself.`;
  return {
    to,
    subject,
    html: briefFailedHtml({ subject, lead, intro, rows: leadRows(lead), draftPage }),
    text: [
      intro,
      leadFacts(lead),
      draftPage ? `Draft page: ${draftPage}` : '',
    ].filter(Boolean).join('\n\n'),
  };
}
