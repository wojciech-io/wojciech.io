// HTML of the two server pages of the packs: the download page behind the link in the mail, in the visitor's language,
// and Wojciech's private list of who took which folder and when. Both are never cached and never indexed. They read the
// site's tokens and typeface, light unless the visitor chose dark on this site (`ws-theme`).
import { FOLLOW_UP_DAYS, LINK_DAYS, PACKS, type Pack } from '../../src/lib/packs';
import { LANG_META, packT, type Lang } from '../../src/lib/packs-i18n';
import { escapeHtml as e } from './lead-core';
import type { PackRow } from './pack-db';

const CSS = `
@font-face{font-family:"wojciech-io";src:url("/revolution/h/wojciech-io-400.woff2") format("woff2");font-weight:100 450;font-display:swap}
@font-face{font-family:"wojciech-io";src:url("/revolution/h/wojciech-io-500.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"wojciech-io";src:url("/revolution/h/wojciech-io-600.woff2") format("woff2");font-weight:600 900;font-display:swap}
@font-face{font-family:"wojciech-io Arabic";src:url("/revolution/h/wojciech-io-arabic-400.woff2") format("woff2");font-weight:100 450;font-display:swap}
@font-face{font-family:"wojciech-io Arabic";src:url("/revolution/h/wojciech-io-arabic-600.woff2") format("woff2");font-weight:451 900;font-display:swap}
@font-face{font-family:"wojciech-io Japanese";src:url("/revolution/h/wojciech-io-japanese-400.woff2") format("woff2");font-weight:100 450;font-display:swap}
@font-face{font-family:"wojciech-io Japanese";src:url("/revolution/h/wojciech-io-japanese-600.woff2") format("woff2");font-weight:451 900;font-display:swap}
:root{--ink:#0A0A0A;--ink-2:rgb(10 10 10/.66);--ink-3:rgb(10 10 10/.58);--paper:#fff;--paper-2:#F3F3F3;--line:rgb(10 10 10/.10);--lime:#D2FF00;--font:"wojciech-io",system-ui,sans-serif;color-scheme:light}
:root[data-theme=dark]{--ink:#F5F5F5;--ink-2:rgb(245 245 245/.66);--ink-3:rgb(245 245 245/.58);--paper:#0A0A0A;--paper-2:#161616;--line:rgb(245 245 245/.10);color-scheme:dark}
:root[lang=ar]{--font:"wojciech-io Arabic","wojciech-io",system-ui,sans-serif}
:root[lang=ja-JP]{--font:"wojciech-io","wojciech-io Japanese",system-ui,sans-serif}
*{box-sizing:border-box;margin:0}
body{min-height:100dvh;display:flex;flex-direction:column;background:var(--paper);color:var(--ink);font:400 17px/1.55 var(--font);-webkit-font-smoothing:antialiased}
.top{display:flex;align-items:center;height:64px;padding:0 clamp(20px,3.4vw,40px)}
.top a{display:inline-flex;color:var(--ink);text-decoration:none;font-weight:600;font-size:15px}
.top img{width:32px;height:32px;border-radius:7px}
main{flex:1;display:grid;place-items:center;padding:48px clamp(20px,3.4vw,40px) 96px}
.box{width:100%;max-width:560px}
h1{font-weight:500;font-size:clamp(40px,6vw,64px);line-height:1.04;letter-spacing:-.04em;text-wrap:balance}
:root[lang=ar] h1{letter-spacing:0;line-height:1.3}
.sub{margin-top:16px;color:var(--ink-2);font-size:18px;text-wrap:pretty}
.file{display:flex;align-items:center;gap:14px;margin-top:32px;padding:16px 18px;border-radius:8px;background:var(--paper-2)}
.file svg{flex:none;width:22px;color:var(--ink)}
.file b{display:block;font-weight:600;font-size:16px}
.file span{color:var(--ink-3);font-size:14px}
form{margin-top:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;width:100%;height:56px;padding:0 26px;border:0;border-radius:6px;background:var(--lime);color:#0A0A0A;font:600 16px/1 var(--font);text-decoration:none;cursor:pointer}
.btn:hover{background:#0A0A0A;color:var(--lime)}
:root[data-theme=dark] .btn:hover{background:#F5F5F5;color:#0A0A0A}
.next{margin-top:28px;padding-top:20px;border-top:1px solid var(--line);color:var(--ink-2);font-size:15px}
a{color:inherit}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
:root[data-theme=dark] :focus-visible{outline-color:var(--lime)}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:start;vertical-align:top;white-space:nowrap}
th{color:var(--ink-3);font-weight:600;font-size:13px}
td.e{white-space:normal;word-break:break-all}
.wide{max-width:1280px}
.facts{display:flex;flex-wrap:wrap;gap:28px;margin:28px 0 36px}
.facts b{display:block;font-weight:500;font-size:40px;line-height:1.05;letter-spacing:-.03em}
.facts span{color:var(--ink-3);font-size:14px}
.scroll{overflow-x:auto}
.dim{color:var(--ink-3)}
`;

const FILE = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1h11l5 5v17H2z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M13 1v5h5M5.5 11h9M5.5 14.5h9M5.5 18h6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

function shell(lang: Lang, title: string, body: string, wide = false): string {
  const m = LANG_META[lang];
  return `<!DOCTYPE html>
<html lang="${m.html}" dir="${m.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<title>${e(title)}</title>
<script>(function(){var t=null;try{t=localStorage.getItem('ws-theme')}catch(_){}document.documentElement.dataset.theme=t==='dark'?'dark':'light'})()</script>
<style>${CSS}</style>
</head>
<body>
<div class="top"><a href="/${lang === 'en' ? '' : `${lang}/`}"><img src="/images/email/brand-mark.png?v=2" alt="wojciech.io"></a></div>
<main><div class="box${wide ? ' wide' : ''}">${body}</div></main>
</body>
</html>`;
}

const packPath = (pack: Pack | undefined, lang: Lang) => `${lang === 'en' ? '' : `/${lang}`}/packs/${pack?.id ?? PACKS[0].id}/`;
const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export type DownloadState =
  | { kind: 'ready'; pack: Pack; code: string; size: number; expiresAt: string }
  | { kind: 'expired'; pack: Pack }
  | { kind: 'missing' }
  | { kind: 'unavailable'; pack?: Pack };

/** The page behind the link in the mail. The download itself is a POST from its button, so a mail scanner that opens the link downloads nothing and is not counted. */
export function renderDownload(state: DownloadState, lang: Lang): string {
  const t = packT(lang);
  if (state.kind === 'ready') {
    const until = t.date(state.expiresAt.slice(0, 10));
    return shell(lang, t('Your folder is ready'), `<h1>${e(t('Your folder is ready'))}</h1>
<p class="sub">${e(t(state.pack.title))}</p>
<div class="file">${FILE}<div><b>${e(state.pack.filename)}</b><span>${e(t('{size} · the link works until {date}', { size: `\u2066${kb(state.size)}\u2069`, date: until }))}</span></div></div>
<form method="post" action="/download/${e(state.code)}"><button class="btn" type="submit">${e(t('Download the folder'))}</button></form>
<p class="next">${e(t('Unzip it, open the folder in Claude Code and start with README.md.'))}${lang === 'en' ? '' : ` ${e(t('The folder and its files are in English.'))}`}</p>`);
  }
  if (state.kind === 'expired') {
    return shell(lang, t('This link has expired'), `<h1>${e(t('This link has expired'))}</h1>
<p class="sub">${e(t.n(LINK_DAYS, 'Links work for {n} day. Ask for a new one on the page of the folder.', 'Links work for {n} days. Ask for a new one on the page of the folder.'))}</p>
<p style="margin-top:32px"><a class="btn" href="${packPath(state.pack, lang)}">${e(t('Ask for a new link'))}</a></p>`);
  }
  if (state.kind === 'unavailable') {
    return shell(lang, t('The folder is not available right now'), `<h1>${e(t('The folder is not available right now'))}</h1>
<p class="sub">${e(t('Your link still works. Try again in an hour, or write to hello@wojciech.io and I will send the folder myself.'))}</p>`);
  }
  return shell(lang, t('This link does not work'), `<h1>${e(t('This link does not work'))}</h1>
<p class="sub">${e(t('Check that the whole address was copied from the email. Or ask for a new link on the page of the folder.'))}</p>
<p style="margin-top:32px"><a class="btn" href="${packPath(undefined, lang)}">${e(t('Ask for a new link'))}</a></p>`);
}

// ---------------------------------------------------------------------------
// Wojciech's list. English only: it is for him.

const day = (iso: string | null) => (iso ? iso.slice(0, 16).replace('T', ' ') : '');
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString();

export function renderLog(rows: PackRow[], now = Date.now()): string {
  const took = rows.filter((r) => r.downloaded_at).length;
  const yes = rows.filter((r) => r.follow_up_consent).length;
  const due = rows.filter((r) => r.follow_up_consent && !r.follow_up_sent_at && Date.parse(addDays(r.created_at, FOLLOW_UP_DAYS)) <= now).length;
  const name = (id: string) => PACKS.find((p) => p.id === id)?.filename.replace(/\.zip$/, '') ?? id;
  const ask = (r: PackRow) => (!r.follow_up_consent ? '<span class="dim">no</span>' : r.follow_up_sent_at ? `asked ${day(r.follow_up_sent_at)}` : `yes, from ${addDays(r.created_at, FOLLOW_UP_DAYS).slice(0, 10)}`);
  const body = rows.length
    ? `<div class="scroll"><table><thead><tr><th>Asked</th><th>Email</th><th>Folder</th><th>Language</th><th>Mail</th><th>First download</th><th>Downloads</th><th>Link until</th><th>Question after ${FOLLOW_UP_DAYS} days</th></tr></thead><tbody>
${rows.map((r) => `<tr><td>${e(day(r.created_at))}</td><td class="e">${e(r.email)}</td><td>${e(name(r.pack))}</td><td>${e(r.lang)}</td><td>${r.mail_sent_at ? 'sent' : '<span class="dim">not sent</span>'}</td><td>${r.downloaded_at ? e(day(r.downloaded_at)) : '<span class="dim">not yet</span>'}</td><td>${r.downloads}</td><td>${e(r.expires_at.slice(0, 10))}</td><td>${ask(r)}</td></tr>`).join('\n')}
</tbody></table></div>`
    : '<p class="sub">Nobody has asked for a folder yet.</p>';
  return shell('en', 'Folders taken', `<h1>Folders taken</h1>
<div class="facts"><p><b>${rows.length}</b><span>asked</span></p><p><b>${took}</b><span>downloaded</span></p><p><b>${yes}</b><span>said yes to one question</span></p><p><b>${due}</b><span>question goes out on the next run</span></p></div>
${body}
<p class="next">Private, not indexed. Requests are deleted after 12 months. The question goes out by itself ${FOLLOW_UP_DAYS} days after the folder, once, only to people marked yes. Replies come to your inbox.</p>`, true);
}
