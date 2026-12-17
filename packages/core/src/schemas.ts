import { z } from 'zod';

// Shared by the Worker (validation, OpenAPI) and the apps (types, sync engine).
export const ItemSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  done: z.boolean(),
  rev: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});
export type Item = z.infer<typeof ItemSchema>;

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
