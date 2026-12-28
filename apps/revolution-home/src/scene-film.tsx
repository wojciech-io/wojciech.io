/* The rendered scene under the title of a problem page: a still, and over it a film that plays once and ends on that same still.
   Files: public/revolution/h/films/<name>-<version>.webp and .mp4; versions: l and d (16:9), lm and dm (phone, 4:5), light and dark.
   A film that is finished is added to FILMS below; until then the still stands alone. Styles: .s-film in solutions.css. */
import { useEffect, useRef, useState } from 'react';

type Version = 'l' | 'd' | 'lm' | 'dm';
export const FILMS: Record<string, Version[]> = {
  'ad-budget-leaks': ['l', 'd'],
  'leads-go-cold': ['d'],
  'funnel-drops': ['d'],
  'nobody-trusts-the-number': ['d'],
  'crm-is-a-mess': ['d'],
  'internal-tool': ['d'],
};
/* a window that is wider than 16:9 cuts the scene at the top or the bottom: the part that matters stays (default: the bottom) */
const KEEP: Record<string, string> = { 'nobody-trusts-the-number': '25%', 'internal-tool': '20%' };
const file = (name: string, v: Version, ext: string) => `/revolution/h/films/${name}-${v}.${ext}`;
const PHONE = '(max-width: 759px)';

function useVersion(): Version | null {
  const [v, set] = useState<Version | null>(null); // null in the prerendered page: the film is never part of it
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || net?.saveData) return;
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

function Film({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    /* a browser that refuses to play (battery saver) leaves the still */
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); el.play().catch(() => {}); } }, { threshold: .35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <video ref={ref} className={on ? 'is-on' : undefined} src={src} width="1600" height="900" muted playsInline preload="none" onPlaying={() => set(true)} />;
}

export function SceneFilm({ name }: { name: string }) {
  const v = useVersion();
  return (
    <div className="s-film" aria-hidden="true" style={KEEP[name] ? { ['--keep' as string]: KEEP[name] } : undefined}>
      {(['l', 'd'] as const).map((t) => (
        <picture key={t} className={`s-film__${t}`}>
          <source media={PHONE} srcSet={file(name, `${t}m`, 'webp')} width="1080" height="1350" />
          <img src={file(name, t, 'webp')} alt="" width="1920" height="1080" loading={t === 'l' ? 'eager' : 'lazy'} />
        </picture>
      ))}
      {v && FILMS[name]?.includes(v) && <Film key={v} src={file(name, v, 'mp4')} />}
    </div>
  );
}
