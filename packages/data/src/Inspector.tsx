/**
 * Inspector.tsx: the properties panel that edits the selected item, one control per field.
 *
 * Context: in a Blue Design app, selecting something (a shape, a record, a task) opens its properties
 * in the Inspector. The fields are described as data (SectionSpec, FieldSpec in fields.ts), so
 * the panel builds its controls from the spec and the caller never writes form markup.
 * What it implements: Inspector groups fields into collapsible sections and shows them docked in
 * a right-hand column or as a floating, draggable card. FieldControl renders one control per field
 * type (text, number, range, boolean, select, colour, date). Each change is coerced to the right
 * type (coerceField) and reported with its section id and key.
 * Gotcha: the spec decides the control, never the caller, so a new field type needs a new case in
 * FieldControl before the panel can show it.
 */
import { KebabMenu, type MenuItem } from '@blue-design/commands';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  GripHorizontal,
  PanelRightClose,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useId, useState } from 'react';
import { useDataT } from './catalog';
import { coerceField, type FieldSpec, type SectionSpec } from './fields';
import { InspectorFooter, InspectorRating } from './InspectorSection';
import {
  countFilled,
  isSectionOpen,
  type OpenState,
  setAllSections,
  toggleSection,
} from './inspector-model';
import { IconButton } from './table-parts';

type Values = Record<string, Record<string, unknown>>;

export interface InspectorProps {
  title?: string;
  sections: SectionSpec[];
  values: Values;
  onChange: (sectionId: string, key: string, value: unknown) => void;
  /** docked: fills a right-hand column. floating: a draggable card over the content. */
  variant?: 'docked' | 'floating';
  onClose?: () => void;
  emptyText?: string;
  /** Optional: adds "Reset section" to each section's menu (the caller restores that section's values). */
  onResetSection?: (sectionId: string) => void;
  /** Optional star rating shown above the sections (keys 1 to 5 set it, 0 clears it). */
  rating?: { value: number; onChange: (rating: number) => void };
  /** Optional footer: Save and Revert, plus Previous or Next item when `position` is given. */
  actions?: {
    dirty: boolean;
    onSave: () => void;
    onRevert: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    position?: { index: number; count: number };
  };
}

const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');
const control =
  'w-full rounded-blue-design-sm border border-line bg-bg px-2 py-1 text-sm text-fg outline-none focus:border-acc';

/** One renderer per field type; the spec decides the control, never the caller. */
export function FieldControl({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const t = useDataT();
  const id = useId();
  const set = (raw: string | boolean) => onChange(coerceField(spec, raw));
  const str = value == null ? '' : String(value);
  let input: React.ReactNode;
  switch (spec.type) {
    case 'boolean':
      input = (
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => set(e.target.checked)}
          className="size-4 accent-acc"
        />
      );
      break;
    case 'select':
      input = (
        <select id={id} value={str} onChange={(e) => set(e.target.value)} className={control}>
          {!spec.options?.includes(str) && (
            <option value={str}>{str || t('Data.Inspector.Choose.Placeholder')}</option>
          )}
          {spec.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
      break;
    case 'range':
      input = (
        <span className="flex items-center gap-2">
          <input
            id={id}
            type="range"
            min={spec.min}
            max={spec.max}
            step={spec.step ?? 0.01}
            value={str || spec.min || 0}
            onChange={(e) => set(e.target.value)}
            className="w-full accent-acc"
          />
          <output htmlFor={id} className="w-10 text-right font-mono text-xs text-mute">
            {str}
          </output>
        </span>
      );
      break;
    case 'textarea':
      input = (
        <textarea
          id={id}
          rows={3}
          value={str}
          onChange={(e) => set(e.target.value)}
          className={control}
        />
      );
      break;
    case 'color':
      input = (
        <input
          id={id}
          type="color"
          value={str || '#000000'}
          onChange={(e) => set(e.target.value)}
          className="h-8 w-14 cursor-pointer rounded-blue-design-sm border border-line bg-bg"
        />
      );
      break;
    default:
      input = (
        <input
          id={id}
          type={spec.type === 'number' ? 'number' : spec.type === 'date' ? 'date' : 'text'}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          value={str}
          onChange={(e) => set(e.target.value)}
          className={control}
        />
      );
  }
  const inline = spec.type === 'boolean';
  return (
    <div
      className={cx(
        'py-1.5',
        inline ? 'flex items-center justify-between gap-2' : 'flex flex-col gap-1',
      )}
    >
      <label htmlFor={id} className="text-xs font-medium text-mute">
        {spec.label}
      </label>
      {input}
    </div>
  );
}

function Section({
  spec,
  values,
  onChange,
  open,
  onToggle,
  onReset,
  onExpandAll,
  onCollapseAll,
}: {
  spec: SectionSpec;
  values: Record<string, unknown>;
  onChange: InspectorProps['onChange'];
  open: boolean;
  onToggle: () => void;
  /** Undefined when the caller gives no reset handler, so the menu omits the item. */
  onReset?: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) {
  const t = useDataT();
  const panel = useId();
  const Icon = open ? ChevronDown : ChevronRight;
  const total = spec.fields.length;
  const filled = countFilled(
    spec.fields.map((f) => f.key),
    values,
  );
  const menu: MenuItem[] = [
    ...(onReset
      ? [
          {
            id: 'reset',
            label: t('Data.Inspector.Section.Reset.Label'),
            icon: RotateCcw,
            run: onReset,
          },
        ]
      : []),
    {
      id: 'expand',
      label: t('Data.Inspector.ExpandAll.Label'),
      icon: ChevronsDown,
      run: onExpandAll,
    },
    {
      id: 'collapse',
      label: t('Data.Inspector.CollapseAll.Label'),
      icon: ChevronsUp,
      run: onCollapseAll,
    },
  ];
  return (
    <section className="border-b border-line">
      <div className="flex min-h-11 items-center gap-1 pr-2">
        <h3 className="m-0 min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panel}
            onClick={onToggle}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-3 py-2 text-left text-sm font-semibold text-fg hover:text-acc focus-visible:outline-2 focus-visible:outline-acc active:bg-ap-press"
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">{spec.title}</span>
            <span
              title={t('Data.Inspector.Section.Filled.Label', { filled, total })}
              className="shrink-0 rounded-full bg-fg/10 px-1.5 font-mono text-xs font-normal text-mute"
            >
              {filled}/{total}
            </span>
          </button>
        </h3>
        <KebabMenu
          touch
          label={t('Data.Inspector.Section.Menu.Label', { title: spec.title })}
          items={menu}
        />
      </div>
      <div id={panel} hidden={!open} className="px-3 pb-2">
        {spec.fields.map((f) => (
          <FieldControl
            key={f.key}
            spec={f}
            value={values[f.key]}
            onChange={(v) => onChange(spec.id, f.key, v)}
          />
        ))}
      </div>
    </section>
  );
}

export function Inspector({
  title: titleProp,
  sections,
  values,
  onChange,
  variant = 'docked',
  onClose,
  emptyText: emptyProp,
  onResetSection,
  rating,
  actions,
}: InspectorProps) {
  const t = useDataT();
  const title = titleProp ?? t('Data.Inspector.Title');
  const emptyText = emptyProp ?? t('Data.Inspector.Empty');
  const [open, setOpen] = useState<OpenState>({});
  const ids = sections.map((s) => s.id);
  // Only the first section starts open; the user's toggles are kept in `open`.
  const defaultOpen = (i: number) => i === 0;
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const floating = variant === 'floating';
  const startDrag = (e: React.PointerEvent) => {
    if (!floating) return;
    const x0 = e.clientX - pos.x;
    const y0 = e.clientY - pos.y;
    const move = (ev: PointerEvent) => setPos({ x: ev.clientX - x0, y: ev.clientY - y0 });
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <aside
      aria-label={title}
      style={floating ? { transform: `translate(${pos.x}px, ${pos.y}px)` } : undefined}
      className={cx(
        'flex flex-col bg-panel text-fg',
        floating
          ? 'w-72 max-w-full rounded-blue-design border border-line shadow-xl'
          : // max-w-full: in a narrow split pane 20rem would run past the edge and crop the content.
            'h-full w-full max-w-full border-l border-line md:w-80',
      )}
    >
      <header
        onPointerDown={startDrag}
        className={cx(
          'flex items-center gap-2 border-b border-line px-3 py-2',
          floating && 'cursor-grab touch-none',
        )}
      >
        {floating ? (
          <GripHorizontal className="size-4 text-mute" aria-hidden />
        ) : (
          <SlidersHorizontal className="size-4 text-mute" aria-hidden />
        )}
        <h2 className="m-0 flex-1 text-sm font-semibold">{title}</h2>
        {onClose && (
          <IconButton
            icon={<PanelRightClose className="size-4" />}
            label={t('Data.Inspector.Close.Label')}
            onClick={onClose}
          />
        )}
      </header>
      {rating && (
        <div className="border-b border-line px-3 py-2">
          <InspectorRating
            value={rating.value}
            onChange={rating.onChange}
            label={t('Data.Inspector.Rating.Label')}
          />
        </div>
      )}
      {sections.length > 1 && (
        <div className="flex items-center justify-end gap-1 border-b border-line px-3 py-1">
          <IconButton
            icon={<ChevronsDown className="size-4" />}
            label={t('Data.Inspector.ExpandAll.Label')}
            onClick={() => setOpen(setAllSections(ids, true))}
          />
          <IconButton
            icon={<ChevronsUp className="size-4" />}
            label={t('Data.Inspector.CollapseAll.Label')}
            onClick={() => setOpen(setAllSections(ids, false))}
          />
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto">
        {sections.length === 0 ? (
          <p className="p-4 text-center text-sm text-mute">{emptyText}</p>
        ) : (
          sections.map((s, i) => (
            <Section
              key={s.id}
              spec={s}
              values={values[s.id] ?? {}}
              onChange={onChange}
              open={isSectionOpen(open, s.id, defaultOpen(i))}
              onToggle={() => setOpen((o) => toggleSection(o, s.id, defaultOpen(i)))}
              onReset={onResetSection ? () => onResetSection(s.id) : undefined}
              onExpandAll={() => setOpen(setAllSections(ids, true))}
              onCollapseAll={() => setOpen(setAllSections(ids, false))}
            />
          ))
        )}
      </div>
      {actions && (
        <InspectorFooter
          dirty={actions.dirty}
          onSave={actions.onSave}
          onRevert={actions.onRevert}
          onPrev={actions.onPrev}
          onNext={actions.onNext}
          position={actions.position}
        />
      )}
    </aside>
  );
}
