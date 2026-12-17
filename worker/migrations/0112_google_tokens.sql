-- Google refresh and access tokens, stored AES-GCM encrypted (key: SESSION_ENC_KEY, never in the database).
-- NULL means no Google grant is held for this session (for example sign-in without a refresh token).
ALTER TABLE system_sessions ADD COLUMN refresh_token_enc TEXT;
ALTER TABLE system_sessions ADD COLUMN access_token_enc TEXT;
ALTER TABLE system_sessions ADD COLUMN access_expires_at INTEGER;
