import type { Item } from '@blue-design/core/schemas';
import { useSyncedQuery } from '@blue-design/system-client';
import { Button, cn, Input, useFlip } from '@blue-design/ui';
import {
  CheckCircle2,
  Circle,
  CloudUpload,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Undo2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useAppT } from './catalog.app';
import { SaveBackup } from './SaveBackup';
import { itemsStore, useItems } from './store';
import { UndoQueue } from './undoQueue';

function useServerSync() {
  // Query owns the server list, the sync store owns queued changes; useSyncedQuery merges them.
  const synced = useSyncedQuery(itemsStore, ['items']);
  const { refetch } = synced;
  useEffect(() => {
    const t = setInterval(() => void refetch(), 15_000);
    return () => clearInterval(t);
  }, [refetch]);
  return synced;
}

function Row({ item, onDelete }: { item: Item; onDelete: (item: Item) => void }) {
  const t = useAppT();
  const pending = useItems((s) => s.outbox.some((op) => op.id === item.id));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  const start = () => {
    setDraft(item.title);
    setError('');
    setEditing(true);
  };
  const save = () => {
    const text = draft.trim();
    if (!text) {
      setError(t('Demo.Sync.Field.Required.Error'));
      return;
    }
    if (text !== item.title) itemsStore.getState().update(item.id, { title: text });
    setEditing(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setEditing(false);
    }
  };

  return (
    <li data-flip-id={item.id} className="flex items-center gap-2 border-b border-line py-2">
      <Button
        variant="ghost"
        className="px-1.5"
        aria-label={
          item.done ? t('Demo.Sync.Item.MarkNotDone.Label') : t('Demo.Sync.Item.MarkDone.Label')
        }
        icon={
          item.done ? (
            <CheckCircle2 className="size-5 text-ok" />
          ) : (
            <Circle className="size-5 text-mute" />
          )
        }
        onClick={() => itemsStore.getState().update(item.id, { done: !item.done })}
      />
      {editing ? (
        <>
          <Input
            ref={input}
            className="min-w-0 flex-1"
            label={t('Demo.Sync.Item.EditTitle.Label')}
            value={draft}
            error={error || undefined}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
            }}
            onKeyDown={onKey}
          />
          <Button
            variant="primary"
            className="px-1.5"
            aria-label={t('Demo.Sync.Item.Save.Label')}
            icon={<Save className="size-4" />}
            onClick={save}
          />
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label={t('Demo.Sync.Item.Cancel.Label')}
            icon={<X className="size-4" />}
            onClick={() => setEditing(false)}
          />
        </>
      ) : (
        <>
          <button
            type="button"
            title={t('Demo.Sync.Item.Edit.Tooltip')}
            onClick={start}
            className={cn(
              'flex-1 cursor-text break-words border-0 bg-transparent p-0 text-left text-inherit',
              item.done && 'text-mute line-through',
            )}
          >
            {item.title}
          </button>
          {pending && (
            <span
              className="flex items-center gap-1 text-xs text-warn"
              title={t('Demo.Sync.Item.Pending.Tooltip')}
              role="status"
            >
              <CloudUpload className="size-4" aria-hidden />
              {t('Demo.Sync.Item.Pending.Label')}
              <span className="sr-only">{t('Demo.Sync.Item.Pending.Tooltip')}</span>
            </span>
          )}
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label={t('Demo.Sync.Item.Edit.Label', { title: item.title })}
            icon={<Pencil className="size-4" />}
            onClick={start}
          />
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label={t('Demo.Sync.Item.Delete.Label', { title: item.title })}
            icon={<Trash2 className="size-4" />}
            onClick={() => onDelete(item)}
          />
        </>
      )}
    </li>
  );
}

export function SyncDemo() {
  useServerSync();
  const t = useAppT();
  const [title, setTitle] = useState('');
  const [addError, setAddError] = useState('');
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [undoable, setUndoable] = useState<Item | null>(null);
  const undo = useRef(new UndoQueue(6000));
  const items = useItems((s) => s.items);
  const online = useItems((s) => s.online);
  const queued = useItems((s) => s.outbox.length);
  const lastError = useItems((s) => s.lastError);
  const lastSyncedAt = useItems((s) => s.lastSyncedAt);

  const list = Object.values(items)
    .filter((i) => !hidden.has(i.id))
    .sort((a, b) => a.updatedAt - b.updatedAt);

  const listRef = useRef<HTMLUListElement>(null);
  useFlip(listRef);

  // Leaving the page commits the deletes still waiting for an undo.
  useEffect(() => {
    const q = undo.current;
    return () => q.flush();
  }, []);

  const unhide = (id: string) =>
    setHidden((h) => {
      const next = new Set(h);
      next.delete(id);
      return next;
    });

  // The item disappears at once; the real delete runs after 6 s unless Undo is pressed.
  const requestDelete = (item: Item) => {
    setHidden((h) => new Set(h).add(item.id));
    setUndoable(item);
    undo.current.schedule(
      item.id,
      () => itemsStore.getState().remove(item.id),
      () => {
        unhide(item.id);
        setUndoable((u) => (u?.id === item.id ? null : u));
      },
    );
  };
  const undoDelete = () => {
    if (!undoable) return;
    undo.current.undo(undoable.id);
    unhide(undoable.id);
    setUndoable(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = title.trim();
    if (!text) {
      setAddError(t('Demo.Sync.Field.Required.Error'));
      return;
    }
    setAddError('');
    itemsStore.getState().add({ title: text, done: false });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0 text-3xl font-bold tracking-tight">{t('Demo.Sync.Title')}</h1>

      <div className="flex flex-wrap items-center gap-3 rounded-blue-design border border-line bg-panel p-3 text-sm">
        <Button
          variant={online ? 'secondary' : 'danger'}
          icon={online ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
          onClick={() => itemsStore.getState().setOnline(!online)}
        >
          {online ? t('Demo.Sync.Network.Online.Label') : t('Demo.Sync.Network.Offline.Label')}
        </Button>
        <Button
          icon={<RefreshCw className="size-4" />}
          onClick={() => void itemsStore.getState().refresh()}
          disabled={!online}
        >
          {t('Demo.Sync.Refresh.Action')}
        </Button>
        <span className="text-mute">
          {t('Demo.Sync.Queue.Count', { n: queued })}
          {lastSyncedAt &&
            ` · ${t('Demo.Sync.Synced.Label', { time: new Date(lastSyncedAt).toLocaleTimeString() })}`}
        </span>
        {lastError && <span className="text-bad">{lastError}</span>}
      </div>

      <SaveBackup />

      <form onSubmit={submit} className="flex flex-wrap items-start gap-2 sm:flex-nowrap">
        <Input
          className="flex-1"
          label={t('Demo.Sync.Add.Item.Label')}
          placeholder={t('Demo.Sync.Add.Item.Placeholder')}
          value={title}
          error={addError || undefined}
          onChange={(e) => {
            setTitle(e.target.value);
            setAddError('');
          }}
        />
        <Button
          type="submit"
          variant="primary"
          className="mt-6 max-sm:w-full"
          icon={<Plus className="size-4" />}
        >
          {t('Demo.Sync.Add.Action')}
        </Button>
      </form>

      {list.length === 0 ? (
        <p className="text-mute">{t('Demo.Sync.List.Empty')}</p>
      ) : (
        <ul ref={listRef} className="relative m-0 list-none p-0">
          {list.map((item) => (
            <Row key={item.id} item={item} onDelete={requestDelete} />
          ))}
        </ul>
      )}

      {undoable && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-blue-design border border-line bg-panel px-4 py-2 text-sm shadow-lg"
        >
          <Trash2 className="size-4 shrink-0 text-mute" aria-hidden />
          <span className="min-w-0 break-words">
            {t('Demo.Sync.Undo.Title', { title: undoable.title })}
          </span>
          <Button variant="primary" icon={<Undo2 className="size-4" />} onClick={undoDelete}>
            {t('Demo.Sync.Undo.Action')}
          </Button>
        </div>
      )}
    </div>
  );
}
