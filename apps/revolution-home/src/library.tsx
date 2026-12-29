/* Library: everything built in the open. Apps are drawings, the same as on the Home. Workflows show a part of the file they
   give (file-pics.tsx), and prompts, repos and downloads are tiles with one action each. */
import { FileDrawer } from './page-pics';
import { useState, type CSSProperties } from 'react';
import './library.css';
import { library } from './data/library';
import { APPS } from './showcase';
import { AppCover } from './app-cards';
import { FilePic } from './file-pics';
import { FILE_PICS } from './data/file-pics';
import { LIBRARY_SCENES } from './data/next-pictures';
import { Ph, type PhName } from './ph';
import { packHref } from './i18n';

type Item = {
  slug: string; type: string; kind: string; title: string; line: string; body?: string;
  open?: { kind: string; href?: string; label: string };
  app?: { mark?: string };
};
const items = () => (library().items as Item[]).filter((i) => i.type !== 'insight');
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});

/* apps with an interface on the site: the page that shows each one */
const KIT: Record<string, string> = { adsai: 'adsai', relora: 'relora', woody: 'woody', 'growth-analytics-b2c': 'growth' };
/* the order of the app shelf: two large, nine demos and products, two large prototypes */
const ORDER = ['relora', 'adsai', 'inbound-lead-review-agent', 'marketing-performance-hub', 'service-growth-analytics', 'team-task-board', 'ai-search-visibility', 'growthhub', 'notchcue', 'recruitify', 'apex', 'growth-analytics-b2c', 'woody'];
const LARGE = ['relora', 'adsai', 'growth-analytics-b2c', 'woody'];
const rank = (i: Item) => { const k = ORDER.indexOf(i.slug); return k < 0 ? ORDER.length : k; };

/* an app that is also a download (NotchCue) stands with the apps only */
const GROUPS: [string, (i: Item) => boolean][] = [
  ['Apps and demos', (i) => i.type === 'tool'],
  ['Workflows', (i) => ['Workflow', 'Schema'].includes(i.kind)],
  ['Prompts and skills', (i) => i.kind === 'Prompt'],
  ['Repos and downloads', (i) => ['Repo', 'ZIP', 'Plugin'].includes(i.kind)],
];

/* ---------- apps ---------- */
const Pic = ({ i }: { i: Item }) => {
  const k = LIBRARY_SCENES[i.slug];
  return k ? <AppCover k={k} /> : <span className="lb-mk"><img src={`/revolution/h/screen/${i.app?.mark}-mark.svg`} alt="" loading="lazy" /></span>;
};
/** Apps with a page of their own on the site; the card's button opens the demo or the download, the name opens the page. */
const PAGE: Record<string, string> = { growthhub: '/apps/weft/', notchcue: '/apps/notchcue/' };
function AppCard({ i }: { i: Item }) {
  const page = i.open?.kind === 'none' && KIT[i.slug] ? `/revolution/app.html?app=${APPS.find((a) => a.k === KIT[i.slug])?.q ?? KIT[i.slug]}` : undefined;
  const href = i.open?.kind === 'none' ? page : i.open?.href;
  return (
    <article className={`lb-card${LARGE.includes(i.slug) ? ' lb-card--l' : ''}`}>
      <Pic i={i} />
      <div className="lb-say">
        <h3>{PAGE[i.slug] ? <a href={PAGE[i.slug]}>{i.title}</a> : i.title}</h3>
        <p>{i.line}</p>
        <div className="lb-foot">
          {href ? <a href={href} {...ext(href)}>{page ? 'How it works' : i.open?.label}{/^https?:/.test(href) && <Ph n="arrow-up-right" s={15} />}</a> : <span>{i.open?.label}</span>}
          <small>{i.kind}</small>
        </div>
      </div>
    </article>);
}

/* ---------- files ---------- */
/* copies text; if the browser refuses, the file opens instead */
function useCopy(text = '', href?: string) {
  const [done, setDone] = useState(false);
  const go = () => navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => href && window.open(href, '_blank', 'noopener'));
  return [done, go] as const;
}
const isCopy = (i: Item) => i.open?.kind === 'copy' && !!i.body;
const actionIcon = (i: Item) => (i.open?.kind === 'download' ? <Ph n="download-simple" s={18} /> : <Ph n={/^https?:/.test(i.open?.href ?? '') ? 'arrow-up-right' : 'arrow-right'} s={16} />);
/* the one action of an item. A link covers its tile; a copy says so for a moment */
function Act({ i }: { i: Item }) {
  const [done, go] = useCopy(i.body, i.open?.href);
  const label = i.open?.label, by = `lb-${i.slug}`;
  if (isCopy(i)) return <button type="button" className={`lb-act${done ? ' is-done' : ''}`} onClick={go} aria-label={done ? 'Copied' : label} aria-describedby={by}><Ph n={done ? 'check' : 'copy'} s={18} /></button>;
  return <a className="lb-act" href={i.open?.href} {...ext(i.open?.href)} aria-label={label} aria-describedby={by}>{actionIcon(i)}</a>;
}

/* one small line icon per item: what it is about, not which kind of file it is */
const ICON: Record<string, PhName> = {
  'prompt-crm-write-evaluator': 'scales', 'form-to-crm-handoff-audit': 'list-checks', 'review-gate-for-ai-crm-writes': 'shield-check',
  'ai-search-visibility-test-set': 'list-magnifying-glass', 'write-proposal-schema': 'brackets-curly',
  'gtm-skill-prospect-research': 'binoculars', 'gtm-skill-cold-email-drafting': 'envelope-simple', 'gtm-skill-followup-sequence': 'paper-plane-tilt',
  'gtm-skill-executive-dossier': 'identification-card', 'gtm-skill-anti-sales-filter': 'funnel',
  'repo-operator-cmo': 'megaphone', 'repo-akademia-ai': 'graduation-cap', 'repo-relora': 'address-book',
  'repo-brain24': 'broadcast', 'repo-dzialka-plus': 'map-trifold', 'repo-camper-rental': 'van', 'repo-gtm-agent-repo': 'package',
  'claude-md-starter': 'file-text', 'page-optimizer': 'gauge',
};
const Tile = ({ i }: { i: Item }) => (
  <li>
    <i className="ky lb-ic" aria-hidden="true"><Ph n={ICON[i.slug] ?? 'file'} s={20} /></i>
    <p><b id={`lb-${i.slug}`}>{i.title}</b><span>{i.line}</span></p>
    <Act i={i} />
  </li>);
const Pictured = ({ i }: { i: Item }) => (
  <li>
    <FilePic k={i.slug} />
    <h3><a href={i.open?.href} {...ext(i.open?.href)}>{i.title}</a></h3>
    <p>{i.line}</p>
  </li>);

export function LibraryPage() {
  const [sh, setSh] = useState(-1);
  const n = library().counts;
  const all = items().sort((a, b) => rank(a) - rank(b) || Number(a.kind === 'ZIP') - Number(b.kind === 'ZIP'));
  const shown = GROUPS.map(([t, f], k) => [t, sh < 0 || sh === k ? all.filter(f) : []] as const).filter(([, l]) => l.length);
  const apps = shown.find(([t]) => t === GROUPS[0][0])?.[1];
  const files = shown.filter(([t]) => t !== GROUPS[0][0]);
  return (
    <main id="main" className="y-pg lb-pg">
      <header className="y-band y-band--files">
        <div className="wrap">
          <div className="lb-hd">
          <p className="y-kick">Library</p>
          <h1>Free tools, files and demos</h1>
          <p className="y-lede">Everything I built in the open: {n.tool} apps and demos, {n.resource} repos, prompts and workflows. Use them, copy them, take them apart. {n.insight} written notes live in <a href="insights.html">Insights</a>.</p>
          <div className="y-chips" role="group" aria-label="Library">{[['All', () => true] as [string, (i: Item) => boolean], ...GROUPS].map(([t, f], k) => <button key={t} type="button" aria-pressed={k - 1 === sh} className={k - 1 === sh ? 'on' : ''} onClick={() => setSh(k - 1)}>{t}<small>{all.filter(f).length}</small></button>)}</div>
          </div>
          <FileDrawer />
        </div>
      </header>
      {apps && (
        <section className="wrap lb-apps">
          <div className="lb-top"><h2>Apps and demos</h2><p>Demos run on sample data.</p></div>
          <div className="lb-grid">{apps.map((i) => <AppCard key={i.slug} i={i} />)}</div>
        </section>
      )}
      {files.length > 0 && (
        <section className="wrap lb-files">
          <div className="lb-top"><h2>Repos, prompts and files</h2></div>
          {files.map(([t, list]) => (
            <div key={t} className="lb-group">
              <h3>{t}</h3>
              {list.every((i) => FILE_PICS[i.slug])
                ? <ul className="dw-row is-4" style={{ '--n': 4 } as CSSProperties}>{list.map((i) => <Pictured key={i.slug} i={i} />)}</ul>
                : <ul className="lb-tiles">{list.map((i) => <Tile key={i.slug} i={i} />)}</ul>}
              {/* the five skills from the old public repo live on in a free folder */}
              {list.some((i) => i.slug.startsWith('gtm-skill-')) && <div className="lb-newer"><span>A newer version of the GTM skills is in the free GTM agent folder.</span><a href={packHref('gtm-agent')}>See the folder</a></div>}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
