/**
 * TemplatePicker.tsx: the popup that opens from the New page button and offers a starting page.
 *
 * Where it lives: apps/builder/src, opened by App.tsx when Toolbar asks for a new page.
 * Problem: starting a page used to wipe the canvas after a confirm box. A designer should choose
 * how to start (blank, or a full example page) in one place, and still be able to undo.
 * What it does: lists TEMPLATES from templates/index.ts as large buttons. Choosing one builds that
 * page and makes it the current page. Undo brings the previous page back, so no confirm is needed.
 * Gotcha: the popup uses Dialog from @blue-design/ui, so it traps focus and closes on Escape.
 */
import { Dialog } from '@blue-design/ui';
import { Crown, FilePlus2, GitBranch, type LucideIcon } from 'lucide-react';
import { useT } from './catalog';
import { useBuilder } from './store';
import { type PageTemplate, TEMPLATES } from './templates';

const ICON: Record<string, LucideIcon> = {
  blank: FilePlus2,
  'code-hosting': GitBranch,
  chess: Crown,
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export function TemplatePicker({ open, onClose }: Props) {
  const t = useT();
  const pick = (tpl: PageTemplate) => {
    const st = useBuilder.getState();
    st.commit(tpl.build(t));
    st.select(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Builder.Templates.Title')}
      className="ab-templates-dialog"
      wide
    >
      <ul className="ab-templates" aria-label={t('Builder.Templates.Dialog.Label')}>
        {TEMPLATES.map((tpl) => {
          const Icon = ICON[tpl.id] ?? FilePlus2;
          return (
            <li key={tpl.id}>
              <button type="button" className="ab-template" onClick={() => pick(tpl)}>
                <Icon size={20} aria-hidden />
                <strong>{t(tpl.name)}</strong>
                <span>{t(tpl.note)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
