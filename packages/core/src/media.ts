/**
 * media.ts: open a microphone or a camera without ever hanging, and list the devices.
 *
 * Problem: on Windows, opening a device that another app or tab already holds can leave the
 * getUserMedia promise pending forever, which froze previews. Browsers also hide device names until permission is given.
 * What it does: openStream() rejects after a timeout and releases a stream that opens late; listDevices() returns
 * the inputs of one kind, opening (and at once releasing) a stream first when the names are hidden.
 * Reused from the Chess project's camera setup. No React, no storage: safe in any package.
 */

export type MediaKind = 'audioinput' | 'videoinput';

export interface MediaDevice {
  deviceId: string;
  label: string;
}

export function openStream(constraints: MediaStreamConstraints, ms = 6000): Promise<MediaStream> {
  const open = navigator.mediaDevices.getUserMedia(constraints);
  return new Promise<MediaStream>((resolve, reject) => {
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      reject(new Error('The device did not answer in time: another app or tab may be using it.'));
    }, ms);
    open.then(
      (s) => {
        clearTimeout(timer);
        if (late) for (const t of s.getTracks()) t.stop();
        else resolve(s);
      },
      (e) => {
        clearTimeout(timer);
        if (!late) reject(e);
      },
    );
  });
}

export const mediaSupported = (): boolean =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** The inputs of one kind. Labels are empty until permission is granted, so `named` says whether they are real. */
export async function listDevices(kind: MediaKind): Promise<MediaDevice[]> {
  const md = navigator.mediaDevices;
  if (!md?.enumerateDevices) return [];
  const read = async () => (await md.enumerateDevices()).filter((d) => d.kind === kind);
  let found = await read();
  // Only open a stream when names are hidden: re-opening a busy device is what used to hang the scan.
  if (found.some((d) => !d.label)) {
    try {
      const s = await openStream(kind === 'audioinput' ? { audio: true } : { video: true }, 4000);
      for (const t of s.getTracks()) t.stop();
    } catch {
      /* denied, busy or timed out: the names stay empty */
    }
    const again = await read();
    if (again.length) found = again;
  }
  return found.map((d, i) => ({ deviceId: d.deviceId, label: d.label || `#${i + 1}` }));
}
