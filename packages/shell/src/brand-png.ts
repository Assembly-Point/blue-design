/**
 * brand-png.ts: renders a brand mark (an SVG file) to a PNG in the browser.
 *
 * Where it lives: packages/shell, used by BrandPage. Moved here from apps/site so every app's
 * brand page can offer the PNG, not only the wiki.
 * Problem: people need the mark as a PNG for slides and chat apps, which do not take SVG, and
 * shipping fixed PNG sizes means picking sizes for them. Drawing it on demand gives any size.
 * What it does: loads the SVG as an image, draws it on a square canvas and encodes it as PNG.
 * Gotcha: the canvas is painted by the browser, so the mark keeps its own colours and stays
 * transparent outside its shape; a failed decode rejects instead of saving an empty file.
 */
export const BRAND_PNG_SIZE = 1024;

/** Renders the SVG at `svgUrl` to a square PNG blob of `size` pixels. */
export async function renderSvgToPng(svgUrl: string, size = BRAND_PNG_SIZE): Promise<Blob> {
  const response = await fetch(svgUrl);
  if (!response.ok) throw new Error(`svg ${response.status}`);
  // A blob URL rather than the original URL: the canvas then stays untainted even when the SVG
  // came from another origin, so toBlob is allowed.
  const svgObjectUrl = URL.createObjectURL(
    new Blob([await response.text()], { type: 'image/svg+xml' }),
  );
  try {
    const image = new Image(size, size);
    image.src = svgObjectUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no 2d context');
    context.drawImage(image, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('png encode failed'))),
        'image/png',
      ),
    );
  } finally {
    URL.revokeObjectURL(svgObjectUrl);
  }
}
