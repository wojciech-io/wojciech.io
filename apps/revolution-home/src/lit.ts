/* One lit thing in a group: the pointer, the keyboard or a tap picks it, and it stays lit after they leave.
   The mouse waits a moment, so crossing other items on the way to the details does not change them. */
import { useEffect, useRef, useState } from 'react';
export function useLit(first = 0, wait = 90) {
  const [at, set] = useState(first);
  const timer = useRef(0);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const on = (i: number) => ({
    onPointerEnter: (e: { pointerType: string }) => { if (e.pointerType !== 'mouse') return; stop(); timer.current = window.setTimeout(() => set(i), wait); },
    onPointerLeave: stop,
    onFocus: () => { stop(); set(i); },
    onClick: () => { stop(); set(i); },
  });
  return [at, on] as const;
}
