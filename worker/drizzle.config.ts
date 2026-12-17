/**
 * drizzle.config.ts: tells drizzle-kit where the database schema lives and where migrations go
 * Drizzle is the tool that turns the TypeScript schema into SQL migrations for the D1 database.
 * This config points it at the SQLite dialect (D1 is SQLite), the schema file in worker/src/db/schema.ts, and the output folder worker/migrations.
 * You do not run this file directly: npx drizzle-kit generate reads it, writes the SQL, and wrangler applies that SQL.
 * Change the schema in schema.ts, never the SQL by hand, so the migrations stay in step with the code.
 * The paths are relative to the repository root, where the commands are run from.
 */

import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  schema: './worker/src/db/schema.ts',
  out: './worker/migrations',
});
