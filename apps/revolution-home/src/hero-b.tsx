/* Hero, variant B (behind ?hero=b while Wojciech compares): the headline and the prompt on a plain page, then one
   product window instead of the portrait. The window is the Ads view of the marketing hubs Wojciech builds (its
   layout after the Scanye hub's campaigns screen, none of its data): where the spend goes, the campaigns with their
   daily spend, and one campaign opened on the right with the change the ads agent waits to have approved.
   Interface benchmark (benchmark/interfejsy/WNIOSKI.md): one number with a smaller unit and one chart per card
   (Mercury), one lit panel and the rest quieter (Linear), the next step first (Folk). Sample data, said so. */
import type { ComponentType, ReactNode } from 'react';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;
type Row = { n: string; ch: 'Meta' | 'Google Ads'; sub: string; spend: number; clicks: number; ctr: string; st: 'on' | 'check' | 'off'; seed: number };
const ROWS: Row[] = [
  { n: 'Demo request form', ch: 'Meta', sub: 'Meta', spend: 2180, clicks: 960, ctr: '0.7%', st: 'on', seed: 3 },
  { n: 'Search, brand', ch: 'Google Ads', sub: 'Google Ads', spend: 1070, clicks: 1045, ctr: '8.2%', st: 'on', seed: 7 },
  { n: 'Free trial', ch: 'Meta', sub: 'Small firms', spend: 750, clicks: 3735, ctr: '1.1%', st: 'on', seed: 11 },
  { n: 'Construction', ch: 'Meta', sub: 'Mid-size firms', spend: 655, clicks: 1159, ctr: '0.5%', st: 'on', seed: 5 },
  { n: 'Hospitality', ch: 'Meta', sub: 'Small firms', spend: 590, clicks: 359, ctr: '0.2%', st: 'check', seed: 9 },
  { n: 'Guide download', ch: 'Meta', sub: 'Accounting offices', spend: 460, clicks: 335, ctr: '0.8%', st: 'on', seed: 2 },
];
const TOTAL = 6010, MAX = 2180;
const ST = { on: 'Active', check: 'Check', off: 'Paused' } as const;
const fmt = (n: number) => `€${n.toLocaleString('en-GB')}`;

/* a small deterministic wave per campaign, 28 days */
const series = (seed: number, n = 28) => Array.from({ length: n }, (_, i) => 0.5 + 0.28 * Math.sin(i * 0.9 + seed) + 0.18 * Math.sin(i * 2.3 + seed * 1.7));
const path = (s: number[], w: number, h: number) => s.map((v, i) => `${i ? 'L' : 'M'}${((i / (s.length - 1)) * w).toFixed(1)} ${(h - v * h).toFixed(1)}`).join(' ');
const Spark = ({ seed }: { seed: number }) => <svg className="hbw-spark" viewBox="0 0 80 22" preserveAspectRatio="none" aria-hidden="true"><path d={path(series(seed), 80, 22)} /></svg>;

/* the opened campaign: leads a day over 28 days, with its average */
const DAILY = series(3).map((v, i) => Math.round(22 + v * 34 + (i > 20 ? (i - 20) * 1.6 : 0)));
const DMAX = 70, AVG = Math.round(DAILY.reduce((a, b) => a + b, 0) / DAILY.length), PEAK = Math.max(...DAILY), PI = DAILY.indexOf(PEAK);
function Daily() {
  const W = 300, H = 120, y = (v: number) => H - (v / DMAX) * H;
  const d = DAILY.map((v, i) => `${i ? 'L' : 'M'}${((i / (DAILY.length - 1)) * W).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return (
    <div className="hbw-daily">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={`${d} L${W} ${H} L0 ${H} Z`} className="hbw-area" />
        <line x1="0" x2={W} y1={y(AVG)} y2={y(AVG)} className="hbw-avg" />
        <path d={d} pathLength={1} className="hbw-now" />
      </svg>
      <i className="hbw-dot" style={{ left: `${(PI / (DAILY.length - 1)) * 100}%`, top: `${(1 - PEAK / DMAX) * 100}%` }} />
      <span className="hbw-note" style={{ top: `${(1 - AVG / DMAX) * 100}%` }}>average {AVG}</span>
    </div>
  );
}

function Window({ Mark }: { Mark: MarkT }) {
  return (
    <div className="hbw" role="img" aria-label="A marketing hub on sample data: ad spend by campaign, one campaign opened, and a budget change waiting for approval">
      <header className="hbw-top" aria-hidden="true">
        <span className="hbw-ws"><b>F</b>Fernwood<i>/</i><span>Ads</span></span>
        <span className="hbw-seg"><i>7 days</i><i className="on">28 days</i><i>90 days</i></span>
        <span className="hbw-tag">Sample data</span>
      </header>
      <div className="hbw-body" aria-hidden="true">
        <div className="hbw-main">
          <section className="hbw-card hbw-spend">
            <header><b>Where the spend goes</b><span>{fmt(TOTAL)} in 28 days</span></header>
            <div className="hbw-split"><i style={{ flexBasis: '18%' }} /><i style={{ flexBasis: '82%' }} /></div>
            <p className="hbw-split__key"><span><i />Google Ads <b>18%</b></span><span><i className="m" />Meta <b>82%</b></span></p>
          </section>
          <section className="hbw-card hbw-table">
            <div className="hbw-tr hbw-th"><span>Campaign</span><span>Spend</span><span>Clicks</span><span>CTR</span><span>Daily spend</span><span>Status</span></div>
            {ROWS.map((r, k) => (
              <div key={r.n} className={k === 0 ? 'hbw-tr on' : 'hbw-tr'}>
                <span className="hbw-name"><span className="hbw-ch"><Mark n={r.ch} /></span><span><b>{r.n}</b><small>{r.sub}</small></span></span>
                <span className="hbw-num"><b>{fmt(r.spend)}</b><i style={{ width: `${(r.spend / MAX) * 100}%` }} /></span>
                <span>{r.clicks.toLocaleString('en-GB')}</span>
                <span className={r.st === 'check' ? 'hbw-warn' : undefined}>{r.ctr}</span>
                <span><Spark seed={r.seed} /></span>
                <span className={`hbw-st hbw-st--${r.st}`}><i />{ST[r.st]}</span>
              </div>))}
          </section>
        </div>
        <aside className="hbw-side">
          <section className="hbw-card hbw-open">
            <header><span className="hbw-ch hbw-ch--lg"><Mark n="Meta" /></span><span><b>Demo request form</b><small>Active</small></span></header>
            <p className="hbw-big"><b>€2,180</b><span>36% of all spend</span></p>
            <dl className="hbw-kv"><div><dt>Leads</dt><dd>31</dd></div><div><dt>Cost per lead</dt><dd>€70</dd></div><div><dt>Clicks</dt><dd>960</dd></div></dl>
            <Daily />
            <p className="hbw-axis"><span>18 Nov</span><span>Clicks a day</span><span>Today</span></p>
          </section>
          <section className="hbw-card hbw-yes">
            <header><b>Waiting for your yes</b><span>AdsAI</span></header>
            <p className="hbw-why">Hospitality has cost €590 with no lead in 28 days.</p>
            <p className="hbw-do"><b>Pause Hospitality</b> and move €21 a day to Demo request form.</p>
            <footer><span className="hbw-btn">Edit</span><span className="hbw-btn hbw-btn--yes">Approve</span></footer>
          </section>
        </aside>
      </div>
    </div>
  );
}

export function HeroB({ phone, ask, proof, Mark }: { phone: boolean; ask: ReactNode; proof: ReactNode; Mark: MarkT }) {
  return (
    <section className={phone ? 'hb hb--phone' : 'hb'}>
      <div className="hb__in">
        <h1 className="hb__h"><span className="hb__l1">I build revenue systems.</span> <span className="hb__l2"><mark>Then I run them.</mark></span></h1>
        {proof}
        <div className="hb__ask">{ask}</div>
      </div>
      <div className="hb__plate"><Window Mark={Mark} /></div>
    </section>
  );
}
