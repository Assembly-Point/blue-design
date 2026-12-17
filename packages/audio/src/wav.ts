/**
 * wav.ts: encodes raw samples as a WAV file
 * Sometimes the package has numbers (samples generated in code) and needs a real audio file the browser can play.
 * encodeWav writes a standard 16-bit mono PCM WAV header and the samples after it, from values between -1 and 1.
 * wavDataUrl wraps the bytes in a data URL, so the result can be used directly as an audio source.
 * Apps and tests use this to make real samples without shipping any asset file.
 * It is a pure function over bytes, so it runs in Node and in the browser alike.
 */

export function encodeWav(samples: ArrayLike<number>, sampleRate: number): Uint8Array {
  const n = samples.length;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i] ?? 0));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}

export function wavDataUrl(samples: ArrayLike<number>, sampleRate: number): string {
  const bytes = encodeWav(samples, sampleRate);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `data:audio/wav;base64,${btoa(bin)}`;
}
