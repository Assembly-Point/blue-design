/**
 * BrandPage.tsx: the /about/brand page every app can drop in: logo, colours, typefaces, downloads.
 *
 * Context: ported from Chess (brand/index.html, brandPage.ts, brandDownload.ts), whose brand page
 * shows the knight on night and on light, the logotype, the colours, the typefaces and the files.
 * Until now Blue Design had this only inside the wiki (apps/site), so no other app could reuse it.
 * What it implements: BrandPage takes one BrandKit (name, mark file, colours, fonts, extra files)
 * and lays out four sections: the mark and the name-plus-mark lockup on a dark and on a light
 * stage, colour swatches with a copy button for each hex value, a sample of each typeface, and
 * downloads (the SVG, a 1024 px PNG drawn in the browser, and whatever files the app adds).
 * Gotcha: the stages use fixed dark and light colours on purpose, not the theme tokens, because
 * the point is to show how the mark looks on each background whatever mode the reader uses.
 */
import { downloadBlob } from '@blue-design/systems';
import { Button, useCopy } from '@blue-design/ui';
import { Check, Copy, Download } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { renderSvgToPng } from './brand-png';
import { useT } from './catalog';
import './shell.css';
import './brand.css';

export interface BrandColor {
  /** Shown under the swatch, for example "Accent" or "Night". The app passes it translated. */
  name: string;
  /** #rrggbb */
  hex: string;
}

export interface BrandFont {
  /** CSS font-family value, for example '"Chakra Petch", system-ui, sans-serif'. */
  family: string;
  /** Display name, for example "Lexend". */
  name: string;
  /** What it is for, translated by the app: "Interface and logotype", "Code". */
  role: string;
}

export interface BrandFile {
  label: string;
  href: string;
  /** Saved file name; leave out to keep the server's name. */
  fileName?: string;
}

export interface BrandKit {
  name: string;
  /** URL of the mark as SVG. It is drawn as an image and offered for download. */
  markUrl: string;
  /** Lower-case, dash-separated: used to name downloaded files ("chess-xp-mark.png"). */
  fileSlug: string;
  /** Colour of the name in the lockup on each stage. */
  wordmark?: { family?: string; onDark?: string; onLight?: string };
  colors: BrandColor[];
  fonts?: BrandFont[];
  /** Extra files: app icons, the logotype, a press kit. */
  files?: BrandFile[];
}

/* Stage colours live in brand.css (.aps-brand-stage-dark and -light): fixed, the same in every theme. */

export function BrandPage({ kit, intro }: { kit: BrandKit; intro?: ReactNode }) {
  const t = useT();
  return (
    <div className="aps" style={{ display: 'grid', gap: 32 }}>
      {intro}
      <section aria-labelledby="brand-logo" style={{ display: 'grid', gap: 12 }}>
        <h2 id="brand-logo" className="aps-h">
          {t('Shell.Brand.Logo.Title')}
        </h2>
        <div className="aps-brand-grid">
          {(['dark', 'light'] as const).map((stage) => (
            <figure key={`lockup-${stage}`} className="aps-brand-tile aps-brand-wide">
              <div className={`aps-brand-stage aps-brand-stage-${stage}`}>
                <img src={kit.markUrl} alt="" width={56} height={56} />
                <span
                  className="aps-brand-wordmark"
                  style={{
                    fontFamily: kit.wordmark?.family,
                    // Unset: the stage's own ink from brand.css.
                    color: stage === 'dark' ? kit.wordmark?.onDark : kit.wordmark?.onLight,
                  }}
                >
                  {kit.name}
                </span>
              </div>
              <figcaption className="aps-mute">
                {stage === 'dark' ? t('Shell.Brand.OnDark.Label') : t('Shell.Brand.OnLight.Label')}
              </figcaption>
            </figure>
          ))}
          {(['dark', 'light'] as const).map((stage) => (
            <figure key={`mark-${stage}`} className="aps-brand-tile">
              <div className={`aps-brand-stage aps-brand-stage-${stage}`}>
                <img
                  src={kit.markUrl}
                  alt={t('Shell.Brand.Mark.Alt', { name: kit.name })}
                  width={112}
                  height={112}
                />
              </div>
              <figcaption className="aps-mute">
                {stage === 'dark' ? t('Shell.Brand.OnDark.Label') : t('Shell.Brand.OnLight.Label')}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="brand-colors" style={{ display: 'grid', gap: 12 }}>
        <h2 id="brand-colors" className="aps-h">
          {t('Shell.Brand.Colors.Title')}
        </h2>
        <ul
          className="aps-brand-grid aps-brand-grid-small"
          style={{ listStyle: 'none', margin: 0, padding: 0 }}
        >
          {kit.colors.map((color) => (
            <Swatch key={color.hex + color.name} color={color} />
          ))}
        </ul>
      </section>

      {kit.fonts && kit.fonts.length > 0 && (
        <section aria-labelledby="brand-type" style={{ display: 'grid', gap: 12 }}>
          <h2 id="brand-type" className="aps-h">
            {t('Shell.Brand.Type.Title')}
          </h2>
          <div className="aps-brand-grid">
            {kit.fonts.map((font) => (
              <figure key={font.name} className="aps-brand-tile">
                <div className="aps-brand-type" style={{ fontFamily: font.family }}>
                  Aa
                </div>
                <figcaption>
                  <strong>{font.name}</strong>
                  <span className="aps-mute"> · {font.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <Downloads kit={kit} />
    </div>
  );
}

/** One colour: the swatch, its name, its hex value and a copy button that confirms with a tick. */
function Swatch({ color }: { color: BrandColor }) {
  const t = useT();
  const { copy, state } = useCopy();
  return (
    <li className="aps-brand-tile">
      <div className="aps-brand-swatch" style={{ background: color.hex }} />
      <div className="aps-brand-swatch-row">
        <span>
          <strong>{color.name}</strong>
          <code className="aps-mute"> {color.hex.toUpperCase()}</code>
        </span>
        <Button
          variant="ghost"
          icon={
            state === 'copied' ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />
          }
          aria-label={t('Shell.Brand.Copy.Label', { name: color.name, hex: color.hex })}
          onClick={() => void copy(color.hex.toUpperCase())}
        />
      </div>
    </li>
  );
}

/** The SVG and PNG of the mark, then the app's own files. */
function Downloads({ kit }: { kit: BrandKit }) {
  const t = useT();
  const [pngState, setPngState] = useState<'idle' | 'working' | 'failed'>('idle');
  const savePng = async () => {
    setPngState('working');
    try {
      downloadBlob(await renderSvgToPng(kit.markUrl), `${kit.fileSlug}-mark.png`);
      setPngState('idle');
    } catch {
      setPngState('failed');
    }
  };
  return (
    <section aria-labelledby="brand-files" style={{ display: 'grid', gap: 12 }}>
      <h2 id="brand-files" className="aps-h">
        {t('Shell.Brand.Files.Title')}
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <a className="aps-brand-file" href={kit.markUrl} download={`${kit.fileSlug}-mark.svg`}>
          <Download size={14} aria-hidden />
          {t('Shell.Brand.Download.Svg')}
        </a>
        {/* A plain button in the link style, so the PNG sits in the row as one more file. */}
        <button
          type="button"
          className="aps-brand-file"
          disabled={pngState === 'working'}
          aria-busy={pngState === 'working'}
          onClick={() => void savePng()}
        >
          <Download size={14} aria-hidden />
          {t('Shell.Brand.Download.Png')}
        </button>
        {kit.files?.map((file) => (
          <a
            key={file.href}
            className="aps-brand-file"
            href={file.href}
            download={file.fileName ?? true}
          >
            <Download size={14} aria-hidden />
            {file.label}
          </a>
        ))}
      </div>
      {pngState === 'failed' && (
        <p role="alert" className="aps-brand-error">
          {t('Shell.Brand.Download.PngError')}
        </p>
      )}
    </section>
  );
}
