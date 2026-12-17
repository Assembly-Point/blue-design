/**
 * schemas.ts: the Zod schemas that describe every system API request and answer
 * These schemas are the contract of the account, roadmap, status and build endpoints, written once in Zod.
 * Each schema is also registered with OpenAPI, so the Scalar docs page shows the exact shapes and the routes validate against the same objects.
 * Request bodies (ProfilePatchSchema, VoteBodySchema, StatusPatchSchema) reject anything outside the agreed fields.
 * Response schemas (MeSchema, RoadmapListSchema, StatusReportSchema, BuildSchema) describe what the front end can rely on.
 * ErrorBody gives every failure the same JSON shape, so the front end handles errors in one place.
 * Change a shape here and the type in the front end follows, which keeps the two sides from drifting apart.
 */

import { z } from '@hono/zod-openapi';

export const ErrorBody = z.object({ error: z.string() }).openapi('SystemError');

// ---- Auth and account ----
export const AccountSchema = z
  .object({
    sid: z.string(),
    sub: z.string(),
    email: z.string(),
    name: z.string().nullable(),
    displayName: z.string().nullable(),
    picture: z.string().nullable(),
    active: z.boolean(),
  })
  .openapi('Account');

export const MeSchema = z
  .object({
    signedIn: z.boolean(),
    configured: z.boolean().describe('False when Google sign-in is not set up on the server'),
    account: AccountSchema.nullable(),
    accounts: z.array(AccountSchema).describe('Every account signed in on this browser'),
    isAdmin: z.boolean(),
  })
  .openapi('Me');

export const ProfilePatchSchema = z
  .object({ displayName: z.string().trim().min(1).max(80).nullable() })
  .openapi('ProfilePatch');

export const SessionInfoSchema = z
  .object({
    id: z.string(),
    device: z.string(),
    createdAt: z.number(),
    lastSeenAt: z.number(),
    expiresAt: z.number(),
    current: z.boolean(),
  })
  .openapi('SessionInfo');

export const SessionListSchema = z
  .object({ sessions: z.array(SessionInfoSchema) })
  .openapi('SessionList');
export const SwitchBodySchema = z.object({ sid: z.string().min(1).max(64) }).openapi('SwitchBody');
export const OkSchema = z
  .object({ ok: z.literal(true), revoked: z.number().optional() })
  .openapi('Ok');

// ---- Roadmap ----
export const RoadmapStatus = z.enum(['todo', 'doing', 'done']).openapi('RoadmapStatus');
export const RoadmapItemSchema = z
  .object({
    id: z.string(),
    group: z.string(),
    title: z.string(),
    status: RoadmapStatus,
    src: z.string().nullable(),
    votes: z.number().int().min(0),
    voted: z.boolean(),
  })
  .openapi('RoadmapItem');
export const RoadmapListSchema = z
  .object({
    items: z.array(RoadmapItemSchema),
    counts: z.object({ todo: z.number(), doing: z.number(), done: z.number() }),
    voter: z.enum(['user', 'anonymous']),
  })
  .openapi('RoadmapList');
export const VoteBodySchema = z.object({ voted: z.boolean() }).openapi('VoteBody');
export const VoteResultSchema = z
  .object({ id: z.string(), votes: z.number().int().min(0), voted: z.boolean() })
  .openapi('VoteResult');
export const StatusPatchSchema = z.object({ status: RoadmapStatus }).openapi('RoadmapStatusPatch');

// ---- Service status ----
export const ServiceState = z.enum(['ok', 'warn', 'down', 'unknown']).openapi('ServiceState');
export const StatusServiceConfigSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,32}$/),
  name: z.string().min(1).max(60),
  group: z.enum(['own', 'external']).default('external'),
  kind: z.enum(['statuspage', 'probe']),
  url: z.url(),
  page: z.url().optional(),
});
export type StatusServiceConfig = z.infer<typeof StatusServiceConfigSchema>;

export const ServiceRowSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    group: z.enum(['own', 'external']),
    state: ServiceState,
    ms: z.number().nullable(),
    detail: z.string().nullable(),
    page: z.string().nullable(),
    uptime24h: z.number().min(0).max(100).nullable().describe('Percent of ok samples, last 24 h'),
    history: z.array(ServiceState).describe('Most recent samples, oldest first, at most 48'),
    incidents: z
      .array(
        z.object({
          start: z.number().describe('Epoch ms of the first bad sample'),
          end: z.number().describe('Epoch ms of the last bad sample'),
          state: z.enum(['warn', 'down']).describe('Worst state reached'),
        }),
      )
      .describe('Outages in the last 48 h, newest first'),
  })
  .openapi('ServiceRow');
export const StatusReportSchema = z
  .object({
    state: ServiceState,
    verdict: z.string(),
    checkedAt: z.number(),
    services: z.array(ServiceRowSchema),
  })
  .openapi('StatusReport');

// ---- Build ----
export const BuildSchema = z
  .object({
    version: z.string(),
    commit: z.string().nullable(),
    builtAt: z.string().nullable(),
    run: z
      .object({
        id: z.number(),
        name: z.string(),
        state: z.enum(['queued', 'running', 'success', 'failed', 'cancelled']),
        url: z.string(),
        startedAt: z.string(),
        elapsedSeconds: z.number(),
        etaSeconds: z.number().nullable().describe('Seconds left, from past successful runs'),
        averageSeconds: z.number().nullable(),
      })
      .nullable(),
    runUnavailable: z.string().nullable().describe('Why `run` is null, when it is'),
  })
  .openapi('Build');

export const SignInListSchema = z
  .object({
    signIns: z.array(
      z.object({
        id: z.string(),
        at: z.number(),
        device: z.string(),
        isNewDevice: z.boolean(),
      }),
    ),
    alert: z.boolean(),
    alertId: z.string().nullable(),
  })
  .openapi('SignInList');
export const ConnectionListSchema = z
  .object({
    connections: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        scopes: z.array(z.string()),
        connectedAt: z.number(),
      }),
    ),
  })
  .openapi('ConnectionList');
