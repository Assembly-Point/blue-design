/**
 * ShareBuilder.tsx: /app/share, where you keep projects and tasks and make public links of a chosen part.
 *
 * Where it lives: apps/site/src/share. Left: TaskEditor. Right: the public links, each with its live percent,
 * copy, open, edit and remove. A link is a snapshot on the server, republished on its own a moment after every
 * edit, so whoever has the link sees current progress. The open popup is in the URL (?view=new or ?view=<id>).
 */
import { pickTree, rollupAll, type ShareTask } from '@blue-design/core/share';
import { ProgressRing } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n/core';
import { Button, Dialog, EmptyState, SplitPane, useCopy } from '@blue-design/ui';
import { Check, Copy, ExternalLink, Globe, Pencil, RotateCw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { publicUrl, publish, republish, unpublish, type ViewDraft } from './api';
import { useShareT } from './catalog.share';
import { type SavedView, sampleTasks, setShare, useShare } from './store';
import { TaskEditor } from './TaskEditor';
import { ViewDialog } from './ViewDialog';

type Sync = 'ok' | 'busy' | 'failed';
const SYNC_DELAY_MS = 1200;

const readView = () => new URLSearchParams(location.search).get('view');

function useViewParam(): [string | null, (v: string | null) => void] {
  const read = readView;
  const [value, setValue] = useState(read);
  useEffect(() => {
    const on = () => setValue(read());
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  const set = useCallback((v: string | null) => {
    const url = new URL(location.href);
    if (v) url.searchParams.set('view', v);
    else url.searchParams.delete('view');
    history.pushState(history.state, '', url);
    setValue(v);
  }, []);
  return [value, set];
}

function ViewCard({
  view,
  tasks,
  sync,
  onEdit,
  onDelete,
  onRetry,
}: {
  view: SavedView;
  tasks: ShareTask[];
  sync: Sync;
  onEdit: () => void;
  onDelete: () => void;
  onRetry: () => void;
}) {
  const t = useShareT();
  const { copy, copied } = useCopy();
  const url = publicUrl(view.id);
  const progress = rollupAll(pickTree(tasks, new Set(view.chosen))).progress;
  const percent = `${Math.round(progress * 100)} %`;
  return (
    <li className="flex flex-col gap-2 rounded-blue-design border border-line bg-panel p-3">
      <div className="flex items-center gap-3">
        <ProgressRing progress={progress} size={28} label={percent} />
        <span className="min-w-0 flex-1 break-words font-semibold">{view.title}</span>
        <span className="text-mute text-sm tabular-nums">{percent}</span>
      </div>
      <span className="break-all font-mono text-mute text-xs">{url}</span>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="secondary"
          icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          onClick={() => void copy(url)}
        >
          {t(copied ? 'Site.Share.Copied.Label' : 'Site.Share.Copy.Action')}
        </Button>
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 rounded-blue-design px-3 py-1.5 text-fg text-sm no-underline hover:bg-fg/10"
        >
          <ExternalLink className="size-4" aria-hidden />
          {t('Site.Share.Open.Action')}
        </a>
        <Button variant="ghost" icon={<Pencil className="size-4" />} onClick={onEdit}>
          {t('Site.Share.Edit.Action')}
        </Button>
        <Button
          variant="ghost"
          icon={<Trash2 className="size-4" />}
          aria-label={t('Site.Share.Delete.Action')}
          title={t('Site.Share.Delete.Action')}
          onClick={onDelete}
        />
        <span className="ml-auto text-sm" role="status">
          {sync === 'busy' && <span className="text-mute">{t('Site.Share.Syncing.Label')}</span>}
          {sync === 'ok' && <span className="text-mute">{t('Site.Share.Synced.Label')}</span>}
          {sync === 'failed' && (
            <Button variant="ghost" icon={<RotateCw className="size-4" />} onClick={onRetry}>
              {t('Site.Share.SyncFailed.Label')}
            </Button>
          )}
        </span>
      </div>
    </li>
  );
}

export function ShareBuilder() {
  const t = useShareT();
  const { locale } = useLocale();
  const { tasks, views } = useShare();
  const [param, setParam] = useViewParam();
  const [sync, setSync] = useState<Record<string, Sync>>({});
  const [removing, setRemoving] = useState<SavedView | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const seeded = useRef(false);

  // A first visit gets a sample project, once, so there is something to tick.
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (tasks.length === 0 && views.length === 0)
      setShare((s) => ({ ...s, tasks: sampleTasks(locale === 'fr' ? 'fr' : 'en') }));
  }, [tasks.length, views.length, locale]);

  const push = useCallback(async (view: SavedView, all: ShareTask[]) => {
    setSync((s) => ({ ...s, [view.id]: 'busy' }));
    try {
      await republish(view, all);
      setSync((s) => ({ ...s, [view.id]: 'ok' }));
    } catch {
      setSync((s) => ({ ...s, [view.id]: 'failed' }));
    }
  }, []);

  // Republish every link a moment after the tasks change (one call per link, not per keystroke).
  const first = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: tasks are the trigger; views are pushed when saved in the popup
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (views.length === 0) return;
    const timer = setTimeout(() => {
      for (const v of views) void push(v, tasks);
    }, SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [tasks]);

  const editing = param && param !== 'new' ? views.find((v) => v.id === param) : undefined;
  const initial: ViewDraft = editing
    ? { title: editing.title, note: editing.note, chosen: editing.chosen }
    : { title: t('Site.Share.SampleTitle'), note: '', chosen: tasks.map((x) => x.id) };

  const save = async (draft: ViewDraft) => {
    if (editing) {
      const next = { ...editing, ...draft };
      await republish(next, tasks);
      setShare((s) => ({ ...s, views: s.views.map((v) => (v.id === next.id ? next : v)) }));
      setSync((s) => ({ ...s, [next.id]: 'ok' }));
    } else {
      const { id, key } = await publish(draft, tasks);
      setShare((s) => ({ ...s, views: [{ id, key, ...draft }, ...s.views] }));
      setSync((s) => ({ ...s, [id]: 'ok' }));
    }
    setParam(null);
  };

  const remove = async () => {
    if (!removing) return;
    setRemoveBusy(true);
    try {
      await unpublish(removing);
      setShare((s) => ({ ...s, views: s.views.filter((v) => v.id !== removing.id) }));
      setRemoving(null);
    } catch {
      setSync((s) => ({ ...s, [removing.id]: 'failed' }));
    } finally {
      setRemoveBusy(false);
    }
  };

  const viewsPane = (
    <section className="flex min-w-0 flex-col gap-3 p-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 flex-1 font-semibold text-lg">{t('Site.Share.Views.Title')}</h2>
        <Button
          icon={<Globe className="size-4" />}
          disabled={tasks.length === 0}
          onClick={() => setParam('new')}
        >
          {t('Site.Share.NewView.Action')}
        </Button>
      </div>
      {views.length === 0 ? (
        <EmptyState
          title={t('Site.Share.NoViews')}
          icon={<Globe aria-hidden size={24} />}
          action={
            tasks.length > 0
              ? { label: t('Site.Share.NewView.Action'), onClick: () => setParam('new') }
              : undefined
          }
        />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {views.map((v) => (
            <ViewCard
              key={v.id}
              view={v}
              tasks={tasks}
              sync={sync[v.id] ?? 'ok'}
              onEdit={() => setParam(v.id)}
              onDelete={() => setRemoving(v)}
              onRetry={() => void push(v, tasks)}
            />
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0 font-bold text-3xl tracking-tight">{t('Site.Share.Title')}</h1>
      <SplitPane
        id="share-builder"
        defaultSize={58}
        min={35}
        max={75}
        start={<TaskEditor tasks={tasks} />}
        end={viewsPane}
      />
      <ViewDialog
        open={param === 'new' || Boolean(editing)}
        tasks={tasks}
        initial={initial}
        isNew={!editing}
        onClose={() => setParam(null)}
        onSave={save}
      />
      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('Site.Share.Confirm.Title')}
        footer={
          <>
            <Button
              variant="ghost"
              icon={<X className="size-4" />}
              onClick={() => setRemoving(null)}
            >
              {t('Site.Share.Cancel.Action')}
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="size-4" />}
              loading={removeBusy}
              onClick={() => void remove()}
            >
              {t('Site.Share.Delete.Action')}
            </Button>
          </>
        }
      >
        <p className="m-0">{t('Site.Share.Confirm.Text', { title: removing?.title ?? '' })}</p>
      </Dialog>
    </div>
  );
}

export default ShareBuilder;
