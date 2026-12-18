/**
 * ViewDialog.tsx: the popup that makes or edits a public link: page title, a few words, and which projects and
 * tasks are visible (a tick tree: a ticked project brings all its sub tasks, a half tick means some of them).
 *
 * Where it lives: apps/site/src/share, opened from ShareBuilder. onSave does the network call and may throw;
 * the popup then stays open with the error.
 */
import type { ShareTask } from '@blue-design/core/share';
import { Alert, Button, Checkbox, Dialog, Input, Textarea } from '@blue-design/ui';
import { Globe, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ViewDraft } from './api';
import { useShareT } from './catalog.share';
import { tickOf, toggleChosen } from './tree';

export interface ViewDialogProps {
  open: boolean;
  tasks: ShareTask[];
  /** The link being edited, or the defaults of a new one. */
  initial: ViewDraft;
  isNew: boolean;
  onClose: () => void;
  onSave: (draft: ViewDraft) => Promise<void>;
}

function PickRows({
  items,
  all,
  chosen,
  onToggle,
  depth,
}: {
  items: ShareTask[];
  all: ShareTask[];
  chosen: string[];
  onToggle: (id: string) => void;
  depth: number;
}) {
  const set = new Set(chosen);
  return (
    <ul className="m-0 list-none p-0">
      {items.map((t) => {
        const tick = tickOf(all, set, t.id);
        return (
          <li key={t.id}>
            <div className="py-1" style={{ paddingInlineStart: depth * 22 }}>
              <Checkbox
                label={t.title}
                checked={tick === 'on'}
                indeterminate={tick === 'some'}
                onChange={() => onToggle(t.id)}
              />
            </div>
            {t.children?.length ? (
              <PickRows
                items={t.children}
                all={all}
                chosen={chosen}
                onToggle={onToggle}
                depth={depth + 1}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function ViewDialog({ open, tasks, initial, isNew, onClose, onSave }: ViewDialogProps) {
  const t = useShareT();
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only when the popup opens
  useEffect(() => {
    if (open) {
      setDraft(initial);
      setFailed(false);
    }
  }, [open]);

  const empty = draft.chosen.length === 0;
  const save = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onSave(draft);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t(isNew ? 'Site.Share.Dialog.NewTitle' : 'Site.Share.Dialog.EditTitle')}
      footer={
        <>
          <Button variant="ghost" icon={<X className="size-4" />} onClick={onClose}>
            {t('Site.Share.Cancel.Action')}
          </Button>
          <Button
            icon={isNew ? <Globe className="size-4" /> : <Save className="size-4" />}
            loading={busy}
            disabled={busy || empty || !draft.title.trim()}
            onClick={() => void save()}
          >
            {t(isNew ? 'Site.Share.Publish.Action' : 'Site.Share.Save.Action')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label={t('Site.Share.Dialog.ViewTitle.Label')}
          value={draft.title}
          maxLength={200}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <Textarea
          label={t('Site.Share.Dialog.Note.Label')}
          value={draft.note ?? ''}
          maxLength={1000}
          rows={2}
          onChange={(e) => setDraft({ ...draft, note: e.target.value })}
        />
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-1 font-medium text-sm">{t('Site.Share.Dialog.Pick.Label')}</legend>
          <div className="max-h-[40vh] overflow-auto rounded-blue-design-sm border border-line p-2">
            <PickRows
              items={tasks}
              all={tasks}
              chosen={draft.chosen}
              onToggle={(id) =>
                setDraft({ ...draft, chosen: toggleChosen(tasks, draft.chosen, id) })
              }
              depth={0}
            />
          </div>
          <p className="mt-2 mb-0 text-mute text-sm">
            {empty ? t('Site.Share.Dialog.PickNone') : t('Site.Share.Dialog.Public')}
          </p>
        </fieldset>
        {failed && <Alert tone="danger">{t('Site.Share.PublishFailed')}</Alert>}
      </div>
    </Dialog>
  );
}
