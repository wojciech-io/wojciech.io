import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { load as parseYaml } from 'js-yaml';

// A runner that hangs on fetching the code holds a pull request, or the deploy after a merge, until somebody
// restarts it by hand. Every check therefore fetches the code twice at most: a short first try, then a new one.
// These tests read the workflows as data; they do not run them.

type Step = {
  id?: string;
  if?: string;
  uses?: string;
  with?: Record<string, unknown>;
  'timeout-minutes'?: number;
  'continue-on-error'?: boolean;
};
const CHECKS = ['ci', 'codeql', 'commitlint', 'content-guard', 'security', 'sensitive-path-guard'];

const jobs = CHECKS.flatMap((file) => {
  const workflow = parseYaml(readFileSync(`.github/workflows/${file}.yml`, 'utf8')) as { jobs: Record<string, { steps?: Step[] }> };
  return Object.entries(workflow.jobs)
    .map(([job, { steps = [] }]) => ({ name: `${file}/${job}`, steps, checkouts: steps.filter((s) => s.uses?.startsWith('actions/checkout')) }))
    .filter(({ checkouts }) => checkouts.length > 0);
});

describe('fetching the code in the checks', () => {
  it('finds the jobs that fetch it', () => {
    expect(jobs.length).toBeGreaterThanOrEqual(13);
  });

  it.each(jobs)('$name bounds the first try and starts a second one', ({ steps, checkouts }) => {
    expect(checkouts).toHaveLength(2);
    const [first, second] = checkouts;
    expect(first.id).toBe('checkout');
    expect(first['continue-on-error']).toBe(true);
    expect(first['timeout-minutes']).toBeLessThanOrEqual(2);
    expect(steps.indexOf(second)).toBe(steps.indexOf(first) + 1);
    expect(second.if).toBe("steps.checkout.outcome != 'success'");
    expect(second['timeout-minutes']).toBeLessThanOrEqual(5);
    // The last try must be able to fail the job, or a check could pass without the code.
    expect(second['continue-on-error']).toBeUndefined();
    expect(second.uses).toBe(first.uses);
    expect(second.with).toEqual(first.with);
  });
});
