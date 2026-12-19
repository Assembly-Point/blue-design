/**
 * types.ts: the TypeScript types of every system API payload, taken from the Worker's Zod schemas
 *
 * Context: the Worker checks each system response against Zod schemas in @blue-design/system-schemas.
 * The front end must never keep a second copy of those shapes, or the two would drift apart and
 * a renamed field would break the UI only in production. So this file imports the schemas
 * from that shared package and exports only their inferred types (Me, SessionInfo,
 * RoadmapList, StatusReport, Build and so on).
 * What it gives you: import the type you need from '@blue-design/system-client', never a hand-written one.
 * Gotcha: it is type-only. No schema code is bundled into the browser build.
 */

import type {
  AccountSchema,
  BuildSchema,
  MeSchema,
  RoadmapItemSchema,
  RoadmapListSchema,
  RoadmapStatus,
  ServiceRowSchema,
  SessionInfoSchema,
  StatusReportSchema,
  VoteResultSchema,
} from '@blue-design/system-schemas';
import type { z } from '@hono/zod-openapi';

export type Account = z.infer<typeof AccountSchema>;
export type Me = z.infer<typeof MeSchema>;
export type SessionInfo = z.infer<typeof SessionInfoSchema>;
export type RoadmapItem = z.infer<typeof RoadmapItemSchema>;
export type RoadmapList = z.infer<typeof RoadmapListSchema>;
export type RoadmapStatusValue = z.infer<typeof RoadmapStatus>;
export type VoteResult = z.infer<typeof VoteResultSchema>;
export type ServiceRow = z.infer<typeof ServiceRowSchema>;
export type StatusReport = z.infer<typeof StatusReportSchema>;
export type Build = z.infer<typeof BuildSchema>;
