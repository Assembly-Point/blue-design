/**
 * SyncDemo.tsx: an offline-first to-do list, the proof page for "works without a network".
 *
 * Where it lives: apps/demo/src, the /design/demo/sync route. It reads and writes the shared
 * itemsStore from store.ts, the one list the whole demo uses.
 * Problem: users add, edit and delete while on a train or a bad connection. Changes must be saved
 * at once, shown at once, and sent to the server when it is back, with a clear undo if a delete
 * was a mistake.
 * What it does: lists items, lets you add, rename and delete them, and shows an online or offline
 * badge. Deletes wait a few seconds in UndoQueue before they really happen, so Undo can stop them.
 * The server push runs in useServerSync, which retries when the connection returns.
 * Gotcha: a change the server rejects is rolled back and announced, so nothing silently disappears.
 */
import type { Item } from '@apds/core/schemas';
import { Button, cn, Input } from '@apds/ui';
import { useQuery } from '@tanstack/react-query';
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
import { SaveBackup } from './SaveBackup';
import { itemsStore, useItems } from './store';
import { UndoQueue } from './undoQueue';

function useServerSync() {
  // TanStack Query owns the pull; the store owns the data and the queued changes.
  return useQuery({
    queryKey: ['items-sync'],
    queryFn: async () => {
      await itemsStore.getState().refresh();
      return Date.now();
    },
    refetchInterval: 15_000,
  });
}

function Row({ item, onDelete }: { item: Item; onDelete: (item: Item) => void }) {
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
    const t = draft.trim();
    if (!t) {
      setError('This field is required');
      return;
    }
    if (t !== item.title) itemsStore.getState().update(item.id, { title: t });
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
    <li className="flex items-center gap-2 border-b border-line py-2">
      <Button
        variant="ghost"
        className="px-1.5"
        aria-label={item.done ? 'Mark as not done' : 'Mark as done'}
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
            label="Edit title"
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
            aria-label="Save"
            icon={<Save className="size-4" />}
            onClick={save}
          />
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label="Cancel editing"
            icon={<X className="size-4" />}
            onClick={() => setEditing(false)}
          />
        </>
      ) : (
        <>
          <button
            type="button"
            title="Edit"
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
              title="Waiting to sync"
              role="status"
            >
              <CloudUpload className="size-4" aria-hidden />
              pending
              <span className="sr-only">Waiting to sync</span>
            </span>
          )}
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label={`Edit ${item.title}`}
            icon={<Pencil className="size-4" />}
            onClick={start}
          />
          <Button
            variant="ghost"
            className="px-1.5"
            aria-label={`Delete ${item.title}`}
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
    const t = title.trim();
    if (!t) {
      setAddError('This field is required');
      return;
    }
    setAddError('');
    itemsStore.getState().add({ title: t, done: false });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0 text-3xl font-bold tracking-tight">Offline list</h1>

      <div className="flex flex-wrap items-center gap-3 rounded-apds border border-line bg-panel p-3 text-sm">
        <Button
          variant={online ? 'secondary' : 'danger'}
          icon={online ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
          onClick={() => itemsStore.getState().setOnline(!online)}
        >
          {online ? 'Online' : 'Offline'}
        </Button>
        <Button
          icon={<RefreshCw className="size-4" />}
          onClick={() => void itemsStore.getState().refresh()}
          disabled={!online}
        >
          Refresh
        </Button>
        <span className="text-mute">
          {queued} queued
          {lastSyncedAt && ` · synced ${new Date(lastSyncedAt).toLocaleTimeString()}`}
        </span>
        {lastError && <span className="text-bad">{lastError}</span>}
      </div>

      <form onSubmit={submit} className="flex flex-wrap items-start gap-2 sm:flex-nowrap">
        <Input
          className="flex-1"
          label="New item"
          placeholder="Buy milk"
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
          Add
        </Button>
      </form>

      {list.length === 0 ? (
        <p className="text-mute">Nothing yet. Add an item, then try going offline.</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {list.map((item) => (
            <Row key={item.id} item={item} onDelete={requestDelete} />
          ))}
        </ul>
      )}

      {undoable && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-apds border border-line bg-panel px-4 py-2 text-sm shadow-lg"
        >
          <Trash2 className="size-4 shrink-0 text-mute" aria-hidden />
          <span className="min-w-0 break-words">Deleted "{undoable.title}"</span>
          <Button variant="primary" icon={<Undo2 className="size-4" />} onClick={undoDelete}>
            Undo
          </Button>
        </div>
      )}
    </div>
  );
}
