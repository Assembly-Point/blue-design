/**
 * SharePage.tsx: the public page behind a shared link, /design/share?v=<id>.
 *
 * Where it lives: apps/site/src/share. Layout draws it without the site's menu and footer, so it reads like a
 * note on a phone. It reloads the view every minute while open, so the reader sees progress as it happens.
 * States: loading (skeleton), missing id, not found (removed link), network error (retry), and the list.
 */
import { ShareList } from '@blue-design/data';
import { Button, Skeleton } from '@blue-design/ui';
import { RotateCw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { type Loaded, load } from './api';
import { useShareT } from './catalog.share';

const REFRESH_MS = 60_000;

function Message({ text, retry }: { text: string; retry?: () => void }) {
  const t = useShareT();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="m-0 max-w-sm text-lg">{text}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {retry && (
          <Button variant="secondary" icon={<RotateCw className="size-4" />} onClick={retry}>
            {t('Site.Share.Retry.Action')}
          </Button>
        )}
        <a
          href="/design/app/share"
          className="inline-flex items-center gap-2 rounded-blue-design px-3 py-2 text-fg no-underline hover:bg-fg/10"
        >
          <Sparkles className="size-4" aria-hidden />
          {t('Site.Share.Public.Make.Action')}
        </a>
      </div>
    </div>
  );
}

export function SharePage() {
  const t = useShareT();
  const id =
    typeof location === 'undefined' ? '' : (new URLSearchParams(location.search).get('v') ?? '');
  const [state, setState] = useState<Loaded | null>(null);

  const refresh = useCallback(async () => {
    if (!id) return;
    const next = await load(id);
    // A failed background refresh keeps the list already on screen.
    setState((prev) => (next.kind === 'error' && prev?.kind === 'ok' ? prev : next));
  }, [id]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (state?.kind === 'ok') document.title = state.view.title;
  }, [state]);

  if (!id) return <Message text={t('Site.Share.Public.Missing')} />;
  if (!state)
    return (
      <div className="mx-auto flex max-w-[40rem] flex-col gap-4 p-5" aria-busy="true">
        <Skeleton className="mx-auto h-10 w-64" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    );
  if (state.kind === 'missing') return <Message text={t('Site.Share.Public.NotFound')} />;
  if (state.kind === 'error')
    return <Message text={t('Site.Share.Public.Error')} retry={() => void refresh()} />;
  return <ShareList view={state.view} />;
}
