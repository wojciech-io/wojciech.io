/* The pictures of the pages that had none: the tops of GTM, Marketing and Growth, the ticket on Contact and the drawer
   on Library. HTML and CSS, so the words stay in the translation tables and the drawings follow the theme.
   Styles in page-pics.css. The motion is CSS only: the first frame of the page already holds the finished picture. */
import './page-pics.css';
import type { ComponentType, CSSProperties, ReactNode } from 'react';

type MarkT = ComponentType<{ n: string }>;
const v = (o: Record<string, string | number>) => o as CSSProperties;

/* ---------- GTM: four tools, one record ---------- */
const TOOLS = ['LinkedIn', 'Apollo', 'Google Ads', 'HubSpot'];
const SCORE = 87, TICKS = 32;
function Gtm({ Mark }: { Mark: MarkT }) {
  return (
    <>
      <svg className="lp__w" viewBox="0 0 614 560" aria-hidden="true">
        {TOOLS.map((t, i) => { const a = 100 + i * 120, b = 208 + i * 48; return <path key={t} d={`M140 ${a}C215 ${a} 205 ${b} 284 ${b}`} pathLength={1} style={v({ '--i': i })} />; })}
      </svg>
      {TOOLS.map((t, i) => <span key={t} className="ky lp__k" style={v({ left: '15.6%', top: `${(100 + i * 120) / 5.6}%` })}><Mark n={t} /></span>)}
      <div className="lp__rec">
        {TOOLS.map((t, i) => <i key={t} className="lp__port" style={v({ top: `${(148 + i * 48) / 4.28}%` })} />)}
        <b>Sample account</b>
        <small>Account score</small>
        <div className="lp__dial">
          <svg viewBox="0 0 226 150" aria-hidden="true">{Array.from({ length: TICKS + 1 }, (_, k) => {
            const a = Math.PI * (1.12 - (k / TICKS) * 1.24), p = (r: number) => `${(113 + Math.cos(a) * r).toFixed(1)} ${(111 - Math.sin(a) * r).toFixed(1)}`;
            return <path key={k} d={`M${p(82)}L${p(108)}`} className={k / TICKS <= SCORE / 100 ? 'on' : undefined} />;
          })}</svg>
          <strong>{SCORE}</strong>
        </div>
        <p><span>Your approval</span><i className="lp__sw" /></p>
      </div>
    </>
  );
}

/* ---------- Marketing: the budget sits where the deals are ---------- */
const CHANNELS: [string, number, number][] = [['Google Ads', 86, 9], ['LinkedIn', 55, 5], ['Gmail', 36, 3], ['Meta', 0, 0]];
function Marketing({ Mark }: { Mark: MarkT }) {
  return (
    <>
      <p className="lp__hd"><b>Budget</b><span>Sample data</span></p>
      <div className="lp__desk">{CHANNELS.map(([t, level, deals], i) => (
        <div key={t} className={i === 0 ? 'is-top' : level ? undefined : 'is-off'} style={v({ '--v': level / 100, '--i': i })}>
          <span className={`ky${level ? '' : ' ky--night'}`}><Mark n={t} /></span>
          <span className="lp__tr"><i /><u /></span>
          <b>{deals}</b>
        </div>))}</div>
      <p className="lp__ft">Deals in the CRM</p>
    </>
  );
}

/* ---------- Growth: the step that loses the most ---------- */
const STEPS: [string, number][] = [['Visit', 1000], ['Sign-up', 380], ['First use', 290], ['Pays', 240]];
function Growth() {
  return (
    <>
      <p className="lp__hd"><b>Where people drop off</b><span>Sample data</span></p>
      <div className="lp__steps">{STEPS.map(([t, n], i) => (
        <div key={t} style={v({ '--v': n / 1000, '--i': i })}>
          <span className="lp__col">{i === 1 && <em>−{STEPS[0][1] - n}</em>}<i><b>{n}</b></i></span>
          <small>{t}</small>
        </div>))}</div>
    </>
  );
}

const LABEL = {
  gtm: 'Four tools wired into one account with one score, and nothing goes out without your approval',
  marketing: 'Four channels with their budget and deals. The channel without deals has no budget',
  growth: 'Four steps from a visit to a paying customer. The biggest loss is between the visit and the sign-up',
};
export function LensPic({ k, Mark }: { k: keyof typeof LABEL; Mark: MarkT }) {
  return <div className={`lp lp--${k}`} role="img" aria-label={LABEL[k]}>{k === 'gtm' ? <Gtm Mark={Mark} /> : k === 'marketing' ? <Marketing Mark={Mark} /> : <Growth />}</div>;
}

/* ---------- Contact: the brief as a ticket that fills in with the answers ---------- */
export function BriefTicket({ areas, team, start, note }: { areas: string[]; team?: string; start?: string; note: boolean }) {
  /* "Added" is always in the page (hidden while the row is empty), so the translation tables see it */
  const rows: [string, ReactNode][] = [
    ['Where it hurts', areas.length ? areas.map((a) => <span key={a}>{a}</span>) : null],
    ['Team', team ? <span>{team}</span> : null],
    ['Start', start ? <span>{start}</span> : null],
    ['Notes', note],
  ];
  const last = rows.reduce((l, [, x], i) => (x ? i : l), -1);
  return (
    <div className="bt" aria-hidden="true">
      <p className="bt__h"><img src="/revolution/h/brand/favicon.svg" alt="" width="36" height="36" /><b>Your call</b></p>
      <dl>{rows.map(([t, x], i) => <div key={t} className={x ? (i === last ? 'on' : undefined) : 'is-empty'}><dt>{t}</dt><dd>{i === 3 ? <span>Added</span> : x}</dd></div>)}</dl>
      <p className="bt__f"><b>30 min</b><span>I reply within one working day</span></p>
    </div>
  );
}

/* ---------- Library: a drawer with files that are really in it (public/downloads, public/apps/notchcue) ---------- */
export function FileDrawer() {
  return (
    <div className="fd" aria-hidden="true">
      {['NotchCue.dmg', 'write-proposal.schema.json', 'test-set-30-questions.csv'].map((f, i) => <div key={f} className="fd__f" style={v({ '--i': i })}><b translate="no">{f}</b></div>)}
      <div className="fd__f" style={v({ '--i': 3 })}><b translate="no">form-to-crm-handoff-audit-checklist.md</b>
        <ul><li className="on">Every form field has a place in the CRM</li><li className="on">Every lead has an owner</li><li>The test lead came back</li></ul></div>
      <p className="fd__d"><span>Take it and use it</span></p>
    </div>
  );
}
