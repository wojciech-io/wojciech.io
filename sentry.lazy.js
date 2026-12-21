// The part of the Sentry setup that costs bytes. sentry.client.config.js loads this file after the page
// has finished loading. It imports the SDK statically on purpose: a dynamic import of the whole package
// keeps every export (about 138 KB over the wire) while a static one keeps only what is used (about 53 KB).
import * as Sentry from '@sentry/astro';

/**
 * @param {'production' | 'preview'} environment from sentry.env.js, decided by the address of the page.
 *   Never the build mode: that is "production" for every build, including the one a test serves on localhost.
 */
export function start(environment) {
  Sentry.init({
    dsn: 'https://eeed3e8af9a62f73f7ae309873dddc50@o4511411558678528.ingest.de.sentry.io/4511411564314704',
    environment,
    // The commit the build was made from (astro.config.mjs). Without it every event is filed under "no release",
    // and the source maps the build uploads when SENTRY_AUTH_TOKEN is set have nothing to attach to.
    release: import.meta.env.PUBLIC_SENTRY_RELEASE || undefined,
    tracesSampleRate: 0.1,
    sendDefaultPii: false,
  });
}

export const capture = Sentry.captureException;
