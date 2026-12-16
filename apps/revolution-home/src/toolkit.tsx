/* "What I run on" on About, and the icon of a tool on the Stack page. One tool is lit: its plate takes the brand's colour
   and the panel says what I use it for and what it can do for you. Every text is in the page; the panel is as tall as the
   longest one, so nothing moves when another tool is picked. */
import './keys.css';
import './toolkit.css';
import { type ComponentType, type CSSProperties } from 'react';
import { USES, TOOLKIT } from './data/toolkit';
import { markPath } from './brand-marks';
import { useLit } from './lit';
import { Ph } from './ph';

type MarkT = ComponentType<{ n: string }>;
const out = (h: string) => /^https?:/.test(h);
const id = (n: string) => 'tk-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The mark on its key. `on`: in the brand's colour from the start. `night`: it stands on a dark band in both themes. */
export function Plate({ n, Mark, on, night }: { n: string; Mark: MarkT; on?: boolean; night?: boolean }) {
  const u = USES[n];
  const p = markPath(u?.mk ?? n);
  return (
    <span className={`ky tk-plate${night ? ' ky--night' : ''}${on ? ' is-on' : ''}${u?.c ? '' : ' is-mono'}`} style={u?.c ? { '--brand': u.c, '--on-brand': u.dk ? '#0A0A0A' : '#fff' } as CSSProperties : undefined} aria-hidden="true">
      {p ? <i className="mark"><svg viewBox="0 0 24 24"><path d={p} /></svg></i> : <Mark n={u?.mk ?? n} />}
    </span>
  );
}

export function Toolkit({ Mark }: { Mark: MarkT }) {
  const [at, on] = useLit();
  return (
    <div className="tk">
      <ul className="tk-grid">
        {TOOLKIT.map((n, i) => (
          <li key={n}>
            <button type="button" className={i === at ? 'is-on' : undefined} aria-pressed={i === at} aria-controls={id(n)} {...on(i)}><Plate n={n} Mark={Mark} on={i === at} night /><span>{n}</span></button>
          </li>
        ))}
      </ul>
      <div className="tk-panel">
        {TOOLKIT.map((n, i) => { const u = USES[n]; return (
          <article key={n} id={id(n)} className={i === at ? 'is-on' : undefined} style={{ '--glow': u.c ?? '#8A8A8A' } as CSSProperties}>
            <Plate n={n} Mark={Mark} on night />
            <h3>{n}</h3>
            <dl>
              <div><dt>What I use it for</dt><dd>{u.d}</dd></div>
              <div><dt>What you can do with it</dt><dd>{u.x}</dd></div>
            </dl>
            {u.go && <a href={u.go[1]} {...(out(u.go[1]) ? { target: '_blank', rel: 'noopener' } : {})}>{u.go[0]}<Ph n={out(u.go[1]) ? 'arrow-up-right' : 'arrow-right'} /></a>}
          </article>); })}
      </div>
    </div>
  );
}
