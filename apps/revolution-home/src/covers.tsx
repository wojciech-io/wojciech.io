/* One cover for every article (Wojciech, 16.12.2026: "okładki nie mają standaryzacji"). Same plate, same light, same
   320 x 200 grid, same three materials: white sheet, grey, ink. Lime lights one thing per cover. What differs is the small
   scene, drawn from what the article itself says. Five families: versus, number, process, map, stack.
   Covers carry no words and never repeat the title, so they are the same in every language. The card names the article;
   the cover is decoration and stays out of the accessibility tree. */
import './covers.css';
import type { ReactNode } from 'react';
import { ICONS } from './icons.js';

/* Grok's mark: LobeHub Icons, MIT License, https://github.com/lobehub/lobe-icons (simple-icons has none). */
const GROK = 'M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815';
const MAKERS: [RegExp, string][] = [[/claude/i, 'Claude'], [/gpt|codex|openai/i, 'OpenAI'], [/gemini/i, 'Gemini'], [/grok/i, 'Grok'], [/perplexity/i, 'Perplexity']];
const maker = (name: string) => MAKERS.find(([re]) => re.test(name))?.[1] ?? name;
const paths = (n: string) => (n === 'Grok' ? `<path d="${GROK}"/>` : ((ICONS as Record<string, string>)[n] ?? '').replace(/^<svg[^>]*>|<\/svg>\s*$/g, ''));

/** A maker's mark, s wide, centred on x, y. */
const Mk = ({ n, x, y, s }: { n: string; x: number; y: number; s: number }) =>
  <svg className="cv__mk" x={x - s / 2} y={y - s / 2} width={s} height={s} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: paths(n) }} />;
/** The tile every mark sits on, centred on x, y. */
const Tile = ({ n, x, y, s = 64 }: { n: string; x: number; y: number; s?: number }) =>
  <><rect className="cv__s" x={x - s / 2} y={y - s / 2} width={s} height={s} rx="6" /><Mk n={n} x={x} y={y} s={s * .5} /></>;
const Sheet = ({ x, y, w, h, c = 'cv__s' }: { x: number; y: number; w: number; h: number; c?: string }) => <rect className={c} x={x} y={y} width={w} height={h} rx="6" />;
const Bar = ({ x, y, w, h = 6, c = 'cv__g' }: { x: number; y: number; w: number; h?: number; c?: string }) => <rect className={c} x={x} y={y} width={w} height={h} rx={Math.min(h, 6) / 2} />;
const each = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));

/* ---------- versus: the same two tiles in the same place, and under them the one thing the article compares ---------- */
const A = 92, B = 228, TOP = 66;
function Versus({ a, b, children, node = true, ay = TOP, by = TOP }: { a: string; b: string; children?: ReactNode; node?: boolean; ay?: number; by?: number }) {
  return (
    <>
      <path className="cv__l" d={`M${A + 32} ${ay}H${B - 32}`} />
      {node && <circle className="cv__y" cx="160" cy={ay} r="7" />}
      <g className="cv__a"><Tile n={maker(a)} x={A} y={ay} /></g>
      <g className="cv__b"><Tile n={maker(b)} x={B} y={by} /></g>
      {children}
    </>);
}
/** Two scores out of 100, with the winner's bar lit. */
const Scores = ({ a, b }: { a: number; b: number }) => <>{([[A, a, true], [B, b, false]] as const).map(([x, v, on]) => (
  <g key={x}><text className="cv__n" x={x} y="144" textAnchor="middle">{v}</text><Bar x={x - 32} y={158} w={64} c="cv__t" /><Bar x={x - 32} y={158} w={64 * v / 100} c={on ? 'cv__y' : 'cv__k'} /></g>))}</>;
/** Cost as blocks: the same block on both sides, so the count is the comparison. */
const Blocks = ({ x, n, cols, on }: { x: number; n: number; cols: number; on?: boolean }) =>
  <>{each(n, (i) => <rect key={i} className={on ? 'cv__y' : 'cv__g'} x={x - (cols * 13 - 3) / 2 + (i % cols) * 13} y={130 + Math.floor(i / cols) * 13} width="10" height="10" rx="2" />)}</>;

const SCENES: Record<string, () => ReactNode> = {
  /* 65 to 57 at Max: both numbers are in the summary of the article */
  'claude-fable-5-2-vs-gpt-6-astra': () => <Versus a="Claude" b="GPT" node={false}><Scores a={65} b={57} /></Versus>,
  /* a tie on score, 40% less per task: ten blocks against six */
  'claude-code-vs-codex': () => <Versus a="Claude" b="Codex" node={false}><Blocks x={A} n={10} cols={5} /><Blocks x={B} n={6} cols={5} on /></Versus>,
  /* both reach for the same brief */
  'grok-bot-vs-chatgpt-work': () => (
    <>
      <path className="cv__l cv__dash" d="M96 100H126M194 100H224" />
      <g className="cv__a"><Tile n="Grok" x={64} y={100} /></g><g className="cv__b"><Tile n="OpenAI" x={256} y={100} /></g>
      <g className="cv__up"><Sheet x={126} y={56} w={68} h={88} /><Bar x={138} y={70} w={30} h={8} c="cv__k" /><Bar x={138} y={90} w={44} /><Bar x={138} y={102} w={44} c="cv__y" /><Bar x={138} y={114} w={44} /><Bar x={138} y={126} w={24} /></g>
    </>),
  /* quality and cost: one beam, held level */
  'GPT-6.1 Sol|Claude Opus 5.5': () => <Versus a="GPT" b="Claude" node={false} ay={76} by={76}><path className="cv__k-l" d="M48 112H272" /><path className="cv__y" d="M160 114l20 36h-40z" /><path className="cv__l" d="M112 152H208" /></Versus>,
  /* token price and task cost: the single token, and the whole receipt */
  'Grok 4.7|GPT-6.1 Sol': () => <Versus a="Grok" b="GPT">{[A, B].map((x) => <g key={x}><circle className="cv__s" cx={x - 24} cy="139" r="8" /><path className="cv__s" d={`M${x - 4} 118h36v44l-6-5-6 5-6-5-6 5-6-5-6 5z`} /><Bar x={x + 3} y={127} w={22} h={4} /><Bar x={x + 3} y={135} w={22} h={4} /><Bar x={x + 3} y={143} w={14} h={4} c="cv__k" /></g>)}</Versus>,
  /* 15 times cheaper: one block against fifteen */
  'Claude Haiku 5.5|Grok 4.7': () => <Versus a="Claude" b="Grok" node={false}><Blocks x={A} n={1} cols={1} on /><Blocks x={B} n={15} cols={5} /></Versus>,
  /* first place, but nothing to plug into */
  'Gemini 4 Carbon|Claude Opus 5.5': () => (
    <>
      <Sheet x={64} y={108} w={72} h={60} /><Bar x={64} y={108} w={72} c="cv__y" /><Sheet x={144} y={136} w={72} h={32} />
      <path className="cv__l cv__dash" d="M132 56H232" /><circle className="cv__o" cx="248" cy="56" r="14" /><path className="cv__k-l" d="M244 51v10M252 51v10" />
      <g className="cv__up"><Tile n="Gemini" x={100} y={72} s={56} /></g><Tile n="Claude" x={180} y={102} s={56} />
    </>),
  /* same price, eighteen points: the same base and eighteen ticks between them */
  'Claude Sonnet 5.5|Claude Sonnet 5': () => (
    <>
      <Sheet x={64} y={96} w={64} h={72} /><Sheet x={192} y={150} w={64} h={18} />
      <g className="cv__up"><Tile n="Claude" x={96} y={60} /></g><Tile n="Claude" x={224} y={114} />
      {each(19, (i) => <path key={i} className={i === 0 ? 'cv__k-l' : 'cv__l'} d={`M${i % 6 ? 154 : 148} ${96 + i * 3}H166`} />)}<circle className="cv__y" cx="174" cy="96" r="5" />
    </>),

  /* ---------- process ---------- */
  /* four steps of a purchase; search is the only one lit */
  'agentic-visibility-ai-agents-as-customers': () => (
    <>
      <path className="cv__l" d="M90 100H106" /><path className="cv__l cv__dash" d="M152 100H168M214 100H230" />
      <g className="cv__a"><rect className="cv__y" x="42" y="76" width="48" height="48" rx="6" /><path className="cv__ic cv__ic--b" d="M64 107a9 9 0 1 0 0-18 9 9 0 0 0 0 18M70.5 104.5L77 111" /></g>
      <Sheet x={104} y={76} w={48} h={48} /><path className="cv__ic" d="M117 92H139M117 100H139M117 108H131" />
      <Sheet x={168} y={76} w={48} h={48} c="cv__o" /><path className="cv__ic cv__ic--q" d="M180 90H185L188.5 106H202L205 94H186.5M191 112v.01M200 112v.01" />
      <Sheet x={230} y={76} w={48} h={48} c="cv__o" /><path className="cv__ic cv__ic--q" d="M242 92H266V109H242ZM242 98H266" />
    </>),
  /* five runs, one gate */
  'autonomous-ai-agents-compared': () => (
    <>
      {each(5, (i) => <g key={i}><path className="cv__l" d={`M52 ${52 + i * 24}H${160}`} /><path className="cv__l cv__dash" d={`M172 ${52 + i * 24}H268`} /><circle className={i === 2 ? 'cv__k' : 'cv__g'} cx={[112, 140, 152, 92, 128][i]} cy={52 + i * 24} r="6" /></g>)}
      <g className="cv__up"><rect className="cv__y" x="162" y="34" width="8" height="132" rx="4" /></g>
    </>),
  /* a draft, its earlier versions behind it, and one approval */
  'ai-content-studio-approval-workflow': () => (
    <>
      <Sheet x={130} y={34} w={108} h={120} c="cv__o" /><Sheet x={114} y={42} w={108} h={120} c="cv__s" />
      <g className="cv__a"><Sheet x={98} y={50} w={108} h={120} /><rect className="cv__g" x="110" y="62" width="84" height="46" rx="4" /><path className="cv__k-l" d="M118 100l16-16 12 11 16-20 24 25" /><Bar x={110} y={120} w={84} /><Bar x={110} y={132} w={70} /><Bar x={110} y={144} w={40} /></g>
      <g className="cv__up"><circle className="cv__y" cx="206" cy="158" r="20" /><path className="cv__ic cv__ic--b" d="M197 158.5l6.5 6.5L216 152" /></g>
    </>),
  /* fast in circles, then a plan, then straight */
  'ai-cmo-claude-skills-marketing-system': () => (
    <>
      <path className="cv__l" d="M40 116C40 60 92 52 92 96S48 140 52 100 108 64 108 104 72 148 78 116 112 100 132 100" />
      <path className="cv__k-l" d="M204 100H266M258 92l8 8-8 8" />
      <g className="cv__up"><Sheet x={132} y={52} w={72} h={96} />{each(4, (i) => <g key={i}><rect className={i === 0 ? 'cv__y' : 'cv__o'} x="144" y={66 + i * 19} width="11" height="11" rx="3" /><Bar x={162} y={69 + i * 19} w={[30, 24, 30, 18][i]} h={5} /></g>)}</g>
    </>),
  /* one terminal, the work on the right of it */
  'claude-code-client-gtm': () => (
    <>
      <g className="cv__a"><Sheet x={48} y={46} w={148} h={108} /><path className="cv__l" d="M48 66H196" />{each(3, (i) => <circle key={i} className="cv__g" cx={60 + i * 10} cy="56" r="2.5" />)}<path className="cv__ic" d="M62 82l6 6-6 6" /><Bar x={76} y={85} w={74} c="cv__k" /><Bar x={76} y={102} w={96} /><Bar x={76} y={114} w={62} /><path className="cv__ic" d="M62 130l6 6-6 6" /><rect className="cv__y" x="76" y="129" width="9" height="14" rx="1.5" /></g>
      <path className="cv__l" d="M196 100H220" /><g className="cv__b"><Tile n="Claude" x={248} y={100} s={56} /></g>
    </>),

  /* ---------- map ---------- */
  /* one globe, five markets on one route */
  'cee-b2b-saas-international-gtm': () => (
    <>
      <circle className="cv__s" cx="160" cy="100" r="72" />
      <path className="cv__l" d="M88 100H232M160 28V172M160 28C112 60 112 140 160 172M160 28C208 60 208 140 160 172M100 60C134 76 186 76 220 60M100 140C134 124 186 124 220 140" />
      <path className="cv__k-l" d="M166 72C150 58 128 62 116 82M166 72C190 70 206 84 210 106M166 72C150 92 138 112 132 138M166 72C176 60 186 54 196 52" />
      {([[116, 82], [210, 106], [132, 138], [196, 52]] as const).map(([x, y]) => <circle key={x} className="cv__k" cx={x} cy={y} r="5" />)}
      <g className="cv__up"><circle className="cv__y" cx="166" cy="72" r="8" /></g>
    </>),
  /* unknown ground: contour lines and one small flag at the edge */
  'nordic-market-entry-unknown-brand': () => (
    <>
      <path className="cv__l" d="M196 34C236 36 270 66 266 104S226 170 180 166 108 138 112 100 156 32 196 34Z" /><path className="cv__l" d="M196 52C226 54 250 76 247 104S218 150 184 148 130 128 132 100 166 50 196 52Z" /><path className="cv__l" d="M196 70C216 72 231 86 229 104S210 131 188 130 151 118 152 101 176 69 196 70Z" /><path className="cv__s" d="M196 87C206 88 213 95 212 104S202 114 192 113 171 109 172 101 186 86 196 87Z" />
      <path className="cv__k-l cv__dash" d="M72 142C92 138 104 132 118 122" />
      <g className="cv__up"><path className="cv__k-l" d="M62 146V112" /><path className="cv__y" d="M62 110h26l-6 8 6 8H62z" /></g><circle className="cv__k" cx="62" cy="146" r="4" />
    </>),

  /* ---------- number ---------- */
  /* thirteen small ticks, and the four blocks that decide */
  'enterprise-growth-quarters-not-sprints': () => (
    <>
      {each(26, (i) => <rect key={i} className="cv__g" x={44 + i * 9} y="58" width="5" height="12" rx="1.5" />)}
      {each(4, (i) => <g key={i} className={i === 1 ? 'cv__up' : undefined}><rect className={i === 1 ? 'cv__y' : 'cv__s'} x={44 + i * 59} y="84" width="53" height="60" rx="6" /><Bar x={54 + i * 59} y={130} w={[18, 33, 12, 12][i]} h={5} c={i === 1 ? 'cv__b' : i > 1 ? 'cv__t' : 'cv__k'} /></g>)}
    </>),
  /* a ranked list; the first one goes to a person */
  'lead-scoring-that-survives-sales': () => (
    <>
      {each(4, (i) => <g key={i} className={i === 0 ? 'cv__a' : undefined}><Sheet x={48} y={40 + i * 31} w={160} h={25} c={i === 0 ? 'cv__s' : 'cv__o'} /><circle className={i === 0 ? 'cv__k' : 'cv__g'} cx="62" cy={52.5 + i * 31} r="5" /><Bar x={76} y={49.5 + i * 31} w={120} c="cv__t" /><Bar x={76} y={49.5 + i * 31} w={[104, 84, 66, 38][i]} c={i === 0 ? 'cv__y' : 'cv__g'} /></g>)}
      <path className="cv__k-l" d="M208 52.5H228C236 52.5 248 56 248 68" /><g className="cv__b"><circle className="cv__s" cx="248" cy="94" r="26" /><circle className="cv__k" cx="248" cy="87" r="7" /><path className="cv__k" d="M234 109c1-8 7-12 14-12s13 4 14 12z" /></g>
    </>),
  /* the month's table, one name on top */
  'ai-models-october-2026-tldr': () => (
    <>
      {([['Gemini', 224], ['', 188], ['', 160], ['', 132]] as const).map(([n, w], i) => (
        <g key={i} className={i === 0 ? 'cv__a' : undefined}><Sheet x={48} y={i ? 62 + i * 28 : 32} w={w} h={i ? 20 : 48} c={i ? 'cv__g' : 'cv__s'} />{n && <><Mk n={n} x={74} y={56} s={26} /><Bar x={98} y={53} w={150} c="cv__t" /><Bar x={98} y={53} w={132} c="cv__y" /></>}</g>))}
    </>),
  /* one level, two rulers with different marks */
  'artificial-analysis-intelligence-index-v4-3': () => (
    <>
      <Sheet x={130} y={72} w={60} h={96} /><Mk n="Claude" x={160} y={108} s={28} />
      <path className="cv__l" d="M104 32V168M216 32V168" />{each(13, (i) => <path key={i} className="cv__l" d={`M${i % 2 ? 94 : 86} ${36 + i * 10.7}H104`} />)}{each(9, (i) => <path key={i} className="cv__k-l" d={`M216 ${36 + i * 16}H${i % 2 ? 226 : 234}`} />)}
      <g className="cv__up"><rect className="cv__y" x="80" y="69" width="160" height="6" rx="3" /></g>
    </>),
  /* the bill is flat, then it steps */
  'openai-272k-long-context-pricing-vs-claude': () => (
    <>
      <path className="cv__l" d="M48 164H272" />{each(7, (i) => <rect key={i} className={i === 5 ? 'cv__y' : i > 5 ? 'cv__k' : 'cv__g'} x={50 + i * 32} y={i > 4 ? 58 : 118 - i * 2} width="26" height={i > 4 ? 106 : 46 + i * 2} rx="3" />)}
      <path className="cv__k-l cv__dash" d="M206 40V160" /><g className="cv__a"><Tile n="OpenAI" x={78} y={68} s={48} /></g>
    </>),

  /* ---------- stack ---------- */
  'ai-production-stack': () => (
    <>
      {([[116, 'cv__o', ['Cloudflare', 'GitHub', 'Supabase']], [76, 'cv__s', ['n8n', 'HubSpot', 'PostHog']], [36, 'cv__s', ['Claude']]] as const).map(([y, c, ms], i) => (
        <g key={y} className={i === 2 ? 'cv__up' : undefined}><Sheet x={60 + i * 14} y={y + (2 - i) * 8 - 4} w={200 - i * 28} h={40} c={c} />{ms.map((m, k) => <Mk key={m} n={m} x={160 + (k - (ms.length - 1) / 2) * 50} y={y + (2 - i) * 8 + 16} s={20} />)}{i === 2 && <circle className="cv__y" cx="216" cy="52" r="5" />}</g>))}
    </>),
};

/** The cover of an article: `id` is its slug, or "a|b" for a comparison that has no article of its own yet. */
export function Cover({ id, className }: { id: string; className?: string }) {
  const draw = SCENES[id] ?? (() => { const [a, b] = id.split('|'); return b ? <Versus a={a} b={b} /> : null; });
  return <span className={className ? `cv ${className}` : 'cv'} aria-hidden="true" translate="no"><svg viewBox="16 10 288 180" focusable="false">{draw()}</svg></span>;
}
export const COVER_IDS = Object.keys(SCENES);
