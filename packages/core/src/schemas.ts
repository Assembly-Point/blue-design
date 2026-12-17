import { z } from 'zod';

/**
 * schemas.ts: the single source of truth for the data shapes shared by the Worker and the apps
 *
 * Context: the Worker validates every request against these Zod schemas and publishes them as
 * OpenAPI (Scalar at /design/api/docs). The apps import the same schemas for their TypeScript
 * types and to validate what comes back, so a field name or limit is changed in exactly one place.
 * What it defines: Item (the stored row), CreateItem and UpdateItem (the request bodies, the
 * update must change at least one field), Health (the /health answer, which reports the D1 and
 * KV bindings) and ErrorSchema (the { error } body of every failed request).
 * Each schema has a matching `type` export, inferred from it, so types never drift from validation.
 * Gotcha: rev and updatedAt are server bookkeeping; clients send them back but never invent them.
 */
export const ItemSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  done: z.boolean(),
  rev: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});
export type Item = z.infer<typeof ItemSchema>;
export const ItemListSchema = z.array(ItemSchema);

export const CreateItemSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  title: z.string().min(1).max(200),
  done: z.boolean().default(false),
});
export type CreateItem = z.infer<typeof CreateItemSchema>;

export const UpdateItemSchema = z
  .object({ title: z.string().min(1).max(200), done: z.boolean() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });
export type UpdateItem = z.infer<typeof UpdateItemSchema>;

export const HealthSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  time: z.number(),
  db: z.boolean(),
  kv: z.boolean(),
});
export type Health = z.infer<typeof HealthSchema>;

export const ErrorSchema = z.object({ error: z.string() });
