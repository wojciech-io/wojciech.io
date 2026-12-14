import './tokens.css';
import './app.css';
import { mount } from './boot';
import { LangPick, LangRow } from './lang';
import { useId, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as RPE } from 'react';
import { roles, references } from './data/about';
import { lazy, Suspense, Component, type ReactNode as RN } from 'react';
const Arch3D = (() => null) as unknown as React.FC; /* the 3D arch stays in the workshop */
import { InsightsPage, InsightPage, AboutPage } from './pages';
import { Badges, Pipeline } from './showcase';
import { Apps } from './apps';
import { LibraryPage, CasesPage, StackPage, AppPage } from './pages2';
import { ContactPage } from './contact';
import { LensPage, NotePage, NewsletterPage, LegalPage, NotFound } from './pages3';
class Safe extends Component<{ children: RN }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? null : this.props.children; } }
import { ICONS } from './icons.js';

const PROMPT = '/revolution/contact.html';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* brand colours of the marks; black ones follow the page ink, dim ones get a brighter twin on dark */
const ON_DARK: Record<string, string> = { LinkedIn: '#3B9BFF', Meta: '#3D8BFF', Slack: '#FF4D86', Pipedrive: '#22D36B', Make: '#B45CFF', Sentry: '#B794F6', 'Tag Manager': '#4C93FF' };
const BRAND: Record<string, string> = { X: 'var(--ink)', Substack: '#FF6719', Claude: '#D97757', OpenAI: 'var(--ink)', Gemini: '#6E56F8', Perplexity: '#1FB8CD', ElevenLabs: 'var(--ink)', n8n: '#EA4B71', Make: '#6D00CC', Zapier: '#FF4F00', HubSpot: '#FF5C35', Salesforce: '#00A1E0', Pipedrive: '#017737', Smartlead: '#6C4CF1', Lemlist: '#316BFF', Apollo: 'var(--ink)', LinkedIn: '#0A66C2', 'Google Ads': '#4285F4', Meta: '#0866FF', Slack: '#4A154B', Notion: 'var(--ink)', BigQuery: '#4386FA', PostHog: '#F54E00', GA4: '#E37400', Mixpanel: '#7856FF', Looker: '#4285F4', Semrush: '#FF642D', 'Tag Manager': '#246FDB', Cloudflare: '#F38020', Workers: '#F38020', AWS: '#FF9900', GitHub: 'var(--ink)', Actions: '#2088FF', Astro: '#BC52EE', Supabase: '#3FCF8E', Sentry: '#7B52AB' };
Object.assign(ICONS, {
  X: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3Z"/></svg>',
  Substack: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M22.54 8.24H1.46V5.4h21.08v2.84ZM1.46 10.81V24L12 18.11 22.54 24V10.81H1.46ZM22.54 0H1.46v2.84h21.08V0Z"/></svg>',
});
const Mark = ({ n, c }: { n: string; c?: string }) => ICONS[n as keyof typeof ICONS]
  ? <i className="mark" style={vars({ '--bc': BRAND[n] ?? c ?? 'currentColor', '--bd': ON_DARK[n] ?? BRAND[n] ?? c ?? 'currentColor' })} dangerouslySetInnerHTML={{ __html: ICONS[n as keyof typeof ICONS] }} />
  : <i className="mark mark--letter">{n[0]}</i>;

function useSeen<T extends HTMLElement>(margin = '-18%') {
  const ref = useRef<T>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: `0px 0px ${margin} 0px` });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, set] = useState(1376);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => set(e.contentRect.width));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function useMQ(q: string) {
  const [m, set] = useState(() => matchMedia(q).matches);
  useEffect(() => { const l = matchMedia(q); const on = () => set(l.matches); l.addEventListener('change', on); return () => l.removeEventListener('change', on); }, [q]);
  return m;
}
const PHONE = '(max-width: 899px)';

/* r17: animated cutout. ?v=1|2|3 picks the clip, ?v=0 is the still photo. WebM with alpha;
   Safari and reduced motion keep the still. */
/* Clip picker for the preview: every Magnific take stays one click away, the choice rides in ?v= */
const takeOf = () => new URLSearchParams(location.search).get('v') ?? '9';
function useTake() {
  const [v, set] = useState(takeOf);
  useEffect(() => { const f = () => set(takeOf()); addEventListener('take', f); return () => removeEventListener('take', f); }, []);
  return v;
}
function Takes() {
  const v = useTake();
  const pick = (t: string) => { const q = new URLSearchParams(location.search); q.set('v', t); history.replaceState(null, '', `?${q}`); dispatchEvent(new Event('take')); };
  return (
    <div className="takes" role="group" aria-label="Hero clip (preview only)">
      <span>Clip</span>
      {[['9', 'Point'], ['7', 'Wave'], ['8', '8'], ['6', '6'], ['1', '1'], ['2', '2'], ['5', '5'], ['3', '3'], ['4', '4']].map(([t, l]) => <button key={t} type="button" aria-pressed={v === t} onClick={() => pick(t)}>{l}</button>)}
      <button type="button" aria-pressed={v === '0'} onClick={() => pick('0')}>Still</button>
    </div>
  );
}
const idleAfter = (set: (b: boolean) => void) => (e: { currentTarget: HTMLVideoElement }) => {
  /* the point plays once; then the calm-smile loop takes over (its first frame = the intro's last frame = the still) */
  const el = e.currentTarget; if (!/me-9\.webm/.test(el.src)) return;
  set(false); el.src = el.src.replace('me-9.webm', 'me-9-idle.webm'); el.loop = true; el.play().catch(() => {});
};
function Me() {
  const v = useTake();
  const still = v === '9' || v === '0'
    ? <img src="/revolution/h/me-point.webp" alt="Wojciech Luszczynski holding a laptop" width="1050" height="1350" fetchPriority="high" />
    : <img src="/revolution/h/me.webp" alt="Wojciech Luszczynski holding a laptop" width="1219" height="2100" fetchPriority="high" />;
  const [ok, set] = useState(false);
  useEffect(() => set(false), [v]);
  const calm = useMQ('(prefers-reduced-motion: reduce)');
  const can = /^[1-9]$/.test(v) && !calm && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  if (!can) return still;
  return (
    <span className={'me' + (ok ? ' is-on' : '')}>
      {still}
      <video key={v} src={`/revolution/h/video/me-${v}.webm`} width={v === '9' ? 1050 : 822} height={v === '9' ? 1350 : 1416} autoPlay muted loop={v !== '9'} playsInline preload="auto" aria-hidden="true" onPlaying={() => set(true)} onEnded={idleAfter(set)} />
    </span>
  );
}

const LINKS: [string, string, boolean?][] = [['Work', '#work'], ['About', 'about.html'], ['Library', 'library.html'], ['Insights', 'https://wojciech.io/insights/', true]];

/* ---------- nav: a floating island ---------- */
const Sun = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>;
const Moon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>;
const LogoMark = () => <svg viewBox="0 0 32 32" aria-hidden="true"><rect className="logo__bg" width="32" height="32" rx="9" /><g className="logo__fg" fillRule="evenodd"><rect x="4.45" y="20.925" width="3.6" height="3.6" rx=".6" /><rect x="9.65" y="12.125" width="3.6" height="12.4" /><rect x="9.65" y="7.225" width="3.6" height="3.6" rx=".6" /><path d="M14.65 18.325a6.45 6.45 0 1 0 12.9 0a6.45 6.45 0 1 0 -12.9 0ZM18.25 18.325a2.85 2.85 0 1 0 5.7 0a2.85 2.85 0 1 0 -5.7 0Z" /></g></svg>;


/* ---------- r28 menu, after Ramp's Products panel: named sections with a hairline, a grey icon tile, a title and one line;
   a grey Featured column on the right. Three triggers, each a panel; the panel morphs height and slides in the direction you move. ---------- */
type MItem = { g?: string; t: string; d: string; href: string; ext?: boolean; icon?: string; mk?: string };
type MCol = { h: string; items: MItem[] };
type MGroup = { k: string; label: string; cols: MCol[]; items: MItem[]; feat: { img: string; k: string; t: string; d: string; href: string; cta: string; ext?: boolean } };
const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
const grp = (k: string, label: string, cols: MCol[], feat: MGroup['feat']): MGroup => ({ k, label, cols, feat, items: cols.flatMap((c) => c.items) });
const MENU: MGroup[] = [
  grp('work', 'Work', [
    { h: 'What I fix', items: [
      { g: 'pipe', t: 'GTM', d: 'CRM, outbound and paid in one pipeline', href: 'gtm.html' },
      { g: 'mega', t: 'Marketing', d: 'Demand you can trace to revenue', href: 'marketing.html' },
      { g: 'up', t: 'Growth', d: 'One test a week, measured in revenue', href: 'growth.html' },
      { g: 'flow', t: 'The system', d: 'Before and after, one pipeline', href: './index.html#system' },
    ] },
    { h: 'Apps I built', items: [
      { icon: '/revolution/h/screen/relora-icon.svg', t: 'Relora', d: 'Who is waiting for your reply', href: 'app.html?app=relora' },
      { icon: '/revolution/h/screen/adsai-icon.svg', t: 'AdsAI', d: 'Where the ad budget leaks', href: 'app.html?app=adsai' },
      { icon: '/revolution/h/screen/growth-icon.svg', t: 'Growth B2C', d: 'The step where people stop', href: 'app.html?app=growth' },
      { icon: '/revolution/h/screen/woody-icon.svg', t: 'Woody', d: 'Drafts held until you say yes', href: 'app.html?app=woody' },
    ] },
  ], { img: '/revolution/h/scene/gtm.webp', k: 'Start here', t: 'One pipeline from account to reply', d: 'How a lead moves once the tools work as one.', href: './index.html#system', cta: 'See before and after' }),
  grp('read', 'Read', [
    { h: 'Insights', items: [
      { g: 'book', t: 'All insights', d: '65 notes on GTM, CRM data and AI', href: 'insights.html' },
      { g: 'vs', t: 'Model comparisons', d: 'Head to head, scored on the work', href: 'insights.html' },
      { g: 'list', t: 'Operator playbooks', d: 'What I run, step by step', href: 'insights.html' },
    ] },
    { h: 'Use', items: [
      { g: 'cup', t: 'AI Espresso', d: 'One short note on what changed in AI', href: 'newsletter.html' },
      { g: 'shelf', t: 'Library', d: 'Free tools, repos, prompts and demos', href: 'library.html' },
      { g: 'stack', t: 'Stack', d: 'The tools that power my CLI', href: 'stack.html' },
    ] },
  ], { img: '/revolution/h/foto/codilime.webp', k: 'Latest', t: 'Lead scoring that survives contact with sales', d: 'GTM Architecture · 6 min', href: 'insight.html', cta: 'Read the note' }),
  grp('me', 'About', [
    { h: 'Me', items: [
      { g: 'me', t: 'About me', d: 'Twenty years, twelve roles', href: 'about.html' },
      { g: 'case', t: 'Cases', d: 'Twelve companies, one result each', href: 'cases.html' },
      { g: 'cert', t: 'Certificates', d: 'Google, HubSpot, Reforge and more', href: 'about.html#certs' },
      { g: 'quote', t: 'References', d: 'What people I worked with say', href: 'about.html#references' },
    ] },
    { h: 'Talk', items: [
      { g: 'mail', t: 'Contact', d: 'Write a brief in four clicks', href: 'contact.html' },
      { g: 'cal', t: 'Book a call', d: 'Thirty minutes, English or Polish', href: CAL, ext: true },
      { mk: 'LinkedIn', t: 'LinkedIn', d: 'Updates and recommendations', href: 'https://www.linkedin.com/in/wojciech-luszczynski', ext: true },
      { mk: 'GitHub', t: 'GitHub', d: 'The code behind the apps', href: 'https://github.com/wojciechluszczynski', ext: true },
    ] },
  ], { img: '/revolution/h/me.webp', k: 'Book a call', t: 'Thirty minutes on your revenue leak', d: 'You leave with one next step.', href: CAL, cta: 'Pick a time', ext: true }),
];
const ext = (e?: boolean) => (e ? { target: '_blank', rel: 'noopener' } : {});
const GLYPH: Record<string, string> = {
  pipe: 'M4 7h6m4 0h6M4 17h6m4 0h6M10 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 9v6',
  mega: 'M4 10v4h3l6 4V6L7 10H4ZM17 9a4 4 0 0 1 0 6',
  up: 'M4 17l5-5 4 3 7-7M15 8h5v5',
  flow: 'M5 6h4v4H5ZM15 14h4v4h-4ZM9 8h3a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2',
  book: 'M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5ZM19 5h-4a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h4Z',
  vs: 'M4 6h7v12H4ZM13 6h7v12h-7ZM7 10v4M17 9v6',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  cup: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16M9 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3',
  shelf: 'M4 20h16M6 20V6m4 14V9m4 11V5l4 1-2 14',
  me: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8ZM4 20a8 8 0 0 1 16 0',
  case: 'M4 8h16v11H4ZM9 8V5h6v3M4 13h16',
  cert: 'M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6ZM9 12l2 2 4-4',
  quote: 'M7 7h4v4c0 3-2 5-4 6M14 7h4v4c0 3-2 5-4 6',
  cal: 'M5 6h14v13H5ZM5 10h14M9 3v4M15 3v4',
  mail: 'M4 6h16v12H4ZM4 7l8 6 8-6',
  stack: 'M12 4l8 4-8 4-8-4ZM4 12l8 4 8-4M4 16l8 4 8-4',
};
const Glyph = ({ g }: { g: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={GLYPH[g]} /></svg>;
function Mega({ at, close }: { at: string; close: () => void }) {
  const g = MENU.find((x) => x.k === at)!, f = g.feat;
  const idx = MENU.findIndex((x) => x.k === at);
  const prev = useRef(idx), dir = idx === prev.current ? 0 : idx > prev.current ? 1 : -1;
  useEffect(() => { prev.current = idx; }, [idx]);
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | null>(null);
  useLayoutEffect(() => { const el = inner.current; if (!el) return; const ro = new ResizeObserver(() => setH(el.offsetHeight)); ro.observe(el); setH(el.offsetHeight); return () => ro.disconnect(); }, []);
  return (
    <div className="rp__sz" style={{ height: h ?? undefined }}>
      <div className="rp" ref={inner} role="region" aria-label={g.label} style={vars({ '--dir': dir })}>
        <div className="rp__cols" key={at}>
          {g.cols.map((c) => (
            <div key={c.h} className="rp__col">
              <p className="rp__h">{c.h}</p>
              <ul>{c.items.map((m, i) => (
                <li key={m.t} style={vars({ '--i': i })}><a href={m.href} {...ext(m.ext)} onClick={close}>
                  <span className={`rp__ic${m.icon ? ' rp__ic--app' : ''}`}>{m.icon ? <img src={m.icon} alt="" width="34" height="34" /> : m.mk ? <Mark n={m.mk} /> : <Glyph g={m.g!} />}</span>
                  <span className="rp__t"><b>{m.t}</b><small>{m.d}</small></span>
                </a></li>))}</ul>
            </div>))}
        </div>
        <a className="rp__feat" href={f.href} {...ext(f.ext)} onClick={close} key={'f' + at}>
          <p className="rp__h">{f.k}</p>
          <span className={`rp__pic${f.img.endsWith('me.webp') ? ' rp__pic--me' : ''}`}><img src={f.img} alt="" decoding="async" /></span>
          <b>{f.t}</b><span>{f.d}</span><i>{f.cta} <em aria-hidden="true">→</em></i>
        </a>
      </div>
    </div>
  );
}

/* ---------- phone menu: Ramp/Perk pattern. Three groups fold open one at a time, every row has an icon, a name and one
   line on what is behind it, and the two actions sit in a bar at the bottom where the thumb is. ---------- */
function Sheet({ close }: { close: () => void }) {
  const [at, setAt] = useState<string | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="sheet" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="sheet__body">
        <nav aria-label="Main" className="sheet__nav">
          {MENU.map((g, gi) => {
            const on = at === g.k, id = `sheet-${g.k}`;
            return (
              <section key={g.k} className={`sg${on ? ' is-on' : ''}`} style={vars({ '--i': gi })}>
                <h2><button ref={gi === 0 ? first : undefined} type="button" aria-expanded={on} aria-controls={id} onClick={() => setAt(on ? null : g.k)}>
                  {g.label}
                  <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button></h2>
                <div className="sg__fold" id={id} inert={!on}>
                  <div className="sg__in">
                    {g.cols.map((c) => (
                      <div key={c.h} className="sg__col">
                        <p className="sg__h">{c.h}</p>
                        <ul>{c.items.map((m) => (
                          <li key={m.t}><a href={m.href} {...ext(m.ext)} onClick={close}>
                            <span className={`sg__ic${m.icon ? ' sg__ic--app' : ''}`}>{m.icon ? <img src={m.icon} alt="" width="36" height="36" /> : m.mk ? <Mark n={m.mk} /> : <Glyph g={m.g!} />}</span>
                            <span className="sg__t"><b>{m.t}</b><small>{m.d}</small></span>
                          </a></li>))}</ul>
                      </div>))}
                    <a className="sg__feat" href={g.feat.href} {...ext(g.feat.ext)} onClick={close}>
                      <span className={`sg__pic${g.feat.img.endsWith('me.webp') ? ' sg__pic--me' : ''}`}><img src={g.feat.img} alt="" loading="lazy" decoding="async" /></span>
                      <span className="sg__ft"><small>{g.feat.k}</small><b>{g.feat.t}</b><span>{g.feat.d}</span><i>{g.feat.cta} <em aria-hidden="true">→</em></i></span>
                    </a>
                  </div>
                </div>
              </section>
            );
          })}
        </nav>
        <div className="sheet__meta">
          <LangRow />
          <p className="sheet__foot"><a href="https://www.linkedin.com/in/wojciech-luszczynski" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/wojciechluszczynski" target="_blank" rel="noopener">GitHub</a></p>
        </div>
      </div>
      <div className="sheet__bar">
        <a className="sheet__btn" href={CAL} target="_blank" rel="noopener" onClick={close}>Book a call</a>
        <a className="sheet__btn sheet__btn--go" href={PROMPT} onClick={close}>How can I help</a>
      </div>
    </div>
  );
}

function Nav({ theme, flip }: { theme: string; flip: () => void }) {
  const [up, setUp] = useState(false);
  const [lime, setLime] = useState(false);
  const [open, setOpen] = useState(false);
  const [mm, setMm] = useState<string | null>(null);
  const [mx, setMx] = useState(0);
  const t = useRef<number>(0);
  const show = (k: string | null, d = 0) => { clearTimeout(t.current); t.current = window.setTimeout(() => setMm(k), d); };
  useEffect(() => { if (!mm) return; const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMm(null); const out = (e: PointerEvent) => !(e.target as Element).closest('.nav') && setMm(null); addEventListener('keydown', esc); addEventListener('pointerdown', out); return () => { removeEventListener('keydown', esc); removeEventListener('pointerdown', out); }; }, [mm]);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [open]);
  useEffect(() => {
    const end = document.querySelector('.end');
    const on = () => { setUp(scrollY > 24); setLime(!!end && end.getBoundingClientRect().top < 76); };
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, []);
  return (<>
    <header className={`nav${up || mm ? ' is-up' : ''}${mm ? ' has-mm' : ''}${lime && !open ? ' on-lime' : ''}${open ? ' is-open' : ''}`}>
      <a className="logo" href="./index.html" translate="no" aria-label="Wojciech Luszczynski, home"><Mk /><LogoMark /><span className="wm"><i>Wojciech</i><b>Luszczynski</b></span></a>
      <nav aria-label="Main" className="nav__groups" onPointerLeave={() => show(null, 260)} onPointerEnter={() => mm && show(mm)}>
        {MENU.map((g) => <button key={g.k} type="button" className={mm === g.k ? 'on' : ''} aria-expanded={mm === g.k} onPointerEnter={(e) => { if (e.pointerType !== 'mouse') return; setMx(e.currentTarget.getBoundingClientRect().left + e.currentTarget.offsetWidth / 2 - (e.currentTarget.closest('.nav') as HTMLElement).getBoundingClientRect().left); show(g.k, mm ? 0 : 90); }} onClick={(e) => { setMx(e.currentTarget.getBoundingClientRect().left + e.currentTarget.offsetWidth / 2 - (e.currentTarget.closest('.nav') as HTMLElement).getBoundingClientRect().left); show(mm === g.k ? null : g.k); }}>{g.label}<svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}
        <div className={`mm__wrap${mm ? ' is-open' : ''}`} style={vars({ '--mx': `${mx}px` })} onPointerEnter={() => show(mm)}>
          <i className="mm__caret" aria-hidden="true" />
          {mm && <Mega at={mm} close={() => setMm(null)} />}
        </div>
      </nav>
      <LangPick />
      <button className="nav__theme" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        <span className={theme === 'dark' ? '' : 'on'}><Moon /></span><span className={theme === 'dark' ? 'on' : ''}><Sun /></span>
      </button>
      <a className="nav__cta" href={PROMPT}>How can I help<i aria-hidden="true">→</i></a>
      <button className="nav__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}><span>{open ? 'Close' : 'Menu'}</span><i aria-hidden="true" /></button>
    </header>
    {open && <Sheet close={() => setOpen(false)} />}
  </>);
}

/* ---------- prompt: the placeholder rolls through the problems people bring, one whole sentence at a time ---------- */
const ASKS = ['Leads go cold after the first call…', 'The ad budget leaks somewhere…', 'The funnel drops at sign-up…', 'Nobody trusts the CRM…'];
const CHIPS = ['Leads go cold', 'Ad budget leaks', 'Funnel drops', 'Build a tool'];
function Prompt({ big, flow }: { big?: boolean; flow?: boolean }) {
  const [i, set] = useState(0);
  const [val, setVal] = useState('');
  const [focus, setFocus] = useState(false);
  const still = focus || !!val;
  useEffect(() => {
    if (calm() || still) return;
    const t = setInterval(() => set((k) => (k + 1) % ASKS.length), 3400);
    return () => clearInterval(t);
  }, [still]);
  /* r21: the CLI answers for real. POST /api/ask (tools/ask-api.ts, Claude on the dev server) streams plain text.
     Without a key on the server the panel says so and links the word-matching prompt page instead. */
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, off]);
  useEffect(() => () => ctl.current?.abort(), []);
  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    const next: Turn[] = [...turns, { role: 'user', content: q }];
    setTurns([...next, { role: 'assistant', content: '' }]); setVal(''); setBusy(true); setOff(null);
    const ac = new AbortController(); ctl.current = ac;
    try {
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }), signal: ac.signal });
      if (!r.ok || !r.body) throw new Error(String(r.status));
      const rd = r.body.getReader(), dec = new TextDecoder();
      let acc = '';
      for (;;) { const { done, value } = await rd.read(); if (done) break; acc += dec.decode(value, { stream: true }); setTurns([...next, { role: 'assistant', content: acc }]); }
      if (!acc.trim()) throw new Error('empty');
    } catch {
      if (ac.signal.aborted) return;
      setTurns(next); setOff(q);
    } finally { if (ctl.current === ac) setBusy(false); }
  };
  const close = () => { ctl.current?.abort(); setTurns([]); setOff(null); setBusy(false); };
  const send = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); void ask(val); };
  const open = turns.length > 0 || !!off;
  return (
    <div className={`ask${big ? ' ask--big' : ''}${flow ? ' ask--flow' : ''}${open ? ' is-chat' : ''}`}>
      {open && <div className="chat" ref={log} role="log" aria-live="polite" aria-label="Answer">
        <button type="button" className="chat__x" onClick={close} aria-label="Close the answer">×</button>
        {turns.map((t, k) => t.role === 'user'
          ? <p key={k} className="chat__q">{t.content}</p>
          : <div key={k} className="chat__a">{t.content ? linkify(t.content) : <i className="chat__dots" aria-label="Thinking"><b /><b /><b /></i>}</div>)}
        {off && <p className="chat__off"><span>Live answers are off in this preview.</span> <a href={`${PROMPT}?q=${encodeURIComponent(off)}`}>See the matching plan and tools →</a></p>}
      </div>}
      <form className="ask__box" onSubmit={send}>
        <span className="ask__caret" aria-hidden="true">›</span>
        <span className="ask__field">
          <input name="q" maxLength={300} value={val} onChange={(e) => setVal(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} aria-label="Describe what is broken" autoComplete="off" />
          {!val && (open
            ? <span className="ask__ph" aria-hidden="true"><span className="on">{busy ? 'Answering…' : 'Ask a follow-up…'}</span></span>
            : <span className="ask__ph" aria-hidden="true">{ASKS.map((a, k) => <span key={a} className={k === i ? 'on' : k === (i + ASKS.length - 1) % ASKS.length ? 'out' : ''}>{a}</span>)}</span>)}
        </span>
        <button aria-label="Get an answer" disabled={busy}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
      </form>
      {!open && <ul className="ask__chips">{CHIPS.map((q, k) => <li key={q} style={vars({ '--i': k })}><button type="button" onClick={() => void ask(q)}>{q}</button></li>)}</ul>}
    </div>
  );
}
type Turn = { role: 'user' | 'assistant'; content: string };
/* plain text from the model; URLs become links, the calendar link becomes the call button */
/* only a link whose host is cal.com becomes the booking button; a URL that merely contains 'cal.com/' stays a plain link */
const isCal = (u: string) => { try { const h = new URL(u.replace(/[.,]$/, '')).hostname; return h === 'cal.com' || h.endsWith('.cal.com'); } catch { return false; } };
const linkify = (t: string) => t.split(/(https?:\/\/[^\s)]+)/g).map((p, k) => !/^https?:\/\//.test(p) ? p
  : isCal(p) ? <a key={k} className="chat__book" href={p.replace(/[.,]$/, '')} target="_blank" rel="noopener">Book a 30-minute call<i aria-hidden="true">→</i></a>
  : <a key={k} href={p.replace(/[.,]$/, '')} target="_blank" rel="noopener">{p.replace(/^https?:\/\//, '').replace(/[.,]$/, '')}</a>);

/* ---------- hero: one 1440×900 composition, scaled as a whole, so nothing collides at any desktop width ---------- */
type P = [number, number];
type Cluster = { hub: P; to: P; c1: P; c2: P; nodes: [string, number, number][] };
const CLUSTERS: Cluster[] = [
  { hub: [213, 192], to: [650, 410], c1: [470, 192], c2: [650, 250], nodes: [['AWS', 60, 134], ['Kubernetes', 162, 134], ['Docker', 264, 134], ['GitHub', 366, 134], ['Cloudflare', 60, 250], ['Supabase', 162, 250], ['Terminal', 264, 250], ['Sentry', 366, 250]] },
  { hub: [1227, 192], to: [790, 410], c1: [970, 192], c2: [790, 250], nodes: [['BigQuery', 1074, 134], ['PostHog', 1176, 134], ['GA4', 1278, 134], ['Looker', 1380, 134], ['Google Ads', 1074, 250], ['Meta', 1176, 250], ['LinkedIn', 1278, 250], ['Semrush', 1380, 250]] },
  { hub: [213, 744], to: [600, 690], c1: [420, 744], c2: [520, 690], nodes: [['Claude', 60, 684], ['OpenAI', 162, 684], ['Gemini', 264, 684], ['Cursor', 366, 684], ['Zapier', 60, 804], ['Make', 162, 804], ['n8n', 264, 804], ['ElevenLabs', 366, 804]] },
  { hub: [1178, 744], to: [840, 690], c1: [1020, 744], c2: [920, 690], nodes: [['Figma', 1052, 684], ['Framer', 1136, 684], ['Canva', 1220, 684], ['Miro', 1304, 684], ['Nano Banana', 1388, 684], ['HubSpot', 1052, 804], ['Apollo', 1136, 804], ['Salesforce', 1220, 804], ['Lemlist', 1304, 804], ['Pipedrive', 1388, 804]] },
];
const seed = (i: number) => { const v = Math.sin(i * 91.17) * 43758.5453; return v - Math.floor(v); };

function Net() {
  const [hot, setHot] = useState<string | null>(null);
  let w = 0;
  return (
    <div className="net" aria-hidden="true">
      <svg width="1440" height="900" viewBox="0 0 1440 900">
        {CLUSTERS.map((c, k) => {
          const [hx, hy] = c.hub;
          const trunk = `M${hx} ${hy} C${c.c1[0]} ${c.c1[1]} ${c.c2[0]} ${c.c2[1]} ${c.to[0]} ${c.to[1]}`;
          return <g key={k} style={vars({ '--k': k })}>
            {c.nodes.map(([n, x, y], i) => {
              const dir = hy > y ? 1 : -1, sy = y + dir * 20, my = (sy + hy) / 2, d = `M${x} ${sy} C${x} ${my} ${hx} ${my} ${hx} ${hy}`, idx = w++;
              return <g key={n} className={hot === n ? 'is-hot' : undefined}>
                <path className="wire" pathLength={1} style={vars({ '--i': i })} d={d} />
                <path className="flow" pathLength={1} style={vars({ '--fd': `${(seed(idx) * 9).toFixed(2)}s` })} d={d} />
              </g>;
            })}
            <path className="trunk" pathLength={1} d={trunk} />
            <path className="pulse" pathLength={1} style={vars({ '--fd': `${2.2 + k * 0.9}s` })} d={trunk} />
            <circle className="hub" cx={hx} cy={hy} r="6.5" />
          </g>;
        })}
      </svg>
      {CLUSTERS.flatMap((c, k) => c.nodes.map(([n, x, y], i) => {
        const dist = Math.hypot(x - c.hub[0], y - c.hub[1]);
        return <span key={n} className={`node${y < c.hub[1] ? ' node--up' : ''}`} onPointerEnter={() => setHot(n)} onPointerLeave={() => setHot(null)} style={vars({ left: `${x}px`, top: `${y}px`, '--d': `${(0.72 + k * 0.08 + dist / 900 + i * 0.012).toFixed(3)}s`, '--z': (Math.abs(x - 720) / 720).toFixed(3) })}><b><Mark n={n} /></b><small>{n}</small></span>;
      }))}
      {CLUSTERS.map((c, k) => { const [hx, hy] = c.hub; const name = hy < 450 ? (hx < 720 ? 'Build' : 'Measure') : (hx < 720 ? 'Automate' : 'Sell'); return <span key={name} className="hubtag" style={vars({ left: `${hx}px`, top: `${hy}px`, '--k': k })}>{name}</span>; })}
    </div>
  );
}

/* phone: headline, the photo on the arch, the prompt right under it, the tools as two quiet rows */
function PhoneHero() {
  const all = CLUSTERS.flatMap((c) => c.nodes.map(([n]) => n));
  const rows = [all.slice(0, 17), all.slice(17)];
  return (
    <section className="mhero">
      <h1 className="mhead">
        <span className="mhead__l">{['I build', 'revenue', 'systems.'].map((t, i) => <span key={t} className="line" style={vars({ '--i': i })}><b>{t}</b></span>)}</span>
        <span className="mhead__r">{['Then I', 'run them.'].map((t, i) => <span key={t} className="line" style={vars({ '--i': i + 3 })}><b>{t}</b></span>)}</span>
      </h1>
      <div className="mphoto"><i className="mphoto__arch" aria-hidden="true" /><Me /></div>
      <Prompt flow />
      <div className="mtools" aria-label="Tools I work with">
        {rows.map((r, k) => <div key={k} className="mtools__row" style={vars({ '--k': k })}><div>{[0, 1].flatMap((c) => r.map((n) => <span key={c + n} aria-hidden={c ? true : undefined}><Mark n={n} />{n}</span>))}</div></div>)}
      </div>
    </section>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const fit = () => { const w = document.documentElement.clientWidth, h = innerHeight; setS(Math.min(w / 1440, Math.max(h, 640) / 900)); };
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit);
  }, []);
  /* pointer and scroll, eased, written as three variables; each layer moves by its own depth */
  useEffect(() => {
    if (calm()) return;
    const el = ref.current!;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = true, last = '';
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
    const tick = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      const v = `${x.toFixed(4)}|${y.toFixed(4)}|${Math.min(1, scrollY / innerHeight).toFixed(4)}`;
      if (v !== last) { const [a, b, c] = v.split('|'); el.style.setProperty('--px', a); el.style.setProperty('--py', b); el.style.setProperty('--sc', c); last = v; }
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); });
    io.observe(el); addEventListener('pointermove', move, { passive: true });
    return () => { io.disconnect(); removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="hero" ref={ref} style={{ height: `${Math.round(900 * s)}px` }}>
      <div className="stage" style={vars({ '--s': s })}>
        <div className="arch" aria-hidden="true"><i className="arch__ring arch__ring--far" /><i className="arch__ring" /><i className="arch__ring arch__ring--far2" /><i className="arch__side" /><i className="arch__fill">{[1, 2, 3, 4].map((i) => <i key={i} className="arch__d" style={vars({ '--n': i })} />)}<i className="arch__beam" /><i className="arch__ue" /></i><i className="arch__floor" /></div>
        <Net />
        <div className="person"><Me /></div>
        <h1 className="head">
          <span className="head__l">{['I build', 'revenue', 'systems.'].map((t, i) => <span key={t} className="line" style={vars({ '--i': i })}><b>{t}</b></span>)}</span>
          <span className="head__r">{['Then', 'I run', 'them.'].map((t, i) => <span key={t} className="line" style={vars({ '--i': i + 3 })}><b>{t}</b></span>)}</span>
        </h1>
        <Prompt />
      </div>
    </section>
  );
}

/* ---------- before / after: the same 36 things, loose and then in order ---------- */
const COLS: [string, string, string[]][] = [
  ['Accounts', '#2F6BFF', ['LinkedIn', 'Apollo', 'Account list', 'ICP brief', 'Trial sign-ups', 'Account store']],
  ['Enrich', '#00A88F', ['Clearbit', 'Enrichment worker', 'HubSpot', 'Enrichment flow', 'Product usage', 'Data checks']],
  ['Score', '#8B3DFF', ['Claude', 'GA4', 'Tag Manager', 'Intent query', 'Scoring rules', 'Score reason']],
  ['Draft', '#FF5C1F', ['Claude Code', 'Intro email', 'Content brief', 'Visual assets', 'Landing variant', 'Landing page']],
  ['Human check', '#E8286E', ['Slack', 'Review', 'Gmail', 'Owner', 'Voice check', 'Failed runs']],
  ['Review queue', '#0E8A3E', ['Pipedrive', 'Weekly review', 'Pipeline dashboard', 'Previews', 'Replies', 'Win and loss notes']],
];
const MESS = ['LinkedIn', 'Apollo', 'accounts_export (3).csv', 'Who is our ICP?', 'trials_export_old.csv', 'Supabase', 'Clearbit', 'enrich_v7_FINAL', 'HubSpot', 'Make', 'PostHog', 'joins_fixed_maybe.sql', 'Claude', 'GA4', 'tags_final_v2', 'intent_signals.sql', 'Score this 1 to 10?', 'Why is this lead hot?', 'Claude Code', 'Re: Fwd: intro draft', 'brief_FINAL_v3.docx', 'Canva', 'Figma', 'landing_v2_final', 'Slack', 'Can someone check this?', 'Gmail', 'Who owns this account?', 'voice_check.md', 'cron failed at 02:00', 'Pipedrive', 'Monday pipeline review', 'pipeline_v3 (old)', 'localhost:3000', 'Reply missed, 3 days', 'win_loss_notes.md'];
const rnd = (i: number, s: number) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

/* Pipeline r25. One idea per state, on the light page.
   Before: five tool windows that disagree about one account. Scroll, and each window becomes one step of a single line.
   Then one record walks the line and waits at step 05 for a person. Sample data. */
type Win = { icon: string; title: string; rows: [string, string, boolean?][]; foot: string; step: string; name: string; done: string };
const WINS: Win[] = [
  { icon: 'HubSpot', title: 'HubSpot · deals', rows: [['Owner', 'nobody', true], ['Employees', '50']], foot: '38 deals, no owner', step: '01', name: 'Accounts', done: 'One list. 214 duplicates merged.' },
  { icon: 'csv', title: 'accounts_export (3).csv', rows: [['Owner', 'M. Hale'], ['Employees', '12', true]], foot: '214 duplicate rows', step: '02', name: 'Enrich', done: 'Headcount 50, from the register.' },
  { icon: 'GA4', title: 'Conversions · Nov', rows: [['GA4', '48'], ['CRM', '31', true]], foot: '3 totals, same month', step: '03', name: 'Score', done: 'Score 86, with the reason written.' },
  { icon: 'Gmail', title: 'Inbox · sales', rows: [['Re: pricing', '3 days', true], ['Reply', 'draft, unsent']], foot: '3 replies waiting', step: '04', name: 'Draft', done: 'Three claims, three sources.' },
  { icon: 'Slack', title: '#sales', rows: [['“whose is', 'Northfield?”'], ['Replies', '0', true]], foot: '14 unread alerts', step: '05', name: 'You sign off', done: 'Approved at 15:58.' },
];
/* before: x, y, rotation (deg). after: a row on desktop, a column on the phone. Stage is 1200×560 or 360×820. */
const LOOSE_D: [number, number, number][] = [[60, 30, -5], [350, 130, 3], [660, 10, -2], [920, 150, 4], [520, 270, -3]];
const LOOSE_P: [number, number, number][] = [[6, 10, -4], [96, 120, 3], [10, 250, -2], [92, 370, 4], [20, 500, -3]];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (p: number, a: number, b: number) => ease(clamp01((p - a) / (b - a)));
function System() {
  const ref = useRef<HTMLElement>(null);
  const phone = useMQ('(max-width: 820px)');
  const [p, setP] = useState(calm() ? 1 : 0);
  const [k, setK] = useState(1);
  useEffect(() => {
    if (calm()) return;
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = ref.current!.getBoundingClientRect();
      setP(clamp01(-r.top / Math.max(1, r.height - innerHeight)));
      const w = ref.current!.querySelector('.fl__fit') as HTMLElement | null;
      if (w) setK(Math.min(1, w.clientWidth / (phone ? 360 : 1200), (innerHeight - (phone ? 190 : 230)) / (phone ? 820 : 470)));
    }); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [phone]);
  const m = span(p, .22, .56);          /* windows travel into the line */
  const clean = span(p, .46, .6);       /* chaos text gives way to the step */
  const walk = clamp01((p - .62) / .3);  /* the record walks the line */
  const at = Math.min(4, Math.floor(walk * 5.0001));
  const W = phone ? 360 : 1200, H = phone ? 820 : 470;
  const cw = phone ? 248 : 260, ch = phone ? 132 : 176, sw = phone ? 300 : 212, sh = phone ? 104 : 156;
  const sx = (i: number) => phone ? 30 : 20 + i * 236, sy = (i: number) => phone ? 120 + i * 128 : 150;
  const L = phone ? LOOSE_P : LOOSE_D;
  return (
    <section ref={ref} className={`fl${phone ? ' fl--ph' : ''}${clean > .5 ? ' is-after' : ''}`} id="system" aria-label="Before and after: five tools that disagree, then one line with one record">
      <div className="fl__pin">
        <div className="fl__head wrap">
          <p className="fl__tag"><span className={clean > .5 ? '' : 'on'}>Before</span><span className={clean > .5 ? 'on' : ''}>After</span></p>
          <h2 className="h2 fl__h">
            <span className="fl__h1" style={{ opacity: 1 - clean }}>36 tools. <mark className="bad">Nobody owns the number.</mark></span>
            <span className="fl__h2" style={{ opacity: clean }} aria-hidden={clean < .5}>One line. <mark>One yes.</mark></span>
          </h2>
        </div>
        <div className="fl__fit wrap">
          <div className="fl__stage" style={vars({ width: `${W}px`, height: `${H}px`, transform: `scale(${k})` })}>
            <svg className="fl__line" width={W} height={H} aria-hidden="true">
              {phone
                ? <><line x1={18} y1={sy(0) + sh / 2} x2={18} y2={sy(4) + sh / 2} className="fl__rail" style={{ opacity: clean }} />
                    <line x1={18} y1={sy(0) + sh / 2} x2={18} y2={sy(0) + sh / 2 + (sy(4) - sy(0)) * walk} className="fl__fill" /></>
                : <><line x1={sx(0) + sw / 2} y1={sy(0) + sh + 34} x2={sx(4) + sw / 2} y2={sy(0) + sh + 34} className="fl__rail" style={{ opacity: clean }} />
                    <line x1={sx(0) + sw / 2} y1={sy(0) + sh + 34} x2={sx(0) + sw / 2 + (sx(4) - sx(0)) * walk} y2={sy(0) + sh + 34} className="fl__fill" /></>}
            </svg>
            {WINS.map((w, i) => {
              const [lx, ly, lr] = L[i];
              const x = lx + (sx(i) - lx) * m, y = ly + (sy(i) - ly) * m, r = lr * (1 - m);
              const wd = cw + (sw - cw) * m, ht = ch + (sh - ch) * m;
              const state = walk > 0 && i < at ? ' is-done' : walk > 0 && i === at ? ' is-on' : '';
              return (
                <div key={w.step} className={`fl__card${i === 4 ? ' fl__card--you' : ''}${state}`} style={vars({ width: `${wd}px`, height: `${ht}px`, transform: `translate(${x}px, ${y}px) rotate(${r}deg)`, '--d': `${i * .4}s` })}>
                  <header><i className="fl__ico">{w.icon === 'csv' ? <b>CSV</b> : <Mark n={w.icon} />}</i><span className="fl__t">{w.title}</span><span className="fl__n">{w.step}</span></header>
                  <div className="fl__mess" style={{ opacity: 1 - clean }}>
                    {w.rows.map(([a, b, bad]) => <p key={a}><span>{a}</span><b className={bad ? 'bad' : ''}>{b}</b></p>)}
                    <p className="fl__foot">{w.foot}</p>
                  </div>
                  <div className="fl__step" style={{ opacity: clean }} aria-hidden={clean < .5}>
                    <b>{w.name}</b>
                    <span>{i === 4 && <i className="fl__me" aria-hidden="true" />}{w.done}</span>
                  </div>
                </div>
              );
            })}
            {!phone && <div className="fl__neq" style={{ opacity: 1 - m }} aria-hidden="true">50 ≠ 12</div>}
            <div className={`fl__rec${at === 4 && walk > .95 ? ' is-yes' : ''}`} aria-hidden={walk === 0}
              style={vars({ opacity: walk > 0 ? 1 : 0, transform: phone ? `translate(${34 + 0}px, ${sy(0) + sh + 6 + (sy(4) - sy(0)) * walk}px)` : `translate(${sx(0) + sw / 2 - 92 + (sx(4) - sx(0)) * walk}px, ${sy(0) + sh + 18}px)` })}>
              <span className="fl__dot" />Northfield Facilities<em>{at === 4 && walk > .95 ? 'sent' : WINS[at].name.toLowerCase()}</em>
            </div>
          </div>
        </div>
        <p className="fl__note wrap">{clean > .5 ? 'Five steps run on their own. Step 05 waits for a person.' : 'Same account, five tools, five different answers.'} <small>Sample data.</small></p>
      </div>
    </section>
  );
}

/* Mark: the Revolution favicon (lime tile, signature W), as is. */
function Mk() { return (<i className="logo__mk logo__mk--rev" aria-hidden="true"><img src="/revolution/h/brand/favicon.svg" alt="" width="40" height="40" /></i>); }

/* ---------- apps ---------- */
const APPS: [string, string, string, string, string][] = [
  ['relora', 'Relora', 'Who is waiting for your reply', '/revolution/demos/relora/index.html', '#0C7A57'],
  ['adsai', 'AdsAI', 'Where the ad budget leaks', '/revolution/demos/adsai/index.html', '#2B3BE0'],
  ['growth', 'Growth B2C', 'The step where people stop', '/revolution/demos/growth/index.html', '#7C22E0'],
  ['woody', 'Woody', 'Drafts held until you say yes', '/revolution/demos/woody/index.html', '#D4481A'],
];
function App({ a: [k, name, line, url, c], i, theme }: { a: (typeof APPS)[number]; i: number; theme: string }) {
  const [ref, seen] = useSeen<HTMLAnchorElement>('-8%');
  return (
    <a ref={ref} className={`app${seen ? ' in' : ''}`} style={vars({ '--c': c, '--i': i % 2 })} href={url} target="_blank" rel="noopener"
      onPointerMove={(e) => { if (e.pointerType !== 'mouse' || calm()) return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); e.currentTarget.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); }}
      onPointerLeave={(e) => { e.currentTarget.style.setProperty('--tx', '0'); e.currentTarget.style.setProperty('--ty', '0'); }}>
      <span className="app__shot app__shot--clean"><img className="app__ico" src={`/revolution/h/screen/${k}-icon.svg`} alt="" width="40" height="40" /><img className="app__scr" src={`/revolution/h/screen/${k}-${theme}.webp`} alt={`${name}: ${line}`} width="1400" height="875" loading="lazy" decoding="async" /></span>
      <span className="app__foot"><span><b translate="no">{name}</b><small>{line}</small></span><i aria-hidden="true">→</i></span>
    </a>
  );
}

/* references: all of them, shuffled on every visit; a photo where there is one, initials where there is not */
const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const org = (r: { role: string }) => r.role.split(' · ').pop() ?? r.role;
const DUR = 7000;
function Quote() {
  /* r42: back to the fanned photo cards on the left and the quote on the right (the version people liked) */
  const [ref, seen] = useSeen<HTMLElement>('-12%');
  const [PEOPLE] = useState(() => shuffle(references.filter((r) => r.img)));
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const n = PEOPLE.length, who = PEOPLE[at];
  useEffect(() => { if (!seen || hold || calm()) return; const t = setTimeout(() => setAt((v) => (v + 1) % n), 6500); return () => clearTimeout(t); }, [seen, hold, at, n]);
  return (
    <section className={`ppl wrap${seen ? ' in' : ''}`} ref={ref} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <h2 className="h2">People I <mark>worked with</mark></h2>
      <div className="ppl__row">
        <div className="ppl__stage">
          {PEOPLE.map((p, i) => { let o = i - at; if (o > n / 2) o -= n; if (o < -n / 2) o += n; return (
            <button key={p.name} type="button" className={`ppl__card${o === 0 ? ' is-on' : ''}${Math.abs(o) > 2 ? ' is-far' : ''}`} tabIndex={Math.abs(o) > 2 ? -1 : 0} aria-pressed={o === 0} aria-label={`${p.name}, ${p.role}`} onClick={() => setAt(i)} style={vars({ '--o': o, '--a': Math.abs(o) })}>
              <img src={p.img} alt="" width="480" height="600" loading="lazy" decoding="async" />
              <span><b>{p.name}</b><small>{p.role}</small></span>
            </button>); })}
        </div>
        <figure className="ppl__say" key={who.name}>
          <blockquote className={who.text.length > 240 ? "is-long" : who.text.length > 150 ? "is-mid" : ""}>“{who.text}”</blockquote>
          <figcaption><b>{who.name}</b><span>{who.role}</span><span>{who.rel}</span><a href={who.li} target="_blank" rel="noopener">LinkedIn ↗</a></figcaption>
          <div className="ppl__nav"><button type="button" aria-label="Previous person" onClick={() => setAt((at + n - 1) % n)}>←</button><button type="button" aria-label="Next person" onClick={() => setAt((at + 1) % n)}>→</button><i>{at + 1} / {n}</i></div>
        </figure>
      </div>
    </section>
  );
}

/* r42 AI Espresso mark: a coffee bean and a small spark on the lime tile */
const EspMark = () => <svg className="espmark" aria-hidden="true" viewBox="0 0 48 48"><rect width="48" height="48" rx="13" fill="#D2FF00" /><g transform="rotate(-38 23 25)"><ellipse cx="23" cy="25" rx="10.5" ry="14.5" fill="#090909" /><path d="M23 14c-3.2 4.6 3.2 8.6 0 11s-3.2 6.4 0 11" fill="none" stroke="#D2FF00" strokeWidth="2.3" strokeLinecap="round" /></g><path d="M37.5 6.5c.4 2.6 1.5 3.7 4 4.1-2.5.4-3.6 1.5-4 4.1-.4-2.6-1.5-3.7-4-4.1 2.5-.4 3.6-1.5 4-4.1Z" fill="#090909" /></svg>;

const SOC: [string, string, string][] = [['LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski', 'LinkedIn'], ['GitHub', 'https://github.com/wojciechluszczynski', 'GitHub'], ['X', 'https://twitter.com/w_luszczynski', 'X'], ['Substack', 'https://substack.com/@wojciechluszczynski', 'Substack']];
const FOOT: [string, [string, string, boolean?][]][] = [
  ['Work', [['Selected work', './index.html#work'], ['Cases', 'cases.html'], ['GTM', 'gtm.html'], ['Marketing', 'marketing.html'], ['Growth', 'growth.html']]],
  ['Read', [['Insights', 'insights.html'], ['AI Espresso', 'newsletter.html'], ['AI Academy', 'https://wojciech.io/apps/academy/', true], ['Library', 'library.html']]],
  ['About', [['About me', 'about.html'], ['Stack', 'stack.html'], ['Certificates', 'about.html#certs'], ['NotchCue', 'https://wojciech.io/apps/notch/', true]]],
  ['Talk', [['How can I help', PROMPT], ['Book a call', 'https://cal.com/wojciech-luszczynski/30-minutes', true], ['Contact', 'contact.html'], ['Privacy', 'privacy.html'], ['Cookies', 'cookies.html']]],
];

/* r21: the end is the hero again, at night: dark room, quiet photo, the question on the lime slab, then a real footer */
const READS: [string, string, string, string, string, boolean][] = [
  ['espresso', 'AI Espresso', 'Short notes on the AI tools I use for real work.', 'Read the newsletter', 'newsletter.html', false],
  ['insights', 'Insights', 'Longer pieces on GTM, CRM data and AI adoption.', 'Read the articles', 'insights.html', false],
  ['work', 'Library', 'Tools, files and demos I use with clients.', 'Open the Library', 'library.html', false],
];
function Reads() {
  const [ref, seen] = useSeen<HTMLElement>('-10%');
  return (
    <section ref={ref} className={`reads wrap${seen ? ' in' : ''}`} aria-labelledby="reads-h">
      <div className="sec__top"><h2 className="h2" id="reads-h">Read <mark>more</mark></h2></div>
      <div className="reads__grid">
        {READS.map(([k, h, p, cta, url, ext], i) => (
          <a key={k} className={`read read--${k}`} href={R(url)} style={vars({ '--i': i })} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
            <img src={`/revolution/h/scene/${k}.webp`} alt="" width="1280" height="720" loading="lazy" decoding="async" />
            <span className="read__txt">{k === 'espresso' && <EspMark />}<b>{h}</b><span>{p}</span><i>{cta} <em aria-hidden="true">→</em></i></span>
          </a>
        ))}
      </div>
    </section>
  );
}

function End() {
  const [ref, seen] = useSeen<HTMLElement>('-10%');
  return (
    <section className={`end end--dark${seen ? " in" : ""}`} ref={ref} id="contact">
      <div className="end__ph" aria-hidden="true" />
      <div className="end__in">
        <h2 className="end__h"><span>Where does your</span><span><b>revenue leak?</b></span></h2>
        <Prompt big />
      </div>
      <footer className="pf">
        <div className="pf__slab">
          <div className="pf__grid">
            <div className="pf__id">
              <b>Revenue systems for B2B teams. I build them, then run them with you.</b>
              <span className="pf__acts"><a className="pf__btn" href={CAL} target="_blank" rel="noopener">Book a call <i aria-hidden="true">→</i></a><a className="pf__btn pf__btn--ghost" href={R("contact.html")}>Write a brief</a></span>
              <span className="pf__socs">{SOC.map(([t, u, mk]) => <a key={t} href={u} target="_blank" rel="noopener" aria-label={t} title={t}><Mark n={mk} /></a>)}</span>
            </div>
            <div className="pf__cols">{FOOT.map(([h, items]) => <nav key={h} aria-label={h}><h3>{h}</h3>{items.map(([t, u, ext]) => <a key={t} href={R(u)} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>{t}</a>)}</nav>)}</div>
          </div>
          <a className="pf__esp" href={R("newsletter.html")}>
            <span className="pf__cup" aria-hidden="true"><EspMark /></span>
            <span className="pf__esp-t"><b>AI Espresso</b><span>One short note a week on the AI tools I use for real work.</span></span>
            <span className="pf__sub">Subscribe <i aria-hidden="true">→</i></span>
          </a>
          <p className="pf__big" aria-hidden="true">Revenue, built and run</p>
        </div>
        <div className="pf__base">
          <a className="logo" href="./index.html" translate="no" aria-label="Wojciech Luszczynski, home"><Mk /><LogoMark /><span className="wm"><i>Wojciech</i><b>Luszczynski</b></span></a>
          <span>© 2026</span>
          <a className="pf__llms" href="https://wojciech.io/llms.txt" target="_blank" rel="noopener">llms.txt</a>
          <button type="button" className="pf__up" onClick={() => scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })}>Back to top <i aria-hidden="true">↑</i></button>
        </div>
      </footer>
    </section>
  );
}

/* r42 the sections every direction shares: pipeline, apps, people, certificates, reading, the end and footer.
   osmo-v1, osmo-v2 and mindmarket-v1 import this (with window.__HB_LIB set, so this file does not mount its own page)
   and wrap it in .hb, which blocks.scoped.css styles. */
const LIB = typeof window !== 'undefined' && !!(window as unknown as { __HB_LIB?: number }).__HB_LIB;
const R = (u: string) => (LIB && /^[\w-]+\.html/.test(u) ? `../home-a/${u}` : u);
export function HomeBlocks({ theme }: { theme?: string }) {
  const [t, setT] = useState(theme ?? document.documentElement.dataset.theme ?? 'light');
  useEffect(() => {
    if (theme) { setT(theme); return; }
    const r = document.documentElement, mo = new MutationObserver(() => setT(r.dataset.theme ?? 'light'));
    mo.observe(r, { attributes: true, attributeFilter: ['data-theme'] }); return () => mo.disconnect();
  }, [theme]);
  return (<>
    <Pipeline Mark={Mark} />
    <section className="apps wrap" id="work">
      <div className="sec__top">
        <h2 className="h2">Apps I <mark>built</mark></h2>
        <a className="btn" href={R('library.html')}>Everything in the Library<i aria-hidden="true">→</i></a>
      </div>
      <Apps />
    </section>
    <Quote />
    <Badges Mark={Mark} />
    <Reads />
    <End />
  </>);
}

function Page() {
  const phone = useMQ(PHONE);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme!);
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const run = () => { document.documentElement.dataset.theme = next; setTheme(next); };
    try { localStorage.setItem('ws-theme', next); } catch {}
    const d = document as Document & { startViewTransition?: (f: () => void) => void };
    d.startViewTransition && !calm() ? d.startViewTransition(run) : run();
  };
  const logos = roles.flatMap((r) => r.logos);
  const pg = document.body.dataset.page;
  if (pg) return (<>
    <Nav theme={theme} flip={flip} />
    {pg === 'insights' ? <InsightsPage /> : pg === 'insight' ? <InsightPage /> : pg === 'library' ? <LibraryPage theme={theme} /> : pg === 'cases' ? <CasesPage /> : pg === 'stack' ? <StackPage Mark={Mark} /> : pg === 'app' ? <AppPage theme={theme} /> : pg === 'contact' ? <ContactPage /> : pg === 'lens' ? <LensPage Mark={Mark} /> : pg === 'note' ? <NotePage /> : pg === 'newsletter' ? <NewsletterPage Mark={Mark} Cup={EspMark} /> : pg === 'privacy' || pg === 'cookies' ? <LegalPage kind={pg} /> : pg === '404' ? <NotFound /> : <AboutPage Mark={Mark} Quote={Quote} />}
    <End />
  </>);
  return (<>
    <Nav theme={theme} flip={flip} />
      {!phone && new URLSearchParams(location.search).has("takes") && <Takes />}
    <main>
      {phone ? <PhoneHero /> : <Hero />}
      <div className="logos" aria-label="Where I worked"><div>{[0, 1].flatMap((c) => logos.map((l) => <img key={c + l.src} src={l.src} alt={c ? '' : l.alt} aria-hidden={c ? true : undefined} style={vars({ '--k': l.k ?? 1 })} />))}</div></div>
      <HomeBlocks theme={theme} />
    </main>
  </>);
}
if (!LIB) mount(<Page />);
