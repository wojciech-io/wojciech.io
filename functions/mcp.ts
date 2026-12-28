// /mcp: the model encyclopedia for AI assistants, over the Model Context Protocol (Streamable HTTP, stateless).
//
// Read-only and open: no sign-in, no cookies, no session. The SDK answers the 2026-07-28 protocol and the clients that
// still open with "initialize". Nothing a person asks is stored or logged.
//
// The limit per address is kept in memory, not in the RATE_LIMIT KV: a tool call would cost one KV write, and those are
// shared with the forms of the site. Assistants call from the servers of their makers, so many people share one address
// and the limit is generous. A hard limit belongs in a rate limiting rule of the zone.
import { createMcpHandler, originValidationResponse } from '@modelcontextprotocol/server';
import { modelsServer } from './_utils/models-mcp';
import { clientIp } from './_utils/ratelimit';

export const MCP_LIMITS = { bodyBytes: 16_000, calls: 300, windowSec: 60 } as const;
/** Pages that may call from a browser. An assistant that calls from its server sends no Origin. */
export const ORIGINS = ['wojciech.io', 'claude.ai', 'chatgpt.com', 'grok.com', 'gemini.google.com', 'localhost', '127.0.0.1'];

const quiet = { debug() {}, info() {}, warn() {}, error() {} };
const handler = createMcpHandler(modelsServer, { responseMode: 'json', maxSubscriptions: 1, logger: quiet as never, onerror: () => {} });

const seen = new Map<string, { count: number; until: number }>();
export const resetMcpLimits = () => seen.clear();
function over(ip: string): boolean {
  const now = Date.now(); if (seen.size > 10_000) seen.clear();
  const e = seen.get(ip); if (!e || e.until <= now) { seen.set(ip, { count: 1, until: now + MCP_LIMITS.windowSec * 1000 }); return false; }
  return ++e.count > MCP_LIMITS.calls;
}
const fail = (status: number, code: number, message: string, headers: Record<string, string> = {}) => new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code, message } }), { status, headers: { 'content-type': 'application/json', ...headers } });

function withHeaders(res: Response, origin: string | null): Response {
  const h = new Headers(res.headers); h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex');
  if (origin) { h.set('access-control-allow-origin', origin); h.set('vary', 'Origin'); }
  return new Response(res.body, { status: res.status, headers: h });
}

export async function onRequest({ request }: { request: Request }): Promise<Response> {
  const origin = request.headers.get('origin');
  const refused = originValidationResponse(request, ORIGINS); if (refused) return withHeaders(refused, null);
  if (request.method === 'OPTIONS') {
    return withHeaders(new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-name', 'access-control-max-age': '86400' } }), origin);
  }
  if (request.method !== 'POST') return withHeaders(fail(405, -32000, 'This address is for AI assistants and takes POST. See https://wojciech.io/models/', { allow: 'POST, OPTIONS' }), origin);
  if (over(clientIp(request))) return withHeaders(fail(429, -32000, 'Too many requests. Try again in a minute.', { 'retry-after': String(MCP_LIMITS.windowSec) }), origin);
  if (Number(request.headers.get('content-length') || '0') > MCP_LIMITS.bodyBytes) return withHeaders(fail(413, -32600, 'The request is too long.'), origin);
  const body = await request.text();
  if (new TextEncoder().encode(body).length > MCP_LIMITS.bodyBytes) return withHeaders(fail(413, -32600, 'The request is too long.'), origin);
  return withHeaders(await handler.fetch(new Request(request.url, { method: 'POST', headers: request.headers, body })), origin);
}
