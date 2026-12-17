/**
 * env.ts: the extra settings the account, sign-in and status routes need
 * SystemEnv extends the base Env with the optional values for Google sign-in, sessions and the status page.
 * GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET enable sign-in, and SESSION_SECRET signs cookies.
 * MIN_SESSION_SECRET sets the shortest secret accepted (32 characters), so a weak value is refused.
 * ALLOWED_EMAILS limits who may sign in, and when it is empty any verified Google account can.
 * Every optional value fails closed: if it is missing, the feature answers "not configured" rather than opening a hole.
 * Set these in the Worker secrets or in .dev.vars for local work, never in the repository.
 */

import type { Env } from '../../env';

/** Bindings and settings the system routes read. All optional extras fail closed when missing. */
export interface SystemEnv extends Env {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** At least 32 characters; signs session and state cookies. */
  SESSION_SECRET?: string;
  /** Base64 encoded 32 bytes; encrypts the Google refresh tokens kept in the session rows (AES-GCM). */
  SESSION_ENC_KEY?: string;
  /** Comma separated emails allowed to sign in. Empty or unset: any verified Google account. */
  ALLOWED_EMAILS?: string;
  /** Comma separated emails allowed to change roadmap statuses. Falls back to ALLOWED_EMAILS. */
  ADMIN_EMAILS?: string;
  /** `owner/name` of the GitHub repository whose Actions runs /build reports. */
  GITHUB_REPO?: string;
  /** Optional read-only token to lift the GitHub API rate limit. */
  GITHUB_TOKEN?: string;
  BUILD_VERSION?: string;
  BUILD_TIME?: string;
  BUILD_COMMIT?: string;
  /** JSON array of extra services to probe, see StatusServiceConfigSchema. */
  STATUS_SERVICES?: string;
}

export const MIN_SESSION_SECRET = 32;
