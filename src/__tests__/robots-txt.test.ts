import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const robots = readFileSync(resolve('public/robots.txt'), 'utf8');

type Group = { agents: string[]; allow: string[]; disallow: string[] };

/** Groups the way a crawler reads them: user-agent lines, then the rules that follow, until the next user-agent line. */
function parse(body: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let collectingAgents = false;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim();
    const name = key.toLowerCase();
    if (name === 'user-agent') {
      if (!current || !collectingAgents) {
        current = { agents: [], allow: [], disallow: [] };
        groups.push(current);
      }
      current.agents.push(value);
      collectingAgents = true;
    } else if (name === 'allow' && current) {
      current.allow.push(value);
      collectingAgents = false;
    } else if (name === 'disallow' && current) {
      current.disallow.push(value);
      collectingAgents = false;
    }
  }
  return groups;
}

const groups = parse(robots);
const everyone = groups.find((g) => g.agents.includes('*'));
const anthropic = groups.find((g) => g.agents.includes('ClaudeBot'));

describe('robots.txt and the Anthropic crawlers', () => {
  it('names the three current crawlers, and the two older names, in one group', () => {
    expect(anthropic, 'no group names ClaudeBot').toBeTruthy();
    for (const agent of ['ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', 'Claude-Web']) {
      expect(anthropic!.agents, agent).toContain(agent);
    }
  });

  it('allows the whole site to them', () => {
    expect(anthropic!.allow).toContain('/');
    expect(anthropic!.disallow).not.toContain('/');
    expect(anthropic!.disallow).not.toContain('');
  });

  it('keeps for them exactly the paths it keeps from everyone else', () => {
    // A group that names a crawler replaces the * group for it. If the lists drift apart, one of them
    // either fetches something nobody needs (/api/ answers GET with 405) or is shut out of something.
    expect(everyone, 'no * group').toBeTruthy();
    expect([...anthropic!.disallow].sort()).toEqual([...everyone!.disallow].sort());
  });

  it('does not shut any named crawler out of the pages that carry the content', () => {
    for (const group of groups) {
      for (const blocked of group.disallow) {
        expect(['/insights/', '/models/', '/compare/', '/llms.txt', '/llms-full.txt', '/'], `${group.agents} blocks ${blocked}`).not.toContain(blocked);
      }
    }
  });

  it('still points to the sitemap', () => {
    expect(robots).toMatch(/^Sitemap:\s*https:\/\/wojciech\.io\/sitemap-index\.xml\s*$/m);
  });
});
