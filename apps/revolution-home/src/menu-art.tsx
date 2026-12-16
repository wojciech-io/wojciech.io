/* What fills the open menus (Wojciech, 15.12: "biednie względem 11 benchmarków"). After Figma, Clay and Ramp: a panel shows
   the things themselves. Four small working views of the apps, a drawing per problem, real articles with their covers,
   one real reference. Everything is decoration for a link that already has its name in text, so it is hidden from readers. */
import './menu-art.css';
import type { CSSProperties, ReactNode } from 'react';
import { ICONS } from './icons.js';
import { references, roles } from './data/about';
import { featured, latest, playbooks, type Post } from './data/insights';
import { SignUp } from './pages3';

/* ---------- apps: one number and one picture each, on sample data ---------- */
export function AppArt({ k }: { k: string }) {
  return (
    <span className={`ma ma--${k}`} dir="ltr" aria-hidden="true" translate="no">
      <span className="ma__card">
        {k === 'relora' && <>
          <span className="ma__who"><i>DP</i><b>Daniel Park</b></span>
          <b className="ma__n">82</b>
          <svg viewBox="0 0 160 60" preserveAspectRatio="none"><path className="ma__fill" d="M0 50C22 50 26 34 46 34S70 42 88 38 122 10 146 10H160V60H0Z" /><path className="ma__ln" pathLength="1" d="M0 50C22 50 26 34 46 34S70 42 88 38 122 10 146 10" /></svg>
          <i className="ma__dot" />
        </>}
        {k === 'adsai' && <>
          <b className="ma__n">€166</b><span className="ma__of">/ €680</span>
          <span className="ma__rows">{[92, 76, 58, 44, 28].map((w, i) => <i key={w} style={{ width: `${w}%`, '--i': i } as CSSProperties}>{i === 1 && <em />}</i>)}</span>
        </>}
        {k === 'growth' && <>
          <b className="ma__n">59%</b><span className="ma__of">75%</span>
          <span className="ma__bars">{[96, 82, 46, 38].map((h, i) => <i key={h} style={{ height: `${h}%`, '--i': i } as CSSProperties} />)}</span>
        </>}
        {k === 'woody' && <>
          <span className="ma__who"><i className="ma__leaf"><img src="/revolution/h/screen/woody-mark.svg" alt="" /></i><b>95 / 100</b></span>
          <span className="ma__tx">{[92, 100, 84, 96, 60, 100, 88, 94, 46].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</span>
          <span className="ma__yes"><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.6" /></svg></span>
        </>}
      </span>
    </span>
  );
}

/* ---------- problems: what is broken, and on hover the same thing mended ---------- */
const L = { className: 'pa__l' }, K = { className: 'pa__k' }, M = { className: 'pa__m' };
const ART: Record<string, ReactNode> = {
  '01': <><path {...L} d="M2 38H70" /><path {...K} d="M4 10C20 10 24 14 36 22" /><path className="pa__k pa__cool" d="M36 22C46 29 54 33 68 34" strokeDasharray="1.5 4.5" /><path className="pa__k pa__warm" d="M36 22C46 20 54 10 68 7" /><circle {...M} cx="36" cy="22" r="5.5" /></>,
  '02': <><path {...L} d="M2 38H70" /><rect className="pa__b" x="6" y="18" width="11" height="20" /><rect className="pa__b" x="22" y="12" width="11" height="26" /><rect className="pa__b" x="38" y="20" width="11" height="18" /><rect className="pa__m pa__leak" x="54" y="24" width="11" height="14" /></>,
  '03': <><path {...L} d="M2 38H70" /><rect className="pa__b" x="6" y="6" width="11" height="32" /><rect className="pa__b" x="22" y="10" width="11" height="28" /><rect className="pa__m pa__step" x="38" y="14" width="11" height="24" /><rect className="pa__b" x="54" y="30" width="11" height="8" /></>,
  '04': <><path {...L} d="M2 22H70" strokeDasharray="1.5 4.5" /><circle className="pa__b pa__n1" cx="14" cy="10" r="5.5" /><circle className="pa__m" cx="36" cy="22" r="5.5" /><circle className="pa__b pa__n3" cx="58" cy="33" r="5.5" /></>,
  '05': <><rect className="pa__o pa__d1" x="8" y="4" width="34" height="24" rx="3" /><rect className="pa__o pa__d2" x="28" y="16" width="34" height="24" rx="3" /><circle className="pa__m pa__dd" cx="38" cy="28" r="4.5" /></>,
  '06': <><rect className="pa__o" x="8" y="4" width="54" height="36" rx="3" /><path {...K} d="M15 14H36M15 22H29" /><rect className="pa__m pa__btn" x="38" y="27" width="18" height="8" rx="2" /></>,
};
export const ProblemArt = ({ n }: { n: string }) => <svg className={`pa pa--${n}`} viewBox="0 0 72 44" width="72" height="44" aria-hidden="true">{ART[n]}</svg>;

/* ---------- articles: the three newest kinds, with the covers the Insights page uses ---------- */
const NOTES: Post[] = [featured, latest[1], playbooks[0]];
export function Notes({ close }: { close: () => void }) {
  const ic = ICONS as Record<string, string>;
  return <>{NOTES.map((p) => {
    const own = p.slug === 'lead-scoring-that-survives-sales';
    return (
      <a key={p.slug} className="mn" href={own ? 'insight.html' : `https://wojciech.io/insights/${p.slug}/`} {...(own ? {} : { target: '_blank', rel: 'noopener' })} onClick={close}>
        <span className="mn__pic" aria-hidden="true">{p.vs
          ? <span className="mn__vs"><i dangerouslySetInnerHTML={{ __html: ic.Claude }} /><i dangerouslySetInnerHTML={{ __html: ic.OpenAI }} /></span>
          : <img src={`/revolution/h/foto/${p.photo}.webp`} alt="" decoding="async" />}</span>
        <small>{p.cat} · {p.min} min</small><b>{p.title}</b>
      </a>);
  })}</>;
}

/* ---------- AI Espresso: the sign-up itself, the same form and double opt-in as on the newsletter page ---------- */
export function Espresso({ id, close }: { id: string; close: () => void }) {
  return (
    <div className="mnl">
      <a className="mnl__top" href="newsletter.html" onClick={close}><img src="/revolution/h/scene/espresso.webp" alt="" decoding="async" /><b>AI Espresso</b><small>Three AI stories with your first coffee</small></a>
      <SignUp id={id} />
    </div>
  );
}
/* a visitor who is typing into the menu keeps it open when the pointer wanders off; a click outside or Escape closes it */
export const typingInMenu = () => !!document.activeElement?.closest('.nav__groups form');

/* ---------- one reference, a whole sentence of it, and the places he worked ---------- */
/* whole sentences, word for word */
const SAID = (['Daniel Kajak', 'Piotr Sobczyk'] as const).map((n) => references.find((r) => r.name === n)!).map((r) => ({ r, line: r.name === 'Daniel Kajak' ? r.text.slice(r.text.indexOf('What stands out')) : r.text.slice(r.text.indexOf('He doesn')) }));
const WORKED = ['getresponse', 'sentione', 'codilime', 'mbank'].map((k) => roles.find((r) => r.key === k)!).filter(Boolean);
export function Said({ close }: { close: () => void }) {
  return (
    <div className="ms">
      <div className="ms__two">{SAID.map(({ r, line }) => <a key={r.name} className="ms__q" href="about.html#references" onClick={close}>
        <span className="ms__t" dir="auto">“{line}”</span>
        <span className="ms__by"><img src={r.img} alt="" width="40" height="40" decoding="async" /><span><b translate="no">{r.name}</b><small>{r.role}</small></span></span>
      </a>)}</div>
      <ul className="ms__logos" aria-label="Worked at">{WORKED.map((r) => <li key={r.key}><img src={r.logos[0].src} alt={r.logos[0].alt} decoding="async" /></li>)}</ul>
    </div>
  );
}
