/* Which clicks open the Book a call dialog (book-dialog.tsx) instead of leaving for Cal.com. Shared with
   outbound.ts, so a click that opens the dialog is not counted as an outbound click and its link gets no
   UTM parameters. A modifier click, a middle click or a page without the dialog still goes to Cal.com and
   stays outbound. Kept free of React so outbound.ts can use it. */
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

/** Set on a click event by BookDialog when it opens the dialog for it. */
export const TAKEN = '__wioBookTaken';

/** Set by BookDialog while it is mounted. */
export const DIALOG_FLAG = '__wioBookDialog';

/** The booking link this click opens the dialog for, or null when the click goes on as a normal link. */
export function bookClick(e: MouseEvent): HTMLAnchorElement | null {
  if (!(window as unknown as Record<string, unknown>)[DIALOG_FLAG]) return null;
  // The dialog marks the click it takes, so the answer is the same before and after it prevents the default.
  const taken = (e as MouseEvent & { [TAKEN]?: HTMLAnchorElement })[TAKEN];
  if (taken) return taken;
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null;
  if (!a || !isBookLink(a) || a.closest('.bk-dialog')) return null;
  return a;
}
