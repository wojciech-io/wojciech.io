import './tokens.css';
import './app.css';
import './sheet.css';
import { mount } from './boot';
import { LangPick, LangRow } from './lang';
import { useId, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as RPE, type RefObject } from 'react';
import { roles, references } from './data/about';
import { lazy, Suspense, Component, type ReactNode as RN } from 'react';
const Arch3D = (() => null) as unknown as React.FC; /* the 3D arch stays in the workshop */
import { InsightsPage, InsightPage, AboutPage } from './pages';
import { SPOTIFY } from './podcast';
import './footer.css';
import { markPath } from './brand-marks';
import { feedHref } from './i18n';
import { Pipeline } from './showcase';
import { Apps } from './apps';
import { Broken } from './broken';
import { HeroB } from './hero-b';
import { HeroC } from './hero-c';
import { shownHero } from './hero-test';
import { onBeat, POINT, sendBeat } from './data/hero-story';
import { motion } from 'motion/react';
import './mega.css';
import './nav-dark.css';
import { AppArt, Espresso, Notes, ProblemArt, Said, typingInMenu } from './menu-art';
import { PROBLEMS, ROLES, SOLUTION } from './data/broken';
import { LibraryPage, CasesPage, StackPage, AppPage } from './pages2';
import { ContactPage } from './contact';
import { BookDialog } from './book-dialog';
import { LensPage, NotePage, LegalPage, NotFound } from './pages3';
import { NewsletterPage } from './espresso';
import { SolutionPage, SolutionsIndex } from './solutions';
import { CompanyPage } from './company';
import { Paths } from './paths';
import { Cases } from './cases';
import { Receipts } from './receipts';
import { People } from './people';
class Safe extends Component<{ children: RN }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? null : this.props.children; } }
import { ICONS } from './icons.js';
import { Ph } from './ph';
import { mp, trackCta, tag } from './track';

const PROMPT = '/revolution/contact.html';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* marks of tools and companies are grey (15.12): they take the ink they sit on */
Object.assign(ICONS, {
  X: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3Z"/></svg>',
  Substack: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M22.54 8.24H1.46V5.4h21.08v2.84ZM1.46 10.81V24L12 18.11 22.54 24V10.81H1.46ZM22.54 0H1.46v2.84h21.08V0Z"/></svg>',
});
const Mark = ({ n }: { n: string; c?: string }) => ICONS[n as keyof typeof ICONS]
  ? <i className="mark" dangerouslySetInnerHTML={{ __html: ICONS[n as keyof typeof ICONS] }} />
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
/* the pointing clip starts and ends on the same frame, so it loops without a seam; it tells the hero when a round
   begins and when the finger lands, and the scene around him follows (data/hero-story.ts) */
function useClipBeat() {
  const last = useRef(-1), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (e: { currentTarget: HTMLVideoElement }) => {
    const t = e.currentTarget.currentTime, prev = last.current; last.current = t;
    if (prev >= 0 && t >= prev) return;
    sendBeat('start'); clearTimeout(timer.current);
    timer.current = window.setTimeout(() => sendBeat('point'), Math.max(0, POINT - t * 1000));
  };
}
function Me() {
  const v = useTake();
  const still = v === '9' || v === '0'
    ? <img src="/revolution/h/me-point.webp" alt="Wojciech Luszczynski holding a laptop" width="1050" height="1350" fetchPriority="high" />
    : <img src="/revolution/h/me.webp" alt="Wojciech Luszczynski holding a laptop" width="1219" height="2100" fetchPriority="high" />;
  const [ok, set] = useState(false);
  const beat = useClipBeat();
  useEffect(() => set(false), [v]);
  const calm = useMQ('(prefers-reduced-motion: reduce)');
  /* Safari plays no transparent webm, so the pointing clip also ships as HEVC with alpha (.mov) */
  const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const can = /^[1-9]$/.test(v) && !calm && (!safari || v === '9');
  const ext = safari ? 'mov' : 'webm';
  if (!can) return still;
  return (
    <span className={'me' + (ok ? ' is-on' : '')}>
      {still}
      <video key={v} src={`/revolution/h/video/me-${v}.${ext}`} width={v === '9' ? 1050 : 822} height={v === '9' ? 1350 : 1416} autoPlay muted loop playsInline preload="auto" aria-hidden="true" onPlaying={() => set(true)} onTimeUpdate={v === '9' ? beat : undefined} />
    </span>
  );
}

const LINKS: [string, string, boolean?][] = [['Work', '#work'], ['About', 'about.html'], ['Library', 'library.html'], ['Insights', 'https://wojciech.io/insights/', true]];

/* ---------- nav: a floating island ---------- */
const Sun = () => <Ph n="sun" s={18} />;
const Moon = () => <Ph n="moon" s={18} />;


/* ---------- r28 menu, after Ramp's Products panel: named sections with a hairline, a grey icon tile, a title and one line;
   a grey Featured column on the right. Three triggers, each a panel; the panel morphs height and slides in the direction you move. ---------- */
type MItem = { g?: string; n?: string; t: string; d: string; href: string; ext?: boolean; icon?: string; mk?: string };
type MCol = { h: string; items: MItem[] };
type MFeat = { img: string; k: string; t: string; d: string; href: string; cta: string; ext?: boolean };
/* a group can have a Featured card (feat); the panel of Read shows its articles instead */
type MGroup = { k: string; label: string; cols: MCol[]; items: MItem[]; feat?: MFeat; foot?: MCol };
const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';
const grp = (k: string, label: string, cols: MCol[], feat?: MFeat, foot?: MCol): MGroup => ({ k, label, cols, feat, foot, items: cols.flatMap((c) => c.items) });
const MENU: MGroup[] = [
  grp('work', 'Work', [
    { h: 'Proof', items: [
      { g: 'case', t: 'Cases', d: 'Problem, build, result', href: 'cases.html' },
      { g: 'flow', t: 'The system', d: 'Before and after, one pipeline', href: './index.html#system' },
      { g: 'shelf', t: 'Library', d: 'Free tools, repos, prompts and demos', href: 'library.html' },
    ] },
    { h: 'Apps I built', items: [
      { icon: '/revolution/h/screen/relora-mark.svg', t: 'Relora', d: 'Who is waiting for your reply', href: 'app.html?app=relora' },
      { icon: '/revolution/h/screen/adsai-mark.svg', t: 'AdsAI', d: 'Where the ad budget leaks', href: 'app.html?app=adsai' },
      { icon: '/revolution/h/screen/growth-mark.svg', t: 'Growth B2C', d: 'The step where people stop', href: 'app.html?app=growth' },
      { icon: '/revolution/h/screen/woody-mark.svg', t: 'Woody', d: 'Drafts held until you say yes', href: 'app.html?app=woody' },
    ] },
  ], { img: '/revolution/h/menu/work.webp', k: 'Start here', t: 'One pipeline from account to reply', d: 'How a lead moves once the tools work as one.', href: './index.html#system', cta: 'See before and after' }),
  grp('solutions', 'Solutions', [
    { h: 'By problem', items: PROBLEMS.map((p) => ({ n: p.n, t: p.t, d: p.d, href: SOLUTION(p.slug) })) },
    { h: 'By role', items: ROLES.map((r) => ({ g: r.g, t: r.menu, d: r.d, href: `./index.html?role=${r.id}#broken` })) },
    /* team size in sales, marketing and growth; the same thresholds as the contact form, which opens on that answer */
    { h: 'By stage', items: [
      { g: 'st1', t: 'Founder-led sales', d: 'Up to 20 people in go-to-market', href: 'contact.html?size=0' },
      { g: 'st2', t: 'Building the team', d: '20 to 100 people in go-to-market', href: 'contact.html?size=1' },
      { g: 'st3', t: 'Growth has stalled', d: '100 to 500 people in go-to-market', href: 'contact.html?size=2' },
    ] },
  ], undefined, { h: 'Lenses', items: [
    { g: 'pipe', t: 'GTM', d: 'CRM, outbound and paid in one pipeline', href: 'gtm.html' },
    { g: 'mega', t: 'Marketing', d: 'Demand you can trace to revenue', href: 'marketing.html' },
    { g: 'up', t: 'Growth', d: 'One test a week, measured in revenue', href: 'growth.html' },
  ] }),
  grp('read', 'Read', [
    { h: 'Insights', items: [
      { g: 'book', t: 'All insights', d: '65 notes on GTM, CRM data and AI', href: 'insights.html' },
      { g: 'vs', t: 'Model comparisons', d: 'Head to head, scored on the work', href: 'insights.html' },
      { g: 'list', t: 'Operator playbooks', d: 'What I run, step by step', href: 'insights.html' },
    ] },
    { h: 'Use', items: [
      { g: 'cup', t: 'AI Espresso', d: 'One short note on what changed in AI', href: 'newsletter.html' },
      { g: 'stack', t: 'Stack', d: 'The tools that power my CLI', href: 'stack.html' },
    ] },
  ]),
  grp('me', 'About', [
    { h: 'Me', items: [
      { g: 'me', t: 'About me', d: 'Twenty years in B2B growth', href: 'about.html' },
      { g: 'cert', t: 'Certificates', d: 'Google, HubSpot, Reforge and more', href: 'about.html#certs' },
      { g: 'quote', t: 'References', d: 'What people I worked with say', href: 'about.html#references' },
    ] },
    { h: 'Talk', items: [
      { g: 'mail', t: 'Contact', d: 'Write a brief in four clicks', href: 'contact.html' },
      { g: 'cal', t: 'Book a call', d: 'Thirty minutes, English or Polish', href: CAL, ext: true },
      { mk: 'LinkedIn', t: 'LinkedIn', d: 'Updates and recommendations', href: 'https://www.linkedin.com/in/wojciech-luszczynski', ext: true },
      { mk: 'GitHub', t: 'GitHub', d: 'The code behind the apps', href: 'https://github.com/wojciechluszczynski', ext: true },
    ] },
  ], { img: '/revolution/h/menu/me.webp', k: 'Book a call', t: 'Thirty minutes on your revenue leak', d: 'You leave with one next step.', href: CAL, cta: 'Pick a time', ext: true }),
];
const ext = (e?: boolean) => (e ? { target: '_blank', rel: 'noopener' } : {});
/* menu glyphs: Phosphor Icons, regular weight. One family, one grid, one stroke.
   Copyright (c) 2023 Phosphor Icons, MIT License, https://github.com/phosphor-icons/core */
const GLYPH: Record<string, string> = {
  mic: 'M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V240a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z',
  pipe: 'M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z',
  mega: 'M228.54,86.66l-176.06-54A16,16,0,0,0,32,48V192a16,16,0,0,0,16,16,16,16,0,0,0,4.52-.65L136,181.73V192a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16v-29.9l28.54-8.75A16.09,16.09,0,0,0,240,138V102A16.09,16.09,0,0,0,228.54,86.66ZM136,165,48,192V48l88,27Zm48,27H152V176.82L184,167Zm40-54-.11,0L152,160.08V79.92l71.89,22,.11,0v36Z',
  up: 'M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z',
  flow: 'M245.66,74.34l-32-32a8,8,0,0,0-11.32,11.32L220.69,72H208c-49.33,0-61.05,28.12-71.38,52.92-9.38,22.51-16.92,40.59-49.48,42.84a40,40,0,1,0,.1,16c43.26-2.65,54.34-29.15,64.14-52.69C161.41,107,169.33,88,208,88h12.69l-18.35,18.34a8,8,0,0,0,11.32,11.32l32-32A8,8,0,0,0,245.66,74.34ZM48,200a24,24,0,1,1,24-24A24,24,0,0,1,48,200Z',
  book: 'M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z',
  vs: 'M239.43,133l-32-80h0a8,8,0,0,0-9.16-4.84L136,62V40a8,8,0,0,0-16,0V65.58L54.26,80.19A8,8,0,0,0,48.57,85h0v.06L16.57,165a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a7.92,7.92,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A7.92,7.92,0,0,0,239.43,133ZM56,184c-7.53,0-22.76-3.61-23.93-14.64L56,109.54l23.93,59.82C78.76,180.39,63.53,184,56,184Zm144-32c-7.53,0-22.76-3.61-23.93-14.64L200,77.54l23.93,59.82C222.76,148.39,207.53,152,200,152Z',
  list: 'M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z',
  cup: 'M80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm40,8a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,120,64Zm32,0a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,152,64Zm96,56v8a40,40,0,0,1-37.51,39.91,96.59,96.59,0,0,1-27,40.09H208a8,8,0,0,1,0,16H32a8,8,0,0,1,0-16H56.54A96.3,96.3,0,0,1,24,136V88a8,8,0,0,1,8-8H208A40,40,0,0,1,248,120ZM200,96H40v40a80.27,80.27,0,0,0,45.12,72h69.76A80.27,80.27,0,0,0,200,136Zm32,24a24,24,0,0,0-16-22.62V136a95.78,95.78,0,0,1-1.2,15A24,24,0,0,0,232,128Z',
  shelf: 'M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm6.62,31.47,46.82-10.05,3.34,15.9L146,97.53Zm6.64,31.57,46.82-10.06,13.3,63.24-46.82,10.06ZM216,197.94l-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm0,32h48v96H56Zm48,128H56V192h48v16Z',
  me: 'M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z',
  case: 'M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A16,16,0,0,0,24,72V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V72A16,16,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96ZM216,72v41.61A184,184,0,0,1,128,136a184.07,184.07,0,0,1-88-22.38V72Zm0,128H40V131.64A200.19,200.19,0,0,0,128,152a200.25,200.25,0,0,0,88-20.37V200ZM104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112Z',
  cert: 'M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z',
  quote: 'M100,56H40A16,16,0,0,0,24,72v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,100,56Zm0,80H40V72h60ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Zm0,80H156V72h60Z',
  cal: 'M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z',
  mail: 'M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM203.43,64,128,133.15,52.57,64ZM216,192H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z',
  stack: 'M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z',
  cap: 'M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z',
  chat: 'M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z',
  screen: 'M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z',
};
/* team size: one, two or three rising bars, drawn on the same 256 grid */
const BAR = ['M40,160h48v64H40Z', 'M104,112h48v112H104Z', 'M168,56h48v168H168Z'];
const BAR_O = ['', 'M104,112h48v112H104ZM116,124V212h24V124Z', 'M168,56h48v168H168ZM180,68V212h24V68Z'];
['st1', 'st2', 'st3'].forEach((k, n) => { GLYPH[k] = BAR.map((b, i) => (i <= n ? b : BAR_O[i])).join(''); });
const MIc = ({ m, cls, size }: { m: MItem; cls: string; size: number }) => (
  <span className={`${cls}${m.icon ? ` ${cls}--app` : ''}${m.n ? ` ${cls}--n` : ''}`}>{m.icon ? <img src={m.icon} alt="" width={size} height={size} /> : m.n ? <b translate="no">{m.n}</b> : m.mk ? <Mark n={m.mk} /> : <Glyph g={m.g!} />}</span>);
const Glyph = ({ g }: { g: string }) => <svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={GLYPH[g]} /></svg>;
const GLIDE = { type: 'spring', stiffness: 520, damping: 42, mass: 0.7 } as const;
/* the links of a group as plain large names; small = the quieter lists (role, stage) */
const Big = ({ c, close, small }: { c: MCol; close: () => void; small?: boolean }) => (
  <div className={`mb${small ? ' mb--s' : ''}`}><p className="rp__h">{c.h}</p>
    <ul>{c.items.map((m) => <li key={m.t}><a href={m.href} {...ext(m.ext)} {...mp(m.href, 'header')} onClick={close}><b>{m.t}<Ph n="arrow-right" s={16} /></b><small>{m.d}</small></a></li>)}</ul></div>);
const AppTiles = ({ c, close, at }: { c: MCol; close: () => void; at: string }) => <>{c.items.map((m) => (
  <a key={m.t} className="mapp" href={m.href} {...mp(m.href, at)} onClick={close}><AppArt k={m.href.split('app=')[1]} /><b>{m.t}</b><small>{m.d}</small></a>))}</>;
/* each group has its own layout, all of one height, so the panel never jumps between them */
function MegaBody({ g, close }: { g: MGroup; close: () => void }) {
  const [a, b, d] = g.cols, f = g.feat;
  return (
    <div className={`mp mp--${g.k}`}>
      {g.k === 'work' && <><Big c={a} close={close} /><div><p className="rp__h">{b.h}</p><div className="mp__apps"><AppTiles c={b} close={close} at="header" /></div></div></>}
      {g.k === 'solutions' && <>
        <div><p className="rp__h">{a.h}</p><div className="mp__prob">{a.items.map((m) => <a key={m.t} href={m.href} {...mp(m.href, 'header')} onClick={close}><span><b>{m.t}</b><small>{m.d}</small></span><ProblemArt n={m.n!} /></a>)}</div></div>
        <Big c={b} close={close} small /><Big c={d} close={close} small /></>}
      {g.k === 'read' && <><Big c={{ h: a.h, items: [...a.items, b.items[1]] }} close={close} /><div><p className="rp__h">Latest</p><div className="mp__notes"><Notes close={close} /></div></div>
        <div><p className="rp__h">Newsletter</p><Espresso id="nl-menu" close={close} /></div></>}
      {g.k === 'me' && <><Big c={{ h: a.h, items: [...a.items, b.items[0]] }} close={close} /><div><p className="rp__h">What people say</p><Said close={close} /></div>
        {f && <div><p className="rp__h">{f.k}</p><a className="mc mc--call" href={f.href} {...ext(f.ext)} {...mp(f.href, 'header')} onClick={close}><img src={f.img} alt="" decoding="async" /><span><b>{f.t}</b><small>{f.d}</small><i>{f.cta} <Ph n="arrow-right" s={14} /></i></span></a></div>}</>}
    </div>
  );
}
function Mega({ at, close }: { at: string; close: () => void }) {
  const g = MENU.find((x) => x.k === at)!, foot = MENU.find((x) => x.foot)!.foot;
  const idx = MENU.findIndex((x) => x.k === at);
  const prev = useRef(idx), dir = idx === prev.current ? 0 : idx > prev.current ? 1 : -1;
  useEffect(() => { prev.current = idx; }, [idx]);
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | null>(null);
  useLayoutEffect(() => { const el = inner.current; if (!el) return; const ro = new ResizeObserver(() => setH(el.offsetHeight)); ro.observe(el); setH(el.offsetHeight); return () => ro.disconnect(); }, []);
  return (
    <div className="rp__sz" style={{ height: h ?? undefined }}>
      <div className="rp" ref={inner} role="region" aria-label={g.label} style={vars({ '--dir': dir })}>
        <MegaBody g={g} key={at} close={close} />
        <div className="rp__foot">
          {foot && <><p className="rp__h">{foot.h}</p>
          <ul>{foot.items.map((m) => <li key={m.t}><a href={m.href} onClick={close}><Glyph g={m.g!} /><b>{m.t}</b></a></li>)}</ul></>}
          <span className="rp__talk"><a href="https://www.linkedin.com/in/wojciech-luszczynski" target="_blank" rel="noopener" onClick={close}>LinkedIn</a><a href="https://github.com/wojciechluszczynski" target="_blank" rel="noopener" onClick={close}>GitHub</a><a href="mailto:hello@wojciech.io" onClick={close}>hello@wojciech.io</a><a className="rp__book" href={CAL} target="_blank" rel="noopener" {...mp(CAL, 'header')} onClick={close}>Book a call <Ph n="arrow-right" /></a></span>
        </div>
      </div>
    </div>
  );
}

/* ---------- phone menu: Ramp/Perk pattern. Three groups fold open one at a time, every row has an icon, a name and one
   line on what is behind it, and the two actions sit in a bar at the bottom where the thumb is. ---------- */
/* Phone and tablet menu (15.12, after Webb+, Clay, Stripe and NVRMND): a card that grows out of the bar over a dimmed page,
   numbered top-level entries, a tap drills into the group (Stripe's chevrons) instead of an accordion, and the way in at the
   foot: e-mail, socials, language and the lime Book a call in thumb reach. On a tablet the card sits under the button. */
function Sheet({ close }: { close: () => void }) {
  const [at, setAt] = useState<string | null>(null);
  /* the entry that has focus on the first level: the top one at first, then the group the reader came back from */
  const [from, setFrom] = useState(MENU[0].k);
  const entry = useRef<HTMLButtonElement>(null), back = useRef<HTMLButtonElement>(null);
  useEffect(() => { (at ? back : entry).current?.focus({ preventScroll: true }); }, [at]);
  const g = MENU.find((x) => x.k === at);
  return (
    <div className="sheet" id="menu" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={`sm${g ? ' is-in' : ''}`}>
        <div className="sm__track">
          <nav aria-label="Main" className="sm__l1" inert={!!g}>
            <ol>{MENU.map((x, i) => (
              <li key={x.k} style={vars({ '--i': i })}><button ref={x.k === from ? entry : undefined} type="button" onClick={() => { setFrom(x.k); setAt(x.k); }}>
                <small translate="no">{String(i + 1).padStart(2, '0')}</small><span>{x.label}</span><Ph n="arrow-right" s={20} />
              </button></li>))}</ol>
            {MENU[0].feat && <a className="sm__feat sm__feat--l1" href={MENU[0].feat.href} {...ext(MENU[0].feat.ext)} {...mp(MENU[0].feat.href, 'mobile_nav')} onClick={close}>
              <span className="sm__ft"><small>{MENU[0].feat.k}</small><b>{MENU[0].feat.t}</b><i>{MENU[0].feat.cta} <Ph n="arrow-right" s={14} /></i></span>
            </a>}
          </nav>
          <div className="sm__l2" inert={!g}>
            {g && <>
              <button ref={back} type="button" className="sm__back" onClick={() => setAt(null)}><Ph n="arrow-left" s={18} />{g.label}</button>
              {[...g.cols, ...(g.foot ? [g.foot] : [])].map((c) => (
                <div key={c.h} className="sm__col">
                  <p className="sm__h">{c.h}</p>
                  {c.items[0].icon ? <div className="sm__apps"><AppTiles c={c} close={close} at="mobile_nav" /></div> : <ul>{c.items.map((it) => (
                    <li key={it.t}><a href={it.href} {...ext(it.ext)} {...mp(it.href, 'mobile_nav')} onClick={close}>
                      <MIc m={it} cls="sm__ic" size={36} />
                      <span className="sm__t"><b>{it.t}</b><small>{it.d}</small></span>
                    </a></li>))}</ul>}
                </div>))}
              {g.k === 'read' && <><div className="sm__col"><p className="sm__h">Latest</p><div className="sm__notes"><Notes close={close} /></div></div>
                <div className="sm__col"><p className="sm__h">Newsletter</p><Espresso id="nl-sheet" close={close} /></div></>}
              {g.k === 'me' && <div className="sm__col"><p className="sm__h">What people say</p><div className="sm__said"><Said close={close} /></div></div>}
              {g.feat && <a className="sm__feat" href={g.feat.href} {...ext(g.feat.ext)} {...mp(g.feat.href, 'mobile_nav')} onClick={close}>
                <span className="sm__pic"><img src={g.feat.img} alt="" loading="lazy" decoding="async" /></span>
                <span className="sm__ft"><small>{g.feat.k}</small><b>{g.feat.t}</b><i>{g.feat.cta} <Ph n="arrow-right" s={14} /></i></span>
              </a>}
            </>}
          </div>
        </div>
        <div className="sm__foot">
          <p className="sm__reach"><a href="mailto:hello@wojciech.io">hello@wojciech.io</a><span><a href="https://www.linkedin.com/in/wojciech-luszczynski" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/wojciechluszczynski" target="_blank" rel="noopener">GitHub</a></span></p>
          <LangRow />
          <div className="sm__bar">
            <a className="sm__btn sm__btn--go" href={CAL} target="_blank" rel="noopener" {...mp(CAL, 'mobile_nav')} onClick={close}>Book a call<Ph n="arrow-right" s={18} /></a>
            <a className="sm__btn" href={PROMPT} onClick={close}>How can I help</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Nav({ theme, flip }: { theme: string; flip: () => void }) {
  const [up, setUp] = useState(false);
  /* the bar stands on the always-dark footer: it takes the dark look there, in the light theme too */
  const [foot, setFoot] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const [mm, setMm] = useState<string | null>(null);
  const [mx, setMx] = useState(0);
  const t = useRef<number>(0);
  const show = (k: string | null, d = 0) => { if (d && typingInMenu()) return; clearTimeout(t.current); t.current = window.setTimeout(() => setMm(k), d); };
  /* closed on purpose: a hover that is still waiting must not open it again */
  const shut = () => { clearTimeout(t.current); setMm(null); };
  useEffect(() => { if (!mm) return; const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; const top = document.querySelector<HTMLElement>('.nav__groups > [aria-expanded="true"]'); if (document.activeElement?.closest('.nav__groups')) top?.focus({ preventScroll: true }); shut(); }; const out = (e: PointerEvent) => { if (!(e.target as Element).closest('.nav')) shut(); }; addEventListener('keydown', esc); addEventListener('pointerdown', out); return () => { removeEventListener('keydown', esc); removeEventListener('pointerdown', out); }; }, [mm]);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; setOpen(false); menuBtn.current?.focus({ preventScroll: true }); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, [open]);
  useEffect(() => {
    const end = document.querySelector('.end');
    const on = () => { setUp(scrollY > 24); setFoot(!!end && end.getBoundingClientRect().top < 76); };
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, []);
  return (<>
    <header className={`nav${up || mm ? ' is-up' : ''}${mm ? ' has-mm' : ''}${foot && !open ? ' on-dark' : ''}${open ? ' is-open' : ''}`}>
      <a className="logo" href="./index.html" translate="no" aria-label="Wojciech Luszczynski, home"><Mk /><span className="wm wm--dom" aria-hidden="true">wojciech<em>.io</em></span></a>
      <nav aria-label="Main" className="nav__groups" onPointerLeave={() => show(null, 260)} onPointerEnter={() => mm && show(mm)}>
        {MENU.map((g) => <button key={g.k} type="button" className={mm === g.k ? 'on' : ''} aria-expanded={mm === g.k} onPointerEnter={(e) => { if (e.pointerType !== 'mouse') return; setMx(e.currentTarget.getBoundingClientRect().left + e.currentTarget.offsetWidth / 2 - (e.currentTarget.closest('.nav') as HTMLElement).getBoundingClientRect().left); show(g.k, mm ? 110 : 90); }} onClick={(e) => { setMx(e.currentTarget.getBoundingClientRect().left + e.currentTarget.offsetWidth / 2 - (e.currentTarget.closest('.nav') as HTMLElement).getBoundingClientRect().left); show(mm === g.k ? null : g.k); }}>{mm === g.k && <motion.i layoutId="nav-hi" className="nav__hi" aria-hidden="true" transition={GLIDE} />}<span>{g.label}</span><Ph n="caret-down" s={12} /></button>)}
        <div className={`mm__wrap${mm ? ' is-open' : ''}`} style={vars({ '--mx': `${mx}px` })} onPointerEnter={() => show(mm)}>
          <i className="mm__caret" aria-hidden="true" />
          {mm && <Mega at={mm} close={() => setMm(null)} />}
        </div>
      </nav>
      <LangPick />
      <button className="nav__theme" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        <span className={theme === 'dark' ? '' : 'on'}><Moon /></span><span className={theme === 'dark' ? 'on' : ''}><Sun /></span>
      </button>
      <a className="nav__cta" href={CAL} target="_blank" rel="noopener" {...mp(CAL, 'header')}>Book a call<i aria-hidden="true"><Ph n="arrow-right" /></i></a>
      <button ref={menuBtn} className="nav__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}><span>{open ? 'Close' : 'Menu'}</span><i aria-hidden="true" /></button>
    </header>
    <i className={`nav__scrim${mm ? ' is-on' : ''}`} aria-hidden="true" />
    {open && <Sheet close={() => setOpen(false)} />}
  </>);
}

/* ---------- prompt: a composer. It types the problems people bring, one after another, until somebody takes over ---------- */
const ASKS = ['Leads go cold after the first call', 'Ads are eating the budget', 'The funnel drops at sign-up', 'Nobody trusts the CRM'];
const TIPS: [string, RN][] = [
  ['Leads', <><circle cx="12" cy="8" r="4" /><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" /></>],
  ['Ads', <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12h.01" /></>],
  ['Funnel', <path d="M3.5 5h17l-6.5 7.800V19l-4-2v-4.200z" />],
  ['CRM', <><ellipse cx="12" cy="5.5" rx="7.5" ry="3" /><path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" /></>],
];
/* One sentence, shown up to its k-th letter. The whole text stays in the page (i18n.ts swaps it there), only the width of
   its box follows the letters, so the cursor after it needs no position of its own and Arabic types from the right. */
function typeText(el: HTMLElement, back: boolean, done?: () => void): () => void {
  const text = el.firstChild, n = text?.textContent?.length ?? 0, range = document.createRange(), w: number[] = [0];
  for (let k = 1; text && k <= n; k += 1) { range.setStart(text, 0); range.setEnd(text, k); w.push(range.getBoundingClientRect().width); }
  let k = back ? n : 0, t = 0;
  const step = () => {
    el.style.width = `${w[k] ?? 0}px`;
    if (k === (back ? 0 : n)) { if (!back) el.style.width = ''; done?.(); return; }
    k += back ? -1 : 1;
    t = window.setTimeout(step, back ? 11 : 26 + ((k * 37) % 5) * 9);
  };
  step();
  return () => { clearTimeout(t); el.style.width = ''; };
}
function Prompt({ big, flow, beat, spot }: { big?: boolean; flow?: boolean; beat?: boolean; spot?: string }) {
  const [i, set] = useState(0);
  const [val, setVal] = useState('');
  const [focus, setFocus] = useState(false);
  const still = focus || !!val;
  const ph = useRef<HTMLSpanElement>(null), typed = useRef(0);
  const [put, setPut] = useState(false);
  const [pick, setPick] = useState(-1);
  useLayoutEffect(() => {
    if (calm() || still) return;
    let stop = () => {};
    const line = () => ph.current?.querySelector<HTMLElement>('.on');
    const next = () => { const el = line(); if (!el) return; stop(); setPut(false); stop = typeText(el, true, () => set((k) => (k + 1) % ASKS.length)); };
    if (typed.current !== i) { typed.current = i; const el = line(); if (el) stop = typeText(el, false, () => setPut(true)); }
    /* in the hero with him in the middle the question changes as the pulse he sends arrives */
    if (beat) { let t = 0; const off = onBeat((b) => { if (b === 'point') t = window.setTimeout(next, 1000); }); return () => { off(); clearTimeout(t); stop(); }; }
    const t = setTimeout(next, 4600);
    return () => { clearTimeout(t); stop(); };
  }, [still, beat, i]);
  /* r21: the CLI answers for real. POST /api/ask (tools/ask-api.ts, Claude on the dev server) streams plain text.
     Without a key on the server the panel says so and links the word-matching prompt page instead. */
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, off]);
  /* on a phone the answer stands under the prompt: bring it into the window when it opens, and when it is complete only if
     it is still partly on screen, so a visitor who scrolled on is not pulled back */
  const asked = useRef(0);
  useEffect(() => {
    const el = log.current;
    if (!flow || !turns.length || !el) return;
    const r = el.getBoundingClientRect(), opened = turns.length > asked.current;
    asked.current = turns.length;
    if (opened || (r.bottom > 0 && r.top < innerHeight)) el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  }, [flow, busy, turns.length, off]);
  useEffect(() => () => ctl.current?.abort(), []);
  const ask = async (raw: string, via = 'Prompt submit') => {
    const q = raw.trim();
    if (!q || busy) return;
    trackCta(via, spot ?? (flow ? 'hero_mobile' : big ? 'footer' : 'hero'));
    const next: Turn[] = [...turns, { role: 'user', content: q }];
    setTurns([...next, { role: 'assistant', content: '' }]); setVal(''); setPick(-1); setBusy(true); setOff(null);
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
  /* the sentence as it stands on the page, so it goes in in the visitor's language */
  const field = useRef<HTMLInputElement>(null), said = useRef<string[]>([]);
  const pickTip = (k: number) => { setPick(k); ph.current?.querySelectorAll('span').forEach((e, n) => { said.current[n] = e.textContent ?? ''; }); setVal(said.current[k] || ASKS[k]); field.current?.focus({ preventScroll: true }); };
  const close = () => { ctl.current?.abort(); setTurns([]); setOff(null); setBusy(false); };
  const send = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); void ask(val); };
  const open = turns.length > 0 || !!off;
  const lastQ = [...turns].reverse().find((t) => t.role === 'user')?.content ?? off;
  return (
    <div className={`ask${big ? ' ask--big' : ''}${flow ? ' ask--flow' : ''}${open ? ' is-chat' : ''}${put ? ' is-put' : ''}`}>
      {open && <div className="chat" ref={log} role="log" aria-live="polite" aria-label="Answer">
        <button type="button" className="chat__x" onClick={close} aria-label="Close the answer">×</button>
        {turns.map((t, k) => t.role === 'user'
          ? <p key={k} className="chat__q">{t.content}</p>
          : <div key={k} className="chat__a">{t.content ? linkify(t.content) : <i className="chat__dots" aria-label="Thinking"><b /><b /><b /></i>}</div>)}
        {big && !busy && lastQ && <a className="chat__book" href={CAL} target="_blank" rel="noopener" {...tag('Book a call', 'end_prompt')} data-book-question={lastQ}>Book a call about this<i aria-hidden="true"><Ph n="arrow-right" /></i></a>}
        {off && <p className="chat__off"><span>Live answers are off in this preview.</span> <a href={`${PROMPT}?q=${encodeURIComponent(off)}`}>See the matching plan and tools <Ph n="arrow-right" /></a></p>}
      </div>}
      <form className="ask__box" onSubmit={send} onPointerDown={(e) => { if (!(e.target as Element).closest('button, input')) { e.preventDefault(); field.current?.focus({ preventScroll: true }); } }}>
        <span className="ask__field">
          <input ref={field} name="q" maxLength={300} value={val} onChange={(e) => { setVal(e.target.value); setPick(-1); }} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} aria-label="Describe what is broken" autoComplete="off" />
          {!val && (open
            ? <span className="ask__ph" aria-hidden="true"><span className="on">{busy ? 'Answering…' : 'Ask a follow-up…'}</span></span>
            : <span className="ask__ph" ref={ph} aria-hidden="true">{ASKS.map((a, k) => <span key={a} className={k === i ? 'on' : ''}>{a}</span>)}<i className="ask__cur" /></span>)}
        </span>
        <span className="ask__tips">{TIPS.map(([t, icon], k) => <button key={t} type="button" className={k === (val || open ? pick : i) ? 'on' : ''} onClick={() => pickTip(k)}><svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>{t}</button>)}</span>
        <button className="ask__send" aria-label="Ask" disabled={busy}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
      </form>
    </div>
  );
}
type Turn = { role: 'user' | 'assistant'; content: string };
/* plain text from the model; URLs become links, the calendar link becomes the call button */
/* only a link whose host is cal.com becomes the booking button; a URL that merely contains 'cal.com/' stays a plain link */
const isCal = (u: string) => { try { const h = new URL(u.replace(/[.,]$/, '')).hostname; return h === 'cal.com' || h.endsWith('.cal.com'); } catch { return false; } };
const linkify = (t: string) => t.split(/(https?:\/\/[^\s)]+)/g).map((p, k) => !/^https?:\/\//.test(p) ? p
  : isCal(p) ? <a key={k} className="chat__book" href={p.replace(/[.,]$/, '')} {...mp(p.replace(/[.,]$/, ''), 'prompt_answer')} target="_blank" rel="noopener">Book a 30-minute call<i aria-hidden="true"><Ph n="arrow-right" /></i></a>
  : <a key={k} href={p.replace(/[.,]$/, '')} target="_blank" rel="noopener">{p.replace(/^https?:\/\//, '').replace(/[.,]$/, '')}</a>);

/* ---------- hero: one 1440×900 composition, scaled as a whole, so nothing collides at any desktop width ---------- */
type P = [number, number];
type Cluster = { hub: P; to: P; c1: P; c2: P; nodes: [string, number, number][] };
const CLUSTERS: Cluster[] = [
  { hub: [213, 192], to: [540, 610], c1: [560, 192], c2: [440, 420], nodes: [['AWS', 60, 134], ['Kubernetes', 162, 134], ['Docker', 264, 134], ['GitHub', 366, 134], ['Cloudflare', 60, 250], ['Supabase', 162, 250], ['Terminal', 264, 250], ['Sentry', 366, 250]] },
  { hub: [1227, 192], to: [850, 610], c1: [890, 192], c2: [990, 420], nodes: [['BigQuery', 1074, 134], ['PostHog', 1176, 134], ['GA4', 1278, 134], ['Looker', 1380, 134], ['Google Ads', 1074, 250], ['Meta', 1176, 250], ['LinkedIn', 1278, 250], ['Semrush', 1380, 250]] },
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

/* one figure, a small line by the portrait (TRESC-HOME 5.1, question 6) */

const MTOOLS = ['Claude', 'HubSpot', 'Google Ads', 'GA4', 'n8n', 'Salesforce', 'OpenAI', 'Meta', 'PostHog', 'Zapier', 'Figma', 'Supabase'];
type MNode = { n: string; x: number; y: number };
const T2 = 13;
type MGrp = { hub: [number, number]; to: [number, number]; nodes: MNode[] };
function PhoneNet() {
  const me = useRef<HTMLDivElement>(null);
  const [g, setG] = useState<{ w: number; h: number; groups: MGrp[] } | null>(null);
  useLayoutEffect(() => {
    const el = me.current?.parentElement; if (!el) return;
    const lay = () => {
      const R = el.getBoundingClientRect(), T = 30, GAP = 14;
      const head = el.querySelector('.hero__sub')?.getBoundingClientRect(), arch = el.querySelector('.mphoto__arch')?.getBoundingClientRect();
      if (!head || !arch) return;
      /* the text reads as one block; the tools sit in the band under it, a group either side of the head */
      type Z = [number, number, number, number];
      const mid = arch.left - R.left + arch.width / 2, y0 = head.bottom - R.top + 20, y1 = y0 + 2 * T + GAP;
      const A: Z = [16, mid - 64, y0, y1], B: Z = [mid + 64, R.width - 16, y0, y1];
      const fit = (n: number) => Math.max(0, Math.floor((n + GAP) / (T + GAP)));
      const cols = Math.min(3, fit(A[1] - A[0]), fit(B[1] - B[0])), rows = Math.min(2, fit(A[3] - A[2]), fit(B[3] - B[2]));
      const fill = ([x0, x1, y0, y1]: Z) => {
        const out: [number, number][] = [];
        const ox = x0 + (x1 - x0 - (cols * T + (cols - 1) * GAP)) / 2, oy = y0 + (y1 - y0 - (rows * T + (rows - 1) * GAP)) / 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([ox + c * (T + GAP) + T / 2, oy + r * (T + GAP) + T / 2]);
        return out;
      };
      const a = fill(A), b = fill(B);
      /* as on desktop: each group of tools wires into a hub just below it, and one trunk runs from the hub into its
         shoulder of the arch, just inside the curve, so it ends behind the arch */
      const cx = arch.left - R.left + arch.width / 2, ay = arch.top - R.top + arch.width * 0.1 + 8;
      let k = 0;
      const grp = (pts: [number, number][], z: Z): MGrp | null => {
        if (!pts.length) return null;
        const side = (z[0] + z[1]) / 2 > cx ? 1 : -1;
        const hx = pts.reduce((s, p) => s + p[0], 0) / pts.length, hy = Math.max(...pts.map((p) => p[1])) + T / 2 + 16;
        return { hub: [hx, hy], to: [cx + (side > 0 ? 0.2 : -0.28) * arch.width, ay + 18], nodes: pts.map(([x, y]) => ({ n: MTOOLS[k++], x, y })) };
      };
      const groups = [grp(a, A), grp(b, B)].filter((x): x is MGrp => !!x);
      setG({ w: R.width, h: ay + 22, groups });
    };
    lay();
    const ro = new ResizeObserver(lay); ro.observe(el);
    document.fonts?.ready.then(lay);
    return () => ro.disconnect();
  }, []);
  if (!g) return <div className="mnet" ref={me} aria-hidden="true" />;
  return (
    <div className="mnet" ref={me} aria-hidden="true" style={{ height: `${g.h}px` }}>
      <svg width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`}>
        {g.groups.map(({ hub: [hx, hy], to: [tx, ty], nodes }, j) => (
          <g key={j} style={vars({ '--k': j })}>
            {nodes.map(({ n, x, y }, i) => { const sy = y + T2; const my = (sy + hy) / 2; return <path key={n} className="mwire" pathLength={1} style={vars({ '--i': i })} d={`M${x.toFixed(1)} ${sy.toFixed(1)} C${x.toFixed(1)} ${my.toFixed(1)} ${hx.toFixed(1)} ${my.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`} />; })}
            <path className="mtrunk" pathLength={1} d={`M${hx.toFixed(1)} ${hy.toFixed(1)} C${hx.toFixed(1)} ${((hy + ty) / 2).toFixed(1)} ${tx.toFixed(1)} ${((hy + ty) / 2).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`} />
            <path className="mpulse" pathLength={1} d={`M${hx.toFixed(1)} ${hy.toFixed(1)} C${hx.toFixed(1)} ${((hy + ty) / 2).toFixed(1)} ${tx.toFixed(1)} ${((hy + ty) / 2).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`} />
            <circle className="hub" cx={hx} cy={hy} r="4.5" />
          </g>))}
      </svg>
      {g.groups.flatMap((q) => q.nodes).map(({ n, x, y }, i) => <span key={n} className="mnode" style={vars({ left: `${x}px`, top: `${y}px`, '--i': i })}><Mark n={n} /></span>)}
    </div>
  );
}

/* he points: one pulse runs from the tools through the wires, then the prompt lights up (.is-go, app.css) */
function useGo(ref: RefObject<HTMLElement | null>) {
  useEffect(() => { if (calm()) return; return onBeat((b) => ref.current?.classList.toggle('is-go', b === 'point')); }, [ref]);
}

/* The same two sentences on a wide screen (one either side of him, line by line) and on a phone (one block, the breaks
   are off): a translation is written once. */
const CLAIM = <><span className="head__l"><b>Your CRM <br />knows who <br />wants to buy.</b></span>{' '}<span className="head__r"><b>Your reps <br /><mark>don’t yet.</mark></b></span></>;
const CLAIM_SUB = <p className="hero__sub">I give them a call list every morning.</p>;

/* phone: headline, then him in the grey room with the tools either side of his head, the prompt */
function PhoneHero() {
  const ref = useRef<HTMLElement>(null);
  useGo(ref);
  return (
    <section className="mhero" ref={ref}>
      <PhoneNet />
      <h1 className="mhead">{CLAIM}</h1>
      {CLAIM_SUB}
      <div className="mphoto"><i className="hero__room" aria-hidden="true" /><i className="mphoto__arch" aria-hidden="true" /><Me /></div>
      <Prompt flow beat />
    </section>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useGo(ref);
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
        <i className="hero__room" aria-hidden="true" />
        <div className="arch" aria-hidden="true"><i className="arch__ring arch__ring--far" /><i className="arch__ring" /><i className="arch__ring arch__ring--far2" /><i className="arch__side" /><i className="arch__fill">{[1, 2, 3, 4].map((i) => <i key={i} className="arch__d" style={vars({ '--n': i })} />)}<i className="arch__beam" /><i className="arch__ue" /></i><i className="arch__floor" /></div>
        <div className="person"><Me /></div>
        <div className="hero__copy"><h1 className="head">{CLAIM}</h1>{CLAIM_SUB}</div>
        <Net />
        <Prompt beat />
      </div>
    </section>
  );
}

/* ---------- before / after: the same 36 things, loose and then in order ---------- */
const COLS: [string, string, string[]][] = [
  ['Accounts', 'var(--ink)', ['LinkedIn', 'Apollo', 'Account list', 'ICP brief', 'Trial sign-ups', 'Account store']],
  ['Enrich', 'var(--ink)', ['Clearbit', 'Enrichment worker', 'HubSpot', 'Enrichment flow', 'Product usage', 'Data checks']],
  ['Score', 'var(--ink)', ['Claude', 'GA4', 'Tag Manager', 'Intent query', 'Scoring rules', 'Score reason']],
  ['Draft', 'var(--ink)', ['Claude Code', 'Intro email', 'Content brief', 'Visual assets', 'Landing variant', 'Landing page']],
  ['Human check', 'var(--ink)', ['Slack', 'Review', 'Gmail', 'Owner', 'Voice check', 'Failed runs']],
  ['Review queue', 'var(--ink)', ['Pipedrive', 'Weekly review', 'Pipeline dashboard', 'Previews', 'Replies', 'Win and loss notes']],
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
      <span className="app__shot app__shot--clean"><img className="app__ico" src={`/revolution/h/screen/${k}-mark.svg`} alt="" width="40" height="40" /><img className="app__scr" src={`/revolution/h/screen/${k}-${theme}.webp`} alt={`${name}: ${line}`} width="1400" height="875" loading="lazy" decoding="async" /></span>
      <span className="app__foot"><span><b translate="no">{name}</b><small>{line}</small></span><i aria-hidden="true"><Ph n="arrow-right" /></i></span>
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
  const n = PEOPLE.length, who = PEOPLE[at];
  return (
    <section className={`ppl wrap${seen ? ' in' : ''}`} ref={ref}>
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
          <figcaption><b>{who.name}</b><span>{who.role}</span><span>{who.rel}</span><a href={who.li} target="_blank" rel="noopener">LinkedIn <Ph n="arrow-up-right" /></a></figcaption>
          <div className="ppl__nav"><button type="button" aria-label="Previous person" onClick={() => setAt((at + n - 1) % n)}><Ph n="arrow-left" /></button><button type="button" aria-label="Next person" onClick={() => setAt((at + 1) % n)}><Ph n="arrow-right" /></button><i>{at + 1} / {n}</i></div>
        </figure>
      </div>
    </section>
  );
}

/* The 3D tiles (public/revolution/h/brand/3d): the same shapes as the logo, rendered. From 40px up; smaller places use flat icons. */
const Tile3d = ({ n }: { n: string }) => <img className="tile3d" src={`/revolution/h/brand/3d/${n}.webp`} alt="" width="96" height="96" loading="lazy" decoding="async" />;
const TILE: Record<string, string> = { espresso: 'espresso', insights: 'insights', work: 'library' };

const Filled = ({ n }: { n: string }) => <i className="mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d={markPath(n)} /></svg></i>;
const SOC: [string, string, string][] = [['LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski', 'LinkedIn'], ['GitHub', 'https://github.com/wojciechluszczynski', 'GitHub'], ['X', 'https://twitter.com/w_luszczynski', 'X'], ['Substack', 'https://substack.com/@wojciechluszczynski', 'Substack'], ['Spotify', SPOTIFY, 'Spotify']];
/* the same small line icons as the navigation, one per link */
const FOOT: [string, [string, string, string, boolean?][]][] = [
  ['Work', [['flow', 'Selected work', './index.html#work'], ['case', 'Cases', 'cases.html'], ['pipe', 'GTM', 'gtm.html'], ['mega', 'Marketing', 'marketing.html'], ['up', 'Growth', 'growth.html']]],
  ['Read', [['book', 'Insights', 'insights.html'], ['cup', 'AI Espresso', 'newsletter.html'], ['mic', 'Podcast', SPOTIFY, true], ['cap', 'AI Academy', 'https://wojciech.io/apps/academy/', true], ['shelf', 'Library', 'library.html']]],
  ['About', [['me', 'About me', 'about.html'], ['stack', 'Stack', 'stack.html'], ['cert', 'Certificates', 'about.html#certs'], ['screen', 'NotchCue', 'https://wojciech.io/apps/notch/', true]]],
  ['Talk', [['chat', 'How can I help', PROMPT], ['cal', 'Book a call', CAL, true], ['mail', 'Contact', 'contact.html']]],
];

/* r21: the end is the hero again, at night: dark room, quiet photo, the question on the lime slab, then a real footer */
const READS: [string, string, string, string, string, boolean][] = [
  ['espresso', 'AI Espresso', 'Three AI stories with your first coffee. Under three minutes.', 'Read the newsletter', 'newsletter.html', false],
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
          <a key={k} className={`read read--${k}`} href={R(url)} {...mp(url, 'reads')} style={vars({ '--i': i })} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
            <img src={`/revolution/h/scene/${k}.webp`} alt="" width="1280" height="720" loading="lazy" decoding="async" />
            <span className="read__txt"><Tile3d n={TILE[k]} /><b>{h}</b><span>{p}</span><i>{cta} <em aria-hidden="true"><Ph n="arrow-right" /></em></i></span>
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
      <div className="end__in">
        <h2 className="end__h"><span>Where does your</span><span><b>revenue leak?</b></span></h2>
        <Prompt big />
      </div>
      <footer className="pf">
        <div className="pf__in">
          <div className="pf__id">
            <a className="logo pf__logo" href="./index.html" translate="no" aria-label="Wojciech Luszczynski, home"><Mk /><span className="wm"><i>Wojciech</i><b>Luszczynski</b></span></a>
            <p>Revenue systems for B2B teams. I build them, then run them with you.</p>
            <span className="pf__acts"><a className="pf__btn" href={CAL} target="_blank" rel="noopener" {...mp(CAL, 'footer')}>Book a call <i aria-hidden="true"><Ph n="arrow-right" /></i></a><a className="pf__btn pf__btn--ghost" href={R("contact.html")}>Write a brief</a></span>
          </div>
          <div className="pf__cols">{FOOT.map(([h, items]) => <nav key={h} aria-label={h}><h3>{h}</h3>{items.map(([g, t, u, ext]) => <a key={t} href={R(u)} {...mp(u, 'footer')} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}><Glyph g={g} /><span>{t}</span></a>)}</nav>)}</div>
        </div>
        <div className="pf__base">
          <span className="pf__socs">{SOC.map(([t, u, mk]) => <a key={t} href={u} target="_blank" rel="noopener" aria-label={t} title={t}>{markPath(mk) ? <Filled n={mk} /> : <Mark n={mk} />}</a>)}<a href={feedHref()} target="_blank" rel="noopener" aria-label="RSS" title="RSS"><Filled n="RSS" /></a></span>
          <span>© 2026</span>
          <a href={R('privacy.html')}>Privacy</a>
          <a href={R('cookies.html')}>Cookies</a>
          <button type="button" className="pf__ck" data-consent-open="">Cookie settings</button>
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
        <a className="btn" href={R('library.html')}>Everything in the Library<i aria-hidden="true"><Ph n="arrow-right" /></i></a>
      </div>
      <Apps />
    </section>
    <Cases />
    <Receipts />
    <Paths />
    <People />
    <Reads />
    <End />
  </>);
}

function Page() {
  const phone = useMQ(PHONE);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme!);
  /* The shell's theme-color metas follow the system scheme. A saved or toggled theme can differ from it,
     so both metas take the page colour of the theme actually shown. */
  useEffect(() => {
    const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    if (paper) document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = paper; });
  }, [theme]);
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const run = () => { document.documentElement.dataset.theme = next; setTheme(next); };
    try { localStorage.setItem('ws-theme', next); } catch {}
    const d = document as Document & { startViewTransition?: (f: () => void) => void };
    /* The crossfade needs a picture of the old page first, and the theme waits for it. WebKit paints that picture on the
       main thread: on a slow phone the page can freeze for seconds after the tap. So phones and touch screens switch at once. */
    const fade = !phone && !calm() && matchMedia('(hover: hover) and (pointer: fine)').matches;
    d.startViewTransition && fade ? d.startViewTransition(run) : run();
  };
  /* Definic is in the strip only, on his word (Wojciech, 16.12.2026). It is not a role in cv.ts, so no page claims a title or results there. */
  const logos = [{ src: '/revolution/assets/logos/definic.svg', alt: 'Definic' } as (typeof roles)[number]['logos'][number], ...roles.flatMap((r) => r.logos)];
  const pg = document.body.dataset.page;
  if (pg) return (<>
    <Nav theme={theme} flip={flip} />
    {pg === 'insights' ? <InsightsPage /> : pg === 'insight' ? <InsightPage /> : pg === 'library' ? <LibraryPage theme={theme} /> : pg === 'cases' ? <CasesPage /> : pg === 'stack' ? <StackPage Mark={Mark} /> : pg === 'app' ? <AppPage theme={theme} /> : pg === 'contact' ? <ContactPage /> : pg === 'lens' ? <LensPage Mark={Mark} /> : pg === 'solution' ? <SolutionPage /> : pg === 'solutions' ? <SolutionsIndex /> : pg === 'company' ? <CompanyPage /> : pg === 'note' ? <NotePage /> : pg === 'newsletter' ? <NewsletterPage Mark={Mark} /> : pg === 'privacy' || pg === 'cookies' ? <LegalPage kind={pg} /> : pg === '404' ? <NotFound /> : <AboutPage Mark={Mark} Quote={Quote} />}
    <End />
    <BookDialog />
  </>);
  const variant = shownHero();
  return (<>
    <Nav theme={theme} flip={flip} />
      {!phone && new URLSearchParams(location.search).has("takes") && <Takes />}
    <main>
      {/* a is the hero; b and c stay behind ?hero= (hero-test.ts, the test is off): a the portrait in the middle, b the product window, c the person beside one lead */}
      {variant === 'b' ? <HeroB phone={phone} theme={theme} />
        : variant === 'c' ? <HeroC phone={phone} ask={phone ? <Prompt flow /> : <Prompt />} person={<Me />} />
        : phone ? <PhoneHero /> : <Hero />}
      <div className="logos" aria-label="Where I worked"><div>{[0, 1].flatMap((c) => logos.map((l) => <img key={c + l.src} src={l.src} alt={c ? '' : l.alt} aria-hidden={c ? true : undefined} style={vars({ '--k': l.k ?? 1 })} />))}</div></div>
      {/* with b the prompt stands under the six problems: that hero is the window alone (Wojciech, 16.12) */}
      <Broken ask={variant === 'b' ? <Prompt spot="problems" /> : undefined} />
      <HomeBlocks theme={theme} />
    </main>
    <BookDialog />
  </>);
}
if (!LIB) mount(<Page />);
