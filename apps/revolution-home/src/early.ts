import './early.css';
import { flushSync } from 'react-dom';

/**
 * What the visitor did before React mounted, handed over to the new page. The inline script in the shell
 * (early-inline.js) holds the last click or submit; typed text and focus are read here from the prerendered nodes.
 *
 * takeEarly() runs before the render, while the old nodes are still there. The function it returns runs once after
 * the mount and the translation. A held click becomes one normal click on the new control, so the dialog, the menus
 * and the click tracking see it as any other click, and count it once.
 */
type Early = { take: () => HTMLElement | null; fail: () => void };
const early = () => (window as unknown as { __wioEarly?: Early }).__wioEarly;

/** home.js runs but the page cannot mount: let the held click go where its link goes. */
export const failEarly = (): void => early()?.fail();

const shown = (el: Element) => el.getClientRects().length > 0;
const name = (el: Element) => [...el.classList].filter((c) => !/^(is-|on$)/.test(c)).sort().join(' ');
const words = (el: Element) => (el instanceof HTMLFormElement ? '' : (el.textContent ?? '').replace(/\s+/g, ' ').trim());

/** Finds the same control in the new page: same tag, classes and text, same place among the visible ones. */
function twinOf(root: HTMLElement, old: HTMLElement): () => HTMLElement | null {
  const like = () => [...root.querySelectorAll<HTMLElement>(old.tagName)].filter((el) => shown(el) && name(el) === cls && words(el) === text);
  const cls = name(old), text = words(old), at = like().indexOf(old);
  return () => { const all = like(); return all[at] ?? all[0] ?? null; };
}

type Field = HTMLInputElement | HTMLTextAreaElement;
const isField = (el: Element | null): el is Field => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
const isTick = (el: Field): el is HTMLInputElement => el instanceof HTMLInputElement && /^(checkbox|radio)$/.test(el.type);
/** Only these have a caret. On the rest (email, number, date...) setSelectionRange throws InvalidStateError, and some WebKit versions answer selectionStart with a number there. */
const hasCaret = (el: Field) => el instanceof HTMLTextAreaElement || /^(text|search|tel|url|password)$/.test(el.type);
const caretOf = (el: Field): number | null => { if (!hasCaret(el)) return null; try { return el.selectionStart; } catch { return null; } };
const changed = (el: Field) => (isTick(el) ? el.checked !== el.defaultChecked : el.value !== el.defaultValue);

/** A field of the same form in the new page, by its place in the form. */
function fieldTwin(root: HTMLElement, old: Field): () => Field | null {
  if (!old.form) return () => null;
  const at = [...old.form.elements].indexOf(old), form = twinOf(root, old.form);
  return () => { const el = (form() as HTMLFormElement | null)?.elements[at] ?? null; return isField(el) && el.type === old.type ? el : null; };
}

/** Fills a field the way typing does, so React's state follows. */
function fill(el: Field, old: Field): void {
  if (isTick(el)) { if (el.checked !== (old as HTMLInputElement).checked) el.click(); return; }
  const proto = el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, old.value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export function takeEarly(root: HTMLElement): () => void {
  const held = early()?.take() ?? null;
  const fields = [...root.querySelectorAll<Field>('input, textarea')].filter(changed).map((old) => ({ old, twin: fieldTwin(root, old) }));
  const active = document.activeElement instanceof HTMLElement && root.contains(document.activeElement) ? document.activeElement : null;
  const focus = active && (isField(active) ? fieldTwin(root, active) : twinOf(root, active));
  const caret = isField(active) ? caretOf(active) : null;
  const target = held && twinOf(root, held);

  return () => {
    flushSync(() => fields.forEach(({ old, twin }) => { const el = twin(); if (el) fill(el, old); }));
    const at = focus?.();
    at?.focus({ preventScroll: true });
    // An email field has no caret to set; there the browser puts it at the end.
    if (isField(at ?? null) && caret !== null) {
      try { (at as Field).setSelectionRange(caret, caret); } catch { /* the control kept no caret: the focus above is all it needs */ }
    }

    const el = target?.();
    if (held instanceof HTMLFormElement) (el as HTMLFormElement | null | undefined)?.requestSubmit();
    else if (el) el.click();
    else if (held instanceof HTMLAnchorElement) {
      // The link is not on the new page (another hero, say): the dialog still opens from a copy of it.
      const copy = held.cloneNode(true) as HTMLAnchorElement;
      copy.hidden = true;
      document.body.append(copy);
      copy.click();
      copy.remove();
    }
  };
}
