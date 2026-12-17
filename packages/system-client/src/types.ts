// Types come from the Worker's Zod schemas, so client and server cannot drift apart.
import type { z } from '@hono/zod-openapi';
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
} from '../../../worker/src/lib/system/schemas';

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
