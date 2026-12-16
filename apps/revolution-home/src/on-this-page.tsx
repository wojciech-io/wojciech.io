/* Contents of a long article on a phone. Wide screens have the list in the left rail; under 900 px that rail stands below the
   text, so the same list sits in a bar that stays under the menu while the article is read. */
import { useEffect, useRef, useState } from 'react';
import './on-this-page.css';
import { Ph } from './ph';

export function OnThisPage({ items, on }: { items: [id: string, title: string][]; on: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    addEventListener('pointerdown', away); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', key); };
  }, [open]);
  return (
    <nav className="otp" ref={ref} aria-label="On this page">
      <button ref={button} type="button" className="otp__bar" aria-expanded={open} aria-controls="otp-list" onClick={() => setOpen(!open)}>
        <span>On this page</span>
        <i className="num" aria-hidden="true">{items.findIndex(([id]) => id === on) + 1} / {items.length}</i>
        <Ph n="caret-down" s={14} />
      </button>
      <ol id="otp-list" className="otp__list" hidden={!open}>
        {items.map(([id, title]) => <li key={id}><a href={`#${id}`} aria-current={on === id ? 'location' : undefined} onClick={() => setOpen(false)}>{title}</a></li>)}
      </ol>
    </nav>
  );
}
