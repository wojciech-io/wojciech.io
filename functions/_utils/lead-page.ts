// HTML of the private pages: the one-pager at /brief/<token> and Wojciech's
// draft page. Server-rendered, no script beyond the print button, styled with
// the values of apps/revolution-home/src/tokens.css so it reads as the site.

import { CAL_URL, CASES, PATHS, PROBLEMS, ROLES, escapeHtml as e, formatDay, formatMeeting, type ProblemSlug } from './lead-core';
import type { LeadRow } from './lead-db';
import type { Brief } from './lead-brief';
import { calLinkFor, problemName, type Mail } from './lead-mail';

const CSS = `
@font-face{font-family:"Geist";src:url("/fonts/Geist-Regular.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Geist";src:url("/fonts/Geist-SemiBold.woff2") format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Mona";src:url("/revolution/h/mona-latin.woff2") format("woff2");font-weight:200 900;font-stretch:75% 125%;font-display:swap}
:root{--ink:#0A0A0A;--ink-2:rgb(10 10 10/.66);--ink-3:rgb(10 10 10/.58);--paper:#fff;--paper-2:#F3F3F3;--line:rgb(10 10 10/.10);--lime:#D2FF00;--lime-ink:#7A9600;--warn:#B87800;--warn-bg:#FFF1CC;--r-sm:10px;--r-md:16px;--font:"Geist",system-ui,sans-serif;--font-display:"Mona",system-ui,sans-serif}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.55 var(--font)}
main{max-width:760px;margin:0 auto;padding:48px 24px 72px}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:40px;font:600 14px/1.4 var(--font)}
.top a{color:var(--ink);text-decoration:none}
.eyebrow{font:600 12px/1.2 var(--font);letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);margin:0 0 12px}
h1{font:850 clamp(40px,7vw,72px)/.94 var(--font-display);font-stretch:75%;text-transform:uppercase;letter-spacing:-.008em;margin:0 0 16px}
h2{font:600 22px/1.2 var(--font);letter-spacing:-.02em;margin:0 0 16px}
.sub{color:var(--ink-2);margin:0}
section{margin-top:48px}
.card{background:var(--paper-2);border-radius:var(--r-md);padding:20px 24px}
.card+.card{margin-top:12px}
dl{display:grid;grid-template-columns:max-content 1fr;gap:8px 24px;margin:0}
dt{color:var(--ink-3);font:600 14px/1.4 var(--font)}
dd{margin:0}
blockquote{margin:16px 0 0;padding:0 0 0 16px;border-left:3px solid var(--lime);white-space:pre-wrap}
ul.obs{list-style:none;margin:0;padding:0}
ul.obs li{padding:14px 0;border-top:1px solid var(--line)}
ul.obs li:first-child{border-top:0;padding-top:0}
.src{display:inline-block;margin-top:4px;font:400 13px/1.4 var(--font);color:var(--ink-3)}
a{color:inherit}
.tag{display:inline-block;font:600 12px/1.2 var(--font);letter-spacing:.08em;text-transform:uppercase;background:var(--lime);color:var(--ink);border-radius:6px;padding:4px 8px;margin-right:8px}
.prob{font:600 14px/1.4 var(--font);color:var(--ink-2)}
.hyp p{margin:12px 0 0}
.hyp b{font-weight:600}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--lime);color:var(--ink);border:0;border-radius:var(--r-sm);padding:12px 18px;font:600 14px/1.4 var(--font);text-decoration:none;cursor:pointer}
.btn.ghost{background:transparent;box-shadow:0 0 0 1px var(--line)}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.note{color:var(--ink-2);font-size:14px}
.flag{background:var(--warn-bg);color:var(--ink);border-radius:var(--r-sm);padding:12px 16px}
pre{white-space:pre-wrap;font:400 15px/1.55 var(--font);margin:0}
footer{margin-top:64px;padding-top:16px;border-top:1px solid var(--line);color:var(--ink-3);font-size:13px;display:flex;justify-content:space-between;gap:16px}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
@media print{.noprint{display:none!important}main{padding:0}section{margin-top:28px;break-inside:avoid}.card{background:none;border:1px solid var(--line)}a{text-decoration:none}}
`;

function shell(title: string, lang: 'en' | 'pl', body: string): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<title>${e(title)}</title>
<style>${CSS}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>`;
}

const T = {
  en: {
    eyebrow: 'Brief before our call',
    prepared: (name: string, date: string) => `Prepared for ${name} · ${date}`,
    told: 'What you told me',
    problem: 'Problem',
    role: 'Role',
    team: 'Team size',
    path: 'Path',
    question: 'Your question',
    saw: 'What I saw',
    sawNone: 'I only had your note, no company website, so this brief starts from the problem you picked.',
    source: 'Source',
    look: 'Where I would look first',
    hypothesis: 'Hypothesis',
    check: 'How to check',
    fix: 'What the fix looks like',
    fits: 'Path that fits',
    related: 'Related work',
    solution: 'How I fix it',
    caseLabel: 'Case',
    next: 'Next step',
    booked: (when: string) => `We talk on ${when}.`,
    meet: 'Open the Google Meet link',
    meetInvite: 'The Google Meet link is in your calendar invite.',
    pick: 'Pick a time',
    pickLine: 'If it is worth 30 minutes, pick a time that suits you.',
    print: 'Save as PDF',
    foot: 'Written from your note and your public website only. Treat every point as a question for the call.',
  },
  pl: {
    eyebrow: 'Brief przed rozmową',
    prepared: (name: string, date: string) => `Dla: ${name} · ${date}`,
    told: 'Co wiem z formularza',
    problem: 'Problem',
    role: 'Rola',
    team: 'Wielkość zespołu',
    path: 'Ścieżka',
    question: 'Twoje pytanie',
    saw: 'Co widać na stronie',
    sawNone: 'Miałem tylko Twoją notatkę, bez strony firmy, więc ten brief zaczyna się od wybranego problemu.',
    source: 'Źródło',
    look: 'Od czego zacząć',
    hypothesis: 'Hipoteza',
    check: 'Jak to sprawdzić',
    fix: 'Jak wygląda poprawka',
    fits: 'Pasująca ścieżka',
    related: 'Podobne projekty',
    solution: 'Jak to naprawiam',
    caseLabel: 'Case',
    next: 'Następny krok',
    booked: (when: string) => `Rozmawiamy ${when}.`,
    meet: 'Otwórz link do Google Meet',
    meetInvite: 'Link do Google Meet jest w zaproszeniu w kalendarzu.',
    pick: 'Wybierz termin',
    pickLine: 'Jeśli to warte 30 minut, wybierz termin, który Ci pasuje.',
    print: 'Zapisz jako PDF',
    foot: 'Napisane tylko na podstawie Twojej notatki i publicznej strony firmy. Traktuj każdy punkt jako pytanie na rozmowę.',
  },
} as const;

function safeHttps(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export function relatedWork(brief: Pick<Brief, 'hypotheses'>, picked: string | null): { solutions: ProblemSlug[]; cases: string[] } {
  const order = [picked, ...brief.hypotheses.map((h) => h.problem)].filter((p): p is ProblemSlug => !!p && p in PROBLEMS);
  const solutions = Array.from(new Set(order)).slice(0, 2);
  const cases = Object.keys(CASES).filter((k) => CASES[k].problems.some((p) => solutions.includes(p))).slice(0, 2);
  return { solutions, cases };
}

export function renderBrief(lead: LeadRow, brief: Brief, now = Date.now()): string {
  const L = lead.lang === 'pl' ? 'pl' : 'en';
  const t = T[L];
  const name = lead.name.trim().split(/\s+/)[0];
  const day = formatDay(lead.brief_at || new Date(now).toISOString(), L);

  const told: [string, string | null][] = [
    [t.problem, problemName(lead.problem, 'en')],
    [t.role, lead.role ? ROLES[lead.role as keyof typeof ROLES] ?? null : null],
    [t.team, lead.team_size],
    [t.path, lead.path ? PATHS[lead.path as keyof typeof PATHS] ?? null : null],
  ];

  const saw = brief.observations.length
    ? `<ul class="obs">${brief.observations
        .map((o) => `<li>${e(o.text)}<br><a class="src" href="${e(o.source)}" rel="nofollow noopener noreferrer" target="_blank">${t.source}: ${e(new URL(o.source).host + new URL(o.source).pathname.replace(/\/$/, ''))}</a></li>`)
        .join('')}</ul>`
    : `<p>${t.sawNone}</p>${lead.problem && lead.problem in PROBLEMS ? `<p><a href="/solutions/${e(lead.problem)}">${e(problemName(lead.problem)!)}</a></p>` : ''}`;

  const hyps = brief.hypotheses
    .map(
      (h) => `<div class="card hyp">
  <span class="tag">${t.hypothesis}</span><span class="prob">${e(PROBLEMS[h.problem].name)}</span>
  <p>${e(h.text)}</p>
  <p><b>${t.check}:</b> ${e(h.check)}</p>
  <p><b>${t.fix}:</b> ${e(h.fix)}</p>
  <p><b>${t.fits}:</b> ${e(PATHS[h.path])}</p>
</div>`,
    )
    .join('\n');

  const rel = relatedWork(brief, lead.problem);
  const related = [
    ...rel.solutions.map((s) => `<li><a href="/solutions/${s}">${t.solution}: ${e(PROBLEMS[s].name)}</a></li>`),
    ...rel.cases.map((c) => `<li><a href="${CASES[c].href}">${t.caseLabel}: ${e(CASES[c].title)}</a></li>`),
  ].join('');

  const booked = lead.meeting_at && Date.parse(lead.meeting_at) > now;
  const meet = safeHttps(lead.meeting_url);
  const next = booked
    ? `<p>${e(t.booked(formatMeeting(lead.meeting_at!, lead.meeting_tz, L)))}</p>${meet ? `<p class="row"><a class="btn" href="${e(meet)}" rel="noopener noreferrer" target="_blank">${t.meet}</a></p>` : `<p class="note">${t.meetInvite}</p>`}`
    : `<p>${t.pickLine}</p><p class="row"><a class="btn" href="${e(calLinkFor(lead))}" rel="noopener" target="_blank">${t.pick}</a></p>`;

  const body = `<div class="top"><a href="/">wojciech.io</a><button class="btn ghost noprint" type="button" onclick="window.print()">${t.print}</button></div>
<p class="eyebrow">${t.eyebrow}</p>
<h1>${e(lead.company)}</h1>
<p class="sub">${e(t.prepared(name, day))}</p>

<section>
<h2>${t.told}</h2>
<div class="card">
<dl>${told.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${e(v!)}</dd>`).join('')}</dl>
${lead.question ? `<blockquote>${e(lead.question)}</blockquote>` : ''}
</div>
</section>

<section>
<h2>${t.saw}</h2>
${saw}
</section>

<section>
<h2>${t.look}</h2>
${hyps}
</section>

${related ? `<section>\n<h2>${t.related}</h2>\n<ul>${related}</ul>\n</section>` : ''}

<section>
<h2>${t.next}</h2>
${next}
</section>

<footer><span>${t.foot}</span><span>Wojciech Luszczynski</span></footer>`;
  return shell(`${lead.company} · brief`, L, body);
}

export function renderGone(lang: 'en' | 'pl' = 'en'): string {
  const body =
    lang === 'pl'
      ? `<div class="top"><a href="/">wojciech.io</a></div><h1>Brief wygasł</h1><p class="sub">Linki do briefów działają 30 dni. Napisz, a wyślę nowy.</p><p class="row" style="margin-top:24px"><a class="btn" href="${CAL_URL}">Wybierz termin</a></p>`
      : `<div class="top"><a href="/">wojciech.io</a></div><h1>This brief has expired</h1><p class="sub">Brief links work for 30 days. Write to me and I will send a fresh one.</p><p class="row" style="margin-top:24px"><a class="btn" href="${CAL_URL}">Pick a time</a></p>`;
  return shell(lang === 'pl' ? 'Brief wygasł' : 'Brief expired', lang, body);
}

export function renderNotFound(): string {
  return shell('Not found', 'en', `<div class="top"><a href="/">wojciech.io</a></div><h1>Nothing here</h1><p class="sub">This link is not valid.</p>`);
}

// ---------------------------------------------------------------------------
// Wojciech's draft page. Reached only with the HMAC token from his alert.

export interface DraftView {
  lead: LeadRow;
  draft: Mail | null;
  mailto: string | null;
  briefLink: string | null;
  flags: string[];
  token: string;
  notice?: string;
  canSend: boolean;
}

export function renderDraftPage(v: DraftView): string {
  const { lead } = v;
  const action = `/api/leads/draft?id=${encodeURIComponent(lead.id)}&t=${encodeURIComponent(v.token)}`;
  const button = (value: string, label: string, ghost = true) =>
    `<form method="post" action="${e(action)}" style="display:inline"><input type="hidden" name="t" value="${e(v.token)}"><button class="btn${ghost ? ' ghost' : ''}" name="action" value="${value}" type="submit">${label}</button></form>`;

  const draft = v.draft
    ? `<div class="card"><pre>To: ${e(v.draft.to)}
Subject: ${e(v.draft.subject)}

${e(v.draft.text)}</pre></div>
<p class="row" style="margin-top:16px">
${v.mailto ? `<a class="btn" href="${e(v.mailto)}">Open in my mail app</a>` : ''}
${v.canSend && lead.status === 'draft_ready' ? button('send', 'Send it from the site') : ''}
${lead.status === 'draft_ready' ? button('mark_sent', 'I sent it myself') : ''}
</p>`
    : `<p>${lead.status === 'brief_failed' ? `The brief failed (${e(lead.brief_error || 'unknown')}). Write to ${e(lead.email)} yourself.` : 'The brief is not ready yet. It starts ten minutes after the form and takes a few minutes.'}</p>`;

  const body = `<div class="top"><a href="/">wojciech.io</a><span class="note">Private · not indexed</span></div>
<p class="eyebrow">Lead · ${e(lead.status)}</p>
<h1>${e(lead.company)}</h1>
<p class="sub">${e(lead.name)} · ${e(lead.email)}${lead.free_email ? ' · free mail domain' : ''}</p>
${v.notice ? `<p class="flag" role="status" style="margin-top:24px">${e(v.notice)}</p>` : ''}

<section>
<h2>Draft to send</h2>
${v.flags.length ? `<div class="flag" style="margin-bottom:16px"><b>Check before sending</b><ul>${v.flags.map((f) => `<li>${e(f)}</li>`).join('')}</ul></div>` : ''}
${draft}
${v.briefLink ? `<p class="note" style="margin-top:16px">Brief: <a href="${e(v.briefLink)}">${e(v.briefLink)}</a></p>` : ''}
</section>

<section>
<h2>After the call</h2>
<p class="row">${lead.status === 'sent' || lead.status === 'draft_ready' || lead.status === 'booked' ? button('call_done', 'Mark the call as done') : '<span class="note">Status: ' + e(lead.status) + '</span>'}</p>
</section>`;
  return shell(`Lead · ${lead.company}`, 'en', body);
}
