// Hands an address to the double-opt-in app (apps/subscribe, KV + Resend).
// The app sends one confirmation email; nobody is on the list until they
// click the link in it. Callers check the consent first.

const DEFAULT_SUBSCRIBE_API_URL = 'https://subscribe.wojciech.io/api/subscribe';

export interface NewsletterEnv {
  SUBSCRIBE_API_URL?: string;
}

export function requestConfirmation(env: NewsletterEnv, email: string, source: string): Promise<Response> {
  return fetch(env.SUBSCRIBE_API_URL || DEFAULT_SUBSCRIBE_API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      // Workers fetch sends no User-Agent; the zone-level scanner guard 403s
      // curl-style or empty agents, so identify as a regular client.
      'user-agent': 'Mozilla/5.0 (compatible; wojciech.io-subscribe-proxy)',
    },
    body: JSON.stringify({ email, newsletter: true, consent: true, source }),
  });
}
