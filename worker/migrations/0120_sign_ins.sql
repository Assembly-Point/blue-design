-- Sign-in history: one row per successful Google sign-in, used for the history list and new-device alerts.
-- ip_hash is SHA-256 of the client IP plus a server secret, so no raw address is ever stored.
-- device_id is the value of the long-lived blue_design_device cookie; is_new_device is decided at insert time.
CREATE TABLE IF NOT EXISTS sign_in_events (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  at INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  user_agent TEXT,
  device_id TEXT NOT NULL,
  is_new_device INTEGER NOT NULL DEFAULT 0 CHECK (is_new_device IN (0, 1))
);
CREATE INDEX IF NOT EXISTS sign_in_events_user ON sign_in_events (user_id, at);
