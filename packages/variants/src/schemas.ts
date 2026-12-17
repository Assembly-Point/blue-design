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
