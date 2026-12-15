/* Hero, variant B (behind ?hero=b while Wojciech compares): the headline and the prompt on a plain page, then one app
   window instead of the portrait. The window is Relora from the apps section (mockup Perk v8, data/app-windows.ts):
   drawn in the site's own tokens, neutral with one accent, so it sits with the lime instead of fighting it. The
   screenshots of the tools carry their own palettes (cream, green, purple, orange) and clash here. Sample data. */
import type { ComponentType, ReactNode } from 'react';
import { SPRITE, WINDOWS } from './data/app-windows';
import './apps.css';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;

function Window() {
  return (
    <figure className="hbs ax">
      <div className="aw-sprite" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <div className="aw-ui aw-on" data-p="relora" role="img"
        aria-label="Relora inbox on sample data: replies waiting for approval, Daniel Park's warmth of 82 with its curve, and a drafted reply with its sources and an Approve and send button"
        dangerouslySetInnerHTML={{ __html: WINDOWS.relora }} />
      <figcaption>Relora, a tool I built: it drafts the reply from your notes and waits for your yes. Sample data.</figcaption>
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
