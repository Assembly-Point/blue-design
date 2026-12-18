/**
 * LabelPreview.tsx: shows a label the way it will come out of the printer, at its real size.
 *
 * Context: before a label goes to paper, the person must see it at the size it will print, so a wrong
 * text or a label that is too small is caught on screen, not on the sticker sheet.
 * What it implements: the label is drawn in millimetres (width and height), so 50 x 30 mm is 50 x 30 mm
 * on screen as well. The lines print top to bottom and wrap, never crop. With no text it shows an empty
 * state and the Print button is off. The Print button always carries a printer icon.
 * Gotcha: this draws only the preview. It does not talk to a printer; the app passes onPrint.
 */
import { Printer } from 'lucide-react';
import { Btn, card, type Lang, tk } from '../kit';
import { usePrintT } from './messages';

export interface LabelPreviewProps {
  lang?: Lang;
  /** Printed width, in millimetres. */
  widthMm: number;
  /** Printed height, in millimetres. */
  heightMm: number;
  /** The text the label prints, top to bottom. Blank lines are kept as space. */
  lines: string[];
  /** True while the label is being sent to the printer: the button says so and stays off. */
  printing?: boolean;
  onPrint?: () => void;
}

export function LabelPreview({
  lang = 'fr',
  widthMm,
  heightMm,
  lines,
  printing = false,
  onPrint,
}: LabelPreviewProps) {
  const t = usePrintT(lang);
  const hasText = lines.some((line) => line.trim() !== '');
  return (
    <section
      aria-label={t('Print.Label.Preview')}
      style={{ ...card, display: 'grid', gap: 12, justifyItems: 'start' }}
    >
      {hasText ? (
        <figure
          data-testid="label-paper"
          style={{
            margin: 0,
            width: `${widthMm}mm`,
            height: `${heightMm}mm`,
            boxSizing: 'border-box',
            padding: '1mm 1.5mm',
            overflow: 'hidden',
            background: tk('panel'),
            color: tk('fg'),
            border: `1px dashed ${tk('line')}`,
            borderRadius: 'var(--ap-radius-sm)',
            fontFamily: 'var(--ap-font, inherit)',
            fontSize: '2.6mm',
            lineHeight: 1.2,
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-line',
          }}
        >
          {lines.join('\n')}
        </figure>
      ) : (
        <p role="status" style={{ margin: 0, color: tk('mute') }}>
          {t('Print.Label.Empty')}
        </p>
      )}
      <span style={{ color: tk('mute'), fontSize: 13 }}>
        {t('Print.Label.Size', { width: widthMm, height: heightMm })}
      </span>
      <Btn
        icon={<Printer size={16} aria-hidden="true" />}
        primary
        disabled={!hasText || printing || !onPrint}
        onClick={onPrint}
      >
        {printing ? t('Print.Label.Printing') : t('Print.Label.Print.Action')}
      </Btn>
    </section>
  );
}
