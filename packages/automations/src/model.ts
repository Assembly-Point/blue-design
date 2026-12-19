/**
 * model.ts: the shape of an automation rule, checked with Zod before anything is stored or run.
 *
 * A rule is { id, name, enabled, trigger, action }. Triggers: a schedule (every N minutes, or once a
 * day at HH:MM) or a data change (a storage key, or a key prefix, written in this tab or another).
 * Actions: run a palette command by its registered id, or send a notification. There is no shell and
 * no free-form code: a command action can only name an id that the command registry already holds.
 */
import { z } from 'zod';

export const ScheduleTrigger = z.discriminatedUnion('mode', [
  z.object({
    kind: z.literal('schedule'),
    mode: z.literal('interval'),
    minutes: z.number().int().min(1).max(1440),
  }),
  z.object({
    kind: z.literal('schedule'),
    mode: z.literal('daily'),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:MM'),
  }),
]);

export const DataTrigger = z.object({
  kind: z.literal('data'),
  key: z.string().min(1).max(200),
  prefix: z.boolean().default(false),
});

export const TriggerSchema = z.discriminatedUnion('kind', [ScheduleTrigger, DataTrigger]);

export const CommandAction = z.object({
  kind: z.literal('command'),
  commandId: z
    .string()
    .regex(/^[a-z0-9][a-z0-9._-]*$/)
    .min(1)
    .max(120),
});

export const NotifyAction = z.object({
  kind: z.literal('notify'),
  level: z.enum(['info', 'success', 'warning', 'error']).default('info'),
  title: z.string().min(1).max(120),
  body: z.string().max(400).optional(),
});

export const ActionSchema = z.discriminatedUnion('kind', [CommandAction, NotifyAction]);

export const RuleSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(80),
  enabled: z.boolean(),
  trigger: TriggerSchema,
  action: ActionSchema,
});

export const RulesSchema = z.array(RuleSchema).max(100);

export const LastRunsSchema = z.record(z.string(), z.number());

export const LogEntrySchema = z.object({
  id: z.string(),
  ruleId: z.string(),
  ruleName: z.string(),
  at: z.number(),
  trigger: z.enum(['schedule', 'data', 'test']),
  ok: z.boolean(),
  message: z.string(),
});

export type Trigger = z.infer<typeof TriggerSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Rule = z.infer<typeof RuleSchema>;
export type LogEntry = z.infer<typeof LogEntrySchema>;

/** Most entries the run log keeps; older ones drop off the end. */
export const LOG_LIMIT = 200;

/** Validate unknown input as a rule, returning the parsed rule or the first problem found. */
export function parseRule(input: unknown): { ok: true; rule: Rule } | { ok: false; error: string } {
  const r = RuleSchema.safeParse(input);
  if (r.success) return { ok: true, rule: r.data };
  return { ok: false, error: r.error.issues[0]?.message ?? 'invalid' };
}
