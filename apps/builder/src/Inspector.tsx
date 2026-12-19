/**
 * Inspector.tsx: the right-hand panel that edits the selected node's properties.
 *
 * Where it lives: apps/builder/src, the right column of App.tsx, next to the Canvas.
 * Problem: every component has different props (text, colour, size, a list of items). A designer
 * should edit them with the right control, without a hand-written form per component.
 * What it does: fieldsOf() reads a component's Zod schema and turns each prop into a Field
 * (text, number, colour, select, boolean...). Inspector draws those fields, writes changes back
 * through setProps in store.ts, and offers duplicate, move and delete for the selection.
 * Gotcha: a field is only as good as the schema. Add a Zod type to a component and the Inspector
 * picks it up with no UI code. The skin and theme pickers live in Toolbar, not here.
 */
import { Breadcrumbs } from '@blue-design/ui';
import { Copy, FileText, Move, RotateCcw, Ruler, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ZodType } from 'zod';
import { useT } from './catalog';
import { findNode, pathTo } from './model';
import { type ComponentDef, getComponent, resolveProps } from './registry';
import { useBuilder } from './store';
import { SKINS, useSkinLabel } from './tokens';

export type FieldKind =
  | { kind: 'string' }
  | { kind: 'number'; min?: number; max?: number; int: boolean }
  | { kind: 'boolean' }
  | { kind: 'enum'; options: string[] };

export interface Field {
  key: string;
  label: string;
  type: FieldKind;
}

const humanize = (k: string) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

/** Reads a Zod object schema and returns the fields the inspector can edit. */
export function fieldsOf(def: ComponentDef): Field[] {
  const out: Field[] = [];
  for (const [key, outer] of Object.entries(def.schema.shape)) {
    // biome-ignore lint/suspicious/noExplicitAny: Zod internals are walked structurally
    let s: any = outer;
    const label = (outer as ZodType).description ?? humanize(key);
    while (s?.def && ['optional', 'default', 'nullable', 'readonly'].includes(s.def.type)) {
      s = s.def.innerType;
    }
    const t = s?.def?.type;
    if (t === 'string') out.push({ key, label, type: { kind: 'string' } });
    else if (t === 'number')
      out.push({
        key,
        label,
        type: {
          kind: 'number',
          min: Number.isFinite(s.minValue) ? s.minValue : undefined,
          max: Number.isFinite(s.maxValue) ? s.maxValue : undefined,
          int: !!s.isInt,
        },
      });
    else if (t === 'boolean') out.push({ key, label, type: { kind: 'boolean' } });
    else if (t === 'enum') out.push({ key, label, type: { kind: 'enum', options: s.options } });
  }
  return out;
}

function FieldRow({
  f,
  value,
  onChange,
}: {
  f: Field;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const id = `f-${f.key}`;
  const tr = useT();
  let control: ReactNode;
  const t = f.type;
  if (t.kind === 'string') {
    control = (
      <input id={id} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
    );
  } else if (t.kind === 'number') {
    const n = Number(value ?? 0);
    const set = (raw: string) => {
      const v = Number(raw);
      if (Number.isFinite(v)) onChange(t.int ? Math.round(v) : v);
    };
    control = (
      <span className="ab-num">
        {t.min !== undefined && t.max !== undefined && (
          <input
            type="range"
            aria-label={tr('Builder.Inspector.Slider.Label', { label: f.label })}
            min={t.min}
            max={t.max}
            value={n}
            onChange={(e) => set(e.target.value)}
          />
        )}
        <input
          id={id}
          type="number"
          min={t.min}
          max={t.max}
          value={n}
          onChange={(e) => set(e.target.value)}
        />
      </span>
    );
  } else if (t.kind === 'boolean') {
    control = (
      <input
        id={id}
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
      />
    );
  } else {
    control = (
      <select id={id} value={String(value)} onChange={(e) => onChange(e.target.value)}>
        {t.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  return (
    <div className="ab-field">
      <label htmlFor={id}>{f.label}</label>
      {control}
    </div>
  );
}

/**
 * Width and height of a free block. Empty means automatic (the block sizes itself); the reset
 * button clears both. A block made from a package component has no props, so this is the one
 * place to size it besides the grips on the canvas.
 */
function SizeFields({ id }: { id: string }) {
  const node = useBuilder((s) => findNode(s.project.root, id));
  const setBox = useBuilder((s) => s.setBox);
  const t = useT();
  if (!node?.pos) return null;
  const pos = node.pos;
  const size = node.size;
  const apply = (next: { w?: number; h?: number }) => {
    const w = next.w && next.w > 0 ? Math.round(next.w) : undefined;
    const h = next.h && next.h > 0 ? Math.round(next.h) : undefined;
    setBox(id, pos, w || h ? { w, h } : undefined);
  };
  const field = (key: 'w' | 'h', label: string) => (
    <input
      id={key === 'w' ? 'n-w' : undefined}
      type="number"
      min={16}
      aria-label={label}
      placeholder={t('Builder.Inspector.Size.Auto')}
      value={size?.[key] ? Math.round(size[key] ?? 0) : ''}
      onChange={(e) =>
        apply({ ...size, [key]: e.target.value === '' ? undefined : Number(e.target.value) })
      }
    />
  );
  return (
    <div className="ab-field">
      <label htmlFor="n-w">
        <Ruler size={12} aria-hidden /> {t('Builder.Inspector.Size.Label')}
      </label>
      <span className="ab-num">
        {field('w', t('Builder.Inspector.Width.Label'))}
        {field('h', t('Builder.Inspector.Height.Label'))}
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={t('Builder.Inspector.Size.Reset.Label')}
          title={t('Builder.Inspector.Size.Reset.Label')}
          disabled={!size}
          onClick={() => apply({})}
        >
          <RotateCcw size={14} aria-hidden />
        </button>
      </span>
    </div>
  );
}

export function Inspector() {
  const { project, selected, select, setProps, setPos, patchNode, remove, duplicate, meta } =
    useBuilder();
  const node = selected ? findNode(project.root, selected) : undefined;
  const def = node ? getComponent(node.type) : undefined;
  const t = useT();
  const skinLabel = useSkinLabel();

  if (!node) {
    return (
      <section className="ab-panel" aria-label={t('Builder.Inspector.Label')}>
        <header className="ab-panel-head">
          <SlidersHorizontal size={14} aria-hidden /> {t('Builder.Inspector.Page.Title')}
        </header>
        <div className="ab-scroll ab-form">
          <div className="ab-field">
            <label htmlFor="pg-name">{t('Builder.Inspector.Page.Name.Label')}</label>
            <input
              id="pg-name"
              value={project.name}
              onChange={(e) => meta({ name: e.target.value })}
            />
          </div>
          <div className="ab-field">
            <label htmlFor="pg-skin">{t('Builder.Inspector.Page.Skin.Label')}</label>
            <select
              id="pg-skin"
              value={project.skin}
              onChange={(e) => meta({ skin: e.target.value as typeof project.skin })}
            >
              {SKINS.map((s) => (
                <option key={s} value={s}>
                  {skinLabel(s)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    );
  }

  const props = def ? resolveProps(def, node.props) : node.props;
  return (
    <section className="ab-panel" aria-label={t('Builder.Inspector.Label')}>
      <header className="ab-panel-head">
        <SlidersHorizontal size={14} aria-hidden /> {def?.name ?? node.type}
        <span className="ab-spacer" />
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={t('Builder.Inspector.Duplicate.Label')}
          onClick={() => duplicate(node.id)}
        >
          <Copy size={14} aria-hidden />
        </button>
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={t('Builder.Inspector.Delete.Label')}
          onClick={() => remove(node.id)}
        >
          <Trash2 size={14} aria-hidden />
        </button>
      </header>
      <div className="ab-scroll ab-form" data-testid="inspector">
        <Breadcrumbs
          items={[
            {
              id: 'page',
              label: t('Builder.Inspector.Page.Title'),
              icon: <FileText size={14} />,
              onSelect: () => select(null),
            },
            ...pathTo(project.root, node.id).map((n) => ({
              id: n.id,
              label: n.name || getComponent(n.type)?.name || n.type,
              onSelect: () => select(n.id),
            })),
          ]}
        />
        <div className="ab-field">
          <label htmlFor="n-name">{t('Builder.Inspector.LayerName.Label')}</label>
          <input
            id="n-name"
            value={node.name ?? ''}
            placeholder={def?.name}
            onChange={(e) => patchNode(node.id, { name: e.target.value || undefined })}
          />
        </div>
        {node.pos ? (
          <div className="ab-field">
            <label htmlFor="n-x">
              <Move size={12} aria-hidden /> {t('Builder.Inspector.Position.Label')}
            </label>
            <span className="ab-num">
              <input
                id="n-x"
                type="number"
                value={Math.round(node.pos.x)}
                onChange={(e) =>
                  setPos(node.id, { x: Number(e.target.value), y: node.pos?.y ?? 0 })
                }
              />
              <input
                aria-label={t('Builder.Inspector.Y.Label')}
                type="number"
                value={Math.round(node.pos.y)}
                onChange={(e) =>
                  setPos(node.id, { x: node.pos?.x ?? 0, y: Number(e.target.value) })
                }
              />
            </span>
          </div>
        ) : null}
        {node.pos ? <SizeFields id={node.id} /> : null}
        {def &&
          fieldsOf(def).map((f) => (
            <FieldRow
              key={f.key}
              f={f}
              value={props[f.key]}
              onChange={(v) => setProps(node.id, { [f.key]: v })}
            />
          ))}
        {!def && <p className="ab-muted">{t('Builder.Inspector.Unregistered.Error')}</p>}
      </div>
    </section>
  );
}
