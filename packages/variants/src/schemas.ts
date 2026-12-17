/**
 * schemas.ts: Zod schemas for the verdicts and decisions saved on the Vetos page
 *
 * Context: the Vetos page lets Alex mark each design option as keep, veto or maybe, and answer
 * 22 cross-cutting yes or no questions. Those marks are saved to the server, so the request
 * shape must be checked there. This file is the single definition of that shape, so the
 * client and the server cannot disagree about it.
 * What it defines: the verdict enums (variant verdicts, cross verdicts, and their union), one
 * Decision record (id, kind, verdict or null, comment, updatedAt), and the request and response
 * bodies for saving and loading a batch of decisions (at most 500 per save).
 * Gotcha: verdict may be null, which means "cleared" (decide() sets null when a verdict is
 * pressed twice), so a cleared mark is a valid value, not a missing one.
 */
import { z } from 'zod';

export const VariantVerdictSchema = z.enum(['keep', 'veto', 'maybe']);
export const CrossVerdictSchema = z.enum(['yes', 'no']);
export const VerdictSchema = z.union([VariantVerdictSchema, CrossVerdictSchema]);
export type Verdict = z.infer<typeof VerdictSchema>;

/** One decision. `id` is `component/variantId` for variants and `cross/NN` for the 22 questions. */
export const DecisionSchema = z.object({
  id: z.string().min(1).max(160),
  kind: z.enum(['variant', 'cross']),
  verdict: VerdictSchema.nullable(),
  comment: z.string().max(4000).default(''),
  updatedAt: z.number().int().nonnegative(),
});
export type Decision = z.infer<typeof DecisionSchema>;

export const PostVetosSchema = z.object({ decisions: z.array(DecisionSchema).min(1).max(500) });
export type PostVetos = z.infer<typeof PostVetosSchema>;

export const VetosResponseSchema = z.object({ decisions: z.array(DecisionSchema) });
export type VetosResponse = z.infer<typeof VetosResponseSchema>;
