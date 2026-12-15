/* Hero, variant B (behind ?hero=b while Wojciech compares): the headline and the prompt on a plain page, then one app
   window instead of the portrait. Built the way Linear shows its product: a whole, dense, quiet app at real interface
   sizes (13 to 14 px), one lit focus (the drafted reply) and the rest hushed. Relora on sample data: the thread with
   Daniel, what Relora read, the draft with its sources, and the account beside it. The site's neutrals and the lime,
   nothing else. */
import type { ComponentType, ReactNode } from 'react';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;

const P: Record<string, string> = {
  inbox: 'M4 13h4l1.5 2h5L16 13h4M4 13l2.2-7h11.6L20 13v6H4z',
  wait: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M16 5.3a3 3 0 0 1 0 5.6M17.6 14.6c1.6.6 2.6 2 2.9 4.4',
  org: 'M4 20V6l7-3v17M11 9h9v11M7 8v.01M7 12v.01M7 16v.01M15 13v.01M15 17v.01',
  note: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', file: 'M6 4h8l4 4v12H6zM9 13h6M9 17h4',
  spark: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z', send: 'M5 12h14M13 6l6 6-6 6', chev: 'M9 6l6 6-6 6',
};
const I = ({ n }: { n: string }) => <svg className="lw-i" viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;

/* warmth of Daniel over five weeks, smooth; replies lift it, silence cools it */
const CURVE = 'M0 196 C60 200 90 206 120 204 C150 202 160 150 190 140 C230 128 250 170 290 166 C320 162 330 110 360 104 C400 96 430 150 480 148 C530 146 560 120 600 60 C610 46 620 40 640 38';
const FC = 'M640 38 C690 44 730 92 780 120';
const EVENTS: [number, number, string][] = [[190, 140, 'WL'], [360, 104, 'WL'], [640, 38, 'DP']];
const PEOPLE: [string, string, number, boolean][] = [['DP', 'Daniel Park', 82, true], ['MC', 'Maya Chen', 64, false], ['TO', 'Tomás Ortega', 47, false], ['AK', 'Aisha Khan', 38, false], ['JL', 'Jonas Lind', 21, false]];

function Window({ phone }: { phone: boolean }) {
  return (
    <figure className="lw" aria-label="Relora, a tool I built, on sample data: Daniel Park's warmth is 82 of 100 and cools to 48 by 9 December without an answer; a reply is drafted from four sourced lines and waits for approval.">
      <div className="lw__in" aria-hidden="true">
        {!phone && <nav className="lw__rail">
          <span className="lw__logo"><svg viewBox="0 0 24 24"><path d="M5 6h14v9H10l-5 4z" /></svg></span>
          <span className="is-on"><I n="inbox" /></span><span><I n="users" /></span><span><I n="org" /></span><span><I n="note" /></span>
          <span className="lw__av lw__av--me lw__rme">WL</span>
        </nav>}
        <section className="lw__main">
          <header className="lw__top">
            <span className="lw__av">DP</span>
            <span className="lw__who"><b>Daniel Park</b><small>Eastgate Utilities</small></span>
            <span className="lw__tag"><i />Draft ready</span>
            <span className="lw__sd">Sample data</span>
          </header>
          <div className="lw__stage">
            <div className="lw__big"><b>82</b><span>warmth</span></div>
            <svg className="lw__chart" viewBox="0 0 800 240" preserveAspectRatio="none">
              <defs><linearGradient id="lw-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="s0" /><stop offset="1" className="s1" /></linearGradient></defs>
              {[60, 120, 180].map((y) => <line key={y} x1="0" x2="800" y1={y} y2={y} className="lw__grid" />)}
              <path d={`${CURVE} L640 240 L0 240 Z`} fill="url(#lw-a)" />
              <path d={CURVE} className="lw__ln" />
              <path d={FC} className="lw__fc" />
              <line x1="640" x2="640" y1="38" y2="240" className="lw__today" />
            </svg>
            {EVENTS.map(([x, y, w]) => <span key={x} className={`lw__ev${w === 'DP' ? ' is-now' : ''}`} style={{ left: `${x / 8}%`, top: `calc(${y / 240} * var(--ch))` }}>{w}</span>)}
            <span className="lw__48" style={{ left: '97.5%', top: 'calc(.5 * var(--ch))' }}>48<small>9 Dec</small></span>
            <div className="lw__card">
              <p className="lw__ch"><b>Reply</b><span>4 of 4 lines sourced</span></p>
              <p className="lw__ct">Hi Daniel, yes. The plan for 12 technicians is attached. Thursday at 10:00 works for both dispatch leads.</p>
              <span className="lw__btn">Approve and send<I n="send" /></span>
            </div>
          </div>
        </section>
        {!phone && <aside className="lw__people">
          <p className="lw__ph">Who is cooling</p>
          {PEOPLE.map(([i, n, w, on]) => (
            <div key={i} className={`lw__p${on ? ' is-on' : ''}`}><span className="lw__av">{i}</span><span className="lw__pn">{n}</span><span className="lw__bar"><i style={{ width: `${w}%` }} /></span></div>))}
        </aside>}
      </div>
    </figure>
  );
}

export function HeroB({ phone, ask, proof }: { phone: boolean; ask: ReactNode; proof: ReactNode; theme?: string; Mark?: MarkT }) {
  return (
    <section className={phone ? 'hb hb--phone' : 'hb'}>
      <div className="hb__in">
        <h1 className="hb__h"><span className="hb__l1">I build revenue systems.</span> <span className="hb__l2"><mark>Then I run them.</mark></span></h1>
        {proof}
        <div className="hb__ask">{ask}</div>
      </div>
      <div className="hb__plate"><Window /></div>
    </section>
  );
}
