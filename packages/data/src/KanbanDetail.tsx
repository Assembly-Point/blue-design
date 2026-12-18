/**
 * KanbanDetail.tsx: the card detail panel of the kanban board, built on the shared Inspector.
 *
 * Context: a card opens here from Enter, a click, a double-click or "Ouvrir". The panel edits the
 * title, notes and labels of one card; Save sends one change to the board, so one Undo reverts it.
 * What it implements: CardDetail shows a draft of one card in an Inspector (docked, with Save and
 * Revert). Labels are typed comma-separated and stored as a list. With several cards selected the
 * caller shows SelectionSummary instead, which only reports the count.
 * Gotcha: the draft is kept until Save or Revert; a different card resets it through `key`.
 */
import { Layers3 } from 'lucide-react';
import { useState } from 'react';
import type { BoardItem } from './board-model';
import { useDataT } from './catalog';
import type { SectionSpec } from './fields';
import { Inspector } from './Inspector';

export interface CardDraft {
  title: string;
  notes: string;
  labels: string;
}

const draftOf = (item: BoardItem): CardDraft => ({
  title: item.title,
  notes: item.notes ?? '',
  labels: (item.labels ?? []).join(', '),
});

/** Labels are typed "a, b, c": blanks are dropped and spaces trimmed. */
export const parseLabels = (raw: string): string[] =>
  raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export interface CardDetailProps {
  item: BoardItem;
  columnTitle: string;
  /** Save one edit: the new title, notes and labels for this card. */
  onSave: (patch: Pick<BoardItem, 'title' | 'notes' | 'labels'>) => void;
  onClose: () => void;
}

export function CardDetail({ item, columnTitle, onSave, onClose }: CardDetailProps) {
  const t = useDataT();
  const snapshot = draftOf(item);
  const [base, setBase] = useState<CardDraft>(snapshot);
  const [saved, setSaved] = useState<CardDraft>(snapshot);
  const [draft, setDraft] = useState<CardDraft>(snapshot);
  // The board changed under the panel (Undo, or a bulk action): show the card as it now is.
  if (
    base.title !== snapshot.title ||
    base.notes !== snapshot.notes ||
    base.labels !== snapshot.labels
  ) {
    setBase(snapshot);
    setSaved(snapshot);
    setDraft(snapshot);
  }
  const dirty =
    draft.title !== saved.title || draft.notes !== saved.notes || draft.labels !== saved.labels;

  const sections: SectionSpec[] = [
    {
      id: 'card',
      title: t('Data.Kanban.Detail.Section.Label'),
      fields: [
        { key: 'title', label: t('Data.Kanban.Detail.Title.Label'), type: 'text' },
        { key: 'notes', label: t('Data.Kanban.Detail.Notes.Label'), type: 'textarea' },
        { key: 'labels', label: t('Data.Kanban.Detail.Labels.Label'), type: 'text' },
      ],
    },
  ];
  const values = {
    card: { title: draft.title, notes: draft.notes, labels: draft.labels },
  };

  return (
    <div className="flex min-h-0 flex-col gap-2 p-2">
      <p className="m-0 text-xs text-mute">{columnTitle}</p>
      <Inspector
        title={item.title}
        sections={sections}
        values={values}
        onChange={(_section, key, value) => {
          const text = typeof value === 'string' ? value : String(value ?? '');
          setDraft((d) => ({ ...d, [key]: text }));
        }}
        onClose={onClose}
        actions={{
          dirty,
          onSave: () => {
            const next = { ...draft, title: draft.title.trim() || saved.title };
            setSaved(next);
            setDraft(next);
            onSave({ title: next.title, notes: next.notes, labels: parseLabels(next.labels) });
          },
          onRevert: () => setDraft(saved),
        }}
      />
    </div>
  );
}

/** Shown instead of one card when several are selected: the count and the bulk actions stay on the bar. */
export function SelectionSummary({ count }: { count: number }) {
  const t = useDataT();
  return (
    <p className="m-0 flex items-center gap-2 p-3 text-sm font-semibold" role="status">
      <Layers3 className="size-4 text-acc" aria-hidden />
      {t('Data.Kanban.Selection.Count', { count })}
    </p>
  );
}
