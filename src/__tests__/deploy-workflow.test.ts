import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
// js-yaml 5 has no default export; the parser is a named export.
import { load as parseYaml } from 'js-yaml';

// The deploy workflow decides what reaches production and in which order. These tests pin the shape that
// the 2026-12-20 incident called for. They read the workflow as data; they do not run it.

type Job = {
  needs?: string | string[];
  if?: string;
  steps?: { name?: string; run?: string; uses?: string; with?: Record<string, string>; ['working-directory']?: string }[];
};
const workflow = parseYaml(readFileSync('.github/workflows/deploy.yml', 'utf8')) as { jobs: Record<string, Job>; permissions?: Record<string, string> };
const jobs = workflow.jobs;
const needs = (name: string) => [jobs[name].needs ?? []].flat();
const text = (name: string) => JSON.stringify(jobs[name].steps);
const DEPLOY_JOBS = ['deploy-site', 'deploy-app', 'deploy-subscribe', 'deploy-growthhub', 'deploy-academy', 'deploy-notch'];

describe('deploy.yml order', () => {
  it('lets the redirect-only hosts publish only after the site, which holds the pages they point at', () => {
    expect(needs('deploy-academy')).toContain('deploy-site');
    expect(needs('deploy-notch')).toContain('deploy-site');
  });

  it('keeps the jobs that are independent of the site parallel', () => {
    for (const job of ['deploy-app', 'deploy-subscribe', 'deploy-growthhub']) {
      expect(needs(job), job).not.toContain('deploy-site');
      expect(needs(job), job).not.toContain('deploy-academy');
    }
  });

  it('puts every deploy behind the plan, and ships the planned commit rather than the tip of main', () => {
    for (const job of DEPLOY_JOBS) {
      expect(needs(job), job).toContain('prepare');
      expect(jobs[job].if, job).toContain("needs.prepare.outputs.proceed == 'true'");
      const checkout = jobs[job].steps!.find((s) => s.uses?.startsWith('actions/checkout'));
      expect(checkout?.with?.ref, `${job} checkout`).toBe('${{ needs.prepare.outputs.sha }}');
      for (const step of jobs[job].steps!.filter((s) => s.run?.includes('wrangler'))) {
        expect(step.run, `${job} wrangler`).toContain('--commit-hash=${{ needs.prepare.outputs.sha }}');
      }
    }
  });

  it('plans only from a push to main that CI passed, in this repository', () => {
    const condition = jobs.prepare.if ?? '';
    expect(condition).toContain("workflow_run.conclusion == 'success'");
    expect(condition).toContain("workflow_run.event == 'push'");
    expect(condition).toContain('head_repository.full_name == github.repository');
  });

  it('checks the redirect targets right before every job that publishes redirects to another host', () => {
    const preflights: Record<string, string> = {
      'deploy-academy': 'subdomains/academy/_redirects',
      'deploy-notch': 'subdomains/notch/_redirects',
      'deploy-subscribe': 'apps/subscribe/public/_redirects',
      'deploy-app': 'apps/app/public/_redirects',
    };
    for (const [job, file] of Object.entries(preflights)) {
      const steps = jobs[job].steps!;
      const check = steps.findIndex((s) => s.run?.includes('check-redirect-targets.mjs') && s.run.includes(file));
      const deploy = steps.findIndex((s) => s.run?.includes('wrangler'));
      expect(check, `${job} has a preflight for ${file}`).toBeGreaterThanOrEqual(0);
      expect(check, `${job} preflight comes before wrangler`).toBeLessThan(deploy);
      expect(steps[check].run, `${job} waits for the site instead of failing at once`).toMatch(/--wait=\d+/);
    }
  });

  it('does not copy any redirect target into the workflow', () => {
    for (const job of DEPLOY_JOBS) {
      for (const page of ['apps', 'newsletter', 'now']) expect(text(job), `${job} names /${page}`).not.toContain(`https://wojciech.io/${page}`);
    }
  });

  it('smokes the deployed addresses after every deploy job, even when one of them failed', () => {
    expect(needs('smoke')).toEqual(expect.arrayContaining(DEPLOY_JOBS));
    expect(jobs.smoke.if).toContain('always()');
    expect(jobs.smoke.if).toContain("needs.deploy-site.result == 'success'");
    expect(text('smoke')).toContain('scripts/ci/smoke-deployed.mjs');
  });

  it('refuses to upload source maps with the site, and gives the build the commit as the Sentry release', () => {
    const site = text('deploy-site');
    expect(site).toContain("find dist -name '*.map'");
    expect(site).toContain('SENTRY_RELEASE');
    expect(site).toContain('${{ needs.prepare.outputs.sha }}');
  });

  it('never runs a user-controlled expression inside a shell script', () => {
    for (const [name, job] of Object.entries(jobs)) {
      for (const step of job.steps ?? []) {
        expect(step.run ?? '', `${name}: ${step.name}`).not.toMatch(/github\.event\.(workflow_run\.(head_branch|head_commit|display_title|pull_requests)|head_commit|pull_request|issue|comment)/);
      }
    }
  });

  it('keeps the default token read-only', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' });
  });
});

describe('smoke-prod.yml', () => {
  it('runs the address checks as well as the browser smoke', () => {
    const smoke = readFileSync('.github/workflows/smoke-prod.yml', 'utf8');
    expect(smoke).toContain('scripts/ci/smoke-deployed.mjs');
    expect(readdirSync('scripts/ci')).toContain('smoke-deployed.mjs');
  });
});
