/**
 * encrypt.ts: encrypts a Web Push message body (RFC 8291, aes128gcm, RFC 8188 record framing)
 * A push service only relays bytes, so the payload is encrypted for one browser using its P-256 key (p256dh)
 * and its auth secret. The server makes a one-time ECDH key pair, derives a content key and nonce with HKDF,
 * and writes the header (salt, record size, server public key) in front of the AES-GCM ciphertext.
 * Everything runs on WebCrypto, so it works in the Worker runtime and in Node tests.
 * The optional salt and local key exist so the RFC 8291 section 5 test vector can be reproduced exactly.
 */

const RECORD_SIZE = 4096;
const enc = new TextEncoder();
type EcdhKeyDeriveParams = Parameters<SubtleCrypto['deriveBits']>[0];

/** Decodes a base64url string (with or without padding) into bytes. */
export function b64uToBytes(s: string): Uint8Array {
  const std = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(std + '='.repeat((4 - (std.length % 4)) % 4));
  return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
}

/** Encodes bytes as unpadded base64url. */
export function bytesToB64u(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number) {
  const key = await crypto.subtle.importKey('raw', ikm as BufferSource, 'HKDF', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: info as BufferSource },
    key,
    length * 8,
  );
  return new Uint8Array(bits);
}

/** A browser subscription's keys, as the Worker stores them. */
export interface PushKeys {
  p256dh: string;
  auth: string;
}

/** Ephemeral server key pair: the raw public point (65 bytes) and the private CryptoKey. */
export interface LocalKey {
  privateKey: CryptoKey;
  publicRaw: Uint8Array;
}

/**
 * Returns the encrypted body for one push message (a single record, so the padding delimiter is 0x02).
 * Without options, a fresh key pair and a random salt are used.
 */
export async function encryptPayload(
  plaintext: Uint8Array,
  keys: PushKeys,
  options: { salt?: Uint8Array; local?: LocalKey } = {},
): Promise<Uint8Array> {
  const uaPublic = b64uToBytes(keys.p256dh);
  const authSecret = b64uToBytes(keys.auth);
  const ecdh = { name: 'ECDH', namedCurve: 'P-256' } as const;

  let local = options.local;
  if (!local) {
    const pair = (await crypto.subtle.generateKey(ecdh, true, ['deriveBits'])) as CryptoKeyPair;
    local = {
      privateKey: pair.privateKey,
      publicRaw: new Uint8Array(
        (await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer,
      ),
    };
  }

  const uaKey = await crypto.subtle.importKey('raw', uaPublic as BufferSource, ecdh, false, []);
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: uaKey } as unknown as EcdhKeyDeriveParams,
      local.privateKey,
      256,
    ),
  );

  const keyInfo = concat(enc.encode('WebPush: info\0'), uaPublic, local.publicRaw);
  const ikm = await hkdf(authSecret, ecdhSecret, keyInfo, 32);

  const salt = options.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey('raw', cek as BufferSource, 'AES-GCM', false, [
    'encrypt',
  ]);
  const padded = concat(plaintext, new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce as BufferSource },
      aesKey,
      padded as BufferSource,
    ),
  );

  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, RECORD_SIZE);
  return concat(salt, rs, new Uint8Array([local.publicRaw.length]), local.publicRaw, ciphertext);
}
