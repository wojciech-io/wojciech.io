#!/usr/bin/env node
// Decides which commit a production deploy ships, and whether it ships at all. First job of deploy.yml.
//
// The Deploy workflow starts when CI finishes on `main`. Until 2026-12-20 each job then ran `actions/checkout`
// with no ref, which on a `workflow_run` event is the tip of `main` at that moment, not the commit CI tested.
// Two merges a minute apart could therefore ship the second commit twice, or ship a commit nobody had tested,
// and two CI runs finishing out of order could put an older commit over a newer one.
//
// Rules, all of them from the GitHub API, none from guesses:
//   - a manual run ships the commit it was started on;
//   - an automatic run ships exactly the commit CI tested (`workflow_run.head_sha`), never a newer one;
//   - if `main` has moved on and the newer commit has a CI run that passed or is still running, that commit
//     will deploy itself and carries this one with it, so this run stands down instead of racing it;
//   - if the newer commit's CI failed or was cancelled, it will never deploy, so this tested commit does.
//
//   node scripts/ci/deploy-plan.mjs        reads EVENT_NAME, TESTED_SHA, GITHUB_REPOSITORY, GITHUB_SHA, GH_TOKEN
//   writes `sha`, `proceed` and `reason` to $GITHUB_OUTPUT and to the job summary
import { execFile } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const run = promisify(execFile);

/** Conclusions after which a commit will not be deployed by its own run. */
const DEAD_CONCLUSIONS = new Set(['failure', 'cancelled', 'timed_out', 'startup_failure', 'action_required', 'stale', 'neutral', 'skipped']);

/**
 * @param {{ event: string, testedSha: string, dispatchSha: string, repo: string, api: (path: string) => Promise<any> }} input
 * @returns {Promise<{ sha: string, proceed: boolean, reason: string }>}
 */
export async function planDeploy({ event, testedSha, dispatchSha, repo, api }) {
  if (event === 'workflow_dispatch') return { sha: dispatchSha, proceed: true, reason: 'manual run: ships the commit it was started on' };
  if (!/^[0-9a-f]{40}$/.test(testedSha ?? '')) throw new Error(`the tested commit is not a full SHA: "${testedSha}"`);

  const tip = (await api(`repos/${repo}/commits/main`)).sha;
  if (tip === testedSha) return { sha: testedSha, proceed: true, reason: 'the tested commit is the tip of main' };

  const { status } = await api(`repos/${repo}/compare/${testedSha}...${tip}`);
  if (status !== 'ahead') {
    // "behind" or "diverged": main was rewritten, or the commit is not on main. Shipping it would be a guess.
    throw new Error(`the tested commit ${testedSha} is not an ancestor of the tip of main ${tip} (compare says "${status}")`);
  }

  const { workflow_runs: runs = [] } = await api(`repos/${repo}/actions/workflows/ci.yml/runs?head_sha=${tip}&event=push&per_page=10`);
  const newest = runs[0];
  if (newest && !DEAD_CONCLUSIONS.has(newest.conclusion ?? '')) {
    return { sha: testedSha, proceed: false, reason: `main has moved on to ${tip.slice(0, 7)}, whose CI is ${newest.status === 'completed' ? newest.conclusion : newest.status}; that commit deploys itself and includes this one` };
  }
  return { sha: testedSha, proceed: true, reason: `main has moved on to ${tip.slice(0, 7)}, but its CI ${newest ? newest.conclusion : 'did not run'}, so it will not deploy; shipping the tested commit` };
}

async function ghApi(path) {
  const { stdout } = await run('gh', ['api', path], { maxBuffer: 20_000_000 });
  return JSON.parse(stdout);
}

async function main() {
  const env = process.env;
  const plan = await planDeploy({
    event: env.EVENT_NAME ?? '',
    testedSha: env.TESTED_SHA ?? '',
    dispatchSha: env.GITHUB_SHA ?? '',
    repo: env.GITHUB_REPOSITORY ?? '',
    api: ghApi,
  });
  const lines = [`sha=${plan.sha}`, `proceed=${plan.proceed}`, `reason=${plan.reason}`];
  console.log(lines.join('\n'));
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### Deploy plan\n\n- commit: \`${plan.sha}\`\n- deploys: **${plan.proceed ? 'yes' : 'no'}**\n- why: ${plan.reason}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(`::error::${error instanceof Error ? error.message : error}`);
    process.exit(1);
  });
}
