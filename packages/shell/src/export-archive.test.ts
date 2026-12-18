import { describe, expect, it } from 'vitest';
import type { ExportFile } from './data-ops';
import { archiveExport } from './export-archive';

const file: ExportFile = {
  app: 'APDS',
  exportedAt: '2026-12-17T10:00:00.000Z',
  data: { profile: { name: 'Alex', scale: 110 }, apds: { ok: true } },
  registered: { local: ['apds:theme'] },
} as unknown as ExportFile;

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

describe('archiveExport', () => {
  it('writes one pretty JSON file per store', () => {
    const out = text(archiveExport(file));
    expect(out).toContain('data/profile.json');
    expect(out).toContain('data/apds.json');
    expect(out).toContain('{\n  "name": "Alex",\n  "scale": 110\n}');
  });

  it('writes the registered list as readable JSON', () => {
    expect(text(archiveExport(file))).toContain('registered.json');
    expect(text(archiveExport(file))).toContain('{\n  "local": [\n    "apds:theme"\n  ]\n}');
  });

  it('keeps original files byte for byte under files/', () => {
    const data = new TextEncoder().encode('original-photo-bytes');
    const out = archiveExport(file, [{ name: 'photo.jpg', data }]);
    const s = text(out);
    expect(s).toContain('files/photo.jpg');
    expect(s).toContain('original-photo-bytes');
  });
});
