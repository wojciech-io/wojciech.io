/* The AI Espresso podcast on Spotify (Wojciech, 16.12.2026: a plain strip was "słaby"). The card shows a real episode: its
   title, date, length and the makers it is about, and plays it in place. Spotify's player is a third-party frame that sets
   cookies, so it loads only when someone asks for it. theme=0 is its grey player; the default takes a muddy olive from the cover.
   New episode: put it here, the marks are the makers it talks about. */
import './podcast.css';
import { useEffect, useRef, useState } from 'react';
import { ICONS } from './icons';
import { Ph } from './ph';
import { markPath } from './brand-marks';
import { tag, trackCta } from './track';

export const SPOTIFY = 'https://open.spotify.com/show/3zbzzBw7i1Q0dlDHgPeaKZ';
const EPISODE = {
  id: '2dnyy7kF4o1drcAc66Zvcl',
  title: 'ChatGPT, Claude, Gemini i Grok. Kto wyłożył się w testach Karpathy’ego?',
  iso: '2026-11-25', date: '25 November 2026', length: '6 min',
  marks: ['OpenAI', 'Claude', 'Gemini', 'Grok'],
};

const Logo = ({ n }: { n: string }) => {
  const own = markPath(n);
  return own ? <i className="mark"><svg viewBox="0 0 24 24" fill="currentColor"><path d={own} /></svg></i>
    : <i className="mark" dangerouslySetInnerHTML={{ __html: ICONS[n as keyof typeof ICONS] }} />;
};

export function Podcast({ at }: { at: 'newsletter' | 'about' | 'insights' }) {
  const [on, setOn] = useState(false);
  /* focus moves to the player once, when it opens: an inline ref would take it back on every render of the page around it */
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => { if (on) frame.current?.focus({ preventScroll: true }); }, [on]);
  const e = EPISODE;
  /* 152 px is the one size where Spotify shows this title whole (the taller ones scroll it); phones cut it at every size,
     so there the card opens the episode in Spotify instead of playing here (podcast.css) */
  /* the player takes the card's place: one thing from Spotify on the page, never a player inside a card */
  if (on) return (
    <section className="wrap pod" aria-label="Podcast">
      <iframe ref={frame} className="pod__fr" src={`https://open.spotify.com/embed/episode/${e.id}?utm_source=generator&theme=0`} title="AI Espresso" height="152" allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
    </section>
  );
  return (
    <section className="wrap pod" aria-label="Podcast">
      <div className="pod__card">
        <div className="pod__art" aria-hidden="true">{e.marks.map((n) => <span key={n}><Logo n={n} /></span>)}</div>
        <div className="pod__tx">
          <p className="pod__top"><Logo n="Spotify" /><b>AI Espresso, the podcast</b><span>In Polish</span></p>
          <h3 lang="pl" translate="no">{e.title}</h3>
          <p className="pod__meta"><time dateTime={e.iso}>{e.date}</time><span>{e.length}</span></p>
          <div className="pod__act">
            <button type="button" className="pod__play" onClick={() => { setOn(true); trackCta('Podcast', at); }}><i aria-hidden="true"><Ph n="play-fill" s={16} /></i>Listen here</button>
            <a href={`https://open.spotify.com/episode/${e.id}`} target="_blank" rel="noopener" {...tag('Podcast', at)}>Open in Spotify<Ph n="arrow-up-right" s={14} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
