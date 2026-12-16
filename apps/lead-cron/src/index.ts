// Lead queue cron Worker: every three minutes it asks the wojciech.io Pages
// Function POST /api/leads/run to send due confirmations and write due
// briefs. All the logic lives in functions/api/leads/run.ts; this only knocks.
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

async function run(env: Env): Promise<void> {
  const res = await fetch(`${env.SITE_URL.replace(/\/$/, '')}/api/leads/run`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.LEAD_CRON_SECRET}`,
      // A Worker sends no User-Agent of its own, and Cloudflare answers 403 to
      // requests to wojciech.io without one.
      'user-agent': 'wojciech-lead-cron',
    },
  });
  if (!res.ok) throw new Error(`lead run failed: HTTP ${res.status}`);
  console.log('lead run', await res.text());
}
