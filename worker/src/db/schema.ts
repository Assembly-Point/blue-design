/**
 * schema.ts: the database tables, written in TypeScript with Drizzle
 * This is the single source of truth for the database shape: the table names, columns, types and defaults.
 * The items table is the example table every app copies: an id, a title, a done flag, a revision counter and an update time.
 * The rev column goes up on every server change, so a client can tell stale data from fresh data without comparing the whole row.
 * drizzle.config.ts reads this file to generate the SQL migrations, so a change here must be followed by a migration.
 * Keep column names in snake case in the database, and use the camelCase keys in code, as the existing columns do.
 */

import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  // Bumped on every server-side change; clients use it to tell stale data from fresh.
  rev: integer('rev').notNull().default(1),
  updatedAt: integer('updated_at').notNull(),
});
