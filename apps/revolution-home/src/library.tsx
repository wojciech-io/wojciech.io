/* Library: everything built in the open. Apps are windows. The rest is a list, one row per file or repo, and a reader
   beside it that shows the real file at a size you can read. On a phone the reader opens under its row. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './library.css';
import docCss from './library-doc.css?inline';
import { ICONS } from './icons';
import { library } from './data/library';
import { APPS } from './showcase';
import { AppCover, AppSprite } from './apps';
import { Ph } from './ph';

type Fact = { label: string; value: string };
type Item = {
  slug: string; type: string; kind: string; title: string; line: string; summary: string; status?: string; body?: string; inside?: string[]; stack?: string[]; facts?: Fact[];
  preview?: { kind: string; src?: string; srcDark?: string; fileName?: string; text?: string };
  open?: { kind: string; href?: string; label: string; size?: string; command?: string };
  app?: { mark?: string };
};
const items = () => (library().items as Item[]).filter((i) => i.type !== 'insight');
const ext = (h?: string) => (h && /^https?:/.test(h) ? { target: '_blank', rel: 'noopener' } : {});

/* apps whose cover is the window from the Home, and the page that explains each one */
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
  ['Repos', (i) => i.kind === 'Repo'],
  ['Design system', (i) => i.kind === 'Design system'],
  ['Downloads', (i) => ['ZIP', 'Plugin'].includes(i.kind)],
];

/* ---------- apps ---------- */
function Cover({ i, dark }: { i: Item; dark: boolean }) {
  const app = APPS.find((a) => a.k === KIT[i.slug]);
  if (app) return <AppCover k={app.k} />;
  const p = i.preview;
  const src = p?.kind === 'screen' ? (dark && p.srcDark ? p.srcDark : p.src) : undefined;
  if (src) return <img className="lb-shot" src={src.startsWith('/') ? src : `/revolution/h/library/${src}`} alt="" loading="lazy" decoding="async" />;
  return <img className="lb-mark" src={`/revolution/h/screens/${i.app?.mark}/${i.app?.mark}-icon.webp`} alt="" loading="lazy" />;
}
function AppCard({ i, dark }: { i: Item; dark: boolean }) {
  const page = i.open?.kind === 'none' && KIT[i.slug] ? `/revolution/app.html?app=${KIT[i.slug]}` : undefined;
  const href = i.open?.kind === 'none' ? page : i.open?.href;
  return (
    <article className={`lb-card${LARGE.includes(i.slug) ? ' lb-card--l' : ''}`}>
      <span className="lb-pic" aria-hidden="true"><Cover i={i} dark={dark} /></span>
      <div className="lb-say">
        <h3>{i.title}</h3>
        <p>{i.line}</p>
        <div className="lb-foot">
          {href ? <a href={href} {...ext(href)}>{page ? 'How it works' : i.open?.label}<Ph n={/^https?:/.test(href) ? 'arrow-up-right' : 'arrow-right'} s={15} /></a> : <span>{i.open?.label}</span>}
          <small>{i.kind}</small>
        </div>
      </div>
    </article>);
}

/* ---------- the reader ----------
   A file is content in its own language, not a text of the page. It lives in a shadow root, so the translation build
   leaves it alone and people can still read, select and copy it. */
const inline = (s: string): ReactNode[] => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((x, k) => (x.startsWith('**') ? <b key={k}>{x.slice(2, -2)}</b> : x.startsWith('`') && x.length > 1 ? <code key={k}>{x.slice(1, -1)}</code> : x));
function Markdown({ t }: { t: string }) {
  const out: ReactNode[] = [];
  let para: string[] = [], list: string[] = [], code: string[] | null = null;
  const flush = () => {
    if (para.length) out.push(<p key={out.length}>{inline(para.join(' '))}</p>);
    if (list.length) out.push(<ul key={out.length}>{list.map((x, k) => <li key={k}>{inline(x)}</li>)}</ul>);
    para = []; list = [];
  };
  for (const raw of t.split('\n')) {
    const s = raw.trimEnd();
    if (s.startsWith('```')) { if (code) { out.push(<pre key={out.length}>{code.join('\n')}</pre>); code = null; } else { flush(); code = []; } continue; }
    if (code) { code.push(s); continue; }
    const h = /^(#+)\s+(.*)/.exec(s), li = /^\s*(?:[-*]|\d+\.)\s+(.*)/.exec(s);
    if (!s.trim() || s === '---') flush();
    else if (s.startsWith('[![')) continue;
    else if (h) { flush(); const H = h[1].length === 1 ? 'h1' : 'h2'; out.push(<H key={out.length}>{inline(h[2])}</H>); }
    else if (li) { if (para.length) flush(); list.push(li[1]); }
    else if (list.length && /^\s/.test(raw)) list[list.length - 1] += ` ${s.trim()}`;
    else { if (list.length || /^[A-Z][\w ]{1,20}:\s/.test(s)) flush(); para.push(s); } // "Input: …" starts a line of its own
  }
  if (code?.length) out.push(<pre key={out.length}>{code.join('\n')}</pre>);
  flush();
  return <div className="md">{out}</div>;
}
/* keys stand out, the values stay quiet */
const Code = ({ t }: { t: string }) => <pre className="code">{t.split('\n').map((s, k) => { const m = /^(\s*)("[^"]+"(?=\s*:)|@\w+)(.*)/.exec(s); return <span key={k}>{m ? <>{m[1]}<b>{m[2]}</b>{m[3]}</> : s}{'\n'}</span>; })}</pre>;
const Sheet = ({ t }: { t: string }) => <ol className="sheet">{t.split('\n').slice(1).map((r) => r.split(',')).filter((r) => r[4]).map((r) => <li key={r[0]}><i>{r[0]}</i><span>{r[4]}</span><small>{r[1]}</small></li>)}</ol>;
const Names = ({ l }: { l: string[] }) => <ul className="names">{l.map((x) => <li key={x}>{x}</li>)}</ul>;

/* the saved first lines stop at 150 characters, in the middle of a word: say so. A heading with nothing under it goes */
const cut = (t = '') => t.split('\n').map((s) => (s.length >= 148 && !/[.…:|)]$/.test(s) ? `${s.replace(/[\s.,;]+\S*$/, '')}…` : s)).join('\n').replace(/\n#+ [^\n]*\s*$/, '');
function File({ i }: { i: Item }) {
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => { if (el) setRoot(el.shadowRoot ?? el.attachShadow({ mode: 'open' })); }, []);
  const name = i.preview?.fileName ?? i.title, t = i.body ?? cut(i.preview?.text);
  const body = name.endsWith('.csv') ? <Sheet t={t} /> : name === 'components/' ? <Names l={i.inside ?? []} /> : i.slug === 'page-optimizer' ? <Names l={(i.inside ?? []).map((x) => x.replace(/^page-optimizer\//, ''))} /> : /\.(json|css)$/.test(name) ? <Code t={t} /> : <Markdown t={t} />;
  return <div className="lb-doc" ref={ref} lang="en" dir="ltr">{root && createPortal(<><style>{docCss}</style><div className="bar"><b>{i.slug === 'page-optimizer' ? 'page-optimizer.zip' : name}</b>{i.open?.size && <span>{i.open.size}</span>}</div><div className="doc" tabIndex={0}>{body}</div></>, root)}</div>;
}

/* copies text; if the browser refuses, the file opens instead */
function useCopy(text = '', href?: string) {
  const [done, setDone] = useState(false);
  const go = () => navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => href && window.open(href, '_blank', 'noopener'));
  return [done, go] as const;
}
const isCopy = (i: Item) => i.open?.kind === 'copy' && !!i.body;
const actionIcon = (i: Item) => (i.open?.kind === 'download' ? <Gl n="download" s={18} /> : <Ph n={/^https?:/.test(i.open?.href ?? '') ? 'arrow-up-right' : 'arrow-right'} s={16} />);
/* the one action of an item: `full` is the button in the reader, without it the small one at the end of the row */
function Act({ i, full }: { i: Item; full?: boolean }) {
  const [done, go] = useCopy(i.body, i.open?.href);
  const cls = full ? 'lb-go' : 'lb-act', label = i.open?.label, hint = full ? {} : { 'aria-label': label, 'aria-describedby': `lb-${i.slug}` };
  if (isCopy(i)) return <button type="button" className={`${cls}${done ? ' is-done' : ''}`} onClick={go} aria-live="polite" {...hint}>{full && <span>{done ? 'Copied' : label}</span>}<Ph n={done ? 'check' : 'copy'} s={16} /></button>;
  return <a className={cls} href={i.open?.href} {...ext(i.open?.href)} {...hint}>{full && <span>{label}</span>}{actionIcon(i)}</a>;
}
function Command({ c }: { c: string }) {
  const [done, go] = useCopy(c);
  return <button type="button" className={`lb-cmd${done ? ' is-done' : ''}`} onClick={go} aria-label={done ? 'Copied' : 'Copy the command'}><i data-t={c} /><Ph n={done ? 'check' : 'copy'} s={16} /></button>;
}

/* ---------- rows ---------- */
/* Phosphor Icons, regular, MIT: the family of the menu */
const GLYPH = {
  flow: 'M245.66,74.34l-32-32a8,8,0,0,0-11.32,11.32L220.69,72H208c-49.33,0-61.05,28.12-71.38,52.92-9.38,22.51-16.92,40.59-49.48,42.84a40,40,0,1,0,.1,16c43.26-2.65,54.34-29.15,64.14-52.69C161.41,107,169.33,88,208,88h12.69l-18.35,18.34a8,8,0,0,0,11.32,11.32l32-32A8,8,0,0,0,245.66,74.34ZM48,200a24,24,0,1,1,24-24A24,24,0,0,1,48,200Z',
  terminal: 'M117.31,134l-72,64a8,8,0,1,1-10.63-12L100,128,34.69,70A8,8,0,1,1,45.32,58l72,64a8,8,0,0,1,0,12ZM216,184H120a8,8,0,0,0,0,16h96a8,8,0,0,0,0-16Z',
  download: 'M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z',
  list: 'M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z',
  stack: 'M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z',
};
type Gn = keyof typeof GLYPH;
const Gl = ({ n, s = 20 }: { n: Gn; s?: number }) => <svg viewBox="0 0 256 256" width={s} height={s} fill="currentColor" aria-hidden="true"><path d={GLYPH[n]} /></svg>;
const KIND: Record<string, Gn> = { Workflow: 'flow', Schema: 'list', Prompt: 'terminal', 'Design system': 'stack', ZIP: 'download', Plugin: 'download' };
/* a repo shows what it is built with, or the GitHub mark */
function RowIcon({ i }: { i: Item }) {
  const brand = i.kind === 'Repo' ? [...(i.stack ?? []), 'GitHub'].find((x) => x in ICONS) : undefined;
  return <i className="lb-ic" aria-hidden="true">{brand ? <span dangerouslySetInnerHTML={{ __html: ICONS[brand as keyof typeof ICONS] }} /> : <Gl n={KIND[i.kind] ?? 'list'} />}</i>;
}
/* what the group's name does not say: the language of a repo, the weight of a file */
const meta = (i: Item) => {
  if (i.kind === 'Repo') return i.facts?.find((f) => f.label === 'Code')?.value ?? 'Plugin';
  if (i.kind === 'Design system') return i.preview?.fileName?.endsWith('.md') ? 'Markdown' : i.preview?.fileName?.endsWith('.css') ? 'CSS' : 'Astro';
  return i.kind === 'Workflow' ? i.kind : i.open?.size ?? i.kind;
};
const narrow = () => matchMedia('(max-width: 899px)').matches;

function Row({ i, lit, first, on }: { i: Item; lit: boolean; first: boolean; on: ReturnType<typeof usePick>[1] }) {
  const open = lit || first;
  return (
    <li className={lit ? 'is-lit' : first ? 'is-first' : undefined}>
      <div className="lb-row" {...on.row(i.slug)}>
        <button type="button" className="lb-pick" aria-expanded={lit} aria-controls={`lr-${i.slug}`} {...on.pick(i.slug)}>
          <RowIcon i={i} />
          <span className="lb-name"><b id={`lb-${i.slug}`}>{i.title}</b><span>{i.line}</span></span>
        </button>
        <small>{meta(i)}</small>
        <Act i={i} />
      </div>
      <div className="lb-side" id={`lr-${i.slug}`}>
        <div className="lb-reader" role="group" aria-labelledby={`lb-${i.slug}`}>
          <p>{i.summary}</p>
          {open ? <File i={i} /> : <div className="lb-doc" />}
          <div className="lb-do">{i.open?.command && <Command c={i.open.command} />}<Act i={i} full />{isCopy(i) && <a className="lb-act" href={i.open?.href} {...ext(i.open?.href)} aria-label="Open it in a new tab"><Ph n="arrow-up-right" s={16} /></a>}</div>
        </div>
      </div>
    </li>);
}
/* The pointer, the keyboard or a tap picks a row and it stays picked. The mouse waits a moment, so crossing other rows
   on the way to the reader does not change it. On a phone only a tap opens a row, and a second tap closes it. */
function usePick() {
  const [at, set] = useState<string | null>(null);
  const timer = useRef(0);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const on = {
    row: (s: string) => ({
      onPointerEnter: (e: { pointerType: string }) => { if (e.pointerType !== 'mouse' || narrow()) return; stop(); timer.current = window.setTimeout(() => set(s), 110); },
      onPointerLeave: stop,
    }),
    pick: (s: string) => ({
      onFocus: () => { if (!narrow()) { stop(); set(s); } },
      onClick: () => { stop(); set((v) => (narrow() && v === s ? null : s)); },
    }),
  };
  return [at, on, set] as const;
}

export function LibraryPage({ theme }: { theme: string }) {
  const [sh, setSh] = useState(-1);
  const [at, on, set] = usePick();
  const n = library().counts;
  const all = items().sort((a, b) => rank(a) - rank(b));
  const shown = GROUPS.map(([t, f], k) => [t, sh < 0 || sh === k ? all.filter(f) : []] as const).filter(([, l]) => l.length);
  const apps = shown.find(([t]) => t === GROUPS[0][0])?.[1];
  const files = shown.filter(([t]) => t !== GROUPS[0][0]);
  const first = at === null ? files[0]?.[1][0]?.slug : undefined;
  return (
    <main className="y-pg lb-pg">
      <AppSprite />
      <header className="y-band">
        <div className="wrap">
          <p className="y-kick">Library</p>
          <h1>Free tools, files and demos</h1>
          <p className="y-lede">Everything I built in the open: {n.tool} apps and demos, {n.resource} repos, prompts and workflows. Use them, copy them, take them apart. {n.insight} written notes live in <a href="insights.html">Insights</a>.</p>
          <div className="y-chips" role="group" aria-label="Library">{[['All', () => true] as [string, (i: Item) => boolean], ...GROUPS].map(([t, f], k) => <button key={t} type="button" aria-pressed={k - 1 === sh} className={k - 1 === sh ? 'on' : ''} onClick={() => { setSh(k - 1); set(null); }}>{t}<small>{all.filter(f).length}</small></button>)}</div>
        </div>
      </header>
      {apps && (
        <section className="wrap lb-apps">
          <div className="lb-top"><h2>Apps and demos</h2><p>Demos run on made-up data.</p></div>
          <div className="lb-grid">{apps.map((i) => <AppCard key={i.slug} i={i} dark={theme === 'dark'} />)}</div>
        </section>
      )}
      {files.length > 0 && (
        <section className="wrap lb-files">
          <div className="lb-top"><h2>Repos, prompts and files</h2></div>
          <div className="lb-shelf">
            {files.map(([t, list]) => (
              <div key={t} className="lb-group">
                <h3>{t}</h3>
                <ul>{list.map((i) => <Row key={i.slug} i={i} lit={i.slug === at} first={i.slug === first} on={on} />)}</ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
