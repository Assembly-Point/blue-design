/**
 * vapid.ts: the VAPID header that proves to a push service that this server may send (RFC 8292)
 * Each push request carries a short ES256 JWT signed with the server's P-256 private key. The token names the
 * push service's origin (aud), expires within 24 hours, and carries a contact (sub, a mailto: or https: URL).
 * The public key is sent with it so the service can check the signature. WebCrypto signs in the raw r||s form
 * that JWT expects, so no conversion is needed.
 * Secrets: VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY (base64url, set with wrangler secret), VAPID_SUBJECT for the contact.
 */

import { b64uToBytes, bytesToB64u } from './encrypt';

export interface VapidConfig {
  /** Uncompressed P-256 public point, base64url (65 bytes starting with 0x04). */
  publicKey: string;
  /** The private scalar d, base64url (32 bytes). */
  privateKey: string;
  /** Contact URL, mailto: or https:. */
  subject: string;
}

const enc = new TextEncoder();
const TOKEN_TTL_SECONDS = 12 * 60 * 60;

/** Returns the Authorization header value for one push request to the given endpoint. */
export async function vapidAuthorization(
  endpoint: string,
  config: VapidConfig,
  now: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  const header = bytesToB64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = bytesToB64u(
    enc.encode(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: now + TOKEN_TTL_SECONDS,
        sub: config.subject,
      }),
    ),
  );
  const pub = b64uToBytes(config.publicKey);
  const key = await crypto.subtle.importKey(
    'jwk',
    {
      kty: 'EC',
      crv: 'P-256',
      d: config.privateKey,
      x: bytesToB64u(pub.slice(1, 33)),
      y: bytesToB64u(pub.slice(33, 65)),
      ext: true,
    },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      enc.encode(`${header}.${claims}`),
    ),
  );
  return `vapid t=${header}.${claims}.${bytesToB64u(signature)}, k=${config.publicKey}`;
}
