/**
 * PostHog product analytics: wojciech.io
 *
 * EU data residency: events + config go to eu.i.posthog.com (assets on
 * eu-assets.i.posthog.com). The project key is a PUBLIC, write-only ingestion
 * token inlined at build time from PUBLIC_POSTHOG_KEY. Production is built in
 * GitHub Actions (.github/workflows/deploy.yml), not by Cloudflare, so the value
 * has to be a GitHub Actions secret. A Cloudflare Pages environment variable of
 * the same name is runtime-only and never reaches the bundle: setting it there
 * looks like a fix and changes nothing.
 * Absent locally -> init() is a no-op, so dev/test never talk to PostHog.
 *
 * Two modes (cookieless_mode: 'on_reject'). Without an accept, including an undecided or declined visitor,
 * events are sent cookieless: nothing is written to the browser and PostHog counts visitors with a hash that
 * rotates daily, computed on its servers. This needs "cookieless server hash mode" switched on in the project
 * settings, otherwise those events are dropped. After an accept, persistence is localStorage (no cookies).
 * Do Not Track and Global Privacy Control switch PostHog off altogether. No session recording or surveys on the
 * public marketing site: autocapture + pageviews only.
 */

import posthog from 'posthog-js';

const RAW_KEY = import.meta.env.PUBLIC_POSTHOG_KEY as string | undefined;

/**
 * PostHog project keys are `phc_` followed by a long opaque string. Anything
 * else is a placeholder, and a placeholder is worse than nothing here: init
 * succeeds, a distinct_id persists, sessions start, and every request to /e/
 * comes back `200 {"status":"Ok"}` because that endpoint accepts the payload
 * and validates the key later. The events are then dropped and the dashboard
 * stays empty while the browser shows a perfectly healthy integration.
 *
 * Production shipped with this key set to the single character "-" and looked
 * fine from every angle except the one that matters. The old guard was
 * `if (!KEY)`, and "-" is truthy.
 */
export function isValidProjectKey(key: unknown): key is string {
  return typeof key === 'string' && /^phc_[A-Za-z0-9]{20,}$/.test(key.trim());
}

const KEY_LOOKS_REAL = isValidProjectKey(RAW_KEY);
const KEY = KEY_LOOKS_REAL ? (RAW_KEY as string).trim() : undefined;

if (import.meta.env.PROD && RAW_KEY && !KEY_LOOKS_REAL) {
  // Loud on purpose: silent analytics is the failure this exists to prevent.
  console.warn(
    `[posthog] PUBLIC_POSTHOG_KEY is set but does not look like a project key ` +
      `(expected phc_…, got ${JSON.stringify(RAW_KEY)}). Refusing to init: ` +
      `PostHog would accept the events and discard them.`,
  );
}

let initialised = false;

/**
 * posthog-js treats Do Not Track as a "no", and in cookieless mode a "no" is still counted. So the signal is
 * checked here and PostHog is not started at all. utils/consent-banner.ts has the same check for GA4; this module
 * imports nothing shared (see utils/analytics.ts).
 */
function asksNotToBeTracked(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === '1' || n.globalPrivacyControl === true;
}

function init() {
  if (initialised || !KEY || asksNotToBeTracked()) return;
  posthog.init(KEY, {
    api_host: 'https://eu.i.posthog.com',
    ui_host: 'https://eu.posthog.com',
    persistence: 'localStorage',          // GDPR: no cookies
    person_profiles: 'identified_only',   // anonymous marketing site: no profile for anon events
    autocapture: true,
    capture_pageview: true,               // MPA: one pageview per full load
    capture_pageleave: true,
    disable_session_recording: true,      // no screen recording on the public site
    disable_surveys: true,
    cookieless_mode: 'on_reject',
    opt_out_capturing_by_default: true,   // until an accept: counted as a "no", so cookieless
    respect_dnt: true,
  });
  initialised = true;
}

/**
 * Starts PostHog on a measured visit; `consented` says whether the visitor accepted analytics. Safe to call
 * before every event.
 */
export function start(consented: boolean) {
  init();
  if (!initialised) return;
  const optedIn = posthog.has_opted_in_capturing();
  if (consented && !optedIn) posthog.opt_in_capturing();
  // An accept kept by PostHog that the site no longer has: back to cookieless.
  else if (!consented && optedIn) posthog.opt_out_capturing();
}

/** Call when the user revokes consent. Events after this are cookieless again. */
export function optOut() {
  if (initialised && posthog.has_opted_in_capturing()) posthog.opt_out_capturing();
}

/**
 * Send a named event. No-ops until PostHog is started. Strips undefined/null props
 * so the payload stays lean.
 */
export function capture(event: string, props?: Record<string, unknown>) {
  if (!initialised) return;
  const clean = props
    ? Object.fromEntries(Object.entries(props).filter(([, v]) => v != null))
    : undefined;
  posthog.capture(event, clean);
}
