/**
 * SkeletonGallery.tsx: every skeleton preset on one page, with a switch to the real content.
 *
 * Where it lives: packages/ui, shown on the design wiki next to the spinners, so a developer can see
 * each loading shape and how it turns into content.
 *
 * What it gives you: SkeletonGallery draws each preset in a grid. The toggle switches every block
 * between skeleton and content, through the same LoadingView that apps use.
 *
 * Worth knowing: display only. The content side is placeholder text, not real data.
 */
import { Eye, EyeOff } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';
import { LoadingView } from './LoadingView';
import type { LoadState } from './loadPhase';
import {
  SkeletonAvatar,
  SkeletonCard,
  SkeletonDetail,
  SkeletonForm,
  SkeletonGrid,
  SkeletonList,
  SkeletonPage,
  SkeletonTable,
  SkeletonText,
} from './SkeletonPresets';

function Sample({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('min-w-0', className)}>{children}</div>;
}

/** Every preset, and a switch that shows the loaded content in their place. */
export function SkeletonGallery() {
  const t = useUiT();
  const [loaded, setLoaded] = useState(false);
  const state: LoadState = loaded ? { hasData: true } : { hasData: false, isPending: true };
  const Icon = loaded ? EyeOff : Eye;

  const real = (text: string) => <p className="m-0 text-sm text-mute">{text}</p>;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={loaded}
          onClick={() => setLoaded((v) => !v)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line px-3 hover:bg-mute/10 active:bg-mute/20"
        >
          <Icon className="size-4" aria-hidden />
          {t('Ui.Skeleton.Gallery.Toggle.Label')}
        </button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonText />}>
            {real('Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod.')}
          </LoadingView>
        </Sample>
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonAvatar />}>
            <span className="inline-block size-10 rounded-full bg-mute/20" />
          </LoadingView>
        </Sample>
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonCard />}>
            {real('Card content')}
          </LoadingView>
        </Sample>
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonList rows={3} avatar />}>
            {real('List content')}
          </LoadingView>
        </Sample>
        <Sample className="sm:col-span-2">
          <LoadingView state={state} skeleton={<SkeletonTable rows={3} columns={3} />}>
            {real('Table content')}
          </LoadingView>
        </Sample>
        <Sample className="sm:col-span-2">
          <LoadingView state={state} skeleton={<SkeletonPage blocks={2} />}>
            {real('Page content')}
          </LoadingView>
        </Sample>
        <Sample className="sm:col-span-2">
          <LoadingView state={state} skeleton={<SkeletonGrid tiles={4} />}>
            {real('Grid content')}
          </LoadingView>
        </Sample>
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonForm fields={2} />}>
            {real('Form content')}
          </LoadingView>
        </Sample>
        <Sample>
          <LoadingView state={state} skeleton={<SkeletonDetail />}>
            {real('Detail content')}
          </LoadingView>
        </Sample>
      </div>
    </div>
  );
}
