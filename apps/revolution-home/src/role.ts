/* One role parameter across the site (TRESC-HOME 1.7 and 2.2): ?role=founder|sales|marketing|revops, kept in
   sessionStorage under the same key as Pick what is broken (broken.tsx), so the choice survives /solutions.
   writeRole() announces the change with `wio:role`, and useRole() follows it. */
import { useEffect, useState } from 'react';

export type RoleId = 'founder' | 'sales' | 'marketing' | 'revops';
export const ROLE_LABEL: Record<RoleId, string> = { founder: 'Founder or CEO', sales: 'Sales', marketing: 'Marketing', revops: 'RevOps' };
const KEY = 'ws-role';
const EVT = 'wio:role';

const isRole = (v: string | null): v is RoleId => !!v && v in ROLE_LABEL;

export function readRole(): RoleId | null {
  if (typeof location === 'undefined') return null;
  const q = new URLSearchParams(location.search).get('role');
  if (isRole(q)) return q;
  try { const s = sessionStorage.getItem(KEY); return isRole(s) ? s : null; } catch { return null; }
}

export function writeRole(next: RoleId | null): void {
  try { next ? sessionStorage.setItem(KEY, next) : sessionStorage.removeItem(KEY); } catch { /* private mode */ }
  const u = new URL(location.href);
  next ? u.searchParams.set('role', next) : u.searchParams.delete('role');
  history.replaceState(history.state, '', u);
  window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
}

/** The current role. Follows writeRole(), and re-reads the address after a click, because the I am switch in
    Pick what is broken writes ?role= without announcing it. */
export function useRole(): [RoleId | null, (r: RoleId | null) => void] {
  const [role, set] = useState<RoleId | null>(readRole);
  useEffect(() => {
    const sync = () => set(readRole());
    const later = () => setTimeout(sync, 0);
    addEventListener(EVT, sync);
    addEventListener('popstate', sync);
    document.addEventListener('click', later);
    return () => { removeEventListener(EVT, sync); removeEventListener('popstate', sync); document.removeEventListener('click', later); };
  }, []);
  return [role, writeRole];
}
