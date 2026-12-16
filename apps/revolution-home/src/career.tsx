/* Where I worked (About). A board of eleven logos; the chosen one opens the job under it: the title, what the company
   does, what I was responsible for and, where there is one, a person from that company with their own words.
   Everything comes from about.ts and companies.ts. No stock photos, no drawn results, nothing plays by itself. */
import './career.css';
import { useRef, useState, type KeyboardEvent } from 'react';
import { references, roles, type Logo } from './data/about';
import { COMPANIES, hrefOfRole } from './data/companies';
import { tag } from './track';
import { Ph } from './ph';

/* names set as text where the company has no logo of its own on file */
const NAME: Record<string, string> = { tekhuset: 'Tekhuset', marquard: 'Marquard Media', lilla: 'Lilla House', lcdnikp: 'LCDNiKP' };
const JOBS = COMPANIES.map((co) => {
  const role = roles.find((r) => r.key === co.key)!;
  return { co, role, name: NAME[co.key], ref: references.find((r) => r.name === co.refs?.[0]) };
});
const OF = { results: 'My results', scope: 'My scope', promoted: 'What I promoted', company: 'The company in numbers' };
const Src = ({ s }: { s: [string, string] }) => <a href={s[1]} target="_blank" rel="noopener" translate="no">{s[0]}</a>;
/* the numbers of one job, also on its own page (company.tsx) */
export const Numbers = ({ of: { of, items, src } }: { of: NonNullable<(typeof COMPANIES)[number]['stats']> }) => (
  <div className={`cr-num is-${of}`}>
    <p><span>{OF[of]}</span>{src && <Src s={src} />}</p>
    <ul>{items.map(([n, t, how, at]) => <li key={t}><b dir="ltr">{n}</b><span>{how ? <><strong>{t}</strong><em>{how}</em>{at && <Src s={at} />}</> : <>{t}{at && <Src s={at} />}</>}</span></li>)}</ul>
  </div>);
const N = JOBS.length;
const OPEN = JOBS.findIndex((j) => j.co.key === 'sentione');   /* the longest growth job is open first */
const Mark = ({ l, k }: { l: Logo; k?: string }) => <img className={`cr-logo${k ? ` is-${k}` : ''}`} src={l.src} alt={l.alt} loading="lazy" decoding="async" />;

export function Career() {
  const [at, setAt] = useState(OPEN);
  const board = useRef<HTMLDivElement>(null), wait = useRef(0);
  const keys = (e: KeyboardEvent) => {
    const d = document.documentElement.dir === 'rtl' ? -1 : 1;
    const to = e.key === 'ArrowRight' ? at + d : e.key === 'ArrowLeft' ? at - d : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : null;
    if (to === null) return;
    e.preventDefault(); const n = (to + N) % N; setAt(n); (board.current?.children[n] as HTMLElement)?.focus();
  };
  /* a mouse resting on a logo opens it; passing over on the way somewhere else does not */
  const rest = (i: number) => { clearTimeout(wait.current); wait.current = window.setTimeout(() => setAt(i), 110); };
  return (
    <div className="cr">
      <div className="cr-board" onPointerLeave={() => clearTimeout(wait.current)}>
        <div className="cr-tabs" role="tablist" aria-label="Jobs" ref={board} onKeyDown={keys}>
        {JOBS.map(({ co, role, name }, i) => (
          <button key={co.key} id={`cr-t-${co.key}`} type="button" role="tab" aria-selected={i === at} aria-controls={`cr-p-${co.key}`} tabIndex={i === at ? 0 : -1}
            onClick={() => { clearTimeout(wait.current); setAt(i); }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') rest(i); }}>
            <span>{name ? <b translate="no">{name}</b> : <Mark l={role.logos[0]} k={co.key} />}</span>
            <small dir="ltr">{role.period}</small>
          </button>))}
        </div>
        <a href="https://www.linkedin.com/in/wojciech-luszczynski/" target="_blank" rel="noopener" {...tag('LinkedIn', 'about_roles')}><span><b translate="no">LinkedIn</b></span><Ph n="arrow-up-right" s={16} /></a>
      </div>
      <div className="cr-jobs">
        {JOBS.map(({ co, role, name, ref }, i) => (
          <article key={co.key} id={`cr-p-${co.key}`} role="tabpanel" aria-labelledby={`cr-t-${co.key}`} className={i === at ? 'on' : ''} inert={i !== at}>
            <div className="cr-l">
              <p className="cr-who"><b>{role.company}</b><span>{co.sector}</span></p>
              <h3>{role.title}</h3>
              <p className="cr-lede">{co.lede}</p>
              {name && role.logos.length > 0 && <p className="cr-brands">{role.logos.map((l) => <Mark key={l.src} l={l} />)}{role.wordmark && <b translate="no">{role.wordmark}</b>}</p>}
              {ref && <figure><blockquote dir="auto">{ref.text}</blockquote><figcaption>{ref.img && <img src={ref.img} alt="" width="44" height="44" loading="lazy" decoding="async" />}<span><b>{ref.name}</b><small>{ref.role}</small></span></figcaption></figure>}
              <a className="cr-more" href={hrefOfRole(co.key)} {...tag('Case', `about_role_${co.key}`)}>See the whole job<Ph n="arrow-right" s={16} /></a>
            </div>
            <div className="cr-r">
              {co.stats && <Numbers of={co.stats} />}
              <dl>{co.did.filter(([h]) => !co.stats?.covers?.includes(h)).slice(0, (co.stats?.items[0][2] ? 3 : 4)).map(([h, x]) => <div key={h}><dt>{h}</dt><dd>{x}</dd></div>)}</dl>
            </div>
          </article>))}
      </div>
    </div>
  );
}
