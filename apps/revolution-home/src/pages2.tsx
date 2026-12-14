/* r29: three Perk-shaped templates. Library after perk.com/calculators, Cases after perk.com/customers,
   Stack after perk.com/travel-solutions/marketplace. Every fact comes from library.json, about.ts, insights.ts or CLAUDE.md. */
import { useMemo, useState, type ComponentType } from 'react';
import LIB from './data/library.json';
import { roles } from './data/about';
import { featured, latest, playbooks, type Post } from './data/insights';
import { APPS } from './showcase';
import { AppUI } from './ui';

type Item = { slug: string; type: string; kind: string; title: string; summary: string; status?: string; preview?: { kind: string; src?: string; srcDark?: string }; open?: { kind: string; href?: string; label: string; size?: string; command?: string }; app?: { mark?: string } };
const ITEMS = (LIB as { items: Item[] }).items;
/* neutral greys only: no pastel, no cream (lime is the one colour of the site) */
const PASTEL = ['#F3F3F3', '#E8E8E8', '#EFEFEF', '#E4E4E4', '#F3F3F3', '#E8E8E8'];
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});
const Arrow = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>;

/* ---------- Library ---------- */
const SHELVES: [string, (i: Item) => boolean][] = [
  ['All', () => true],
  ['Apps and demos', (i) => i.type === 'tool'],
  ['Repos', (i) => i.kind === 'Repo'],
  ['Prompts and skills', (i) => i.kind === 'Prompt'],
  ['Workflows', (i) => ['Workflow', 'Schema'].includes(i.kind)],
  ['Design system', (i) => i.kind === 'Design system'],
  ['Downloads', (i) => ['ZIP', 'Plugin', 'Download'].includes(i.kind)],
];
const shot = (i: Item, dark: boolean) => {
  const p = i.preview; if (!p || p.kind !== 'screen' || !p.src) return null;
  const s = dark && p.srcDark ? p.srcDark : p.src;
  return s.startsWith('/') ? s : `/revolution/h/library/${s}`;
};
function Visual({ i, dark }: { i: Item; dark: boolean }) {
  const live = APPS.find((a) => a.k === ({ adsai: 'adsai', relora: 'relora', woody: 'woody', 'growth-analytics-b2c': 'growth' } as Record<string, string>)[i.slug]);
  if (live) return <span className="y-lib__ui"><AppUI app={live.k} id={live.shots[0].id} /></span>;
  const s = shot(i, dark);
  if (s) return <img className="y-lib__shot" src={s} alt="" loading="lazy" decoding="async" />;
  if (i.type === 'tool') return <span className="y-lib__soon"><img src={`/revolution/h/screens/${i.app?.mark ?? i.slug}/${i.app?.mark ?? i.slug}-icon.webp`} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} /><b>Preview soon</b></span>;
  if (i.open?.command) return <code className="y-lib__term"><i>$</i> {i.open.command}</code>;
  if (i.kind === 'Prompt') return <span className="y-lib__doc"><small>{i.kind}</small><b>{i.title.replace(/^GTM skill \d+: /, '')}</b><i /><i /><i /></span>;
  return <span className="y-lib__file"><b>{i.kind === 'ZIP' ? '.zip' : i.kind === 'Schema' ? '{ }' : i.kind === 'Design system' ? 'Aa' : i.kind === 'Plugin' ? '</>' : '→'}</b>{i.open?.size && <small>{i.open.size}</small>}</span>;
}
export function LibraryPage({ theme }: { theme: string }) {
  const [sh, setSh] = useState(0);
  const all = ITEMS.filter((i) => i.type !== 'insight').sort((a, b) => (a.type === 'tool' ? 0 : 1) - (b.type === 'tool' ? 0 : 1));
  const list = all.filter(SHELVES[sh][1]);
  const n = (LIB as { counts: Record<string, number> }).counts;
  return (
    <main className="y-pg">
      <header className="y-band">
        <div className="wrap">
          <p className="y-kick">Library</p>
          <h1>Free tools, files and demos</h1>
          <p className="y-lede">Everything I built in the open: {n.tool} apps and demos, {n.resource} repos, prompts and workflows. Use them, copy them, take them apart. {n.insight} written notes live in <a href="insights.html">Insights</a>.</p>
          <div className="y-chips" role="tablist">{SHELVES.map(([t, f], k) => <button key={t} role="tab" aria-selected={k === sh} className={k === sh ? 'on' : ''} onClick={() => setSh(k)}>{t}<small>{all.filter(f).length}</small></button>)}</div>
        </div>
      </header>
      <section className="wrap y-lib">
        {list.map((i, k) => (
          <article key={i.slug} className={`y-lib__card${k % 5 === 0 ? ' is-wide' : ''}`}>
            <a className="y-lib__pic" href={i.open?.href ?? '#'} {...ext(i.open?.href)} style={{ background: PASTEL[k % PASTEL.length] }} tabIndex={-1} aria-hidden="true"><Visual i={i} dark={theme === 'dark'} /></a>
            <div className="y-lib__txt">
              <p className="y-tags"><span>{i.kind}</span>{i.status === 'prototype' && <span>Prototype</span>}</p>
              <h2>{i.title}</h2>
              <p>{i.summary}</p>
              {i.open?.kind === 'none' ? <span className="y-pill is-off">{i.open.label}</span> : <a className="y-pill" href={i.open?.href} {...ext(i.open?.href)}>{i.open?.label}<Arrow /></a>}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

/* ---------- Cases ---------- */
const NOTES: Post[] = [featured, ...latest, ...playbooks].filter((p, k, a) => p.photo && ['GTM Architecture', 'Enterprise GTM', 'Operator Playbooks', 'Products'].includes(p.cat) && a.findIndex((x) => x.slug === p.slug) === k);
const noteHref = (p: Post) => (p.slug === 'lead-scoring-that-survives-sales' ? 'insight.html' : `https://wojciech.io/insights/${p.slug}/`);
export function CasesPage() {
  const [f, setF] = useState(0);
  const top = roles.slice(0, 3);
  const r = top[f];
  return (
    <main className="y-pg">
      <section className="y-dark">
        <div className="wrap">
          <h1>Real results from<br />teams doing real work</h1>
          <div className="y-feat">
            <a className="y-feat__pic" href="about.html#roles">
              <img src={`/revolution/h/foto/${r.key}.webp`} alt="" key={r.key} />
              <span className="y-metric"><b>{r.big}</b><small>{r.line.split(/[,.]/)[0]}</small></span>
              {r.logos[0] && <img className="y-feat__logo" src={r.logos[0].src} alt={r.logos[0].alt} />}
            </a>
            <div className="y-feat__txt">
              <p className="y-tags y-tags--dark"><span>{r.company}</span><span>{r.period}</span></p>
              <h2>{r.line.charAt(0).toUpperCase() + r.line.slice(1)}</h2>
              <p className="y-who"><b>Wojciech Luszczynski</b><span>{r.title}</span></p>
              <a className="y-pill y-pill--wide y-pill--dark" href="about.html#roles">Read more<Arrow /></a>
              <div className="y-dots">{top.map((x, k) => <button key={x.key} aria-label={x.company} className={k === f ? 'on' : ''} onClick={() => setF(k)} />)}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap y-sec">
        <div className="y-sec__top"><h2 className="h2">Twelve companies. <mark>One result each.</mark></h2><p>Every number comes from the CV. Hover a card for the role.</p></div>
        <div className="y-cases">
          {roles.map((x) => (
            <a key={x.key} className="y-case" href="about.html#roles">
              <span className="y-case__pic"><img src={`/revolution/h/foto/${x.key}.webp`} alt="" loading="lazy" decoding="async" /><span className="y-metric"><b>{x.big}</b></span></span>
              <p className="y-tags"><span>{x.company}</span><span>{x.period}</span></p>
              <h3>{x.line.charAt(0).toUpperCase() + x.line.slice(1)}</h3>
              <p className="y-who"><span>{x.title}</span></p>
              <span className="y-pill y-pill--wide">Read more<Arrow /></span>
            </a>
          ))}
        </div>
      </section>
      {NOTES.length > 0 && <section className="wrap y-sec">
        <div className="y-sec__top"><h2 className="h2">Field notes <mark>from the work</mark></h2><p>How the same problems looked from the inside.</p></div>
        <div className="y-cases y-cases--3">{NOTES.map((p) => (
          <a key={p.slug} className="y-case" href={noteHref(p)} {...ext(noteHref(p))}>
            <span className="y-case__pic"><img src={`/revolution/h/foto/${p.photo}.webp`} alt="" loading="lazy" /></span>
            <p className="y-tags"><span>{p.cat}</span><span>{p.min} min</span></p>
            <h3>{p.title}</h3>
            <span className="y-pill y-pill--wide">Read the note<Arrow /></span>
          </a>))}</div>
      </section>}
    </main>
  );
}

/* ---------- Stack ---------- */
type Tool = { n: string; mk: string; cat: string; d: string; url: string };
const STACK: Tool[] = [
  { n: 'Claude', mk: 'Claude', cat: 'AI models and agents', d: 'The model I write, review and reason with every day.', url: 'https://claude.ai' },
  { n: 'Claude Code', mk: 'Claude Code', cat: 'AI models and agents', d: 'The CLI that builds these pages, the apps and the GTM agents.', url: 'https://claude.com/claude-code' },
  { n: 'Codex', mk: 'Codex', cat: 'AI models and agents', d: 'The second coding agent, for a second opinion on the same task.', url: 'https://openai.com/codex' },
  { n: 'OpenAI', mk: 'OpenAI', cat: 'AI models and agents', d: 'GPT models, tested head to head in Insights.', url: 'https://openai.com' },
  { n: 'Gemini', mk: 'Gemini', cat: 'AI models and agents', d: 'Google models, scored on the same work.', url: 'https://gemini.google.com' },
  { n: 'Grok', mk: 'Grok', cat: 'AI models and agents', d: 'xAI models, in the same comparisons.', url: 'https://x.ai' },
  { n: 'MCP', mk: 'MCP', cat: 'AI models and agents', d: 'The protocol that lets agents reach the CRM, docs and data.', url: 'https://modelcontextprotocol.io' },
  { n: 'Cloudflare', mk: 'Cloudflare Workers', cat: 'Build and host', d: 'Pages and Workers: every site under wojciech.io runs here.', url: 'https://cloudflare.com' },
  { n: 'Astro', mk: 'Astro', cat: 'Build and host', d: 'The framework behind wojciech.io and its subdomains.', url: 'https://astro.build' },
  { n: 'Next.js', mk: 'Next.js', cat: 'Build and host', d: 'For the newer apps, Relora among them.', url: 'https://nextjs.org' },
  { n: 'React', mk: 'React', cat: 'Build and host', d: 'The interface layer of every app and demo.', url: 'https://react.dev' },
  { n: 'Supabase', mk: 'Supabase', cat: 'Build and host', d: 'The default database and auth for my apps.', url: 'https://supabase.com' },
  { n: 'Stripe', mk: 'Stripe', cat: 'Build and host', d: 'Payments, where an app takes money.', url: 'https://stripe.com' },
  { n: 'GitHub', mk: 'GitHub Actions', cat: 'Build and host', d: 'Repos, pull requests and the CI that gates every deploy.', url: 'https://github.com/wojciechluszczynski' },
  { n: 'HubSpot', mk: 'HubSpot', cat: 'GTM and CRM', d: 'CRM, marketing automation and reporting.', url: 'https://hubspot.com' },
  { n: 'Pipedrive', mk: 'Pipedrive', cat: 'GTM and CRM', d: 'The sales pipeline when a team wants it simple.', url: 'https://pipedrive.com' },
  { n: 'Clay', mk: 'Clay', cat: 'GTM and CRM', d: 'Enrichment and account research before outreach.', url: 'https://clay.com' },
  { n: 'Smartlead', mk: 'Smartlead', cat: 'GTM and CRM', d: 'Cold email sending for outbound.', url: 'https://smartlead.ai' },
  { n: 'GA4', mk: 'GA4', cat: 'Data and analytics', d: 'Web analytics, wired to the CRM so a visit can become revenue.', url: 'https://analytics.google.com' },
  { n: 'PostHog', mk: 'PostHog', cat: 'Data and analytics', d: 'Product analytics and CTA tracking on this site.', url: 'https://posthog.com' },
  { n: 'Sentry', mk: 'Sentry', cat: 'Data and analytics', d: 'Errors from the apps, before a user reports them.', url: 'https://sentry.io' },
];
const CATS = ['All', ...Array.from(new Set(STACK.map((t) => t.cat)))];
const FLOAT: [number, number, number][] = [[6, 30, -8], [17, 70, 6], [28, 22, 4], [80, 26, -6], [90, 64, 8], [70, 72, -4], [12, 50, 0], [86, 44, 0]];
export function StackPage({ Mark }: { Mark: ComponentType<{ n: string }> }) {
  const [c, setC] = useState('All');
  const [q, setQ] = useState('');
  const list = useMemo(() => STACK.filter((t) => (c === 'All' || t.cat === c) && (t.n + ' ' + t.d).toLowerCase().includes(q.toLowerCase())), [c, q]);
  return (
    <main className="y-pg">
      <header className="y-band y-band--float">
        {FLOAT.map(([x, y, r], k) => <span key={k} className="y-float" style={{ left: `${x}%`, top: `${y}%`, rotate: `${r}deg`, animationDelay: `${k * -0.7}s` }}><Mark n={STACK[[1, 7, 14, 11, 0, 18, 9, 19][k]].mk} /></span>)}
        <div className="wrap y-band__c">
          <p className="y-kick">Stack</p>
          <h1>The tools that power my CLI</h1>
          <p className="y-lede">{STACK.length} tools I actually run, from the model to the CRM. Each one earns its place in a pipeline, an app or this site.</p>
        </div>
      </header>
      <section className="wrap y-stack">
        <div className="y-filter">
          <div className="y-chips">{CATS.map((k) => <button key={k} className={k === c ? 'on' : ''} onClick={() => setC(k)}>{k}</button>)}</div>
          <label className="y-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the stack" /></label>
        </div>
        <div className="y-tools">{list.map((t) => (
          <a key={t.n} className="y-tool" href={t.url} target="_blank" rel="noopener">
            <span className="y-tool__ic"><Mark n={t.mk} /></span>
            <h3>{t.n}</h3>
            <p>{t.d}</p>
            <span className="y-pill">{t.cat}<Arrow /></span>
          </a>))}
          {!list.length && <p className="y-none">Nothing in the stack matches “{q}”.</p>}
        </div>
      </section>
    </main>
  );
}

/* ---------- one app, after perk.com/platform/travel: centred hero, a lime panel with phone and window,
   stacked sticky cards per screen, then the other apps ---------- */

/** Sentences of a text; a point between digits ("3.38 times") is not an end. */
const sentences = (t = '') => t.match(/(?:[^.!?]|[.!?](?=\d))+[.!?]+/g)?.map((s) => s.trim()) ?? [t];
export function AppPage({ theme }: { theme: string }) {
  const k = new URLSearchParams(location.search).get('app') ?? 'relora';
  const a = APPS.find((x) => x.k === k) ?? APPS[0];
  const t = theme === 'dark' ? 'dark' : 'light';
  const shotSrc = (id: string, m = false) => `/revolution/h/screens/${a.k}/${a.k}-${id}${m ? '-m' : ''}-${t}.webp`;
  const sum = sentences(a.sum);
  const repo = ITEMS.find((i) => i.slug === `repo-${a.k}`)?.open?.href;
  return (
    <main className="y-pg v-pg">
      <header className="wrap v-hero">
        <span className="v-badge"><img src={`/revolution/h/screen/${a.icon}-icon.svg`} alt="" width="22" height="22" />{a.name} · {a.state}</span>
        <h1>{a.tag}</h1>
        <p>{sum[0]}</p>
        <div className="v-cta">
          {a.state === 'Live demo' ? <a className="v-btn" href={a.url} target="_blank" rel="noopener">Open the demo<Arrow /></a> : <span className="v-btn is-off">Preview soon</span>}
          {repo && <a className="y-pill" href={repo} target="_blank" rel="noopener">Code on GitHub<Arrow /></a>}
        </div>
      </header>
      <section className="wrap">
        <div className="v-lime">
          <div className="v-devices" aria-hidden="true"><AppUI app={a.k} id={a.shots[0].id} /></div>
          <div className="v-lime__tx">
            <h2>What {a.name} does</h2>
            <p>{sum.slice(1).join(' ') || sum[0]}</p>
            <dl><div><dt>Data</dt><dd>{a.data || 'Sample data'}</dd></div>{a.stack.length > 0 && <div><dt>Built with</dt><dd>{a.stack.join(', ')}</dd></div>}</dl>
          </div>
        </div>
      </section>
      <section className="wrap v-head"><h2>{a.shots.length} screens, one flow</h2><p>Each screen answers one question. Scroll through them in the order you would use them.</p></section>
      <section className="wrap v-stack">
        {a.shots.map((s, i) => {
          const pts = sentences(s.text);
          return (
            <article key={s.id} className="v-card" style={{ top: `${96 + i * 22}px` }}>
              <div className="v-card__tx">
                <small>Screen {String(i + 1).padStart(2, '0')}</small>
                <h3>{s.title}</h3>
                {s.text ? <ul>{pts.slice(0, 3).map((p, j) => <li key={j}>{j === 0 ? <b>{p}</b> : p}</li>)}</ul> : <p className="v-card__soon">The walkthrough for this screen is on its way.</p>}
              </div>
              <div className="v-card__shot" role="img" aria-label={`${a.name}: ${s.title}`}><AppUI app={a.k} id={s.id} /></div>
            </article>);
        })}
      </section>
      <section className="wrap v-head"><h2>More apps I built</h2><p>Same approach: one job, real screens, sample data you can click.</p></section>
      <section className="wrap v-more">
        {APPS.filter((x) => x.k !== a.k).map((x) => (
          <a key={x.k} className="v-more__c" href={`app.html?app=${x.k}`}>
            <span className="v-more__pic"><AppUI app={x.k} id={x.shots[0].id} /></span>
            <small>{x.state}</small><b>{x.name}: {x.tag.charAt(0).toLowerCase() + x.tag.slice(1)}</b><span>{sentences(x.sum)[0]}</span>
          </a>))}
      </section>
    </main>
  );
}
