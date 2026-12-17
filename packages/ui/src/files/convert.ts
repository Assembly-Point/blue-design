/**
 * convert.ts: a small registry of file converters (for example image to WebP, text to CSV rows).
 *
 * Where it lives: packages/ui/src/files, next to accept.ts. Upload flows use it to turn a
 * file into the format an app needs before it is stored or sent.
 *
 * What it gives you: registerConverter(c) adds a converter and returns a function that
 * removes it. findConverter(file, to) finds one for a target type, ruleFor() picks the
 * matching rule (quality, max size), and convertFile(file, rule) runs it and returns a new
 * File. csvToRows() parses CSV text into records.
 *
 * Worth knowing: built-in converters run on the device (canvas, text parsing), so nothing is
 * uploaded. A converter marked local: false calls a server, and convertFile skips those
 * unless you pass localOnly = false. Keep private files on the device.
 */
import { type Accept, extOf, matchesAccept } from './accept';

/**
 * A converter turns one file type into another. Built-ins run on the device (canvas, text
 * parsing): nothing is uploaded. Register a converter with `local: false` only for ones that
 * call a server; ingest skips those unless `localOnly` is set to false.
 */
export interface Converter {
  id: string;
  from: Accept;
  /** Output MIME type. */
  to: string;
  /** Extension of the output, with the dot. */
  ext: string;
  local?: boolean;
  convert(file: File, opts: ConvertOptions): Promise<Blob>;
}

export interface ConvertOptions {
  /** 0 to 1, for lossy image formats. */
  quality?: number;
  /** Longest side in pixels for images; larger images are scaled down. */
  maxSize?: number;
}

/** Convert files matching `from` to `to`. The first matching rule wins. */
export interface ConvertRule extends ConvertOptions {
  from: Accept;
  to: string;
}

const registry: Converter[] = [];

export function registerConverter(c: Converter): () => void {
  registry.push(c);
  return () => {
    const i = registry.indexOf(c);
    if (i >= 0) registry.splice(i, 1);
  };
}

export function findConverter(file: File, to: string, localOnly = true): Converter | undefined {
  return registry.find(
    (c) => c.to === to && matchesAccept(file, c.from) && (!localOnly || c.local !== false),
  );
}

export function ruleFor(file: File, rules?: readonly ConvertRule[]): ConvertRule | undefined {
  return rules?.find((r) => matchesAccept(file, r.from) && file.type !== r.to);
}

/** Convert one file; throws when no converter fits. The name keeps its stem with the new extension. */
export async function convertFile(file: File, rule: ConvertRule, localOnly = true): Promise<File> {
  const c = findConverter(file, rule.to, localOnly);
  if (!c) throw new Error(`No converter from ${file.type || extOf(file.name)} to ${rule.to}`);
  const blob = await c.convert(file, rule);
  const stem = file.name.replace(/\.[^.]+$/, '');
  return new File([blob], stem + c.ext, { type: c.to, lastModified: file.lastModified });
}

function imageConverter(to: string, ext: string): Converter {
  return {
    id: `image-to-${ext.slice(1)}`,
    from: 'image/*',
    to,
    ext,
    async convert(file, { quality = 0.92, maxSize }) {
      const bmp = await createImageBitmap(file);
      const scale = maxSize ? Math.min(1, maxSize / Math.max(bmp.width, bmp.height)) : 1;
      const w = Math.max(1, Math.round(bmp.width * scale));
      const h = Math.max(1, Math.round(bmp.height * scale));
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      if (to === 'image/jpeg') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(bmp, 0, 0, w, h);
      bmp.close();
      return canvas.convertToBlob({ type: to, quality });
    },
  };
}

/** Minimal CSV (quotes, commas, newlines) to an array of row objects keyed by the header. */
export function csvToRows(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head = [], ...body] = rows.filter((r) => r.some((c) => c !== ''));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

registerConverter(imageConverter('image/webp', '.webp'));
registerConverter(imageConverter('image/png', '.png'));
registerConverter(imageConverter('image/jpeg', '.jpg'));
registerConverter({
  id: 'csv-to-json',
  from: ['.csv', 'text/csv'],
  to: 'application/json',
  ext: '.json',
  async convert(file) {
    return new Blob([JSON.stringify(csvToRows(await file.text()), null, 2)], {
      type: 'application/json',
    });
  },
});
