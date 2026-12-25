// The looks of the lead pipeline's emails: the confirmation to the visitor and the three alerts to Wojciech. The words
// come from lead-mail.ts, which also sends them as the plain part.
//
// They look like the booked screen of the booking window (apps/revolution-home/src/book.css): a flat black card with the
// title, the day as two rendered cubes and the time marked in lime. Under it stands a white card: to the visitor a short
// letter signed by Wojciech, to him what the form said. The document, the page and the dark theme come from the AI
// Espresso mails (apps/subscribe/src/email/frame.ts).
//
// Titles, cubes and the visitor's button are pictures (scripts/gen-lead-email-assets.mjs), because Gmail drops the web
// font. The black card is black in both themes and carries no theme classes, so its pictures never show a seam.
import { C, SENDER, SITE, FONT, bleed, button, buttonPicture, card, esc, frame, label, link, photo, pic, row, rule, safeUrl, table, text } from '../../apps/subscribe/src/email/frame.ts';
import { firstName } from './lead-core';
import type { LeadRow } from './lead-db';
import { utm } from './utm';

type Lang = 'en' | 'pl';
const PICS = `${SITE}/images/email/call`;
const LIGHT = '#F5F5F5';
const SOFT = '#ABABAB';

const T = {
  en: {
    booked: 'Your call is booked', pick: 'Now pick a time', button: 'Open my calendar', buttonW: 186,
    how: '30 minutes on Google Meet. The link is in the calendar invite.',
    none: 'You have not picked a time yet. The call takes 30 minutes, on Google Meet.',
    reason: 'You get this because you asked for a call on wojciech.io.', role: 'AI-native revenue operator',
  },
  pl: {
    booked: 'Rozmowa umówiona', pick: 'Wybierz termin', button: 'Otwórz kalendarz', buttonW: 181,
    how: '30 minut na Google Meet. Link jest w zaproszeniu w kalendarzu.',
    none: 'Nie masz jeszcze terminu. Rozmowa trwa 30 minut, na Google Meet.',
    reason: 'To odpowiedź na prośbę o rozmowę wysłaną na wojciech.io.', role: 'AI-native revenue operator',
  },
} as const;

// ---------------------------------------------------------------------------
// Pieces

/** Words on the black card: their own colours and no class, so a dark theme has nothing to turn. */
const on = (html: string, o: { size?: number; lh?: number; weight?: number; color?: string; top?: number; track?: string; tag?: string } = {}): string =>
  `<${o.tag ?? 'p'} style="margin:${o.top ?? 0}px 0 0;font-family:${FONT};font-size:${o.size ?? 16}px;line-height:${o.lh ?? 25}px;font-weight:${o.weight ?? 400};${o.track ? `letter-spacing:${o.track};` : ''}color:${o.color ?? LIGHT};word-break:break-word;">${html}</${o.tag ?? 'p'}>`;

const black = (rows: string): string => `<tr><td style="padding:12px 0 0;">${table(`${rows}<tr><td style="height:36px;line-height:36px;font-size:0;">&nbsp;</td></tr>`, ` bgcolor="${C.ink}" style="background-color:${C.ink};border-radius:8px;"`)}</td></tr>`;

const lime = (s: string): string => `<span style="background-color:${C.lime};color:${C.ink};border-radius:6px;padding:0 9px 2px;white-space:nowrap;">${s}</span>`;

/** "Wednesday 20 January, 12:00 CET", as formatMeeting writes it in the visitor's time zone, taken apart. */
function parts(meeting: string): { day: string; time: string; date: number } {
  const [day, time = ''] = meeting.split(', ');
  return { day: day.charAt(0).toUpperCase() + day.slice(1), time, date: Number(day.match(/\d+/)?.[0]) };
}

const cubes = (meeting: string | null, w: number, h: number): string => {
  const date = meeting ? parts(meeting).date : null;
  return pic({ src: `${PICS}/cubes-${date || 'blank'}.jpg`, w, h, alt: date ? String(date) : '', fluid: true });
};

const heading = (file: string, words: string, w: number, h: number): string =>
  `<h1 style="margin:0;color:${LIGHT};font-family:${FONT};font-size:30px;line-height:38px;font-weight:500;">${pic({ src: `${PICS}/title-${file}.png`, w, h, alt: words, fluid: true, radius: w === 600 ? '8px 8px 0 0' : '8px 0 0 0' })}</h1>`;

/** The head on the page: the site's mark and its name. */
function siteHead(campaign: string): string {
  const home = esc(utm(`${SITE}/`, campaign, 'logo'));
  return `<tr><td class="mh" style="padding:4px 4px 4px;">${table(`<tr>
<td width="28" valign="middle" style="width:28px;"><a href="${home}" style="text-decoration:none;">${pic({ src: `${SITE}/images/email/brand-mark.png?v=1`, w: 28, h: 28, alt: '', radius: '6px' })}</a></td>
<td valign="middle" style="padding-left:10px;"><a href="${home}" class="i1" style="font-family:${FONT};font-size:16px;line-height:22px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};text-decoration:none;">wojciech.io</a></td>
</tr>`)}</td></tr>`;
}

const foot = (words: string): string => `<tr><td style="padding:20px 4px 0;">${text(esc(words), { size: 13, lh: 20, tone: 'ink2' })}</td></tr>`;

/** What a person typed: every line break kept, and a long word cannot push the card wide. */
const typed = (s: string): string => esc(s).replace(/\r?\n/g, '<br>');
const wrap = (html: string): string => `<div style="word-break:break-word;">${html}</div>`;

// ---------------------------------------------------------------------------
// The confirmation

export interface ConfirmationInput { lang: Lang; subject: string; hello: string; thanks: string; brief: string; meeting: string | null; calLink: string }

export function confirmationHtml(o: ConfirmationInput): string {
  const t = T[o.lang];
  const campaign = 'call_confirmation';
  const m = o.meeting ? parts(o.meeting) : null;
  const top = black(
    bleed(heading(m ? `booked-${o.lang}` : `pick-${o.lang}`, m ? t.booked : t.pick, 600, 176))
    + bleed(`<div style="max-width:520px;margin:0 auto;padding-top:14px;">${cubes(o.meeting, 520, 322)}</div>`)
    + (m
      ? row(on(`${esc(m.day)} ${lime(esc(m.time).replace(/ /g, '&nbsp;'))}`, { size: 26, lh: 38, weight: 500, track: '-0.02em' }) + on(esc(t.how), { color: SOFT, top: 8 }), 12)
      : row(on(esc(t.none), { color: SOFT }), 12) + row(buttonPicture(`${PICS}/button-${o.lang}.png`, t.button, o.calLink, t.buttonW, 48), 22)),
  );
  const letter = card(
    row(wrap(text(esc(o.hello), { size: 17, lh: 27 }) + text(esc(o.thanks), { size: 17, lh: 27, top: 14 }) + text(esc(o.brief), { size: 17, lh: 27, top: 14 })), 30)
    + row(table(`<tr>
<td width="52" valign="middle" style="width:52px;"><a href="${safeUrl(utm(`${SITE}/`, campaign, 'footer'))}" style="text-decoration:none;">${photo(52)}</a></td>
<td valign="middle" style="padding-left:14px;">${text(SENDER, { size: 16, lh: 21, weight: 600 })}${text(t.role, { size: 14, lh: 20, tone: 'ink2', top: 1 })}</td>
</tr>`), 26),
  );
  return frame({
    lang: o.lang, title: o.subject, preheader: o.meeting ? `${o.meeting}. ${t.how}` : t.none, campaign,
    masthead: siteHead(campaign), cards: top + letter, footer: foot(t.reason),
  });
}

// ---------------------------------------------------------------------------
// The alerts

/** The strip of the booking window: the title on the left, the cubes on the right, then who it is about. */
function alertTop(o: { file: string; title: string; lead: LeadRow; meeting: string | null; say: string; action: string }): string {
  const { lead } = o;
  const m = o.meeting ? parts(o.meeting) : null;
  const company = lead.company !== lead.name ? lead.company : '';
  return black(
    bleed(table(`<tr><td width="50%" valign="top" style="width:50%;">${heading(o.file, o.title, 300, 186)}</td><td width="50%" valign="top" style="width:50%;padding-top:14px;">${cubes(o.meeting, 300, 186)}</td></tr>`))
    + row(on(esc(lead.name), { tag: 'h2', size: 28, lh: 34, weight: 500, track: '-0.025em' }) + (company ? on(esc(company), { size: 18, lh: 26, color: SOFT, top: 2 }) : ''), 18)
    + (m ? row(on(`${esc(m.day)} ${lime(esc(m.time).replace(/ /g, '&nbsp;'))}`, { size: 18, lh: 28, weight: 500 }), 14) : '')
    + row(on(o.say, { color: SOFT }), 14)
    + o.action,
  );
}

const meetingOf = (rows: [string, string][]): string | null => {
  const v = rows.find(([k]) => k === 'Meeting')?.[1];
  return v && v !== 'not booked yet' ? v : null;
};

/** What the form said, without what the black card already says and without a "no". The question comes first and large. */
function formCard(lead: LeadRow, rows: [string, string][], more = ''): string {
  const shown = rows.filter(([k, v]) => !['Name', 'Company', 'Meeting'].includes(k) && !(k === 'Newsletter' && v === 'no'));
  const facts = shown.map(([k, v], i) => {
    const line = i ? `border-top:1px solid ${C.line};` : '';
    const value = k === 'Email' ? `${link(lead.email, `mailto:${lead.email}`, { weight: 400 })}${esc(v.slice(lead.email.length))}` : esc(v);
    return `<tr>
<td class="ln" width="92" valign="top" style="width:92px;padding:11px 12px 11px 0;${line}">${text(k === 'Company domain' ? 'Website' : esc(k), { size: 15, lh: 22, tone: 'ink2' })}</td>
<td class="ln" valign="top" style="padding:11px 0;word-break:break-word;${line}">${text(value, { size: 15, lh: 22 })}</td>
</tr>`;
  }).join('');
  return card(
    (lead.question ? row(wrap(label('What they wrote') + text(typed(lead.question), { size: 20, lh: 29, top: 6 })), 28) + rule(24) + row(table(facts), 8) : row(table(facts), 20))
    + more,
  );
}

const alertFrame = (subject: string, preheader: string, cards: string): string =>
  frame({ lang: 'en', title: subject, preheader, campaign: 'call_alert', masthead: siteHead('call_alert'), cards, footer: foot('Sent by the Book a call form on wojciech.io') });

export function alertHtml(o: { subject: string; lead: LeadRow; rows: [string, string][]; problem: string; sheetUrl?: string; draftUrl?: string }): string {
  const { lead } = o;
  const meeting = meetingOf(o.rows);
  return alertFrame(o.subject, `${lead.name}: ${lead.question || o.problem}`,
    alertTop({
      file: 'request', title: 'New call request', lead, meeting,
      say: `${meeting ? '' : 'No time booked yet. '}${o.draftUrl ? 'The brief is on the draft page within 15 minutes.' : ''}`,
      action: o.draftUrl ? row(button('Open the draft page', o.draftUrl, 'lime'), 20) : '',
    }) + formCard(lead, o.rows, o.sheetUrl ? row(text(link('Open the sheet', o.sheetUrl)), 18) : ''));
}

export function draftReadyHtml(o: { subject: string; lead: LeadRow; meeting: string | null; intro: string; draft: { to: string; subject: string; text: string }; draftPage: string; flags: string[] }): string {
  // the letter as he will send it: its links work, everything else is only text
  const letter = o.draft.text.split('\n\n').map((p, i) => text(
    typed(p).replace(/https:\/\/(?:(?!&quot;|&lt;|&gt;)[^\s<])+/g, (u) => {
      const end = u.match(/[.,;:)]+$/)?.[0] ?? '';
      const url = end ? u.slice(0, -end.length) : u;
      return `<a href="${url}" class="i1" style="color:${C.ink};text-decoration:underline;text-underline-offset:3px;">${url}</a>${end}`;
    }), { top: i ? 16 : 0 })).join('');
  const flags = o.flags.length ? card(row(wrap(label('Check before sending') + o.flags.map((f) => text(typed(f), { top: 6 })).join('')), 28)) : '';
  return alertFrame(o.subject, o.intro,
    alertTop({ file: 'draft', title: 'Draft ready', lead: o.lead, meeting: o.meeting, say: 'Read the brief, edit the draft and send it yourself.', action: row(button('Open the draft page', o.draftPage, 'lime'), 20) })
    + flags
    + card(
      row(wrap(label(`Draft to ${o.draft.to}`) + text(esc(o.draft.subject), { tag: 'h3', size: 20, lh: 27, weight: 500, track: '-0.015em', top: 6 })), 28)
      + rule(20)
      + row(wrap(letter), 22),
    ));
}

export function briefFailedHtml(o: { subject: string; lead: LeadRow; intro: string; rows: [string, string][]; draftPage?: string }): string {
  const { lead } = o;
  return alertFrame(o.subject, o.intro,
    alertTop({ file: 'failed', title: 'Brief failed', lead, meeting: meetingOf(o.rows), say: esc(o.intro), action: row(button(`Write to ${firstName(lead.name)}`, `mailto:${lead.email}`, 'lime'), 20) })
    + formCard(lead, o.rows, o.draftPage ? row(text(link('Open the draft page', o.draftPage)), 18) : ''));
}
