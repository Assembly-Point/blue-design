/**
 * common.ts: a tiny helper that describes a JSON response for the OpenAPI routes
 * Each route declares what it answers, and this helper keeps that declaration short for JSON bodies.
 * json(schema) returns the content block that the route definition expects, with the application/json type and the schema attached.
 * Routes call it for responses such as 200 and 404, so the OpenAPI document and the Scalar docs stay correct.
 * It is used by the plain item and push routes, while the system routes have their own copy in system/helpers.ts.
 * Keep it free of logic: it only shapes the declaration.
 */

import type { z } from '@hono/zod-openapi';

export const json = <S extends z.ZodType>(schema: S) => ({
  content: { 'application/json': { schema } },
});
