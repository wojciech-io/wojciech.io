// /mcp: the model encyclopedia for AI assistants, over the Model Context Protocol (Streamable HTTP, stateless).
//
// Read-only and open: no sign-in, no cookies, no session. The SDK answers the 2026-07-28 protocol and the clients that
// still open with "initialize". Nothing a person asks is stored or logged.
//
// The limit per address is kept in memory, not in the RATE_LIMIT KV: a tool call would cost one KV write, and those are
// shared with the forms of the site. Assistants call from the servers of their makers, so many people share one address
// and the limit is generous. It starts again in every new worker, so it is no wall. A hard limit belongs in a rate limiting rule of the zone.
import { createMcpHandler, validateOriginHeader } from '@modelcontextprotocol/server';
import { modelsServer } from './_utils/models-mcp';
import { clientIp } from './_utils/ratelimit';

export const MCP_LIMITS = { bodyBytes: 16_000, calls: 300, windowSec: 60 } as const;
/** Pages that may call from a browser. An assistant that calls from its server sends no Origin. */
export const ORIGINS = ['wojciech.io', 'claude.ai', 'chatgpt.com', 'grok.com', 'gemini.google.com', 'localhost', '127.0.0.1'];

const quiet = { debug() {}, info() {}, warn() {}, error() {} };
const handler = createMcpHandler(modelsServer, { responseMode: 'json', maxSubscriptions: 1, logger: quiet as never, onerror: () => {} });

/* in the order the minutes end: a new minute always goes to the back */
const seen = new Map<string, { count: number; until: number }>();
export const resetMcpLimits = () => seen.clear();
export const addressesInMemory = () => seen.size;
function over(ip: string): boolean {
  const now = Date.now(); for (const [k, v] of seen) { if (v.until > now) break; seen.delete(k); }
  const e = seen.get(ip); if (!e) { seen.set(ip, { count: 1, until: now + MCP_LIMITS.windowSec * 1000 }); return false; }
  return ++e.count > MCP_LIMITS.calls;
}
/* no id: these answers go out before the request is read, and the 2026-07-28 protocol leaves the id out then (null is not allowed) */
const fail = (status: number, code: number, message: string, headers: Record<string, string> = {}) => new Response(JSON.stringify({ jsonrpc: '2.0', error: { code, message } }), { status, headers: { 'content-type': 'application/json', ...headers } });

/** The body as text, or null when it is over the limit. It stops reading there, whatever the length in the headers says. */
async function bodyOf(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length') || '0') > MCP_LIMITS.bodyBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader(); const decoder = new TextDecoder(); let bytes = 0; let text = '';
  for (;;) {
    const { done, value } = await reader.read(); if (done) return text + decoder.decode();
    bytes += value.byteLength; if (bytes > MCP_LIMITS.bodyBytes) { await reader.cancel().catch(() => {}); return null; }
    text += decoder.decode(value, { stream: true });
  }
}

function withHeaders(res: Response, origin: string | null): Response {
  const h = new Headers(res.headers); h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex');
  if (origin) { h.set('access-control-allow-origin', origin); h.set('vary', 'Origin'); }
  return new Response(res.body, { status: res.status, headers: h });
}

export async function onRequest({ request }: { request: Request }): Promise<Response> {
  const origin = request.headers.get('origin');
  const from = validateOriginHeader(origin, ORIGINS); if (!from.ok) return withHeaders(fail(403, -32000, from.message), null);
  if (request.method === 'OPTIONS') {
    return withHeaders(new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-name', 'access-control-max-age': '86400' } }), origin);
  }
  if (request.method !== 'POST') return withHeaders(fail(405, -32000, 'This address is for AI assistants and takes POST. See https://wojciech.io/models/', { allow: 'POST, OPTIONS' }), origin);
  if (over(clientIp(request))) return withHeaders(fail(429, -32000, 'Too many requests. Try again in a minute.', { 'retry-after': String(MCP_LIMITS.windowSec) }), origin);
  const body = await bodyOf(request);
  if (body === null) return withHeaders(fail(413, -32600, 'The request is too long.'), origin);
  return withHeaders(await handler.fetch(new Request(request.url, { method: 'POST', headers: request.headers, body })), origin);
}
