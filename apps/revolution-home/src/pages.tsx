/* r27 subpage templates, in the home page's own language: condensed uppercase heads with the lime slab, photo cards, dark slabs, round pills. */
import { Fragment, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { featured, latest, agents, playbooks, pairs, cats, type Post } from './data/insights';
import { roles, facts, education, languages } from './data/about';
import ART from './data/article.json';
import { Scorer, Video, Routing, Dash, useStepSpy } from './story';
import { Badges } from './showcase';
import { ICONS } from './icons.js';

const SCENES = ['insights', 'gtm', 'marketing', 'growth', 'work', 'espresso', 'call'];
const pic = (p: Post, i: number) => (p.photo ? `/revolution/h/foto/${p.photo}.webp` : `/revolution/h/scene/${SCENES[i % SCENES.length]}.webp`);
const href = (p: Post) => (p.slug === ART.slug ? 'insight.html' : `https://wojciech.io/insights/${p.slug}/`);
const go = (p: Post) => (p.slug === ART.slug ? {} : { target: '_blank', rel: 'noopener' });
const md = (t: string): ReactNode[] => t.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((s, i) => {
  if (s.startsWith('**')) return <b key={i}>{s.slice(2, -2)}</b>;
  const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/); if (m) return <a key={i} href={m[2]} target="_blank" rel="noopener">{m[1]}</a>;
  return s;
});
const Arrow = () => <i className="x-arr" aria-hidden="true">→</i>;
function Crumbs({ items }: { items: [string, string?][] }) {
  return <nav className="x-crumbs" aria-label="Breadcrumb">{items.map(([t, h], i) => <span key={t}>{h ? <a href={h}>{t}</a> : <b aria-current="page">{t}</b>}{i < items.length - 1 && <i aria-hidden="true">/</i>}</span>)}</nav>;
}

/* r30 Insights after ramp.com/blog: a quiet title row, a grey featured carousel with segment timers, two promo cards,
   then one row of three per topic with "View all". Cards: picture, small kicker, bold title, three grey lines. */
const Chev = ({ d = 1 }: { d?: number }) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d={d > 0 ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} /></svg>;
/* r39 head-to-head covers: the two makers' marks facing each other, light and dark in turn, so a row of them is not one black slab repeated */
const MAKER = (m: string) => (/claude/i.test(m) ? 'Claude' : /gpt|chatgpt/i.test(m) ? 'OpenAI' : /gemini/i.test(m) ? 'Gemini' : /perplexity/i.test(m) ? 'Perplexity' : '');
export function VsPic({ a, b, i = 0 }: { a: string; b: string; i?: number }) {
  return (
    <span className={`z-pic z-vs${i % 2 ? ' z-vs--lt' : ''}`}>
      {[a, b].map((m, k) => { const mk = MAKER(m); return (
        <span key={k} className="z-vs__side">
          {mk ? <i className="z-vs__mk" style={{ color: ({ Claude: '#D97757', Gemini: '#6E56F8', Perplexity: '#1FB8CD' } as Record<string, string>)[mk] }} dangerouslySetInnerHTML={{ __html: (ICONS as Record<string, string>)[mk] }} /> : <i className="z-vs__mk z-vs__mk--l">{m[0]}</i>}
          <b>{m}</b>
        </span>); })}
      <em>vs</em>
    </span>);
}
function Pic({ p, i }: { p: Post; i: number }) {
  if (p.vs && !p.photo) return <VsPic a={p.vs[0]} b={p.vs[1]} i={i} />;
  return <span className="z-pic"><img src={pic(p, i)} alt="" loading="lazy" decoding="async" /></span>;
}
function Card({ p, i }: { p: Post; i: number }) {
  return (
    <a className="z-card" href={href(p)} {...go(p)}>
      <Pic p={p} i={i} />
      <small>{p.cat} · {p.min} min read</small>
      <b>{p.title}</b>
      {p.dek && <span>{p.dek}</span>}
    </a>);
}
const Author = ({ sub }: { sub?: string }) => <span className="z-by"><img src="/revolution/h/me.webp" alt="" /><span><b>Wojciech Luszczynski</b><small>{sub ?? 'GTM Architect'}</small></span></span>;

/* ---------- Insights ---------- */
export function InsightsPage() {
  const all = useMemo(() => [featured, ...latest, ...agents, ...playbooks].filter((p, i, a) => a.findIndex((x) => x.slug === p.slug) === i), []);
  const slides = useMemo(() => [featured, ...latest.filter((p) => p.photo), latest[0]].filter((p, i, a) => a.findIndex((x) => x.slug === p.slug) === i).slice(0, 5), []);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [find, setFind] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sl, setSl] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => { if (hold) return; const t = setTimeout(() => setSl((sl + 1) % slides.length), 6000); return () => clearTimeout(t); }, [sl, hold, slides.length]);
  const list = all.filter((p) => (cat === 'All' || p.cat === cat) && (!q || p.title.toLowerCase().includes(q.toLowerCase())));
  const home = cat === 'All' && !q;
  const S = slides[sl];
  const rows: [string, Post[], string][] = [['Latest', latest, 'All'], ['Agents and AI systems', agents, 'AI Agents'], ['Operator playbooks', playbooks, 'Operator Playbooks']];
  return (
    <main className="z-pg">
      <header className="wrap z-top">
        <h1>Insights</h1>
        <div className="z-top__act">
          {find ? <label className="z-find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 65 notes" aria-label="Search notes" onBlur={() => !q && setFind(false)} /></label>
            : <button className="z-ic" aria-label="Search" onClick={() => setFind(true)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg></button>}
          <div className="z-cats">
            <button className="z-btn" aria-expanded={menu} onClick={() => setMenu(!menu)}>{cat === 'All' ? 'Explore categories' : cat}</button>
            {menu && <div className="z-cats__menu">{cats.map((c) => <button key={c.name} className={cat === c.name ? 'on' : ''} onClick={() => { setCat(c.name); setMenu(false); }}>{c.name}<span>{c.n}</span></button>)}</div>}
          </div>
        </div>
      </header>

      {home ? <>
        <section className="wrap" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
          <a className="z-feat" href={href(S)} {...go(S)} key={S.slug}>
            <span className="z-feat__tx">
              <small>{S === featured ? 'Featured' : 'Article'} · {S.min} min read</small>
              <b>{S.title}</b>
              {S.dek && <span>{S.dek}</span>}
              <Author />
            </span>
            {S.score ? <span className="z-feat__chart"><small>{S.score.note}</small>{[S.score.a, S.score.b].map(([n, v], k) => <span key={n} className={k ? '' : 'a'} style={{ ['--w' as string]: `${v}%` }}><b>{n}</b><i>{v}</i></span>)}</span>
              : <span className="z-feat__pic"><img src={pic(S, 0)} alt="" /></span>}
          </a>
          <div className="z-segs">
            {slides.map((x, k) => <button key={x.slug} aria-label={x.title} className={k === sl ? 'on' : k < sl ? 'done' : ''} onClick={() => setSl(k)}><i style={{ animationPlayState: hold ? 'paused' : 'running' }} /></button>)}
            <span className="z-segs__nav"><button className="z-ic z-ic--sm" aria-label="Previous" onClick={() => setSl((sl + slides.length - 1) % slides.length)}><Chev d={-1} /></button><button className="z-ic z-ic--sm z-ic--ink" aria-label="Next" onClick={() => setSl((sl + 1) % slides.length)}><Chev /></button></span>
          </div>
        </section>
        <section className="wrap z-promos">
          <a className="z-promo z-promo--dark" href="https://substack.com/@wojciechluszczynski" target="_blank" rel="noopener">
            <b>One short note a week on AI work</b><span>AI Espresso. Free, no spam, leave any time.</span>
            <i className="z-promo__btn">Subscribe on Substack</i>
          </a>
          <a className="z-promo" href="#vs" onClick={() => setCat('AI Systems')}>
            <span><b>Compare AI models on the work</b><span>Head-to-head scores, cost per task and what breaks when you switch the model ID.</span><i>Explore comparisons <Chev /></i></span>
            <span className="z-promo__vs" aria-hidden="true"><em>Fable 5.2</em><em>vs</em><em>GPT-6 Astra</em></span>
          </a>
        </section>
        {rows.map(([h, ps, c], r) => (
          <section key={h} className="wrap z-row">
            <div className="z-row__h"><h2>{h}</h2><button onClick={() => { setCat(c); scrollTo({ top: 0, behavior: 'smooth' }); }}>View all <Chev /></button></div>
            <div className="z-grid">{ps.slice(0, 3).map((p, i) => <Card key={p.slug} p={p} i={i + r * 3} />)}</div>
          </section>))}
        <section className="wrap z-row" id="vs">
          <div className="z-row__h"><h2>Head to head</h2><button onClick={() => setCat('AI Systems')}>View all <Chev /></button></div>
          <div className="z-grid">{pairs.slice(0, 3).map((p, i) => (
            <a key={p.a + p.b} className="z-card" href="https://wojciech.io/insights/" target="_blank" rel="noopener">
              <VsPic a={p.a} b={p.b} i={i + 1} />
              <small>AI Systems · {p.min} min read</small><b>{p.a} vs {p.b}</b><span>{p.what}</span>
            </a>))}</div>
        </section>
      </> : <section className="wrap z-row">
        <div className="z-row__h"><h2>{q ? `Results for “${q}”` : cat}<small>{list.length} notes</small></h2><button onClick={() => { setCat('All'); setQ(''); setFind(false); }}>Back to all <Chev /></button></div>
        <div className="z-grid">{list.map((p, i) => <Card key={p.slug} p={p} i={i} />)}</div>
        {!list.length && <p className="z-none">No note matches. Try another word.</p>}
      </section>}
    </main>
  );
}

/* ---------- one insight, after a Ramp article: title and picture side by side, a sticky left rail, a calm column ---------- */
type Block = { t: string; x?: string; title?: string; label?: string; caption?: string; items?: string[]; do?: string[]; dont?: string[]; before?: { title: string; body: string; caption: string }; after?: { title: string; body: string; caption: string } };
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function Blk({ b }: { b: Block }) {
  switch (b.t) {
    case 'h2': return <h2 id={anchor(b.x!)}>{b.x}</h2>;
    case 'p': return <p>{md(b.x!)}</p>;
    case 'callout': return <aside className="x-callout"><small>{b.title}</small><p>{b.x}</p></aside>;
    case 'ol': return <ol className="x-steps">{b.items!.map((x) => <li key={x}><span>{md(x)}</span></li>)}</ol>;
    case 'ba': return (
      <figure className="x-ba"><figcaption>{b.label}</figcaption>
        <div><section><small>Before</small><b>{b.before!.title}</b><p>{b.before!.body}</p><em>{b.before!.caption}</em></section>
          <section className="is-after"><small>After</small><b>{b.after!.title}</b><p>{b.after!.body}</p><em>{b.after!.caption}</em></section></div></figure>);
    case 'dodont': return (
      <figure className="x-dd"><figcaption>{b.caption}</figcaption>
        <div><ul><li className="h">Do</li>{b.do!.map((x) => <li key={x}>{x}</li>)}</ul><ul className="no"><li className="h">Don’t</li>{b.dont!.map((x) => <li key={x}>{x}</li>)}</ul></div></figure>);
    case 'take': return <aside className="x-take"><small>{b.title}</small><ol>{b.items!.map((x) => <li key={x}>{x}</li>)}</ol></aside>;
    default: return null;
  }
}
const SHARE: [string, string, string][] = [
  ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=https://wojciech.io/insights/lead-scoring-that-survives-sales/', 'M5 9h3v10H5ZM6.5 4.5a1.7 1.7 0 1 1 0 3.4a1.7 1.7 0 0 1 0-3.4ZM11 9h3v1.5c.5-1 1.7-1.8 3.3-1.8c3 0 3.7 2 3.7 4.5V19h-3v-5c0-1.3-.3-2.5-1.8-2.5S14 12.6 14 14v5h-3Z'],
  ['X', 'https://x.com/intent/post?url=https://wojciech.io/insights/lead-scoring-that-survives-sales/', 'M5 4l14 16M19 4L5 20'],
];
export function InsightPage() {
  useStepSpy();
  const heads = (ART.blocks as Block[]).filter((b) => b.t === 'h2').map((b) => b.x!);
  const [on, setOn] = useState(heads[0]);
  const [prog, setProg] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const f = () => {
      const art = document.querySelector('.z-art') as HTMLElement | null; if (!art) return;
      const r = art.getBoundingClientRect(); setProg(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * .6))));
      let cur = heads[0]; for (const h of heads) { const el = document.getElementById(anchor(h)); if (el && el.getBoundingClientRect().top < innerHeight * .35) cur = h; } setOn(cur);
    };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return (
    <main className="z-pg">
      <div className="x-prog" style={{ transform: `scaleX(${prog})` }} aria-hidden="true" />
      <header className="wrap z-ahero">
        <div>
          <nav className="z-crumbs" aria-label="Breadcrumb"><a href="insights.html">Insights</a><Chev /><a href="insights.html">{ART.cat}</a></nav>
          <p className="z-upd">Updated {ART.date}</p>
          <h1>{ART.title}</h1>
          <Author />
        </div>
        <figure className="z-ahero__viz" aria-label="Sample account scores, the top one routed to sales">
          <figcaption><small>Account score</small><em>Sample data</em></figcaption>
          <ol>{([['Northwind Logistics', 86, 'Routed to sales'], ['Fernwood Studio', 71, 'Nurture'], ['Kestrel Health', 58, 'Nurture'], ['Bramble Retail', 34, 'Hold']] as [string, number, string][]).map(([n, sc, st], k) => (
            <li key={n} className={k === 0 ? 'on' : ''}><span className="z-ahero__n">{n}<small>{st}</small></span><span className="z-ahero__bar"><i style={{ width: `${sc}%` }} /></span><b>{sc}</b></li>))}</ol>
        </figure>
      </header>
      <div className="wrap z-agrid">
        <aside className="z-rail">
          <div className="z-share">{SHARE.map(([n, u, d]) => <a key={n} href={u} target="_blank" rel="noopener" aria-label={`Share on ${n}`}><svg width="17" height="17" viewBox="0 0 24 24" fill={n === 'X' ? 'none' : 'currentColor'} stroke={n === 'X' ? 'currentColor' : 'none'} strokeWidth="2" strokeLinecap="round"><path d={d} /></svg></a>)}
            <button aria-label="Copy link" onClick={() => { navigator.clipboard?.writeText('https://wojciech.io/insights/lead-scoring-that-survives-sales/'); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>{copied ? <small>Copied</small> : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>}</button></div>
          <p className="z-rail__h">In this article</p>
          <ol className="z-toc">{heads.map((h) => <li key={h}><a href={`#${anchor(h)}`} className={on === h ? 'on' : ''}>{h}</a></li>)}<li><a href="#faq">Questions</a></li></ol>
          <a className="z-railcard" href="https://cal.com/wojciech-luszczynski/30-minutes" target="_blank" rel="noopener">
            <b>Scoring ignored by sales?</b><span>Thirty minutes on your funnel. You leave with one next step.</span>
            <i>Book a call</i>
          </a>
          <form className="z-esp" onSubmit={(e) => e.preventDefault()}>
            <span className="z-esp__top"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" /><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8 3v2M12 3v2" /></svg><b>AI Espresso</b><small>1 min</small></span>
            <span className="z-esp__more">
              <span>Have a minute? One short note a week on what changed in AI for revenue teams.</span>
              <input type="email" required placeholder="you@company.com" aria-label="Email for AI Espresso" />
              <button type="submit">Grab an espresso</button>
            </span>
          </form>
        </aside>
        <article className="z-art">
          <aside className="z-tldr"><small>In short</small><ul>{ART.tldr.map((t) => <li key={t}>{t}</li>)}</ul></aside>
          {(ART.blocks as Block[]).map((b, i) => (
            b.t === 'ba' ? <Scorer key={i} before={b.before!} after={b.after!} />
            : b.t === 'take' ? <Dash key={i} title={b.title!} items={b.items!} />
            : <Fragment key={i}><Blk b={b} />{i === 10 && <Video />}{i === 13 && <Routing />}</Fragment>))}
          <h2 id="faq">Questions</h2>
          {ART.faq.map((f, i) => (
            <div key={f.q} className={`x-faq${faq === i ? ' on' : ''}`}><button type="button" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>{f.q}<i aria-hidden="true">+</i></button><div><p>{f.a}</p></div></div>))}
        </article>
      </div>
      <section className="wrap z-row">
        <div className="z-row__h"><h2>Read next</h2><a href="insights.html">All insights <Chev /></a></div>
        <div className="z-grid">{[latest[0], latest[2], playbooks[1]].map((p, i) => <Card key={p.slug} p={p} i={i + 1} />)}</div>
      </section>
    </main>
  );
}

/* ---------- About ---------- */
const TOOLKIT = ['HubSpot', 'Salesforce', 'Pipedrive', 'Apollo', 'Smartlead', 'LinkedIn', 'BigQuery', 'GA4', 'PostHog', 'Looker', 'Mixpanel', 'Tag Manager', 'Claude', 'Claude Code', 'OpenAI', 'n8n', 'Make', 'Zapier', 'Cloudflare', 'Astro', 'Supabase', 'GitHub', 'Sentry', 'Notion'];
export function AboutPage({ Mark, Quote }: { Mark: ComponentType<{ n: string }>; Quote: ComponentType }) {
  const [hot, setHot] = useState<string | null>(null);
  return (
    <main className="x-pg">
      <header className="x-ab wrap">
        <div className="x-ab__l">
          <Crumbs items={[['Home', './index.html'], ['About']]} />
          <h1 className="x-h1">Twenty years.<br /><mark>Twelve roles.</mark><br />One job.</h1>
          <p className="x-ab__lede">Find where revenue leaks, build the system that stops it, then run it. From city hall press rooms to growth at SaaS companies across five markets. In English or Polish.</p>
          <div className="x-ab__cta"><a className="btn btn--lime x-btn" href="https://cal.com/wojciech-luszczynski/30-minutes" target="_blank" rel="noopener">Book a 30-minute call<i aria-hidden="true">→</i></a><a className="btn" href="https://www.linkedin.com/in/wojciech-luszczynski" target="_blank" rel="noopener">LinkedIn<i aria-hidden="true">↗</i></a></div>
        </div>
        <figure className="x-ab__me"><img src="/revolution/h/me.webp" alt="Wojciech Luszczynski" /></figure>
      </header>
      <section className="x-facts wrap">{facts.map((f) => <div key={f.label}><b>{f.n}</b><span><em>{f.unit}</em>{f.label}</span></div>)}</section>

      <section className="wrap x-sec" id="roles">
        <div className="sec__top"><h2 className="h2">Where I <mark>worked</mark></h2><span className="x-note">Newest first</span></div>
        <div className="x-roles">{roles.map((r) => (
          <article key={r.key} className={`x-role${hot === r.key ? ' on' : ''}`} onPointerEnter={() => setHot(r.key)} onPointerLeave={() => setHot(null)} tabIndex={0} onFocus={() => setHot(r.key)} onBlur={() => setHot(null)}>
            <img src={`/revolution/h/foto/${r.key}.webp`} alt="" loading="lazy" decoding="async" />
            <span className="x-role__top"><small>{r.period}</small></span>
            <span className="x-role__tx"><b>{r.big}</b><span className="x-role__co">{r.company}<small>{r.title}</small></span><span className="x-role__line">{r.line}</span></span>
          </article>))}</div>
      </section>

      <section className="x-band x-sec">
        <div className="wrap">
          <div className="sec__top"><h2 className="h2">What I <mark>run on</mark></h2><span className="x-note">In production for clients</span></div>
          <ul className="x-kit">{TOOLKIT.map((t) => <li key={t}><Mark n={t} /><span>{t}</span></li>)}</ul>
        </div>
      </section>

      <div id="references"><Quote /></div>
      <Badges Mark={Mark} />

      <section className="wrap x-sec x-cred">
        <div><h3>Education</h3><ul>{education.map((e) => <li key={e.degree}><b>{e.degree}</b><span>{e.school}</span><em>{e.year}</em></li>)}</ul></div>
        <div><h3>Languages</h3><ul>{languages.map((l) => <li key={l.name}><b>{l.name}</b><span>{l.level}</span></li>)}</ul></div>
      </section>
    </main>
  );
}
