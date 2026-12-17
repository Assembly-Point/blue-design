import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  // Bumped on every server-side change; clients use it to tell stale data from fresh.
  rev: integer('rev').notNull().default(1),
  updatedAt: integer('updated_at').notNull(),
});
