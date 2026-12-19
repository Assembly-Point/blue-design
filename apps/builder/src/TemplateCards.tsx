/**
 * TemplateCards.tsx: the choice of starting pages, each shown as a live miniature of its real project.
 *
 * Where it lives: apps/builder/src. Used by TemplatePicker (the New page popup) and by the empty
 * canvas, so a designer can start from a template without opening anything.
 * Problem: a card with only an icon and a sentence does not say what the page looks like, and text
 * that does not wrap gets cut at the edge of the card.
 * What it does: TemplateCards lists TEMPLATES as buttons. Each shows TemplateThumb, which builds the
 * template project and draws it with PageRoot, scaled down and inert (no clicks, no tab stops), then
 * the template name. Picking one commits that project as the current page; Undo brings the old page back.
 * Gotcha: the miniature draws the real components, so it costs a render of each template. Mount the
 * cards only while they are visible. The page is drawn 1100px wide and scaled to the card width.
 */
import { LayoutTemplate } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useT } from './catalog';
import { PageRoot } from './NodeView';
import { useBuilder } from './store';
import { type PageTemplate, TEMPLATES } from './templates';
import { skinAttrs } from './tokens';

/** The width the miniature draws the page at before scaling it to the card. */
const THUMB_PAGE_W = 1100;

/** Width of an element in px, kept current by a ResizeObserver. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function TemplateThumb({ tpl }: { tpl: PageTemplate }) {
  const t = useT();
  const project = useMemo(() => tpl.build(t), [tpl, t]);
  const [ref, width] = useWidth();
  const scale = width ? width / THUMB_PAGE_W : 0;
  return (
    <div
      ref={ref}
      className="ab-thumb ap-skin-scope"
      {...skinAttrs(project.theme, project.skin)}
      aria-hidden
      inert
    >
      {scale > 0 && (
        <div
          className="ab-thumb-page ap-page"
          style={{ width: THUMB_PAGE_W, transform: `scale(${scale})`, minHeight: 0 }}
        >
          <PageRoot nodes={project.root} />
        </div>
      )}
    </div>
  );
}

/** Makes the template the current page. One history step, so Undo restores the previous page. */
export function usePickTemplate(after?: () => void) {
  const t = useT();
  return (tpl: PageTemplate) => {
    const st = useBuilder.getState();
    st.commit(tpl.build(t));
    st.select(null);
    after?.();
  };
}

interface Props {
  onPicked?: () => void;
  /** Leave the blank page out (the empty canvas already is one). */
  skipBlank?: boolean;
}

export function TemplateCards({ onPicked, skipBlank }: Props) {
  const t = useT();
  const pick = usePickTemplate(onPicked);
  return (
    <ul className="ab-templates" aria-label={t('Builder.Templates.Dialog.Label')}>
      {TEMPLATES.filter((tpl) => !(skipBlank && tpl.id === 'blank')).map((tpl) => (
        <li key={tpl.id} className="ab-template">
          <TemplateThumb tpl={tpl} />
          {/* The miniature holds real buttons, so it cannot sit inside this one: ::after covers the card instead. */}
          <button
            type="button"
            className="ab-template-pick"
            title={t(tpl.note)}
            onClick={() => pick(tpl)}
          >
            <LayoutTemplate className="mr-1.5 inline size-4 align-text-bottom" aria-hidden />
            {t(tpl.name)}
          </button>
        </li>
      ))}
    </ul>
  );
}
