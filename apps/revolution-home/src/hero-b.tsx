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

function Window({ phone }: { phone: boolean }) {
  return (
    <figure className="lw" aria-label="Relora, a tool I built, on sample data: Daniel Park asked for a new quote; Relora read three notes, drafted a reply with every line sourced, and waits for approval. His warmth is 82 and cools to 48 by 9 December without an answer.">
      <div className="lw__in" aria-hidden="true">
        {!phone && <aside className="lw__side">
          <div className="lw__ws"><span className="lw__logo"><svg viewBox="0 0 24 24"><path d="M5 6h14v9H10l-5 4z" /></svg></span>Relora<span className="lw__sp" /><I n="search" /><span className="lw__new"><I n="edit" /></span></div>
          <nav className="lw__nav">
            <span className="is-on"><I n="inbox" />Inbox<em>2</em></span>
            <span><I n="wait" />Waiting on them<em className="m">5</em></span>
            <span><I n="users" />People</span>
            <span><I n="org" />Companies</span>
            <span><I n="note" />Notes</span>
          </nav>
          <p className="lw__grp">Accounts</p>
          <nav className="lw__nav lw__acc">
            <span className="is-sel"><i>E</i>Eastgate Utilities</span>
            <span><i>N</i>Northbay Clinic</span>
            <span><i>F</i>Fernwood</span>
            <span><i>H</i>Halden Freight</span>
          </nav>
          <div className="lw__me"><span className="lw__av lw__av--me">WL</span>Wojciech<em>Sample data</em></div>
        </aside>}
        <section className="lw__main">
          <header className="lw__top">
            <span className="lw__crumb">Inbox<I n="chev" /><b>Daniel Park</b></span>
            <span className="lw__tag"><i />Draft ready</span>
            <span className="lw__pg">1 / 2<span><I n="up" /></span><span><I n="down" /></span></span>
          </header>
          <div className="lw__doc">
            <div className="lw__thread">
              <h4>Re: Quote for Eastgate, now for 12 technicians</h4>
              <div className="lw__earlier"><span className="lw__av lw__av--me">WL</span><span><b>You</b>Here is the quote for 20 technicians, with the rollout plan we discussed…</span><time>28 Nov</time></div>
              <div className="lw__msg">
                <span className="lw__av">DP</span>
                <div><p className="lw__from"><b>Daniel Park</b><span className="lw__role">Operations lead, Eastgate · </span>Tue 1 Dec, 14:20</p>
                  <p>Thanks for the quote. We’d start with 12 technicians, not 20. Can you re-price it, and could you walk our two dispatch leads through it?</p></div>
              </div>
              <ul className="lw__act">
                <li><I n="spark" /><span><b>Relora</b> read <u>Call notes, 28 Nov</u> and <u>Quote v2</u></span><time>2 min</time></li>
                <li><I n="spark" /><span><b>Relora</b> found Thursday 10:00 free for both dispatch leads</span><time>2 min</time></li>
              </ul>
              <div className="lw__draft">
                <div className="lw__dh"><b>Reply</b><span className="lw__ok">4 of 4 lines sourced</span><span className="lw__sp" /><span className="lw__ghost">Edit</span></div>
                <p>Hi Daniel, yes. The plan for 12 technicians is attached<sup>1</sup>, at the same rate per seat as in the first quote<sup>2</sup>. Thursday at 10:00 works for a call with both dispatch leads<sup>3</sup>.</p>
                <div className="lw__df">
                  <span className="lw__src"><I n="note" />Call notes</span><span className="lw__src"><I n="file" />Quote v2</span><span className="lw__src"><I n="cal" />Calendar</span>
                  <span className="lw__sp" />
                  <span className="lw__btn">Approve and send<I n="send" /></span>
                </div>
              </div>
            </div>
            {!phone && <aside className="lw__props">
              <p className="lw__ph">Warmth</p>
              <div className="lw__warm"><b>82</b><span>/100</span>
                <svg viewBox="0 0 120 32" preserveAspectRatio="none"><path d="M0 24 L22 28 L23 14 L46 20 L47 12 L74 18 L75 4 L100 9" className="a" /><path d="M100 9 L120 22" className="f" /><circle cx="100" cy="9" r="2.6" /></svg>
              </div>
              <p className="lw__warn">Cools to 48 by 9 Dec without an answer</p>
              <dl>
                <dt>Stage</dt><dd>Proposal</dd>
                <dt>Company</dt><dd><i>E</i>Eastgate Utilities</dd>
                <dt>Last reply</dt><dd>1 Dec, from you</dd>
                <dt>Next step</dt><dd>Call with dispatch leads</dd>
                <dt>Owner</dt><dd><span className="lw__av lw__av--me s">WL</span>Wojciech</dd>
              </dl>
            </aside>}
          </div>
        </section>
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
