import type { z } from 'zod';
import { ApiError } from './api';

/**
 * Validates untrusted data (a fetched body, a form, a stored value) against a shared Zod schema.
 * The same schemas in schemas.ts run in the Worker and in the apps, so a bad payload fails the
 * same way on both sides: an ApiError with status 422 naming the first failing field.
 */
export function validate<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue?.path.length ? issue.path.join('.') : 'body';
  throw new ApiError(422, `${field}: ${issue?.message ?? 'invalid'}`);
}
