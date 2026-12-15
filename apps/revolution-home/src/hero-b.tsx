/* Hero, variant B (behind ?hero=b while Wojciech compares): the headline and the prompt on a plain page, then one app
   window instead of the portrait. Relora's reply screen, composed after the interface benchmark (WNIOSKI.md):
   one lit scene with its own light under the data (Mesh), the name cutting the scene's edge, one number with a
   smaller unit and one chart (Mercury), the "why" above the draft (Attio) and the approval in a bar that overlaps
   the data. Drawn in the site's tokens: neutrals and the lime, nothing else, so it sits with the headline.
   Sample data, made-up people. */
import type { ComponentType, ReactNode } from 'react';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;

/* warmth over a month: replies push it up, silence cools it; the dashed tail is the forecast without an answer */
const PTS: [number, number][] = [[0, 118], [84, 152], [86, 92], [150, 128], [152, 98], [190, 116], [192, 92], [240, 110], [242, 78], [400, 132], [404, 40]];
const path = PTS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

function Window({ phone }: { phone: boolean }) {
  return (
    <figure className="rw" aria-label="Relora, a tool I built, on sample data: Daniel Park's warmth is 82 of 100 and cools to 48 by 9 December without an answer; a reply is drafted from four sourced lines and waits for approval">
      <div className="rw__bar" aria-hidden="true">
        <span className="rw__logo"><svg viewBox="0 0 24 24"><path d="M5 6h14v9H10l-5 4z" /></svg>relora</span>
        <span className="rw__tabs"><b>Inbox <i>2</i></b><span>Map</span></span>
        <span className="rw__meta"><em>Sample data</em><span className="rw__me">WL</span></span>
      </div>
      <div className="rw__body" aria-hidden="true">
        <div className="rw__left">
          <p className="rw__who">Eastgate Utilities · Operations lead</p>
          <h3 className="rw__name"><span>Daniel Park</span></h3>
          <div className="rw__scene">
            <div className="rw__num"><b>82</b><span>warmth<br />of 100</span></div>
            <p className="rw__note">Up 51 since your reply on 1 Dec.<br />Cools to 48 by 9 Dec if nothing happens.</p>
            <svg className="rw__chart" viewBox="0 0 520 250" preserveAspectRatio="none">
              <defs><linearGradient id="rw-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D2FF00" stopOpacity=".32" /><stop offset="1" stopColor="#D2FF00" stopOpacity="0" /></linearGradient></defs>
              <path d={`${path} L404 250 L0 250 Z`} fill="url(#rw-fill)" />
              <path d={path} className="rw__ln" />
              <path d="M404 40 L512 92" className="rw__fc" />
              {[[84, 152], [150, 128], [190, 116], [240, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" className="rw__dot" />)}
              <circle cx="404" cy="40" r="11" className="rw__halo" /><circle cx="404" cy="40" r="5.5" className="rw__now" />
              <circle cx="512" cy="92" r="4" className="rw__end" />
            </svg>
            <span className="rw__tip"><small>1 Dec</small>Reply: re-price for 12</span>
            <span className="rw__48"><b>48</b>by 9 Dec</span>
          </div>
        </div>
        {!phone && <div className="rw__card">
          <p className="rw__h">Reply ready</p>
          <blockquote><small>Daniel asked · Tue 1 Dec, 14:20</small>Thanks for the quote. We’d start with 12 technicians, not 20. Can you re-price it and walk our two dispatch leads through it?</blockquote>
          <p className="rw__why">Why this reply: he asked for a new price yesterday. It answers that and offers the walkthrough.</p>
          <p className="rw__draft">Hi Daniel, yes. The plan for 12 technicians is attached<sup>1</sup>. Thursday at 10 works for a call with both dispatch leads<sup>2</sup>.</p>
        </div>}
      </div>
      <div className="rw__go" aria-hidden="true">
        <span className="rw__av">DP</span>
        <span className="rw__to"><b>To Daniel Park</b><small>Re: Quote for Eastgate, now for 12</small></span>
        <span className="rw__src"><small>Sourced</small><b>4 of 4 <i>lines</i></b></span>
        <span className="rw__btn">Approve and send<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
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
