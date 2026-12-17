import type { z } from '@hono/zod-openapi';

export const json = <S extends z.ZodType>(schema: S) => ({
  content: { 'application/json': { schema } },
});
