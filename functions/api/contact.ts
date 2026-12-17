import { rateLimit, clientIp } from '../_utils/ratelimit';
import { isSameOrigin } from './ask';

interface PagesFunctionContext {
  request: Request;
  env: {
    RESEND_API_KEY?: string;
    RATE_LIMIT?: KVNamespace;
  };
}

interface ContactPayload {
  name?: string;
  email?: string;
  message?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(data: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...init.headers,
    },
  });
}

export async function onRequestPost({ request, env }: PagesFunctionContext) {
  // Only the site's own pages may send: no other site, no plain script.
  if (!isSameOrigin(request)) return json({ error: 'Forbidden' }, { status: 403 });

  // Anti-abuse: 5 messages / 10 min / IP (protects Resend quota and the inbox).
  const rl = await rateLimit(env.RATE_LIMIT, `contact:${clientIp(request)}`, 5, 600);
  if (!rl.ok) return rl.response!;

  let payload: ContactPayload;

  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, email, message } = payload;

  if (!name || typeof name !== 'string' || name.trim().length < 1 || name.length > 100) {
    return json({ error: 'Name is required' }, { status: 400 });
  }
  if (!email || typeof email !== 'string' || email.length > 254 || !emailPattern.test(email)) {
    return json({ error: 'Valid email is required' }, { status: 400 });
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10 || message.length > 5000) {
    return json({ error: 'Message must be between 10 and 5000 characters' }, { status: 400 });
  }

  if (!env.RESEND_API_KEY) {
    return json({ error: 'Contact form not configured' }, { status: 503 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Contact Form <contact@wojciech.io>',
      to: 'hello@wojciech.io',
      reply_to: email.trim(),
      subject: `[wojciech.io] ${name.trim()}`,
      text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
    }),
  });

  if (!res.ok) {
    return json({ error: 'Failed to send' }, { status: 502 });
  }

  return json({ ok: true });
}

export function onRequestGet() {
  return json({ error: 'Method not allowed.' }, { status: 405 });
}

// Explicit handler so Cloudflare Pages does not answer preflight with a permissive
// Access-Control-Allow-Origin: *. This endpoint is same-origin only; no CORS needed.
export function onRequestOptions() {
  return new Response(null, { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } });
}
