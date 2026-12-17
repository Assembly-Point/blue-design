/**
 * types.ts: the TypeScript types of every system API payload, taken from the Worker's Zod schemas
 *
 * Context: the Worker checks each system response against Zod schemas in worker/src/lib/system.
 * The front end must never keep a second copy of those shapes, or the two would drift apart and
 * a renamed field would break the UI only in production. So this file imports the schemas
 * straight from the Worker source and exports only their inferred types (Me, SessionInfo,
 * RoadmapList, StatusReport, Build and so on).
 * What it gives you: import the type you need from '@apds/system-client', never a hand-written one.
 * Gotcha: it is type-only. Nothing from the Worker is bundled into the browser build.
 */
import type { z } from '@hono/zod-openapi';
import type {
  AccountSchema,
  BuildSchema,
  ConnectionListSchema,
  MeSchema,
  RoadmapItemSchema,
  RoadmapListSchema,
  RoadmapStatus,
  ServiceRowSchema,
  SessionInfoSchema,
  SignInListSchema,
  StatusReportSchema,
  VoteResultSchema,
} from '../../../worker/src/lib/system/schemas';

export type Account = z.infer<typeof AccountSchema>;
export type Me = z.infer<typeof MeSchema>;
export type SessionInfo = z.infer<typeof SessionInfoSchema>;
export type SignInList = z.infer<typeof SignInListSchema>;
export type Connection = z.infer<typeof ConnectionListSchema>['connections'][number];
export type RoadmapItem = z.infer<typeof RoadmapItemSchema>;
export type RoadmapList = z.infer<typeof RoadmapListSchema>;
export type RoadmapStatusValue = z.infer<typeof RoadmapStatus>;
export type VoteResult = z.infer<typeof VoteResultSchema>;
export type ServiceRow = z.infer<typeof ServiceRowSchema>;
export type StatusReport = z.infer<typeof StatusReportSchema>;
export type Build = z.infer<typeof BuildSchema>;
