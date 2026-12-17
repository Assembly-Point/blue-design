import { describe, expect, it } from 'vitest';
import { b64uToBytes, bytesToB64u, encryptPayload, type LocalKey } from './encrypt';

/* RFC 8291 section 5 test vector: the sender key and salt are fixed, so the output must match byte for byte. */
const PLAINTEXT = 'When I grow up, I want to be a watermelon';
const AUTH = 'BTBZMqHH6r4Tts7J_aSIgg';
const UA_PUBLIC =
  'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4';
const AS_PRIVATE = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
const AS_PUBLIC =
  'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8';
const SALT = 'DGv6ra1nlYgDCS1FRnbzlw';
const EXPECTED_BODY =
  'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN';

async function asLocalKey(): Promise<LocalKey> {
  const pub = b64uToBytes(AS_PUBLIC);
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    {
      kty: 'EC',
      crv: 'P-256',
      d: AS_PRIVATE,
      x: bytesToB64u(pub.slice(1, 33)),
      y: bytesToB64u(pub.slice(33, 65)),
      ext: true,
    },
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits'],
  );
  return { privateKey, publicRaw: pub };
}

describe('encryptPayload (RFC 8291 section 5)', () => {
  it('reproduces the published aes128gcm body exactly', async () => {
    const body = await encryptPayload(
      new TextEncoder().encode(PLAINTEXT),
      { p256dh: UA_PUBLIC, auth: AUTH },
      { salt: b64uToBytes(SALT), local: await asLocalKey() },
    );
    expect(bytesToB64u(body)).toBe(EXPECTED_BODY);
  });

  it('uses a fresh salt and key pair when none are given', async () => {
    const keys = { p256dh: UA_PUBLIC, auth: AUTH };
    const data = new TextEncoder().encode(PLAINTEXT);
    const a = await encryptPayload(data, keys);
    const b = await encryptPayload(data, keys);
    expect(bytesToB64u(a)).not.toBe(bytesToB64u(b));
    expect(a.length).toBe(b.length);
    expect(a.length).toBe(86 + data.length + 1 + 16);
  });
});
