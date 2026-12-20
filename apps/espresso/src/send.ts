// Sending through Resend. A trial has one possible recipient, written here.
import { PREFERENCES_URL, UNSUBSCRIBE_URL, issueEmail, type Issue } from '../../subscribe/src/email/issue.ts';
import { wayOut, type UnsubscribeEnv } from '../../subscribe/functions/_utils/unsubscribe.ts';
import type { Changes, Reader } from './list.ts';

export const OWNER = 'hello@wojciech.io';
const FROM = 'Wojciech from AI Espresso <hello@wojciech.io>';

export interface Outgoing { from: string; to: string[]; reply_to: string; subject: string; html: string; text: string; headers?: Record<string, string> }

/** The mails of one edition. Without `to`, the trial: one mail to the owner. */
export async function mailsOf(issue: Issue, env: UnsubscribeEnv, to?: Reader[]): Promise<Outgoing[]> {
  const mail = issueEmail(issue);
  const fill = (body: string, out: Awaited<ReturnType<typeof wayOut>>) => body
    .replaceAll(UNSUBSCRIBE_URL, out.unsubscribeUrl).replaceAll(PREFERENCES_URL, out.preferencesUrl ?? out.unsubscribeUrl);
  const one = async (email: string, id?: string): Promise<Outgoing> => {
    const out = await wayOut(env, id);
    // A reader must be able to leave with one click: no signed link, no mail.
    if (id && !out.headers['List-Unsubscribe-Post']) throw new Error('AI_ESPRESSO_UNSUBSCRIBE_SECRET is missing, so nobody could unsubscribe');
    return { from: FROM, to: [email], reply_to: OWNER, subject: id ? mail.subject : `[Próba ${issue.lang.toUpperCase()}] ${mail.subject}`, html: fill(mail.html, out), text: fill(mail.text, out), headers: out.headers };
  };
  return to ? Promise.all(to.filter((r) => r.lang === issue.lang).map((r) => one(r.email, r.id))) : [await one(OWNER)];
}

/** Sends at most 100 mails at a time. The key makes a repeated call harmless for a day. */
export async function send(apiKey: string | undefined, mails: Outgoing[], key: string): Promise<number> {
  if (!apiKey) throw new Error('RESEND_API_KEY is missing');
  for (let i = 0; i < mails.length; i += 100) {
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', 'user-agent': 'AI-Espresso/1.0', 'idempotency-key': `${key}/${i / 100}` },
      body: JSON.stringify(mails.slice(i, i + 100)), signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`the mail was not accepted: HTTP ${res.status}`);
  }
  return mails.length;
}

export interface Day { date: string; mode: 'trial' | 'live'; sent: Partial<Record<'en' | 'pl', number>>; title?: string; problem?: string; list?: Changes; quiet?: string[] }

/** The morning note to the owner: what went out, who joined, who left, what broke. */
export function reportOf(d: Day): Outgoing {
  const total = (d.sent.en ?? 0) + (d.sent.pl ?? 0);
  const people = (n: number) => `${n} ${n === 1 ? 'osoba' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'osoby' : 'osób'}`;
  const result = d.problem ? 'nie wyszło' : d.mode === 'trial' ? 'próba, tylko do Ciebie' : `wysłane, ${people(total)}`;
  const lines = [
    d.problem ? `Dzisiejsze wydanie nie wyszło: ${d.problem}.` : d.mode === 'trial' ? 'Wydanie próbne poszło tylko do Ciebie, po polsku i po angielsku.' : `Wydanie poszło: po angielsku ${people(d.sent.en ?? 0)}, po polsku ${people(d.sent.pl ?? 0)}.`,
    ...(d.problem && total ? [`Przed błędem wyszło: po angielsku ${d.sent.en ?? 0}, po polsku ${d.sent.pl ?? 0}.`] : []),
    ...(d.title ? [`Temat: ${d.title}`] : []),
    '',
    ...(d.list ? [
      `Aktywni na liście: ${d.list.active}`,
      `Zapisali się: ${d.list.joined.join(', ') || 'nikt'}`,
      `Wypisali się: ${d.list.left.join(', ') || 'nikt'}`,
      ...(d.list.removed ? [`Usunięci z listy: ${d.list.removed}`] : []),
    ] : ['Listy nie udało się dziś odczytać.']),
    ...(d.quiet?.length ? ['', `Źródła, które dziś nie odpowiedziały: ${d.quiet.join(', ')}`] : []),
  ];
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return {
    from: FROM, to: [OWNER], reply_to: OWNER, subject: `AI Espresso ${d.date}: ${result}`, text: lines.join('\n'),
    html: `<!doctype html><html lang="pl"><meta charset="utf-8"><body style="margin:0;padding:24px;font:16px/24px -apple-system,Segoe UI,Arial,sans-serif;color:#101010;background:#fff">${lines.map((l) => (l ? `<p style="margin:0 0 6px">${esc(l)}</p>` : '<div style="height:12px"></div>')).join('')}</body></html>`,
  };
}
