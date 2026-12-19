/**
 * roadmap.ts: the public roadmap routes for listing items, voting and changing status
 * Visitors see the roadmap and can vote, and admins can move items between todo, doing and done.
 * The listing route returns the items with vote counts and whether this voter has supported each one, filtered by status when asked.
 * The vote route sets or clears the vote for the current voter and returns the new count.
 * The status route is admin only, and it checks the signed-in account against the admin list before any change.
 * Anonymous voters are identified by a cookie, so the same browser keeps its votes without an account.
 */

import {
  ErrorBody,
  OkSchema,
  RoadmapListSchema,
  RoadmapStatus,
  StatusPatchSchema,
  VoteBodySchema,
  VoteResultSchema,
} from '@blue-design/system-client/schemas';
import { OpenAPIHono, z } from '@hono/zod-openapi';
import { getCookie, setCookie } from 'hono/cookie';
import { rateLimit } from '../../lib/security';
import { isAdmin } from '../../lib/system/google';
import {
  chooseVoter,
  listRoadmap,
  setStatus,
  setVote,
  VOTER_COOKIE,
} from '../../lib/system/roadmap';
import {
  COOKIE_PATH,
  type Ctx,
  json,
  route,
  type SysEnv,
  sameOrigin,
  secureCookie,
  sessionOf,
} from './helpers';

export const roadmapRouter = new OpenAPIHono<SysEnv>();
roadmapRouter.use('*', sameOrigin);
roadmapRouter.use('/roadmap/:id/vote', rateLimit('vote', 60, 60, ['PUT']));

/** The voter is the signed-in user or a server-issued anonymous cookie, never a client header. */
async function voterFor(c: Ctx) {
  const s = await sessionOf(c);
  const voter = chooseVoter(s.active?.sub ?? null, getCookie(c, VOTER_COOKIE));
  if (voter.issue) {
    setCookie(c, VOTER_COOKIE, voter.issue, {
      httpOnly: true,
      secure: secureCookie(c),
      sameSite: 'Lax',
      path: COOKIE_PATH,
      maxAge: 400 * 86400,
    });
  }
  return { voter, session: s };
}

const IdParam = z.object({ id: z.string().min(1).max(64) });

roadmapRouter.openapi(
  route({
    method: 'get',
    path: '/roadmap',
    tags: ['Roadmap'],
    summary: 'Roadmap items with vote counts and whether you voted',
    request: { query: z.object({ status: RoadmapStatus.optional() }) },
    responses: { 200: { description: 'Items', ...json(RoadmapListSchema) } },
  }),
  async (c) => {
    const { voter } = await voterFor(c);
    const { items, counts } = await listRoadmap(c.env, voter.key, c.req.valid('query').status);
    return c.json({ items, counts, voter: voter.kind }, 200);
  },
);

roadmapRouter.openapi(
  route({
    method: 'put',
    path: '/roadmap/{id}/vote',
    tags: ['Roadmap'],
    summary:
      'Set your vote on an item (idempotent). Answers with the new truth for optimistic UIs.',
    request: { params: IdParam, body: { required: true, ...json(VoteBodySchema) } },
    responses: {
      200: { description: 'New vote state', ...json(VoteResultSchema) },
      404: { description: 'No such item', ...json(ErrorBody) },
      409: { description: 'Item is done, voting is closed', ...json(ErrorBody) },
      429: { description: 'Too many votes from this voter', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const { voter } = await voterFor(c);
    const out = await setVote(c.env, c.req.valid('param').id, voter.key, c.req.valid('json').voted);
    if (out.ok) return c.json({ id: out.id, votes: out.votes, voted: out.voted }, 200);
    if (out.reason === 'not-found') return c.json({ error: 'No such item' }, 404);
    if (out.reason === 'closed') return c.json({ error: 'Voting is closed on done items' }, 409);
    return c.json({ error: 'You have used all your votes' }, 429);
  },
);

roadmapRouter.openapi(
  route({
    method: 'patch',
    path: '/roadmap/{id}',
    tags: ['Roadmap'],
    summary: 'Move an item between todo, doing and done (admins only)',
    request: { params: IdParam, body: { required: true, ...json(StatusPatchSchema) } },
    responses: {
      200: { description: 'Updated', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
      403: { description: 'Not an admin', ...json(ErrorBody) },
      404: { description: 'No such item', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const { session } = await voterFor(c);
    if (!session.active) return c.json({ error: 'Not signed in' }, 401);
    if (!isAdmin(c.env, session.active.email)) return c.json({ error: 'Admins only' }, 403);
    const ok = await setStatus(c.env, c.req.valid('param').id, c.req.valid('json').status);
    return ok ? c.json({ ok: true as const }, 200) : c.json({ error: 'No such item' }, 404);
  },
);
