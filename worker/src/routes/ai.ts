/**
 * ai.ts: turns a plain-words question into one command id from the palette list
 * The palette sends its commands as {id, label} pairs, and the model may only pick one of those ids.
 * askCommand calls the Anthropic Messages API with the key from the Worker env, and answers null when
 * no key is set, so the route can return 503 and the palette shows its disabled state.
 * The reply is checked: an id that is not in the list is dropped, so the browser never runs a made-up command.
 * The route is rate limited per client in KV, because every question costs money.
 */

import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { rateLimit } from '../lib/security';
import { json } from './common';

export const AI_MODEL = 'claude-haiku-5-5';
const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

const AskSchema = z.object({
  query: z.string().trim().min(1).max(300),
  commands: z
    .array(z.object({ id: z.string().min(1).max(200), label: z.string().min(1).max(200) }))
    .min(1)
    .max(300),
});
const AnswerSchema = z.object({
  id: z.string().nullable(),
  explanation: z.string().max(240),
});
const ErrorSchema = z.object({ error: z.string() });

export type AskInput = z.infer<typeof AskSchema>;
export type AskAnswer = z.infer<typeof AnswerSchema>;

export type AskResult =
  { ok: true; answer: AskAnswer } | { ok: false; status: 502 | 503; error: string };

const SYSTEM = [
  'You pick the one command that best answers the user question.',
  'Reply with JSON only: {"id": "<exact id from the list or null>", "explanation": "<one short sentence>"}.',
  'Use only ids from the list. Use null when no command fits.',
].join(' ');

/** Calls the model. fetchImpl is injected so tests can use a fake. */
export async function askCommand(
  env: Pick<Env, 'ANTHROPIC_API_KEY'>,
  input: AskInput,
  fetchImpl: typeof fetch = fetch,
): Promise<AskResult> {
  if (!env.ANTHROPIC_API_KEY) return { ok: false, status: 503, error: 'AI is not configured' };
  const res = await fetchImpl(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 200,
      system: SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify(input) }],
    }),
  });
  if (!res.ok) return { ok: false, status: 502, error: 'The AI service failed' };
  const body = (await res.json().catch(() => null)) as {
    content?: { type?: string; text?: string }[];
  } | null;
  const text = body?.content?.find((c) => c.type === 'text')?.text ?? '';
  const match = text.match(/\{[\s\S]*\}/);
  let parsed: unknown = null;
  try {
    parsed = match ? JSON.parse(match[0]) : null;
  } catch {
    parsed = null;
  }
  const safe = AnswerSchema.safeParse(parsed);
  if (!safe.success) return { ok: false, status: 502, error: 'The AI answer was not usable' };
  const known = safe.data.id !== null && input.commands.some((c) => c.id === safe.data.id);
  return {
    ok: true,
    answer: { id: known ? safe.data.id : null, explanation: safe.data.explanation },
  };
}

export const aiRouter = new OpenAPIHono<{ Bindings: Env }>();
aiRouter.use('/ai/*', rateLimit('ai', 20, 60, ['POST']));

aiRouter.openapi(
  createRoute({
    method: 'post',
    path: '/ai/ask',
    tags: ['AI'],
    summary: 'Pick the palette command that answers a plain-words question',
    request: { body: { required: true, ...json(AskSchema) } },
    responses: {
      200: {
        description: 'The command id (or null) and a one-line explanation',
        ...json(AnswerSchema),
      },
      400: { description: 'Invalid question or command list', ...json(ErrorSchema) },
      429: { description: 'Too many questions', ...json(ErrorSchema) },
      502: { description: 'The model failed or answered badly', ...json(ErrorSchema) },
      503: { description: 'The AI key is not configured', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const result = await askCommand(c.env, c.req.valid('json'));
    if (!result.ok) return c.json({ error: result.error }, result.status);
    return c.json(result.answer, 200);
  },
);
