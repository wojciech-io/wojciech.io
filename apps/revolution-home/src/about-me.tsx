/* The photo on About: him, alive, on the page itself. No plate behind him; the shirt dissolves into the page colour.
   The clip is cut from h/video/me-5 (he blinks twice and breathes), with its last frames blended into the first, so the
   loop has no seam. The still is frame one of the same clip, so nothing moves when the clip takes over. */
import './about-me.css';
import { useEffect, useRef, useState } from 'react';

export function AboutMe() {
  const [src, setSrc] = useState('');
  const [on, setOn] = useState(false);
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    /* Safari plays no transparent webm: it gets HEVC with alpha */
    const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const set = () => { setOn(false); setSrc(mq.matches ? '' : `/revolution/h/video/me-about.${safari ? 'mov' : 'webm'}`); };
    set(); mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);
  /* off the screen it rests */
  useEffect(() => {
    const el = v.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); });
    io.observe(el); return () => io.disconnect();
  }, [src]);
  return (
    <figure className="ab-me">
      <img src="/revolution/h/me-about.webp" alt="Wojciech Luszczynski" width="822" height="960" fetchPriority="high" />
      {src && <video ref={v} key={src} className={on ? 'is-on' : undefined} src={src} width="822" height="960" muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} onPlaying={() => setOn(true)} />}
    </figure>
  );
}
