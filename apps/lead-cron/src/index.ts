// Lead queue cron Worker: every three minutes it asks the wojciech.io Pages
// Function POST /api/leads/run to send due confirmations and write due
// briefs, then POST /api/wrapped/run to clean up the AI Wrapped gallery.
// All the logic lives in those two functions; this only knocks.
//
// Variables (Workers > lead-cron > Settings > Variables and Secrets):
//   LEAD_CRON_SECRET  shared secret, must match the Pages project's value
//   SITE_URL          https://wojciech.io (plain text)

interface Env {
  LEAD_CRON_SECRET: string;
  SITE_URL: string;
}

export default {
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(run(env));
  },
} satisfies ExportedHandler<Env>;

/* The lead queue, then the AI Wrapped gallery clean-up (functions/api/wrapped/run.ts). One failing never stops the other. */
const RUNS = ['/api/leads/run', '/api/wrapped/run'] as const;

async function run(env: Env): Promise<void> {
  const results = await Promise.allSettled(RUNS.map((path) => knock(env, path)));
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length) throw new Error(failed.map((r) => (r as PromiseRejectedResult).reason?.message ?? 'run failed').join('; '));
}

async function knock(env: Env, path: string): Promise<void> {
  const res = await fetch(`${env.SITE_URL.replace(/\/$/, '')}${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.LEAD_CRON_SECRET}`,
      // A Worker sends no User-Agent of its own, and Cloudflare answers 403 to
      // requests to wojciech.io without one.
      'user-agent': 'wojciech-lead-cron',
    },
  });
  if (!res.ok) throw new Error(`${path} failed: HTTP ${res.status}`);
  console.log(path, await res.text());
}
