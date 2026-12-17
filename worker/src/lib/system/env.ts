import type { Env } from '../../env';

/** Bindings and settings the system routes read. All optional extras fail closed when missing. */
export interface SystemEnv extends Env {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** At least 32 characters; signs session and state cookies. */
  SESSION_SECRET?: string;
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
