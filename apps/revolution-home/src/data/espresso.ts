/* AI Espresso, the June 2026 issues: the same 16 as src/data/newsletterEditions.ts, with each lead split into its three items.
   `shot` is a capture of the item's own source page (public/revolution/h/espresso), taken on 10.12.2026; `mk` names whose
   news it is where no page could be captured. Only the 30 June issue keeps its full text on the site. */
export interface Item { h: string; line?: string; why?: string; shot?: string; from?: string; mk?: string }
export interface Issue { day: number; date: string; tag: string; title: string; items: Item[] }
export const ISSUES: Issue[] = [
  { day: 30, date: '30 June', tag: 'Routing', title: 'Fast mode becomes architecture.', items: [
    { h: 'GitHub ships Opus 4.8 fast mode to Copilot.', line: 'It lands the same week Anthropic retires fast mode for 4.6.', why: 'Teams will pick models per task and per budget. The routing layer is the new architecture.', shot: 'routing', from: 'github.blog' },
    { h: 'OpenAI folds Codex into ChatGPT Business seats.', line: 'One per-user price now covers ChatGPT and Codex.', why: 'Flat pricing turns agent coding into a default rather than a line item to justify.', shot: 'seats', from: 'openai.com' },
    { h: 'GitHub locks the Actions cache for untrusted triggers.', line: 'Forked pull requests get a read-only cache.', why: 'Agentic CI runs more outside code. Cache isolation is now part of the threat model.', shot: 'cache', from: 'github.blog' },
  ] },
  { day: 29, date: '29 June', tag: 'Lifecycle', title: 'Agents become an operational resource.', items: [
    { h: 'AWS AgentCore moves agents into normal cloud workflows.', mk: 'AWS' },
    { h: 'Copilot Studio organizes them around knowledge and memory.', mk: 'Microsoft' },
    { h: 'Boomi ships an Agent Garden lifecycle API.', mk: 'Boomi' },
  ] },
  { day: 28, date: '28 June', tag: 'Runtime', title: 'Production needs runtime, memory and a gate.', items: [
    { h: 'Google frames the agent stack as services not one library.', mk: 'Google' },
    { h: 'Tencent EdgeOne deploys agents like web apps.', mk: 'Tencent' },
    { h: 'HubSpot wires G2 signals into Breeze Agents over MCP.', mk: 'HubSpot' },
  ] },
  { day: 27, date: '27 June', tag: 'Access', title: 'Top models arrive through gates.', items: [
    { h: 'GPT-5.6 Sol signals frontier models dosed like critical infrastructure.', mk: 'OpenAI' },
    { h: 'GitHub Desktop 3.6 pulls in worktrees and Copilot.', shot: 'desktop', from: 'github.blog' },
    { h: 'Vercel Agent Runs makes runs debuggable.', shot: 'agentruns', from: 'vercel.com' },
  ] },
  { day: 26, date: '26 June', tag: 'Control', title: 'The workspace is set. Now the rules.', items: [
    { h: 'Codex and Claude make the local agent a service you supervise from your phone.', mk: 'OpenAI' },
    { h: 'Vercel AI SDK 7 turns agents into a portable execution layer.', mk: 'Vercel' },
    { h: 'Copilot for Jira closes ticket to PR.', mk: 'Jira' },
  ] },
  { day: 25, date: '25 June', tag: 'Telemetry', title: 'Agents get hands, now meters.', items: [
    { h: 'Gemini 3.5 Flash gains native computer control.', shot: 'gemini', from: 'blog.google' },
    { h: 'Heron shows what an agent actually does on the web.', mk: 'Heron' },
    { h: 'AI PR-spam turns into an operational problem.', mk: 'GitHub' },
  ] },
  { day: 24, date: '24 June', tag: 'Infra', title: 'Agents become company infrastructure.', items: [
    { h: 'Claude Tag turns Slack into shared delegation.', mk: 'Claude' },
    { h: 'Copilot App runs agent sessions on your own models.', mk: 'GitHub' },
    { h: 'Mistral OCR 4 gives agents documents with layout not just text.', mk: 'Mistral' },
  ] },
  { day: 23, date: '23 June', tag: 'Trust', title: 'An agent is not enough without a checker.', items: [
    { h: 'OpenAI and Trail of Bits push fixes over more reports.', shot: 'tob', from: 'blog.trailofbits.com' },
    { h: 'GitHub brings enterprise agents to JetBrains with per-turn cost.', shot: 'jetbrains', from: 'github.blog' },
    { h: 'Skybridge wants to be React for in-Claude apps.', shot: 'skybridge', from: 'github.com' },
  ] },
  { day: 21, date: '21 June', tag: 'Ops', title: 'Control becomes the product.', items: [
    { h: 'OpenAI gives admins one view of ChatGPT and Codex cost.', mk: 'OpenAI' },
    { h: 'GitHub closes the common pwn-request in Actions.', shot: 'pwn', from: 'github.blog' },
    { h: 'Slackbot starts calling MCP tools from a channel.', shot: 'slack', from: 'slack.com' },
  ] },
  { day: 20, date: '20 June', tag: 'Auth', title: 'The agent stack turns enterprise.', items: [
    { h: 'MCP gains stable Enterprise Managed Authorization.', mk: 'MCP' },
    { h: 'Gemini API cuts unlimited standard keys.', mk: 'Gemini' },
    { h: 'Claude Code Artifacts turn agent runs into a live page.', mk: 'Claude' },
  ] },
  { day: 18, date: '18 June', tag: 'Runtime', title: 'Discovery, auth, and runtime replace glue.', items: [
    { h: 'Codex CLI 0.141 hardens remote execution and per-thread MCP.', mk: 'OpenAI' },
    { h: 'GitHub Agent Finder tackles which tool the agent should know.', mk: 'GitHub' },
    { h: 'Vercel Eve treats the agent like a file directory.', mk: 'Vercel' },
  ] },
  { day: 17, date: '17 June', tag: 'Ops', title: 'Agents have real costs now.', items: [
    { h: 'GitHub prices code quality with an org-wide switch.', shot: 'quality', from: 'github.blog' },
    { h: 'Vercel runs sandboxes 24h.', shot: 'sandbox', from: 'vercel.com' },
    { h: 'Linear ships fixes via Claude Code and Codex.', shot: 'linear', from: 'linear.app' },
  ] },
  { day: 16, date: '16 June', tag: 'Runtime', title: 'Cost, control, runtime.', items: [
    { h: 'GitHub counts new billable users.', mk: 'GitHub' },
    { h: 'Copilot review gets central runner control.', shot: 'runner', from: 'github.blog' },
    { h: 'Anthropic retires old Sonnet 4 and Opus 4.', shot: 'retired', from: 'claude.com' },
  ] },
  { day: 12, date: '12 June', tag: 'Workflow', title: 'Agent workflows grow up.', items: [
    { h: 'GitHub ships agent workflows to public beta.', mk: 'GitHub' },
    { h: 'Copilot CLI consolidates settings.', mk: 'GitHub' },
    { h: 'Linear wires Claude Code and Codex into issues.', mk: 'Linear' },
  ] },
  { day: 11, date: '11 June', tag: 'Security', title: 'Agents get memory and limits.', items: [
    { h: 'Copilot CLI gains a security review.', mk: 'GitHub' },
    { h: 'Copilot Chat surfaces agent session traces.', mk: 'GitHub' },
    { h: 'Claude Fable 5 arrives with retention controls.', mk: 'Claude' },
  ] },
  { day: 10, date: '10 June', tag: 'Scope', title: 'Workflows get a budget and a scope.', items: [
    { h: 'Okta trims MCP to user permissions.', shot: 'okta', from: 'okta.com' },
    { h: 'Vercel frames model routing as a financial call.', mk: 'Vercel' },
    { h: 'The skills market needs a scanner not a marketplace.', mk: 'Skills market' },
  ] },
];
