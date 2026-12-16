/* Library: everything built in the open, in six groups. An app is a picture of its live screen; a file or a repo is one
   row with an icon, its text and one action. Every line comes from library.json. */
import { useState } from 'react';
import './library.css';
import { library } from './data/library';
import { APPS } from './showcase';
import { AppCover, AppSprite } from './apps';
import { Ph, type PhName } from './ph';

type Item = {
  slug: string; type: string; kind: string; title: string; summary: string; body?: string;
  preview?: { kind: string; src?: string; srcDark?: string };
  open?: { kind: string; href?: string; label: string; size?: string; command?: string };
  app?: { mark?: string };
};
const items = () => (library().items as Item[]).filter((i) => i.type !== 'insight');
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});

/* apps whose cover is the window from the Home, and the page that explains each one */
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

/* what a file or repo is about, as a small line icon */
const ICON: Record<string, PhName> = {
  'prompt-crm-write-evaluator': 'scales', 'form-to-crm-handoff-audit': 'list-checks', 'review-gate-for-ai-crm-writes': 'shield-check',
  'ai-search-visibility-test-set': 'list-magnifying-glass', 'write-proposal-schema': 'brackets-curly',
  'gtm-skill-prospect-research': 'binoculars', 'gtm-skill-cold-email-drafting': 'envelope-simple', 'gtm-skill-followup-sequence': 'paper-plane-tilt',
  'gtm-skill-executive-dossier': 'identification-card', 'gtm-skill-anti-sales-filter': 'funnel',
  'repo-operator-cmo': 'megaphone', 'repo-wojciech-app': 'squares-four', 'repo-akademia-ai': 'graduation-cap', 'repo-relora': 'address-book',
  'repo-brain24': 'broadcast', 'repo-dzialka-plus': 'map-trifold', 'repo-camper-rental': 'van', 'repo-gtm-agent-repo': 'package',
  'design-md': 'book-open', 'wojciech-tokens': 'palette', 'wojciech-ui': 'puzzle-piece',
  'security-headers-checker': 'lock-key', 'claude-md-starter': 'file-text', 'page-optimizer': 'gauge',
};

/* an app cover: its window from the Home, else its screenshot, else its mark */
function Cover({ i, dark }: { i: Item; dark: boolean }) {
  const app = APPS.find((a) => a.k === KIT[i.slug]);
  if (app) return <AppCover k={app.k} />;
  const p = i.preview;
  const src = p?.kind === 'screen' ? (dark && p.srcDark ? p.srcDark : p.src) : undefined;
  if (src) return <img className="lb-shot" src={src.startsWith('/') ? src : `/revolution/h/library/${src}`} alt="" loading="lazy" decoding="async" />;
  return <img className="lb-mark" src={`/revolution/h/screens/${i.app?.mark}/${i.app?.mark}-icon.webp`} alt="" loading="lazy" />;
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
        {href ? <a className="lb-go" href={href} {...ext(href)}>{page ? 'How it works' : i.open?.label}<Ph n={/^https?:/.test(href) ? 'arrow-up-right' : 'arrow-right'} s={16} /></a>
          : <span className="lb-off">{i.open?.label}</span>}
        <small>{i.kind}</small>
      </div>
    </article>);
}

/* a file or a repo: one row, the whole text and one action */
function Row({ i }: { i: Item }) {
  const href = i.open?.href;
  const web = /^https:\/\/github/.test(href ?? '');
  return (
    <li className="lb-row">
      <span className="lb-ic"><Ph n={ICON[i.slug] ?? 'file'} s={20} /></span>
      <div><h3>{i.title}</h3><p>{i.summary}</p></div>
      {i.open?.kind === 'copy' && i.body ? <Copy i={i} />
        : <a className="lb-go" href={href} {...ext(href)}>{i.open?.label}<Ph n={i.open?.kind === 'download' ? 'download-simple' : web ? 'arrow-up-right' : 'arrow-right'} s={16} /></a>}
    </li>);
}

/* the app shelf: the first two and the two prototypes are large */
const span = (k: number) => ([0, 1, 8, 9].includes(k) ? 'c2' : 'c3');

export function LibraryPage({ theme }: { theme: string }) {
  const [sh, setSh] = useState(-1);
  const n = library().counts;
  const all = items().sort((a, b) => rank(a) - rank(b));
  const seen = new Set<string>();
  const shown = GROUPS.map(([t, f], k) => {
    if (sh >= 0 && sh !== k) return null;
    const list = all.filter(f).filter((i) => sh >= 0 || !seen.has(i.slug));
    list.forEach((i) => seen.add(i.slug));
    return [t, list] as const;
  }).filter((x) => x !== null);
  return (
    <main className="y-pg lb-pg">
      <AppSprite />
      <header className="y-band">
        <div className="wrap">
          <p className="y-kick">Library</p>
          <h1>Free tools, files and demos</h1>
          <p className="y-lede">Everything I built in the open: {n.tool} apps and demos, {n.resource} repos, prompts and workflows. Use them, copy them, take them apart. {n.insight} written notes live in <a href="insights.html">Insights</a>.</p>
          <div className="y-chips" role="group" aria-label="Library">{[['All', () => true] as [string, (i: Item) => boolean], ...GROUPS].map(([t, f], k) => <button key={t} type="button" aria-pressed={k - 1 === sh} className={k - 1 === sh ? 'on' : ''} onClick={() => setSh(k - 1)}>{t}<small>{all.filter(f).length}</small></button>)}</div>
        </div>
      </header>
      {shown.map(([t, list]) => t === 'Apps and demos' ? (
        <section key={t} className="wrap lb-group">
          <h2>{t}</h2>
          <div className="lb-grid">{list.map((i, k) => <Card key={i.slug} i={i} dark={theme === 'dark'} cls={span(k)} />)}</div>
        </section>
      ) : (
        <section key={t} className="wrap lb-group lb-group--list">
          <h2>{t}</h2>
          <ul className="lb-list">{list.map((i) => <Row key={i.slug} i={i} />)}</ul>
        </section>
      ))}
    </main>
  );
}
