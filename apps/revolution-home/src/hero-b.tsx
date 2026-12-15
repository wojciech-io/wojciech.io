/* Hero, variant B (behind ?hero=b while Wojciech compares): after Ramp's and Perk's heroes. The headline and the
   prompt on a plain page, then one product window on a neutral plate instead of the portrait: the revenue system
   on sample data, where the three agents' drafts wait for a person's yes. Ink and greys only; lime marks the one
   thing to act on. Icons come from the app windows' sprite (#ax-i-*, #ax-m-*), which the apps section draws. */
import type { ReactNode } from 'react';
import './hero-b.css';

const I = ({ n }: { n: string }) => <svg className="hbw-i" aria-hidden="true"><use href={`#ax-i-${n}`} /></svg>;
const M = ({ n }: { n: string }) => <span className={`hbw-m hbw-m--${n}`}><svg aria-hidden="true"><use href={`#ax-m-${n}`} /></svg></span>;

const NAV: [string, string, string?][] = [['chart', 'Overview'], ['target', 'Pipeline'], ['inbox', 'Leads'], ['wallet', 'Ads'], ['pen', 'Content'], ['check', 'Approvals', '3']];
const KPI: [string, string, string][] = [
  ['Pipeline created', '€412k', '+18% on the 30 days before'],
  ['Replied the same day', '94%', 'up from 61%'],
  ['Ad spend in your segments', '76%', '€166 a day outside'],
  ['Waiting for your yes', '3', 'the oldest for 2 hours'],
];
/* 12 weeks of pipeline created, € thousands: outbound, paid, organic */
const WEEKS: [number, number, number][] = [[14, 9, 6], [15, 10, 6], [13, 12, 7], [17, 11, 7], [16, 13, 8], [19, 12, 8], [18, 15, 9], [21, 14, 9], [20, 17, 10], [23, 16, 11], [24, 19, 11], [26, 20, 12]];
const ASKS: { m: string; t: string; d: string }[] = [
  { m: 'relora', t: 'Reply to Daniel Park', d: 'Drafted from your call notes' },
  { m: 'adsai', t: 'Pause Generic software', d: 'Moves €190 a day back to your segments' },
  { m: 'woody', t: 'December newsletter', d: 'Voice fit 96, built from 11 sources' },
];

function Chart() {
  const H = 150, W = 12 * 34, max = 60;
  return (
    <svg className="hbw-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {[0, 1, 2].map((g) => <line key={g} x1="0" x2={W} y1={H - (g + 1) * (H / 3)} y2={H - (g + 1) * (H / 3)} className="hbw-grid" />)}
      {WEEKS.map(([o, p, s], i) => {
        const x = i * 34 + 8, w = 18, h = (v: number) => (v / max) * H;
        return <g key={i}>
          <rect x={x} y={H - h(o)} width={w} height={h(o)} className="hbw-b1" />
          <rect x={x} y={H - h(o) - h(p)} width={w} height={h(p)} className="hbw-b2" />
          <rect x={x} y={H - h(o) - h(p) - h(s)} width={w} height={h(s)} rx="3" className="hbw-b3" />
        </g>;
      })}
    </svg>
  );
}

function Window() {
  return (
    <div className="hbw" role="img" aria-label="A revenue dashboard on sample data: pipeline by source and three drafts waiting for approval">
      <aside className="hbw-side" aria-hidden="true">
        <div className="hbw-ws"><b>F</b><span><strong>Fernwood</strong><small>Revenue system</small></span></div>
        <nav>{NAV.map(([i, t, n]) => <span key={t} className={t === 'Overview' ? 'on' : undefined}><I n={i} />{t}{n && <em>{n}</em>}</span>)}</nav>
      </aside>
      <div className="hbw-main" aria-hidden="true">
        <header className="hbw-top">
          <b>Overview</b><span className="hbw-tag">Sample data</span>
          <span className="hbw-seg"><i>7 days</i><i className="on">30 days</i><i>90 days</i></span>
          <span className="hbw-tools"><I n="search" /><I n="bell" /><span className="hbw-me">WL</span></span>
        </header>
        <div className="hbw-kpis">{KPI.map(([l, v, d], k) => (
          <div key={l} className={k === 3 ? 'hbw-kpi hbw-kpi--yes' : 'hbw-kpi'}><small>{l}</small><b>{v}</b><span>{d}</span></div>))}
        </div>
        <div className="hbw-row">
          <section className="hbw-card hbw-card--chart">
            <header><b>Pipeline created, by source</b><span className="hbw-legend"><i className="l1" />Outbound<i className="l2" />Paid<i className="l3" />Organic</span></header>
            <Chart />
            <footer><span>12 weeks ago</span><span>This week</span></footer>
          </section>
          <section className="hbw-card hbw-card--asks">
            <header><b>Waiting for your yes</b><span>3</span></header>
            <ul>{ASKS.map((a, k) => (
              <li key={a.t}><M n={a.m} /><span><b>{a.t}</b><small>{a.d}</small></span><i className={k === 0 ? 'hbw-ok hbw-ok--on' : 'hbw-ok'}>Approve</i></li>))}
            </ul>
          </section>
        </div>
      </div>
      <div className="hbw-toast" aria-hidden="true"><I n="check" /><span><b>Reply sent to Maya Chen</b><small>You approved it at 14:20</small></span></div>
    </div>
  );
}

export function HeroB({ phone, ask, proof }: { phone: boolean; ask: ReactNode; proof: ReactNode }) {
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
