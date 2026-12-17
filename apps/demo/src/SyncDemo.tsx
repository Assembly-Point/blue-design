import type { Item } from '@apds/core/schemas';
import { Button, cn, Input } from '@apds/ui';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  CloudUpload,
  Plus,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { itemsStore, useItems } from './store';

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

function Row({ item }: { item: Item }) {
  const pending = useItems((s) => s.outbox.some((op) => op.id === item.id));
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
      <span className={cn('flex-1 break-words', item.done && 'text-mute line-through')}>
        {item.title}
      </span>
      {pending && (
        <span
          className="flex items-center gap-1 text-xs text-warn"
          title="Waiting to reach the server"
        >
          <CloudUpload className="size-4" aria-hidden />
          pending
        </span>
      )}
      <Button
        variant="ghost"
        className="px-1.5"
        aria-label="Delete"
        icon={<Trash2 className="size-4" />}
        onClick={() => itemsStore.getState().remove(item.id)}
      />
    </li>
  );
}

export function SyncDemo() {
  useServerSync();
  const [title, setTitle] = useState('');
  const items = useItems((s) => s.items);
  const online = useItems((s) => s.online);
  const queued = useItems((s) => s.outbox.length);
  const lastError = useItems((s) => s.lastError);
  const lastSyncedAt = useItems((s) => s.lastSyncedAt);

  const list = Object.values(items).sort((a, b) => a.updatedAt - b.updatedAt);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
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

      <form onSubmit={submit} className="flex items-end gap-2">
        <Input
          className="flex-1"
          label="New item"
          placeholder="Buy milk"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Button type="submit" variant="primary" icon={<Plus className="size-4" />}>
          Add
        </Button>
      </form>

      {list.length === 0 ? (
        <p className="text-mute">Nothing yet. Add an item, then try going offline.</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {list.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}
