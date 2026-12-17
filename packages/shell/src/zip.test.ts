import { describe, expect, it } from 'vitest';
import { crc32, zipStore } from './zip';

/** Minimal reader: finds the end record, walks the central directory, returns name to bytes. */
function readZip(buf: Uint8Array): Map<string, string> {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  expect(eocd).toBeGreaterThanOrEqual(0);
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out = new Map<string, string>();
  for (let n = 0; n < count; n++) {
    expect(v.getUint32(p, true)).toBe(0x02014b50);
    const size = v.getUint32(p + 20, true);
    const crc = v.getUint32(p + 16, true);
    const nameLen = v.getUint16(p + 28, true);
    const localOff = v.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nameLen));
    const lNameLen = v.getUint16(localOff + 26, true);
    const start = localOff + 30 + lNameLen;
    const data = buf.subarray(start, start + size);
    expect(crc32(data)).toBe(crc);
    out.set(name, dec.decode(data));
    p += 46 + nameLen;
  }
  return out;
}

describe('zipStore', () => {
  it('lists every entry and returns each file unchanged', () => {
    const zip = zipStore([
      { name: 'data/profile.json', data: '{"name":"Alex"}' },
      { name: 'files/é.txt', data: 'café' },
      { name: 'empty.txt', data: new Uint8Array() },
    ]);
    const entries = readZip(zip);
    expect([...entries.keys()]).toEqual(['data/profile.json', 'files/é.txt', 'empty.txt']);
    expect(entries.get('data/profile.json')).toBe('{"name":"Alex"}');
    expect(entries.get('files/é.txt')).toBe('café');
    expect(entries.get('empty.txt')).toBe('');
  });

  it('writes an end record for an empty archive', () => {
    expect(readZip(zipStore([])).size).toBe(0);
  });

  it('computes the standard CRC32 check value', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
});
