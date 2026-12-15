/* Book a call as a dialog over the Home (TRESC-HOME 5.6). Every "Book a call" link keeps its href to Cal.com, so the
   link still works with no script, in a new tab, or with a modifier key. A plain click on such a link, or on any
   link to #book, opens the two-step form here instead. The click still reaches the analytics delegation on the
   page (data-mp-cta), because the event is only prevented, never stopped.

   Chips come from the link: data-book-problem, data-book-role, data-book-path (or a data-mp-location of
   paths_audit, paths_build, paths_fractional), then from ?problem= and ?role= in the address (book.tsx). */
import { useEffect, useRef, useState } from 'react';
import { BookCall } from './book';

const BOOKING_PATH = '/wojciech-luszczynski/30-minutes';

/** A link that means "book a call": #book on this page, or the Cal.com booking page. */
export function isBookLink(a: HTMLAnchorElement): boolean {
  const raw = a.getAttribute('href') || '';
  if (raw === '#book') return true;
  try {
    const u = new URL(raw, location.href);
    return (u.hostname === 'cal.com' || u.hostname === 'app.cal.com') && u.pathname.replace(/\/$/, '') === BOOKING_PATH;
  } catch {
    return false;
  }
}

type Opened = { key: number; problem: string | null; role: string | null; path: string | null; question: string | null };

function chipsFrom(a: HTMLAnchorElement | null): Omit<Opened, 'key'> {
  const d = a?.dataset ?? {};
  const fromLocation = d.mpLocation?.startsWith('paths_') ? d.mpLocation.slice(6) : null;
  return { problem: d.bookProblem ?? null, role: d.bookRole ?? null, path: d.bookPath ?? fromLocation, question: d.bookQuestion ?? null };
}

export function BookDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState<Opened | null>(null);

  useEffect(() => {
    const open = (a: HTMLAnchorElement | null) => setOpened((o) => ({ key: (o?.key ?? 0) + 1, ...chipsFrom(a) }));
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !isBookLink(a) || a.closest('.bk-dialog')) return;
      e.preventDefault();
      open(a);
    };
    document.addEventListener('click', onClick);
    if (location.hash === '#book') open(null);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (opened && d && !d.open) d.showModal();
  }, [opened]);

  const close = () => ref.current?.close();

  // Nothing is rendered before the first open, so the prerendered page and its translations do not change.
  if (!opened) return null;
  return (
    <dialog
      ref={ref}
      className="bk-dialog"
      aria-label="Book a call"
      onClose={() => {
        if (location.hash === '#book') history.replaceState(null, '', location.pathname + location.search);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <button type="button" className="bk-close" onClick={close} aria-label="Close">
        <svg className="ph" viewBox="0 0 256 256" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" /></svg>
      </button>
      <BookCall key={opened.key} problem={opened.problem} role={opened.role} path={opened.path} question={opened.question} />
    </dialog>
  );
}
