/**
 * TaskEditor.tsx: the projects, tasks and sub tasks behind the shared views, edited in place.
 *
 * Where it lives: apps/site/src/share, left pane of /app/share. A row: the progress circle (tap to tick), the
 * title, then for a leaf its progress and estimate; a parent shows the sum of its estimates instead. Each row can
 * take a sub task or be deleted. Every edit goes straight to the store; ShareBuilder republishes the links.
 */
import { formatMinutes, rollup, type ShareTask } from '@blue-design/core/share';
import { ProgressRing } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n/core';
import { Button, EmptyState } from '@blue-design/ui';
import { ListPlus, Plus, Trash2 } from 'lucide-react';
import { useShareT } from './catalog.share';
import { setShare } from './store';
import { addTask, newId, type Patch, removeTask, updateTask } from './tree';

const edit = (id: string, patch: Patch) =>
  setShare((s) => ({ ...s, tasks: updateTask(s.tasks, id, patch) }));

const field =
  'min-w-0 rounded-blue-design-sm border border-transparent bg-transparent px-1.5 py-1 text-fg outline-none hover:border-line focus:border-acc';

function Row({ task, depth }: { task: ShareTask; depth: number }) {
  const t = useShareT();
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const r = rollup(task);
  const leaf = !task.children?.length;
  const percent = `${Math.round(r.progress * 100)} %`;
  return (
    <li>
      <div
        className="flex flex-wrap items-center gap-x-2 gap-y-1 border-line border-b py-1.5"
        style={{ paddingInlineStart: depth * 24 }}
      >
        <ProgressRing
          progress={r.progress}
          size={22}
          label={t('Site.Share.Toggle.Label', { title: task.title, percent })}
          onToggle={
            leaf ? () => edit(task.id, { done: !task.done, progress: undefined }) : undefined
          }
        />
        <input
          aria-label={t('Site.Share.TaskTitle.Label')}
          className={`${field} flex-1 basis-32 ${depth === 0 && !leaf ? 'font-semibold' : ''}`}
          value={task.title}
          maxLength={300}
          onChange={(e) => edit(task.id, { title: e.target.value })}
        />
        <span className="ml-auto flex items-center gap-1">
          {leaf ? (
            <>
              <input
                type="number"
                inputMode="numeric"
                aria-label={t('Site.Share.Progress.Label')}
                title={t('Site.Share.Progress.Label')}
                className={`${field} w-16 text-right tabular-nums`}
                min={0}
                max={100}
                step={5}
                value={Math.round(r.progress * 100)}
                onChange={(e) => {
                  const v = Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100;
                  edit(task.id, { progress: v, done: v >= 1 });
                }}
              />
              <span className="text-mute text-sm">{t('Site.Share.Percent.Unit')}</span>
              <input
                type="number"
                inputMode="numeric"
                aria-label={t('Site.Share.Estimate.Label')}
                title={t('Site.Share.Estimate.Label')}
                className={`${field} w-16 text-right tabular-nums`}
                min={0}
                step={5}
                value={task.estimate ?? ''}
                placeholder="0"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  edit(task.id, { estimate: v > 0 ? v : undefined });
                }}
              />
              <span className="text-mute text-sm">{t('Site.Share.Minutes.Unit')}</span>
            </>
          ) : (
            <span className="px-1 text-mute text-sm tabular-nums">
              {r.estimate > 0 ? formatMinutes(r.estimate, lang) : `${r.doneCount}/${r.count}`}
            </span>
          )}
          <Button
            variant="ghost"
            icon={<ListPlus className="size-4" />}
            aria-label={t('Site.Share.AddSub.Action', { title: task.title })}
            title={t('Site.Share.AddSub.Action', { title: task.title })}
            onClick={() =>
              setShare((s) => ({
                ...s,
                tasks: addTask(s.tasks, task.id, { id: newId(), title: t('Site.Share.NewTask') }),
              }))
            }
          />
          <Button
            variant="ghost"
            icon={<Trash2 className="size-4" />}
            aria-label={t('Site.Share.Remove.Action', { title: task.title })}
            title={t('Site.Share.Remove.Action', { title: task.title })}
            onClick={() => setShare((s) => ({ ...s, tasks: removeTask(s.tasks, task.id) }))}
          />
        </span>
      </div>
      {!leaf && (
        <ul className="m-0 list-none p-0">
          {task.children?.map((c) => (
            <Row key={c.id} task={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function TaskEditor({ tasks }: { tasks: ShareTask[] }) {
  const t = useShareT();
  const addProject = () =>
    setShare((s) => ({
      ...s,
      tasks: addTask(s.tasks, null, {
        id: newId(),
        title: t('Site.Share.NewProject'),
        children: [{ id: newId(), title: t('Site.Share.NewTask') }],
      }),
    }));
  return (
    <section className="flex min-w-0 flex-col gap-3 p-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 flex-1 font-semibold text-lg">{t('Site.Share.Tasks.Title')}</h2>
        <Button variant="secondary" icon={<Plus className="size-4" />} onClick={addProject}>
          {t('Site.Share.AddProject.Action')}
        </Button>
      </div>
      {tasks.length === 0 ? (
        <EmptyState
          title={t('Site.Share.NoTasks')}
          action={{ label: t('Site.Share.AddProject.Action'), onClick: addProject }}
        />
      ) : (
        <ul className="m-0 list-none p-0">
          {tasks.map((task) => (
            <Row key={task.id} task={task} depth={0} />
          ))}
        </ul>
      )}
    </section>
  );
}
