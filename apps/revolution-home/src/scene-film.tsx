/* The rendered scene under the title of a problem page or of a company page (company.tsx): a still, and over it a film that plays once and ends on that same still.
   Two lines say what the film shows: the problem from the start, the fix when it happens. Without a film both stand there at once.
   Where a film will play, its first frame (<name>-<version>-0.webp) covers the still, so the ending is not shown before it.
   Files: public/revolution/h/films/<name>-<version>.webp and .mp4; versions: l and d (16:9), lm and dm (phone, 4:5 or 3:5), light and dark.
   A film that is finished is added to data/films.ts; until then the still stands alone. Styles: .s-film in solutions.css. */
import { useEffect, useRef, useState } from 'react';
import { FILMS, FULL, LINES, type FilmVersion as Version } from './data/films';

/* a window that is wider than 16:9 cuts the scene at the top or the bottom: the part that matters stays (default: the bottom) */
const KEEP: Record<string, string> = { 'nobody-trusts-the-number': '46%', 'internal-tool': '20%', about: '0%' };
const file = (name: string, v: string, ext: string) => `/revolution/h/films/${name}-${v}.${ext}`;
const PHONE = '(max-width: 759px)';

const WIDE = ['l', 'd'] as const;

/* the version on screen; 'none' when this visitor gets no film; null in the prerendered page: the film is never part of it */
function useVersion(): Version | 'none' | null {
  const [v, set] = useState<Version | 'none' | null>(null);
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || net?.saveData) { set('none'); return; }
    const root = document.documentElement, phone = matchMedia(PHONE);
    const read = () => set(`${root.dataset.theme === 'dark' ? 'd' : 'l'}${phone.matches ? 'm' : ''}` as Version);
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    phone.addEventListener('change', read);
    read();
    return () => { mo.disconnect(); phone.removeEventListener('change', read); };
  }, []);
  return v;
}

function Film({ src, at, onFix, onEnd }: { src: string; at: number; onFix: () => void; onEnd: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    /* a browser that refuses to play (battery saver) gets the still and both lines */
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); el.play().catch(() => { if (el.isConnected) onEnd(); }); } }, { threshold: .35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <video ref={ref} className={on ? 'is-on' : undefined} src={src} width="1600" height="900" muted playsInline preload="none"
    onPlaying={() => set(true)} onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= at) onFix(); }} onEnded={onEnd} onError={onEnd} />;
}

/* lines={false}: the page title stands on the scene and says it instead */
export function SceneFilm({ name, lines = true }: { name: string; lines?: boolean }) {
  const v = useVersion(), films = FILMS[name] ?? [], line = LINES[name];
  const full = FULL.has(name), film = v && v !== 'none' && films.includes(v) ? v : null;
  const [step, set] = useState<{ v: Version; at: 'fix' | 'end' } | null>(null); // belongs to one version: another theme starts its own film
  const state = v === 'none' ? ' is-end' : film && step?.v === film ? ` is-${step.at}` : '';
  return (
    <div className={`s-film${state}`} data-films={films.join(' ')} style={KEEP[name] ? { ['--keep' as string]: KEEP[name] } : undefined}>
      {WIDE.map((t) => (
        <picture key={t} className={`s-film__${t}`}>
          <source media={PHONE} srcSet={file(name, `${t}m`, 'webp')} width="1080" height={full ? 1800 : 1350} />
          <img src={file(name, t, 'webp')} srcSet={full ? `${file(name, t, 'webp')} 1920w, ${file(name, `${t}-2x`, 'webp')} 2880w` : undefined} sizes={full ? '100vw' : undefined} alt="" width="1920" height="1080" loading={t === 'l' ? 'eager' : 'lazy'} />
        </picture>
      ))}
      {films.map((f) => <img key={f} className={`s-film__0 s-film__0--${f}`} src={`/revolution/h/films/${name}-${f}-0.webp`} alt="" width="1600" height="900" loading="lazy" />)}
      {film && <Film key={film} src={file(name, film, 'mp4')} at={line?.at ?? 0} onFix={() => set((s) => (s?.v === film ? s : { v: film, at: 'fix' }))} onEnd={() => set({ v: film, at: 'end' })} />}
      {lines && line && <div className="s-film__tx"><div className="wrap"><p>{line.problem}</p><p className="s-film__fix">{line.fix}</p></div></div>}
    </div>
  );
}
