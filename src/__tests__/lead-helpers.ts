/**
 * Test doubles for the lead pipeline: a D1 database on node:sqlite that runs
 * the real migration, a KV namespace in memory, a fetch stub that refuses any
 * host it does not know, and a stand-in for the Claude client. Nothing here
 * reaches the network, and every email address is under example.test.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { vi } from 'vitest';

// The main tsconfig has no Workers types (functions/ is checked by tsconfig.workers.json); these
// structural stand-ins cover what the lead functions name.
declare global {
  interface D1Result<T = unknown> {
    results: T[];
    success: boolean;
    meta?: { changes?: number };
  }
  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = Record<string, unknown>>(): Promise<T | null>;
    all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
    run(): Promise<D1Result>;
  }
  interface D1Database {
    prepare(query: string): D1PreparedStatement;
  }
  interface R2Object {
    size: number;
  }
  interface R2ObjectBody extends R2Object {
    body: ReadableStream;
  }
  interface R2Bucket {
    head(key: string): Promise<R2Object | null>;
    get(key: string): Promise<R2ObjectBody | null>;
  }
  interface KVNamespace {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  }
}

type Sqlite = {
  exec(sql: string): void;
  prepare(sql: string): { get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[]; run(...p: unknown[]): unknown };
};

const require = createRequire(import.meta.url);
const MIGRATIONS = ['0004_leads.sql', '0005_pack_requests.sql'].map((f) => readFileSync(new URL(`../../migrations/${f}`, import.meta.url), 'utf8'));

/** An in-memory D1 that has run `migration`: the leads and pack ones unless a test names another (the AI Wrapped gallery has its own). */
export function fakeD1(migration: string | string[] = MIGRATIONS): D1Database & { sql: Sqlite; queries: string[] } {
  const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (path: string) => Sqlite };
  const sql = new DatabaseSync(':memory:');
  for (const m of [migration].flat()) sql.exec(m);
  const queries: string[] = [];
  const stmt = (query: string, params: unknown[] = []): D1PreparedStatement => ({
    bind: (...values) => stmt(query, values),
    first: async <T,>() => {
      queries.push(query);
      return ((sql.prepare(query).get(...params) as T | undefined) ?? null) as T | null;
    },
    all: async <T,>() => {
      queries.push(query);
      return { results: sql.prepare(query).all(...params) as T[], success: true };
    },
    run: async () => {
      queries.push(query);
      const info = sql.prepare(query).run(...params) as { changes?: number | bigint } | undefined;
      return { results: [], success: true, meta: { changes: Number(info?.changes ?? 0) } };
    },
  });
  return { prepare: (query: string) => stmt(query), sql, queries };
}

export function fakeKV(): KVNamespace & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    get: async (k) => store.get(k) ?? null,
    put: async (k, v) => void store.set(k, v),
  };
}

export interface SentMail {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html?: string;
  reply_to?: string;
}

/**
 * Replaces global fetch. Resend calls are recorded and answered; a company
 * homepage can be served from `pages`; anything else throws, so a test that
 * would reach a real host fails instead.
 */
export function stubFetch(pages: Record<string, { status?: number; html: string; url?: string }> = {}) {
  const mails: SentMail[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (url === 'https://api.resend.com/emails') {
      const body = JSON.parse(String(init?.body)) as SentMail;
      for (const to of body.to) if (!/@(?:[a-z0-9-]+\.)*example\.test$/i.test(to)) throw new Error(`test tried to mail a real address: ${to}`);
      mails.push(body);
      return new Response(JSON.stringify({ id: `mail_${mails.length}` }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    const page = pages[url];
    if (page) {
      const res = new Response(page.html, { status: page.status ?? 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
      Object.defineProperty(res, 'url', { value: page.url ?? url });
      return res;
    }
    throw new Error(`unexpected fetch in test: ${url}`);
  });
  vi.stubGlobal('fetch', fn);
  return { fn, mails };
}

export const MAIL_ENV = {
  RESEND_API_KEY: 'test-resend-key-not-real',
  LEAD_FROM: 'Wojciech <hello@example.test>',
  LEAD_ALERT_TO: 'alerts@example.test',
  LEAD_ACTION_SECRET: 'test-action-secret-not-real',
} as const;

export const ORIGIN = 'https://wojciech.io';

export function leadBody(over: Record<string, unknown> = {}) {
  return {
    name: 'Ada Tester',
    email: 'ada@acme.example.test',
    company: 'Acme',
    teamSize: '20 to 100',
    problem: 'leads-go-cold',
    role: 'sales',
    path: 'build',
    question: 'Our leads stop replying after the demo.',
    newsletter: false,
    consent: true,
    website: '',
    ...over,
  };
}

/** A Messages API reply carrying `json` as its only text block. */
export function modelReply(json: unknown, stop: string = 'end_turn') {
  return {
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-opus-5-5',
    stop_reason: stop,
    content: [{ type: 'text', text: typeof json === 'string' ? json : JSON.stringify(json) }],
    usage: { input_tokens: 1, output_tokens: 1 },
  };
}

export function fakeClient(...replies: unknown[]) {
  const create = vi.fn();
  for (const r of replies) create.mockResolvedValueOnce(r);
  return { client: { beta: { messages: { create } } } as never, create };
}

export const GOOD_BRIEF = {
  observations: [
    { text: 'The homepage sells a scheduling tool to clinics.', source: 'https://acme.example.com/' },
    { text: 'The main button asks for a demo.', source: 'https://acme.example.com/' },
    { text: 'The page code loads HubSpot and GA4.', source: 'https://acme.example.com/' },
  ],
  hypotheses: [
    { label: 'Hypothesis', problem: 'leads-go-cold', text: 'Demo requests may wait for an owner.', check: 'Pull last month of demo requests and see who replied first.', fix: 'An owner rule and a drafted reply in the CRM.', path: 'build' },
    { label: 'Hypothesis', problem: 'crm-is-a-mess', text: 'Form fields may land in different CRM properties.', check: 'Compare the form fields with the CRM fields.', fix: 'One mapping from every form to the CRM.', path: 'audit' },
    { label: 'Hypothesis', problem: 'funnel-drops', text: 'The pricing page may lose people before the demo form.', check: 'Read the steps from pricing to the form in analytics.', fix: 'One event per step and the step to test first.', path: 'audit' },
  ],
};
