-- System routes: Google accounts, server-side sessions, roadmap with votes, status history.
CREATE TABLE IF NOT EXISTS system_users (
  sub TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  picture TEXT,
  display_name TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS system_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_sub TEXT NOT NULL,
  device TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS system_sessions_user ON system_sessions (user_sub);
CREATE TABLE IF NOT EXISTS roadmap_items (
  id TEXT PRIMARY KEY NOT NULL,
  grp TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  src TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS roadmap_votes (
  item_id TEXT NOT NULL,
  voter TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (item_id, voter)
);
CREATE INDEX IF NOT EXISTS roadmap_votes_voter ON roadmap_votes (voter);
CREATE TABLE IF NOT EXISTS status_history (
  ts INTEGER NOT NULL,
  service TEXT NOT NULL,
  state TEXT NOT NULL,
  ms INTEGER,
  PRIMARY KEY (service, ts)
);
