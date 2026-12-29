// Cloudflare Pages Functions middleware — gates every request behind the auth cookie
// ONLY for app.wojciech.io traffic. Same functions/ directory is deployed by both
// wojciech.io and app-wojciech-io CF Pages projects; we discriminate by hostname so
// public wojciech.io traffic always passes through with security headers.

import { verifyToken } from './_utils/crypto';
import { PUBLIC_SECURITY_HEADERS, resourcePolicyFor } from '../src/lib/securityHeaders';
import { cacheControlFor, versionedAsset, VERSION_LIST, type AssetVersions } from '../src/lib/versionedAssets';
import { isGateAsset, loginPageFor } from '../src/lib/appGate';

interface Env {
  APP_PASSWORD: string;
  COOKIE_SECRET: string;
  COOKIE_MAX_AGE_DAYS?: string;
  ASSETS: Fetcher;
}

const COOKIE_NAME = 'wapp_auth';

// Hostnames that should be gated. Anything else (wojciech.io, *.wojciech-io.pages.dev,
// preview deploys of the public site, custom localhost dev) passes through untouched.
function isGatedHost(hostname: string): boolean {
  if (hostname === 'app.wojciech.io') return true;
  if (hostname === 'app-wojciech-io.pages.dev') return true;
  if (hostname.endsWith('.app-wojciech-io.pages.dev')) return true;
  return false;
}

// Paths that bypass auth check (even on gated hosts).
const ALLOWED = [
  '/api/auth',
  '/login.html',
  '/favicon.ico',
  '/favicon.svg',
  '/favicon-32x32.png',
  '/favicon-512x512.png',
  '/apple-touch-icon.png',
  '/wojciech-avatar.webp',
  '/robots.txt',
  '/llms.txt',
  '/bimi.svg',
  '/og-default.png',
  '/manifest.json',
];


export { PUBLIC_SECURITY_HEADERS };

function applySecurityHeaders(response: Response, pathname: string): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(PUBLIC_SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  headers.set('cross-origin-resource-policy', resourcePolicyFor(pathname));
  return new Response(response.body, { status: response.status, headers });
}

// The list belongs to this deployment and never changes, so one read per isolate is enough. A failed read is not kept.
let versionList: Promise<AssetVersions | null> | null = null;

async function loadVersionList(env: Env, url: URL): Promise<AssetVersions | null> {
  try {
    const response: Response = await env.ASSETS.fetch(new Request(new URL(`/${VERSION_LIST}`, url).toString()));
    if (response.ok) return (await response.json()) as AssetVersions;
  } catch {
    // Without the list the file is sent with the headers it had.
  }
  versionList = null;
  return null;
}

function readVersionList(env: Env, url: URL): Promise<AssetVersions | null> {
  versionList = versionList ?? loadVersionList(env, url);
  return versionList;
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const { request, env, next } = ctx;
  const url = new URL(request.url);

  // Uptime probe — single endpoint that always returns 200 OK, on every host,
  // before any locale/auth logic runs. Lets BetterStack monitor app.wojciech.io
  // (which is auth-gated) without the gate flapping the check.
  // No body details so we don't leak commit/host metadata to public scanners.
  if (url.pathname === '/healthz') {
    return new Response('ok\n', {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
      },
    });
  }

  // Public wojciech.io: pass through with security headers injected.
  // No Accept-Language auto-redirect on `/`: it cost ~850ms per non-English
  // visit and blocked edge caching of the root. Visitors land on the canonical
  // EN page and switch language via the nav. Locale homepages stay at /<locale>/.
  if (!isGatedHost(url.hostname)) {
    const response = applySecurityHeaders(await next(), url.pathname);
    const asset = versionedAsset(url);
    const keep = asset && cacheControlFor(asset, await readVersionList(env, url), response.status);
    if (keep) response.headers.set('cache-control', keep);
    return response;
  }

  // The files of the Woody sign-in screen (picture, fonts, icon) are public too.
  if (ALLOWED.includes(url.pathname) || isGateAsset(url.pathname)) {
    return next();
  }

  if (await isAuthenticated(request, env)) {
    return next();
  }

  // Not authenticated: serve the sign-in page from static assets. The Woody
  // screen under /woody, login.html everywhere else.
  const loginUrl = new URL(request.url);
  loginUrl.pathname = loginPageFor(url.pathname);
  const loginResponse = await env.ASSETS.fetch(new Request(loginUrl.toString(), { method: 'GET' }));

  // Return with 401 so it's clear to clients that this is a gate, not the real content.
  // But keep content-type/body from the asset fetch.
  const body = await loginResponse.arrayBuffer();
  return new Response(body, {
    status: 401,
    headers: {
      'content-type': loginResponse.headers.get('content-type') || 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
      'content-security-policy':
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      'x-frame-options': 'DENY',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'cross-origin-opener-policy': 'same-origin',
      'cross-origin-resource-policy': 'same-origin',
      'cross-origin-embedder-policy': 'unsafe-none',
      'permissions-policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=(), payment=()',
    },
  });
};

async function isAuthenticated(request: Request, env: Env): Promise<boolean> {
  if (!env.COOKIE_SECRET) return false;
  const cookieHeader = request.headers.get('cookie') || '';
  const token = parseCookie(cookieHeader, COOKIE_NAME);
  if (!token) return false;

  const maxAgeDays = Math.max(1, parseInt(env.COOKIE_MAX_AGE_DAYS || '30', 10));
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
  return verifyToken(token, env.COOKIE_SECRET, maxAgeMs);
}

function parseCookie(header: string, name: string): string | null {
  const parts = header.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) return part.slice(eq + 1).trim();
  }
  return null;
}
