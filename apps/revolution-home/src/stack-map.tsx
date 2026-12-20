/* The stack as a map, on /stack/ (19.12.2026, it replaced the slide deck). The rule everything runs by sits in the middle
   as the lime ball of the covers, inside two hairline rings with a port on each side; the four parts of the stack sit
   around it in the order a buyer meets them, each with an object of the covers, what it does, and its tools as keys.
   From the middle widths up they read down the left and then down the right (20.12.2026): the buyer's side on the left,
   where they land and what they do, and mine on the right, who drafts and where deals move. That puts the two parts
   with the most tools side by side on the top row and the two lighter ones on the bottom row, so no panel is left
   half empty next to a fuller one.
   Wires join the parts to the middle at right angles, with what travels written on them, after the integration maps of
   Stripe, Segment and Hightouch: dashed from the first three (a draft waiting for my yes), solid out to the fourth
   (approved). A dot runs along each wire, each at its own pace; under reduced motion there are no dots. The wires are
   borders of grid cells, so they are drawn in the page before any script runs. Every colour is a token, so the map
   follows the light and the dark theme. The tools come from the same list as the cards below, so the map and the list
   never disagree; what each tool is for stays on its card. */
import './keys.css';
import './toolkit.css';
import './stack-map.css';
import { type ComponentType } from 'react';
import { Plate } from './toolkit';
import { Obj } from './obj';
import type { ObjName } from './data/objects';

type Part = { cat: string; pic: ObjName; h: string; p: string };
const PARTS: Part[] = [
  { cat: 'Build and host', pic: 'layers', h: 'Where buyers land', p: 'The site, the landing pages and the small apps around them, with sign-in and payments on hosted services.' },
  { cat: 'Data and analytics', pic: 'bars', h: 'What buyers do', p: 'Which pages they read, where they drop off and what breaks. Counted only after they say yes to cookies.' },
  { cat: 'AI models and agents', pic: 'keys', h: 'Who writes the first draft', p: 'Agents research each account and write the first draft. Each model gets the job it does best.' },
  { cat: 'GTM and CRM', pic: 'funnel', h: 'Where deals move', p: 'Outreach goes out in small batches to accounts that fit. Every deal has one owner and one next step.' },
];
/** The wires, in the order of the parts: what travels on each, and where it sits around the middle. */
const WIRES: [string, string][] = [['tl', 'New pages'], ['bl', 'Signals'], ['tr', 'Drafts'], ['br', 'Approved']];

export function StackMap({ tools, Mark }: { tools: { n: string; cat: string }[]; Mark: ComponentType<{ n: string }> }) {
  return (
    <section className="st" aria-labelledby="st-h">
      <div className="wrap">
        <p className="st-kick">How it fits together</p>
        <h2 id="st-h">From first visit to signed deal</h2>
        <p className="st-lede">Every tool on this page has one of four jobs. Agents do the research and the first drafts in all four, and I approve what reaches a buyer.</p>
        <div className="st-map">
          <div className="st-hub">
            <span className="st-hub__ring" aria-hidden="true"><Obj n="ball" /><i className="st-port st-port--tl" /><i className="st-port st-port--tr" /><i className="st-port st-port--bl" /><i className="st-port st-port--br" /></span>
            <p className="st-hub__n">{tools.length} tools</p>
            <p className="st-hub__p">Agents draft. I approve. Nothing reaches a buyer before that.</p>
          </div>
          {WIRES.map(([at, what]) => (
            <span key={at} className={`st-wire st-wire--${at}`} aria-hidden="true"><b>{what}</b><i className="st-dot" />{at === 'br' && <i className="st-arrow" />}</span>
          ))}
          {PARTS.map((b, i) => (
            <article key={b.cat} className="st-part">
              <Obj n={b.pic} className="st-part__pic" />
              <p className="st-part__k"><span><b translate="no">{String(i + 1).padStart(2, '0')}</b> · {b.cat}</span></p>
              <h3>{b.h}</h3>
              <p className="st-part__p">{b.p}</p>
              <ul className="st-keys">
                {tools.filter((t) => t.cat === b.cat).map((t) => (
                  <li key={t.n}><Plate n={t.n} Mark={Mark} /><span>{t.n}</span></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="st-legend" aria-hidden="true"><span className="st-legend__d">Dashed: waiting for my yes</span><span className="st-legend__s">Solid: approved</span></p>
      </div>
    </section>
  );
}
