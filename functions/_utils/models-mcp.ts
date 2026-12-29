// The MCP server of the model encyclopedia: four read-only tools over src/lib/models-mcp.ts.
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { JOB_IDS, KIND_IDS, LANGS, MAX, NEEDS, NotFound, compareModels, getModel, recommendModel, searchModels } from '../../src/lib/models-mcp';
import { adviceText, comparisonText, modelText, searchText } from '../../src/lib/models-mcp-text';

export const SERVER = { name: 'wojciech-io-ai-models', title: 'AI models by wojciech.io', version: '1.0.0', websiteUrl: 'https://wojciech.io/models/' };
/** The largest answer a tool may give, in characters. */
export const MAX_ANSWER = 40_000;

/* ChatGPT asks for the first 512 characters to stand on their own, so the way of working comes first */
export const INSTRUCTIONS = [
  'Helps people pick an AI model, with data from wojciech.io/models. If the person is not sure what they need, call recommend_model with what they said. It returns up to three short questions: ask them, then call it again. Then give one model, one cheaper option, the price, the reason and the link. Reply in the language of the person, in plain words. Always give the checked_on date and the link in cite.',
  'null means there is no value to give. The reason is in missing: no_data (nobody measured it) or not_shareable (we have no permission from the publisher to pass it on, so we do not say whether there is a value either; link read_it_at instead). Never fill in a null from memory or from another model.',
  'points are out of 100, where 100 is as good as the best model in that ranking. Prices are in US dollars. Name the sources when you give numbers.',
].join('\n');

const name = z.string().trim().min(1).max(80);
const language = z.enum(LANGS).default('en').describe('Language of the texts and of the links: en, pl, de, es, it, dk (Danish), no (Norwegian), jp (Japanese), ar.');
const job = z.enum(JOB_IDS).describe('Id of a ranked job.');
/* the shape of every answer; the lists inside are described by the tool and by the text */
const rows = z.array(z.looseObject({}));
const frame = z.looseObject({ checked_on: z.string().describe('The day the data was checked.'), language: z.string(), cite: z.string().describe('The page to link.'), sources: z.array(z.object({ name: z.string(), url: z.string(), licence: z.string() })) });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

/** Runs a tool. A wrong name comes back as an answer the assistant can act on. Anything else says nothing about the inside. */
function answer<D extends object>(run: () => D, say: (data: D) => string) {
  try {
    const data = run(); const text = say(data);
    if (text.length + JSON.stringify(data).length > MAX_ANSWER) return { isError: true, content: [{ type: 'text' as const, text: 'The answer is too long. Ask for fewer models.' }] };
    return { content: [{ type: 'text' as const, text }], structuredContent: data as Record<string, unknown> };
  } catch (e) {
    return { isError: true, content: [{ type: 'text' as const, text: e instanceof NotFound ? e.message : 'The answer could not be put together. Try again later.' }] };
  }
}

export function modelsServer(): McpServer {
  const server = new McpServer(SERVER, { instructions: INSTRUCTIONS });
  server.registerTool('search_models', {
    title: 'Search AI models', annotations: readOnly, outputSchema: frame.extend({ total: z.number(), models: rows, missing: rows }),
    description: 'Use this when you need to know whether a model is in the encyclopedia or what it is called. Lists the AI models in the encyclopedia by name, maker, kind or job, with a link to each. With a job, the models come in the order of its ranking. If that ranking cannot be passed on, it returns no models, only a link to it.',
    inputSchema: z.strictObject({
      query: z.string().trim().max(80).optional().describe('Words from the name or the maker, for example "gemini flash".'),
      kind: z.enum(KIND_IDS).optional(), maker: z.string().trim().max(40).optional().describe('For example OpenAI, Anthropic or Mistral.'), job: job.optional(),
      limit: z.number().int().min(1).max(MAX.results).default(10), language,
    }),
  }, async (a) => answer(() => searchModels(a), searchText));
  server.registerTool('get_model', {
    title: 'Show one AI model', annotations: readOnly, outputSchema: frame.extend({ model: z.looseObject({}) }),
    description: 'Use this when somebody asks about one model by name, its price or its strengths. Gives everything the encyclopedia has on one model: prices, cost and time of an average task, context window, speed, its place in each ranking, and links to its page and to the maker\'s price list.',
    inputSchema: z.strictObject({ model: name.describe('Name or slug, for example "Claude Opus 5.6".'), language }),
  }, async (a) => answer(() => getModel(a), modelText));
  server.registerTool('compare_models', {
    title: 'Compare AI models', annotations: readOnly, outputSchema: frame.extend({ models: rows, by_job: rows, leads: z.record(z.string(), z.number()) }),
    description: 'Use this when somebody asks which of two or three named models is better or cheaper. Puts two or three models of the same kind side by side: prices, places by job and which of them leads each job.',
    inputSchema: z.strictObject({ models: z.array(name).min(2).max(MAX.compare).describe('Names or slugs.'), language }),
  }, async (a) => answer(() => compareModels(a), comparisonText));
  server.registerTool('recommend_model', {
    title: 'Pick an AI model for a task', annotations: readOnly, outputSchema: frame.extend({ status: z.enum(['answered', 'ask_first']), questions: rows, jobs: rows, not_counted: z.array(z.string()) }),
    description: 'Use this when somebody asks which AI model to use, what is best, or wants help choosing, even when they are vague. Give their own words as task. If they said too little, it returns up to three questions to ask first. Otherwise it returns one model to take, one cheaper option, the price, the reason and a link. Where the full ranking cannot be passed on, it returns the open lists and a link instead of a pick.',
    inputSchema: z.strictObject({
      task: z.string().trim().max(300).optional().describe('What the person wants to do, in their own words. Leave out what is private.'), job: job.optional(),
      priority: z.enum(['best', 'value', 'cheap']).optional().describe('best: top result. value: top result at half the price or less, or the best cheaper one when nothing costs that little. cheap: lowest price that holds up.'),
      makers: z.array(z.string().trim().min(1).max(40)).max(5).optional().describe('Only models of these makers or apps, for example ChatGPT or Claude. Leave it out, or give "no", when the person has none.'),
      needs: z.array(z.enum(NEEDS)).max(3).optional().describe('Other wishes the person has. They are not ranked here, and the answer says so.'), language,
    }),
  }, async (a) => answer(() => recommendModel(a), adviceText));

  /* shortcuts for the clients that show prompts; everything above works without them */
  const ask = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] });
  server.registerPrompt('choose_a_model', { title: 'Help me choose an AI model', description: 'A few short questions, then one model and one cheaper option.', argsSchema: z.object({ task: z.string().max(300).optional().describe('What you want to do') }) },
    ({ task }) => ask(`Help me choose an AI model${task ? ` for this: ${task}` : ''}. Use recommend_model. Ask me at most three short questions if you need to, then give me one model, one cheaper option, the price, the reason and the link.`));
  server.registerPrompt('compare_models', { title: 'Compare two AI models', description: 'Two models side by side, with a clear answer.', argsSchema: z.object({ first: z.string().max(80), second: z.string().max(80) }) },
    ({ first, second }) => ask(`Compare ${first} with ${second}. Use compare_models. Tell me in which jobs each one is better, what it costs and which one to take, with the date and the link.`));
  return server;
}
