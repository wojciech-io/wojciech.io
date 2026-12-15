/* Hero, variant B (behind ?hero=b while Wojciech compares): the headline and the prompt on a plain page, then one
   real product screen instead of the portrait, as Ramp and Mercury do: the summary of a growth dashboard Wojciech
   built, names removed and figures scaled. Phones get the app's own phone screen. */
import type { ComponentType, ReactNode } from 'react';
import './hero-b.css';

type MarkT = ComponentType<{ n: string }>;

function Window() {
  return (
    <figure className="hbs">
      <picture>
        <source media="(max-width: 899px)" srcSet="/revolution/assets/real/app-growth-summary-m.webp" width={804} height={1748} />
        <img src="/revolution/assets/real/app-growth-summary.webp" width={2400} height={1428} alt="A growth dashboard: new patients, return within 90 days and result after doctors, each with its trend and the next step" fetchPriority="high" />
      </picture>
      <figcaption>A growth dashboard I built. Names removed, figures scaled.</figcaption>
    </figure>
  );
}

export function HeroB({ phone, ask, proof }: { phone: boolean; ask: ReactNode; proof: ReactNode; Mark?: MarkT }) {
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
