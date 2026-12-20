// The readers, read from Resend and never changed here. Addresses stay in
// memory and in the mail to the owner: not in the logs and not in KV, which
// keeps contact ids only.
import type { Lang } from '../../subscribe/src/email/topics.ts';

export interface Reader { id: string; email: string; lang: Lang }
export interface Contact { id: string; email: string; unsubscribed: boolean }

export async function contacts(apiKey: string): Promise<Contact[]> {
  const all: Contact[] = [];
  for (let after = '', page = 0; page < 20; page++) {
    const res = await fetch(`https://api.resend.com/contacts?limit=100${after ? `&after=${after}` : ''}`, {
      headers: { authorization: `Bearer ${apiKey}`, 'user-agent': 'AI-Espresso/1.0' }, signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`the list could not be read: HTTP ${res.status}`);
    const body = await res.json() as { data?: Contact[]; has_more?: boolean };
    const rows = body.data ?? [];
    all.push(...rows.map((c) => ({ id: c.id, email: c.email.trim().toLowerCase(), unsubscribed: c.unsubscribed !== false })));
    if (!body.has_more || !rows.length) return all;
    after = rows[rows.length - 1].id;
  }
  throw new Error('the list is longer than this code reads');
}

/** Who gets the issue, in a fixed order. English, unless the address is on the Polish list. */
export function readers(all: Contact[], polish: string | undefined): Reader[] {
  const pl = new Set((polish ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean));
  const unique = new Map(all.filter((c) => !c.unsubscribed).map((c) => [c.email, c]));
  return Array.from(unique.values()).map((c) => ({ id: c.id, email: c.email, lang: pl.has(c.email) ? 'pl' as const : 'en' as const }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export interface Changes { active: number; joined: string[]; left: string[]; removed: number }

/** What changed since the ids that were active at the last run; null on the first. */
export function changes(all: Contact[], before: string[] | null): Changes {
  const active = all.filter((c) => !c.unsubscribed);
  if (!before) return { active: active.length, joined: [], left: [], removed: 0 };
  const was = new Set(before);
  const known = new Set(all.map((c) => c.id));
  return {
    active: active.length,
    joined: active.filter((c) => !was.has(c.id)).map((c) => c.email),
    left: all.filter((c) => c.unsubscribed && was.has(c.id)).map((c) => c.email),
    removed: before.filter((id) => !known.has(id)).length,
  };
}
