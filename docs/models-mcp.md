# The MCP server of the model encyclopedia

`https://wojciech.io/mcp` answers AI assistants (ChatGPT, Claude, Grok, Cursor and others) from the data behind `/models/`.
It is read-only, has no sign-in and keeps nothing a person asks.

| File | What it does |
|---|---|
| `functions/mcp.ts` | the endpoint: origin check, request size, limit per address, no caching |
| `functions/_utils/models-mcp.ts` | the instructions, the four tools, the two prompts and the input rules |
| `src/lib/models-mcp.ts` | the answers, built from `src/data/models.ts` and `src/lib/models.ts` |
| `src/lib/models-mcp-text.ts` | the same answers as short text, for assistants that show only text |
| `src/__tests__/models-mcp.test.ts` | the tests, among them that every number equals the one on the page |

Tools: `search_models`, `get_model`, `compare_models`, `recommend_model`. The transport is stateless Streamable HTTP
from `@modelcontextprotocol/server`. It serves the 2026-07-28 protocol and older clients that open with `initialize`.

## Leading somebody to one model

`recommend_model` answers a clear task with one model, a cheaper one, the reason and the next step. A vague task, or no
task, comes back as `ask_first` with at most three questions: the task, result or price, and an assistant already paid
for. This works with tools alone. The prompts `choose_a_model` and `compare_models` are a shortcut for clients that show
prompts. Privacy, speed and the language of the text do not change the pick, and the answer says so.

The answers are in English with job names in the language asked for. The assistant restates them in the person's
language. The first 512 characters of the instructions stand on their own, because ChatGPT may read only those.

## Numbers we may not pass on

`SHARING` in `src/lib/models-mcp.ts` holds the terms of every publisher, read on 2026-12-28. Arena, LiveBench and Epoch AI
publish under CC BY 4.0. Artificial Analysis allows redistribution only with its commercial licence, and Terminal-Bench
states no terms. Their values come back as `null` with the reason `not_shareable` and a link to the page. Without an
agreement in writing, leave `share: false`. With one, set it to `true`: the tests that expect nulls then need the new rule.

A ranking is a sum over all its lists, so it is passed on only when every one of them may be. Today that keeps in back
end (Terminal-Bench), research, slides, finance, reports, automation and voice (Artificial Analysis). For these the answer
is the open lists, each on its own, and a link. We do not count a second ranking without the closed list, because it would
disagree with the page.

The answer for a closed ranking is the same for every model. It does not say which models are in it, or how many.

A new publisher on the lists needs a line there. The tests fail without one, and a list with no line is never passed on.

## Try it on your computer

```bash
npx wrangler pages dev dist --port 8799
```

```bash
npx @modelcontextprotocol/inspector --cli --transport http --server-url http://127.0.0.1:8799/mcp --method tools/call --tool-name recommend_model --tool-args-json '{"task":"a cheap model for product photos"}'
```

## Where it can be added

Read in the documentation of each maker on 2026-12-28, not yet tried in the real apps.

| Assistant | Own server in the chat |
|---|---|
| ChatGPT | yes, on the web: `chatgpt.com/plugins` |
| Claude | yes, also on the free plan (one connector) |
| Grok | yes: `grok.com/connectors` |
| Gemini app | only in the US and in English, so elsewhere people get a prompt with a link to `/models/` |

## Limits

A request may have 16 KB and an answer 40,000 characters. One address gets 300 calls a minute, counted in the memory of
each worker, so it slows one address down but is no wall. Assistants call from the servers of their makers, so one address
can be many people. A hard limit belongs in a rate limiting rule of the zone: path equal to `/mcp`, counted by address,
above 300 requests a minute, blocked for a minute with status 429. The rule is not set up.
