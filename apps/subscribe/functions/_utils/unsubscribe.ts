/* The reader's way out, for mails sent from this app (the welcome note).

   With AI_ESPRESSO_UNSUBSCRIBE_SECRET set, the links are signed per contact in the same form the AI Espresso sender
   uses for the issues, so one endpoint serves both: ?token=v1.<contact id>.<hex HMAC-SHA256 of
   "ai-espresso-<purpose>:v1:<contact id>">. The mail then carries a one-click List-Unsubscribe header (RFC 8058).
   Without the secret, or without a contact id, the way out is a reply to hello@wojciech.io, which a person handles. */

export interface UnsubscribeEnv {
  AI_ESPRESSO_UNSUBSCRIBE_SECRET?: string;
  AI_ESPRESSO_UNSUBSCRIBE_URL?: string;
  AI_ESPRESSO_PREFERENCES_URL?: string;
}

export interface WayOut {
  unsubscribeUrl: string;
  preferencesUrl?: string;
  headers: Record<string, string>;
}

export const UNSUBSCRIBE_MAILTO = 'mailto:hello@wojciech.io?subject=Unsubscribe';
const DEFAULT_UNSUBSCRIBE_URL = 'https://ai-espresso-assets.pages.dev/api/unsubscribe';
const DEFAULT_PREFERENCES_URL = 'https://ai-espresso-assets.pages.dev/api/preferences';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function signedContactUrl(base: string, contactId: string, secret: string, purpose: 'unsubscribe' | 'preferences'): Promise<string> {
  const id = contactId.toLowerCase();
  const token = `v1.${id}.${await sign(secret, `ai-espresso-${purpose}:v1:${id}`)}`;
  return `${base}${base.includes('?') ? '&' : '?'}token=${token}`;
}

export async function wayOut(env: UnsubscribeEnv, contactId: string | undefined): Promise<WayOut> {
  const secret = env.AI_ESPRESSO_UNSUBSCRIBE_SECRET;
  if (!secret || secret.length < 32 || !contactId || !UUID.test(contactId)) {
    return { unsubscribeUrl: UNSUBSCRIBE_MAILTO, headers: { 'List-Unsubscribe': `<${UNSUBSCRIBE_MAILTO}>` } };
  }
  const unsubscribeUrl = await signedContactUrl(env.AI_ESPRESSO_UNSUBSCRIBE_URL || DEFAULT_UNSUBSCRIBE_URL, contactId, secret, 'unsubscribe');
  const preferencesUrl = await signedContactUrl(env.AI_ESPRESSO_PREFERENCES_URL || DEFAULT_PREFERENCES_URL, contactId, secret, 'preferences');
  return {
    unsubscribeUrl,
    preferencesUrl,
    headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>, <${UNSUBSCRIBE_MAILTO}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}
