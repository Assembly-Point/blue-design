/**
 * validate.ts: one helper that checks untrusted data against a shared Zod schema
 *
 * Context: anything that comes from outside the code (a fetched body, a form, a value read back
 * from localStorage) is untrusted until proven otherwise. The apps and the Worker must reject a
 * bad payload the same way, so both sides use this one helper with the schemas in schemas.ts.
 * What it does: returns the parsed, typed data when it is valid. When it is not, it throws an
 * ApiError with status 422 that names the first failing field (or "body" for a whole-body error),
 * which the API layer turns into a clear message for the user.
 * Gotcha: it only reports the first issue, so fix that one and expect the next to show up.
 */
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
