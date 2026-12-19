// Wojciech's review page for the AI Wrapped gallery and its daily email. Server-rendered, no script, private headers.
// The page shows only what an entry holds: topics, shares, levels, assistants, the longest chat and how it was drawn.

import { PRIVATE_PAGE_HEADERS, SITE, escapeHtml as e, formatDay, secretMatches } from './lead-core';
import { b64uEncode } from './crypto';
import type { EntryRow } from './wrapped-db';
import type { Mail } from './lead-mail';
import type { Entry } from '../../src/lib/wrapped/gallery';

/** HMAC(LEAD_ACTION_SECRET, "wrapped-review"): the one key to the review page, sent only in Wojciech's alert email. */
export async function reviewToken(secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64uEncode(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('wrapped-review'))));
}

export async function verifyReviewToken(secret: string | undefined, token: string | null): Promise<boolean> {
  if (!secret || !token) return false;
  return secretMatches(await reviewToken(secret), token);
}

export const reviewUrl = async (secret: string) => `${SITE}/api/wrapped/review?t=${await reviewToken(secret)}`;

export function alertMail(to: string, waiting: number, link: string): Mail {
  const n = waiting === 1 ? '1 picture waits' : `${waiting} pictures wait`;
  return {
    to,
    subject: `AI Wrapped gallery · ${n} for you`,
    text: [`${n} for your review in the AI Wrapped gallery. Nothing goes up until you approve it, and anything you leave is deleted after 7 days.`, '', `Review: ${link}`].join('\n'),
  };
}

const LEVEL = ['', 'quick questions', 'drafts', 'analysis', 'things built'];
const CSS = `
:root{--ink:#0A0A0A;--ink-2:rgb(10 10 10/.66);--ink-3:rgb(10 10 10/.58);--paper:#fff;--paper-2:#F3F3F3;--line:rgb(10 10 10/.10);--lime:#D2FF00}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.55 system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:48px 24px 72px}h1{font:600 32px/1.1 system-ui,sans-serif;letter-spacing:-.03em;margin:0 0 8px}
h2{font:600 18px/1.3 system-ui,sans-serif;margin:0}.sub{color:var(--ink-2);margin:0 0 32px}ol.q{margin:0 0 40px;padding-left:20px;color:var(--ink-2)}
.entry{border-top:2px solid var(--ink);padding:20px 0 28px}.meta{color:var(--ink-3);font-size:14px;margin:4px 0 12px}
table{width:100%;border-collapse:collapse;font-size:15px}td{padding:6px 0;border-top:1px solid var(--line);vertical-align:top}td.n{text-align:right;font-variant-numeric:tabular-nums;width:56px}
.flag{background:var(--lime);padding:0 4px}.why{font-size:14px;margin:8px 0 0}.acts{display:flex;gap:12px;margin-top:16px}
button{min-height:44px;padding:0 20px;border:0;border-radius:6px;font:600 15px/1 system-ui,sans-serif;cursor:pointer}
.ok{background:var(--ink);color:#fff}.no{background:var(--paper-2);color:var(--ink)}.notice{background:var(--paper-2);padding:12px 16px;border-radius:6px;margin:0 0 24px}
.switch{margin-top:48px;padding-top:20px;border-top:1px solid var(--line);color:var(--ink-2);font-size:14px}`;

function entryHtml(row: EntryRow, token: string): string {
  let entry: Entry | null = null;
  let flags: string[] = [];
  try { entry = JSON.parse(row.entry) as Entry; } catch { /* shown as unreadable below */ }
  try { flags = row.flags ? (JSON.parse(row.flags) as string[]) : []; } catch { flags = []; }
  const state = row.status === 'hidden' ? 'Reported, hidden until you look again' : 'Waiting';
  const topics = entry
    ? entry.themes.map((t) => `<tr><td>${flags.includes(t.name) ? `<span class="flag">${e(t.name)}</span>` : e(t.name)} <span class="meta">· ${e(LEVEL[t.level] ?? '')} · ${e(t.tool)}</span></td><td class="n">${t.share}%</td></tr>`).join('')
    : '<tr><td>This entry cannot be read. Reject it.</td><td></td></tr>';
  const facts = entry
    ? `Assistants: ${entry.tools.map((t) => `${e(t.name)} ${t.share}%`).join(', ')}${entry.threadDays ? ` · Longest chat: ${entry.threadDays} days` : ''} · Picture: ${e(entry.variant)}, ${entry.format === 'story' ? 'story' : 'post'}, ${entry.dark ? 'dark' : 'light'}`
    : '';
  const form = (action: string, label: string, cls: string) =>
    `<form method="post" action="/api/wrapped/review"><input type="hidden" name="t" value="${e(token)}"><input type="hidden" name="id" value="${e(row.id)}"><button class="${cls}" name="action" value="${action}">${label}</button></form>`;
  return `<section class="entry"><h2>${e(row.id)}</h2><p class="meta">${state} · sent ${e(formatDay(row.sent_at))}</p>
<table>${topics}</table><p class="why">${facts}</p>${flags.length ? '<p class="why">Marked: a capital letter inside the topic. Check it is not a person, client or place.</p>' : ''}
<div class="acts">${form('approve', 'Approve', 'ok')}${form('reject', 'Reject and delete', 'no')}</div></section>`;
}

export function renderReview(rows: EntryRow[], token: string, open: boolean, notice?: string): string {
  const list = rows.length ? rows.map((r) => entryHtml(r, token)).join('\n') : '<p>Nothing waits. You will get an email when something does.</p>';
  const toggle = `<form method="post" action="/api/wrapped/review" class="switch"><input type="hidden" name="t" value="${e(token)}">
<p>Sending is ${open ? 'open' : 'closed, and the gallery is hidden'}.</p><button class="no" name="action" value="${open ? 'close' : 'open'}">${open ? 'Close sending and hide the gallery' : 'Open sending and show the gallery'}</button></form>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>AI Wrapped gallery · review</title><style>${CSS}</style></head><body><main>
<h1>AI Wrapped gallery</h1><p class="sub">${rows.length} to review. Approve puts a picture up. Reject deletes it at once.</p>
${notice ? `<p class="notice" role="status">${e(notice)}</p>` : ''}
<ol class="q"><li>Could a stranger work out who sent it?</li><li>Does a topic touch health, money, family or private life?</li><li>Does it name or mock a person, client, company or place?</li><li>Is it an ad, a link in disguise or a joke at someone's expense?</li></ol>
<p class="sub">One yes means reject.</p>
${list}
${toggle}
</main></body></html>`;
}

export const reviewHeaders = PRIVATE_PAGE_HEADERS;
