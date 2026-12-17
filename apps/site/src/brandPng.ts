/**
 * brandPng.ts: renders the brand mark (the static SVG) to a PNG file in the browser.
 *
 * Where it lives: apps/site/src, used by the Brand section of About.tsx.
 * Problem: people need the mark as a PNG for slides and chat apps, which do not take SVG.
 * What it does: loads the SVG as an image, draws it on a square canvas and encodes it as PNG.
 * Gotcha: the canvas is painted by the browser, so the mark keeps its own colours and is
 * transparent outside the circle; a failed decode rejects instead of saving an empty file.
 */
export const BRAND_PNG_SIZE = 1024;

/** Renders the SVG at `svgUrl` to a square PNG blob of `size` pixels. */
export async function renderSvgToPng(svgUrl: string, size = BRAND_PNG_SIZE): Promise<Blob> {
  const response = await fetch(svgUrl);
  if (!response.ok) throw new Error(`svg ${response.status}`);
  const svgUrlObject = URL.createObjectURL(
    new Blob([await response.text()], { type: 'image/svg+xml' }),
  );
  try {
    const img = new Image(size, size);
    img.src = svgUrlObject;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    ctx.drawImage(img, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('png encode failed'))),
        'image/png',
      ),
    );
  } finally {
    URL.revokeObjectURL(svgUrlObject);
  }
}

/** Saves a blob as a file in the browser, through a temporary link. */
export function saveBlob(blob: Blob, filename: string) {
  const link = document.createElement('a');
  const href = URL.createObjectURL(blob);
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
