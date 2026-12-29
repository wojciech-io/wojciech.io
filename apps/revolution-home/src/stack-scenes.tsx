/* The stack on /stack/ (29.12.2026, in place of the map and the list of 21 cards, which showed the same tools twice). One
   lead goes through the four parts of the stack: it opens the page, its visit is counted, AI drafts the reply, the deal
   lands in the CRM. Each part is one drawing with its tools as keys under it. The line under the name says what the part
   does, and what I use a tool for while that tool is under the pointer or has the focus. */
import './keys.css';
import './toolkit.css';
import '../../../src/styles/drawings.css';
import './stack-scenes.css';
import { useState, type ComponentType, type ReactNode } from 'react';
import { Plate } from './toolkit';
import { USES } from './data/toolkit';

type Tool = { n: string; cat: string; url: string };
type Scene = { cat: string; h: string; p: string; pic: ReactNode };
const SCENES: Scene[] = [
  { cat: 'Build and host', h: 'Acme opens the page', p: 'Seven tools build it and keep it online.', pic: (
    <div className="dw__p ss-win"><div className="ss-bar"><i /><i /><i /><span>wojciech.io</span></div><p className="ss-say">Leads that reach the right person</p><p className="ss-lime">Book a call<svg viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.6L9.6 20z" /></svg></p></div>) },
  { cat: 'Data and analytics', h: 'I see what it read', p: 'Three tools count the visit and catch what breaks.', pic: (
    <div className="ss-path"><div className="dw__p"><b>Home</b><small>first visit</small><strong>0:40</strong></div><div className="dw__p"><b>Pricing</b><small>came back twice</small><strong>3:12</strong></div><div className="dw__p is-on"><b>Form</b><small>sent</small><strong>14:02</strong></div></div>) },
  { cat: 'AI models and agents', h: 'AI writes the reply, I approve it', p: 'Seven models and agents, each on the job it does best.', pic: (
    <div className="ss-chat"><p className="ss-q">Can you connect our CRM?</p><div className="dw__p ss-a"><small>Draft for Acme</small><p>Yes. Who owns new leads?</p></div><div className="ss-ok"><span className="ss-lime">Send</span><span>Edit</span></div></div>) },
  { cat: 'GTM and CRM', h: 'The deal lands in the CRM', p: 'Four tools move it from the first email to a signature.', pic: (
    <div className="ss-deals"><div><small>New</small><p className="dw__p"><u /><u /></p><p className="dw__p"><u /><u /></p></div><div><small>Talking</small><p className="dw__p"><u /><u /></p></div><div><small>Won</small><div className="ss-won"><b>Acme</b><strong>€24k</strong></div></div></div>) },
];

function Part({ s, tools, Mark }: { s: Scene; tools: Tool[]; Mark: ComponentType<{ n: string }> }) {
  const [at, setAt] = useState(-1);
  const on = (i: number) => ({ onMouseEnter: () => setAt(i), onMouseLeave: () => setAt(-1), onFocus: () => setAt(i), onBlur: () => setAt(-1) });
  return (
    <article className="ss-part">
      <div className="dw" aria-hidden="true"><div className="dw__s">{s.pic}</div></div>
      <h3>{s.h}</h3>
      <div className="ss-says"><p className={at < 0 ? 'is-on' : undefined}>{s.p}</p>{tools.map((t, i) => <p key={t.n} id={`ss-${s.cat[0]}${i}`} className={i === at ? 'is-on' : undefined}>{USES[t.n].d}</p>)}</div>
      <ul>{tools.map((t, i) => <li key={t.n}><a href={t.url} target="_blank" rel="noopener" aria-describedby={`ss-${s.cat[0]}${i}`} {...on(i)}><Plate n={t.n} Mark={Mark} /><span>{t.n}</span></a></li>)}</ul>
    </article>
  );
}

export function StackScenes({ tools, Mark }: { tools: Tool[]; Mark: ComponentType<{ n: string }> }) {
  return (
    <section className="wrap ss" aria-labelledby="ss-h">
      <h2 id="ss-h">{`One lead, ${tools.length} tools`}</h2>
      <div className="ss-parts">{SCENES.map((s) => <Part key={s.cat} s={s} tools={tools.filter((t) => t.cat === s.cat)} Mark={Mark} />)}</div>
    </section>
  );
}
