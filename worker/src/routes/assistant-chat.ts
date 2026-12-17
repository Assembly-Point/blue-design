/**
 * assistant-chat.ts: POST /ai/chat, the assistant endpoint that streams a reply from the Anthropic Messages API
 *
 * Context: the chat UI in packages/systems (createHttpProvider) posts the conversation here. The API key
 * stays in the Worker (env.ANTHROPIC_API_KEY), never in the browser.
 * What it does: validates the body with Zod (bounded history and length), forwards it to the Messages
 * API with a fixed model and a max_tokens cap, and passes the SSE stream straight back to the client.
 * Without a key it answers 503 so the UI can show a disabled state. It is rate limited per client IP.
 * Gotcha: the upstream error body is never echoed to the client, only a generic message.
 */
import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { rateLimit } from '../lib/security';

export const assistantChat = new OpenAPIHono<{ Bindings: Env }>();

export const CHAT_MODEL = 'claude-haiku-5-5';
const MAX_TOKENS = 1024;
const MAX_TURNS = 40;
const MAX_CHARS = 8000;

export const ChatBody = z.object({
  system: z.string().max(4000),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().min(1).max(MAX_CHARS),
      }),
    )
    .min(1)
    .max(MAX_TURNS),
});

assistantChat.use('/ai/chat', rateLimit('ai-chat', 20, 60, ['POST']));

assistantChat.openapi(
  createRoute({
    method: 'post',
    path: '/ai/chat',
    tags: ['Assistant'],
    summary: 'Stream an assistant reply as Server-Sent Events',
    request: { body: { content: { 'application/json': { schema: ChatBody } } } },
    responses: {
      200: { description: 'text/event-stream of Anthropic Messages events' },
      503: { description: 'No ANTHROPIC_API_KEY configured' },
    },
  }),
  async (c) => {
    const key = c.env.ANTHROPIC_API_KEY;
    if (!key) return c.json({ error: 'Assistant is not configured' }, 503);
    const body = c.req.valid('json');
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: CHAT_MODEL,
        max_tokens: MAX_TOKENS,
        stream: true,
        system: body.system,
        messages: body.messages,
      }),
    });
    if (!upstream.ok || !upstream.body) {
      return c.json({ error: 'The assistant is unavailable, try again' }, 502);
    }
    return new Response(upstream.body, {
      status: 200,
      headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' },
    });
  },
);
