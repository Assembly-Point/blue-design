/**
 * TemplatePicker.tsx: the popup that opens from the New page button and offers a starting page.
 *
 * Where it lives: apps/builder/src, opened by App.tsx when Toolbar asks for a new page.
 * Problem: starting a page used to wipe the canvas after a confirm box. A designer should choose
 * how to start (blank, or a full example page) in one place, and still be able to undo.
 * What it does: shows the TEMPLATES as cards with a live miniature (TemplateCards). Choosing one
 * builds that page and makes it the current page. Undo brings the previous page back, so no confirm.
 * Gotcha: the popup uses Dialog from @blue-design/ui, so it traps focus and closes on Escape. The
 * cards are only mounted while it is open, so the miniatures cost nothing when it is closed.
 */
import { Dialog } from '@blue-design/ui';
import { useT } from './catalog';
import { TemplateCards } from './TemplateCards';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function TemplatePicker({ open, onClose }: Props) {
  const t = useT();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Builder.Templates.Title')}
      className="ab-templates-dialog"
      wide
    >
      {open && <TemplateCards onPicked={onClose} />}
    </Dialog>
  );
}
