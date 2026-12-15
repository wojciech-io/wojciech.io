/* Library: everything built in the open, in six groups. A cover shows the thing itself: a live screen for an app,
   the first lines of the real file for a resource, the clone command for a repo. Every line comes from library.json. */
import { useState } from 'react';
import './library.css';
import LIB from './data/library.json';
import { APPS } from './showcase';
import { AppUI } from './ui';
import { Ph } from './ph';

type Fact = { label: string; value: string };
type Item = {
  slug: string; type: string; kind: string; title: string; summary: string; status?: string; body?: string; inside?: string[]; stack?: string[]; facts?: Fact[];
  preview?: { kind: string; src?: string; srcDark?: string; fileName?: string; text?: string };
  open?: { kind: string; href?: string; label: string; size?: string; command?: string };
  app?: { mark?: string };
};
const ITEMS = (LIB as unknown as { items: Item[] }).items.filter((i) => i.type !== 'insight');
const COUNTS = (LIB as unknown as { counts: Record<string, number> }).counts;
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});

/* apps drawn live by the kit, and the page that explains each one */
const KIT: Record<string, string> = { adsai: 'adsai', relora: 'relora', woody: 'woody', 'growth-analytics-b2c': 'growth' };
/* the order of the app shelf: two large, six demos, two large prototypes, three small ones */
const ORDER = ['relora', 'adsai', 'inbound-lead-review-agent', 'marketing-performance-hub', 'service-growth-analytics', 'team-task-board', 'growthhub', 'notchcue', 'growth-analytics-b2c', 'woody', 'ai-search-visibility', 'recruitify', 'apex'];
const rank = (i: Item) => { const k = ORDER.indexOf(i.slug); return k < 0 ? ORDER.length : k; };

const GROUPS: [string, (i: Item) => boolean][] = [
  ['Apps and demos', (i) => i.type === 'tool'],
  ['Workflows', (i) => ['Workflow', 'Schema'].includes(i.kind)],
  ['Prompts and skills', (i) => i.kind === 'Prompt'],
  ['Repos', (i) => i.kind === 'Repo'],
  ['Design system', (i) => i.kind === 'Design system'],
  ['Downloads', (i) => ['ZIP', 'Plugin', 'Download'].includes(i.kind)],
];

/* ---------- covers ----------
   Covers are decoration (aria-hidden). Their lines are file content, so they sit in data-t and CSS draws them:
   the translation build and screen readers leave them alone. */
const L = ({ t, c = '' }: { t: string; c?: string }) => <i className={`lb-l ${c}`} data-t={t.replace(/ — /g, ': ')} />;
const plain = (s: string) => s.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
const lines = (i: Item) => (i.preview?.text ?? '').split('\n').map((s) => s.trimEnd()).filter((s) => s.trim() && s.trim() !== '---' && !s.startsWith('[![') && !s.startsWith('```'));

function Bar({ name, meta }: { name: string; meta?: string }) {
  return <span className="lb-bar"><Ph n="file" s={14} /><L t={name} />{meta && <L t={meta} c="lb-meta" />}</span>;
}
function Markdown({ i }: { i: Item }) {
  return (
    <span className="lb-file"><Bar name={i.preview?.fileName ?? i.title} meta={i.open?.size} />
      <span className="lb-body">{lines(i).slice(0, 12).map((s, k) => {
        const h = /^(#+)\s+(.*)/.exec(s) ?? (/^\*\*\d+\..*\*\*$/.test(s) ? ['', '##', s] : null);
        if (h) return <L key={k} t={plain(h[2])} c={h[1].length === 1 ? 'lb-h1' : 'lb-h2'} />;
        const li = /^(?:[-*]|\d+\.)\s+(.*)/.exec(s);
        return <L key={k} t={plain(li ? li[1] : s)} c={li ? 'lb-li' : ''} />;
      })}</span>
    </span>);
}
function Code({ i }: { i: Item }) {
  return (
    <span className="lb-file lb-file--dark"><Bar name={i.preview?.fileName ?? i.title} meta={i.open?.size} />
      <span className="lb-body lb-mono">{lines(i).slice(0, 10).map((s, k) => {
        const m = /^(\s*)("[^"]+"|@\w+)(.*)/.exec(s);
        return m ? <span key={k} className="lb-row" style={{ paddingLeft: m[1].length * 7 }}><L t={m[2]} c="lb-key" /><L t={m[3]} /></span> : <L key={k} t={s} c={/^\s*(\/\*|\*)|^ {3}\w/.test(s) ? 'lb-dim' : ''} />;
      })}</span>
    </span>);
}
function Sheet({ i }: { i: Item }) {
  const rows = lines(i).slice(1).map((r) => r.split(',').slice(0, 4));
  return (
    <span className="lb-file"><Bar name={i.preview?.fileName ?? i.title} />
      <span className="lb-sheet">{rows.map((r, k) => <span key={k} className="lb-tr"><L t={r[0]} c="lb-id" /><L t={r[3]} /><L t={r[1]} c="lb-tagc" /></span>)}</span>
    </span>);
}
function Repo({ i }: { i: Item }) {
  const f = (l: string) => i.facts?.find((x) => x.label === l)?.value;
  const repo = (i.open?.href ?? '').replace('https://github.com/', '');
  return (
    <span className="lb-file lb-file--dark lb-repo"><span className="lb-body lb-mono">
      <span className="lb-row"><L t="$" c="lb-key" /><L t="git clone" /></span>
      <L t={repo} c="lb-url" />
      <span className="lb-facts">{[f('Code'), ...(i.stack ?? [])].filter((x, k, a): x is string => !!x && a.indexOf(x) === k).slice(0, 3).map((x) => <L key={x} t={x} />)}</span>
    </span></span>);
}
function Parts({ i }: { i: Item }) {
  return (
    <span className="lb-file"><Bar name={i.preview?.fileName ?? i.title} meta={String(i.inside?.length ?? '')} />
      <span className="lb-parts">{i.inside?.slice(0, 14).map((x) => <L key={x} t={x} />)}</span>
    </span>);
}
function Tree({ i }: { i: Item }) {
  const p = (i.inside ?? []).map((x) => x.replace(/^page-optimizer\//, '')).slice(0, 8);
  return <span className="lb-file"><Bar name={`${i.slug}.zip`} meta={i.open?.size} /><span className="lb-body lb-mono">{p.map((x) => <L key={x} t={x} c="lb-node" />)}</span></span>;
}

function Cover({ i, dark }: { i: Item; dark: boolean }) {
  const app = APPS.find((a) => a.k === KIT[i.slug]);
  if (app) return <span className="lb-ui"><AppUI app={app.k} id={app.shots[0].id} /></span>;
  const p = i.preview;
  const src = p?.kind === 'screen' ? (dark && p.srcDark ? p.srcDark : p.src) : undefined;
  if (src) return <img className="lb-shot" src={src.startsWith('/') ? src : `/revolution/h/library/${src}`} alt="" loading="lazy" decoding="async" />;
  if (i.type === 'tool') return <img className="lb-mark" src={`/revolution/h/screens/${i.app?.mark}/${i.app?.mark}-icon.webp`} alt="" loading="lazy" />;
  if (i.kind === 'Repo') return <Repo i={i} />;
  if (p?.fileName?.endsWith('.csv')) return <Sheet i={i} />;
  if (p?.fileName === 'components/') return <Parts i={i} />;
  if (i.slug === 'page-optimizer') return <Tree i={i} />;
  if (/\.(json|css)$/.test(p?.fileName ?? '')) return <Code i={i} />;
  return <Markdown i={i} />;
}

/* a prompt is copied here, in full, not opened as a raw file */
function Copy({ i }: { i: Item }) {
  const [done, setDone] = useState(false);
  const go = () => navigator.clipboard?.writeText(i.body!).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => window.open(i.open?.href, '_blank', 'noopener'));
  return <button type="button" className={`lb-go${done ? ' is-done' : ''}`} onClick={go} aria-live="polite"><Ph n={done ? 'check' : 'copy'} s={16} />{done ? 'Copied' : i.open?.label}</button>;
}
function Card({ i, dark, cls }: { i: Item; dark: boolean; cls: string }) {
  const page = i.open?.kind === 'none' && KIT[i.slug] ? `/revolution/app.html?app=${KIT[i.slug]}` : undefined;
  const href = i.open?.kind === 'none' ? page : i.open?.href;
  const cover = <Cover i={i} dark={dark} />;
  return (
    <article className={`lb-card ${cls}`}>
      {href ? <a className="lb-pic" href={href} {...ext(href)} tabIndex={-1} aria-hidden="true">{cover}</a> : <span className="lb-pic" aria-hidden="true">{cover}</span>}
      <h3>{i.title}</h3>
      <p>{i.summary}</p>
      <div className="lb-foot">
        {i.open?.kind === 'copy' && i.body ? <Copy i={i} />
          : href ? <a className="lb-go" href={href} {...ext(href)}>{page ? 'How it works' : i.open?.label}<Ph n={/^https?:/.test(href) ? 'arrow-up-right' : 'arrow-right'} s={16} /></a>
          : <span className="lb-off">{i.open?.label}</span>}
        <small>{i.kind}</small>
      </div>
    </article>);
}

/* columns by count, so no shelf ends with a hole */
const cols = (n: number) => (n % 3 === 0 ? 3 : n % 4 === 0 && n > 4 ? 4 : 2);
const span = (g: string, n: number, k: number) => (g === 'Apps and demos' ? ([0, 1, 8, 9].includes(k) ? 'c2' : 'c3') : `c${cols(n)}`);

export function LibraryPage({ theme }: { theme: string }) {
  const [sh, setSh] = useState(-1);
  const all = [...ITEMS].sort((a, b) => rank(a) - rank(b));
  const seen = new Set<string>();
  const shown = GROUPS.map(([t, f], k) => {
    if (sh >= 0 && sh !== k) return null;
    const list = all.filter(f).filter((i) => sh >= 0 || !seen.has(i.slug));
    list.forEach((i) => seen.add(i.slug));
    return [t, list] as const;
  }).filter((x) => x !== null);
  return (
    <main className="y-pg lb-pg">
      <header className="y-band">
        <div className="wrap">
          <p className="y-kick">Library</p>
          <h1>Free tools, files and demos</h1>
          <p className="y-lede">Everything I built in the open: {COUNTS.tool} apps and demos, {COUNTS.resource} repos, prompts and workflows. Use them, copy them, take them apart. {COUNTS.insight} written notes live in <a href="insights.html">Insights</a>.</p>
          <div className="y-chips" role="group" aria-label="Library">{[['All', () => true] as [string, (i: Item) => boolean], ...GROUPS].map(([t, f], k) => <button key={t} type="button" aria-pressed={k - 1 === sh} className={k - 1 === sh ? 'on' : ''} onClick={() => setSh(k - 1)}>{t}<small>{all.filter(f).length}</small></button>)}</div>
        </div>
      </header>
      {shown.map(([t, list]) => (
        <section key={t} className="wrap lb-group">
          <h2>{t}</h2>
          <div className="lb-grid">{list.map((i, k) => <Card key={i.slug} i={i} dark={theme === 'dark'} cls={span(t, list.length, k)} />)}</div>
        </section>
      ))}
    </main>
  );
}
