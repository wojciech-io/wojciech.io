/* The AI Espresso podcast (Wojciech, 16.12.2026: "kanał Spotify, ikonka, link, embed, fajna belka tu i tam"). One slim
   bar, used on AI Espresso, About and Insights. Spotify's player is a third-party frame that sets cookies, so it loads
   only when someone asks for it. The show address plays the newest episode, so nothing here names one.
   theme=0 is Spotify's grey player; its default takes a muddy olive from the cover. */
import './podcast.css';
import { useState } from 'react';
import { Ph } from './ph';
import { markPath } from './brand-marks';
import { tag, trackCta } from './track';

const SHOW = '3zbzzBw7i1Q0dlDHgPeaKZ';
export const SPOTIFY = `https://open.spotify.com/show/${SHOW}`;

export function PodcastBar({ at }: { at: 'newsletter' | 'about' | 'insights' }) {
  const [src, setSrc] = useState('');
  const play = () => {
    setSrc(`https://open.spotify.com/embed/show/${SHOW}?utm_source=generator&theme=0`);
    trackCta('Podcast', at);
  };
  return (
    <section className="wrap pod" aria-label="Podcast">
      <div className="pod__bar">
        <i className="mark pod__mk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={markPath('Spotify')} /></svg></i>
        <div className="pod__tx"><b>AI Espresso, the podcast</b><span>What changed in AI, what it costs and what you can do with it. In Polish.</span></div>
        <div className="pod__act">
          {!src && <button type="button" className="pod__play" onClick={play}><Ph n="play-fill" s={14} />Listen here</button>}
          <a href={SPOTIFY} target="_blank" rel="noopener" {...tag('Podcast', at)}>Open in Spotify<Ph n="arrow-up-right" s={14} /></a>
        </div>
      </div>
      {src && <iframe className="pod__fr" src={src} title="AI Espresso" height="152" allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />}
    </section>
  );
}
