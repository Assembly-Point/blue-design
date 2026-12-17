/// <reference types="node" />
// Test doubles: a D1 and KV backed by node:sqlite and a Map. Only used by *.test.ts files.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { SystemEnv } from './env';

interface SqliteStmt {
  all(...p: unknown[]): Record<string, unknown>[];
  run(...p: unknown[]): { changes: number | bigint };
}
interface SqliteDb {
  exec(sql: string): void;
  prepare(sql: string): SqliteStmt;
}

class Stmt {
  params: unknown[] = [];
  constructor(
    private db: SqliteDb,
    readonly sql: string,
  ) {}
  bind(...p: unknown[]) {
    const s = new Stmt(this.db, this.sql);
    s.params = p;
    return s;
  }
  async all() {
    return { results: this.db.prepare(this.sql).all(...this.params), success: true, meta: {} };
  }
  async first() {
    return this.db.prepare(this.sql).all(...this.params)[0] ?? null;
  }
  async run() {
    const r = this.db.prepare(this.sql).run(...this.params);
    return { success: true, meta: { changes: Number(r.changes) }, results: [] };
  }
}

export async function fakeEnv(extra: Partial<SystemEnv> = {}): Promise<SystemEnv> {
  const mod = 'node:sqlite';
  const { DatabaseSync } = (await import(mod)) as { DatabaseSync: new (p: string) => SqliteDb };
  const db = new DatabaseSync(':memory:');
  db.exec(
    readFileSync(
      fileURLToPath(new URL('../../../migrations/0010_system_routes.sql', import.meta.url).href),
      'utf8',
    ),
  );
  const DB = {
    prepare: (sql: string) => new Stmt(db, sql),
    batch: async (stmts: Stmt[]) => {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
  const kv = new Map<string, string>();
  const CACHE = {
    get: async (k: string, type?: string) => {
      const v = kv.get(k);
      if (v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    put: async (k: string, v: string) => void kv.set(k, v),
  };
  return {
    DB: DB as unknown as D1Database,
    CACHE: CACHE as unknown as KVNamespace,
    ASSETS: {} as Fetcher,
    SESSION_SECRET: 'x'.repeat(40),
    GOOGLE_CLIENT_ID: 'client-id',
    GOOGLE_CLIENT_SECRET: 'client-secret',
    ...extra,
  };
}
