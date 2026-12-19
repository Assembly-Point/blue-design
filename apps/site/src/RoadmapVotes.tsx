/**
 * RoadmapVotes.tsx: the "vote for what you want next" list shown under the roadmap.
 *
 * Where it lives: apps/site/src, a section at the bottom of Roadmap.tsx.
 * Problem: the team needs to hear which roadmap items people care about most, without accounts.
 * What it does: loads the live vote list from the Worker (useVoteList) and lets each visitor vote
 * once per item (useSetVote). Counts and errors are shown in the page's own language.
 * Gotcha: the one-vote-per-item rule is enforced on the server, not here. The page only shows what the server accepts.
 */
import { cn, SkeletonList } from '@blue-design/ui';
import { AlertTriangle, ThumbsUp } from 'lucide-react';
import { useSiteT } from './i18n';
import { useSetVote, useVoteList } from './systemApi';

/** Live vote list from the worker. Each visitor gets one vote per item, server-side. */
export function RoadmapVotes() {
  const t = useSiteT();
  const { data, isPending, isError } = useVoteList();
  const setVote = useSetVote();

  return (
    <section aria-labelledby="votes-title" className="mt-10">
      <h2 id="votes-title" className="mt-0 mb-1 text-xl font-semibold">
        {t('Site.Votes.Title')}
      </h2>
      <p className="mt-0 mb-4 text-sm text-mute">{t('Site.Votes.Description')}</p>
      {isPending && <SkeletonList rows={3} label={t('Site.Votes.Loading')} />}
      {isError && (
        <p role="alert" className="flex items-center gap-2 text-sm text-bad">
          <AlertTriangle className="size-4" aria-hidden />
          {t('Site.Votes.Load.Error')}
        </p>
      )}
      {data && data.items.length === 0 && <p className="text-mute">{t('Site.Votes.Empty')}</p>}
      {setVote.isError && (
        <p role="status" className="mt-0 mb-3 text-sm text-bad">
          {t('Site.Votes.Save.Error')}
        </p>
      )}
      {data && data.items.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {[...data.items]
            .sort((a, b) => b.votes - a.votes || a.title.localeCompare(b.title))
            .map((i) => (
              <li
                key={i.id}
                className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <span className="block break-words">{i.title}</span>
                  <span className="block text-xs text-mute">{i.group}</span>
                </div>
                <button
                  type="button"
                  aria-pressed={i.voted}
                  aria-label={`${i.voted ? t('Site.Votes.Remove.Action') : t('Site.Votes.Add.Action')}, ${i.votes}`}
                  onClick={() => setVote.mutate({ id: i.id, voted: !i.voted })}
                  className={cn(
                    'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md border border-line px-3 font-medium tabular-nums transition-colors hover:bg-panel',
                    i.voted ? 'text-ok' : 'text-mute',
                  )}
                >
                  <ThumbsUp className="size-4" aria-hidden />
                  {i.votes}
                </button>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
