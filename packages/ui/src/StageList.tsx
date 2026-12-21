/**
 * StageList.tsx: the read-only checklist of a long job's stages (fetch, filter, analyse, save), each with its own state.
 *
 * Where it lives: packages/ui. Show it next to Progress when a job has named steps and the person should see which
 * one is running or failed. It is not a Wizard (nothing to click or answer) and not a Progress (no single number).
 * The rules live in stageList-model.ts: stageStates() turns "the job is on stage 2" into one state per stage.
 *
 * What it gives you: an ordered list; each row has an icon and the state spelled out for screen readers, so the state
 * never rests on colour alone; an optional detail on the right ("12 found") in tabular digits; and the running icon
 * spins, or just stays still with reduced motion.
 *
 * Worth knowing: label is required and names the list for screen readers. Pass live to announce changes politely
 * while the job runs. Keep the labels short; they wrap, never crop.
 */
import { AlertTriangle, Check, Circle, CircleX, LoaderCircle, type LucideIcon } from 'lucide-react';
import { useUiT } from './catalog';
import { cn } from './cn';
import type { StageRunState } from './stageList-model';

export interface Stage {
  id: string;
  label: string;
  state: StageRunState;
  /** Short result shown on the right, for example "12 found". */
  detail?: string;
}

export interface StageListProps {
  stages: readonly Stage[];
  /** Accessible name of the list, for example "Refresh steps" in the current language. */
  label: string;
  /** Announce changes to screen readers (polite). Use while the job is running. */
  live?: boolean;
  className?: string;
}

const LOOK: Record<StageRunState, { icon: LucideIcon; color: string }> = {
  todo: { icon: Circle, color: 'text-mute' },
  active: { icon: LoaderCircle, color: 'text-fg' },
  done: { icon: Check, color: 'text-ok-ink' },
  warn: { icon: AlertTriangle, color: 'text-warn-ink' },
  error: { icon: CircleX, color: 'text-bad-ink' },
};

const STATE_KEY = {
  todo: 'Ui.StageList.Todo.Label',
  active: 'Ui.StageList.Active.Label',
  done: 'Ui.StageList.Done.Label',
  warn: 'Ui.StageList.Warn.Label',
  error: 'Ui.StageList.Error.Label',
} as const;

export function StageList({ stages, label, live = false, className }: StageListProps) {
  const t = useUiT();
  return (
    <ol
      aria-label={label}
      aria-live={live ? 'polite' : undefined}
      className={cn('m-0 flex list-none flex-col gap-1.5 p-0 text-sm', className)}
    >
      {stages.map((stage) => {
        const { icon: Icon, color } = LOOK[stage.state];
        return (
          <li
            key={stage.id}
            data-state={stage.state}
            aria-current={stage.state === 'active' ? 'step' : undefined}
            className="flex items-start gap-2"
          >
            <Icon
              aria-hidden="true"
              className={cn(
                'mt-0.5 size-4 shrink-0',
                color,
                stage.state === 'active' && 'animate-spin motion-reduce:animate-none',
              )}
            />
            <span
              className={cn('min-w-0 flex-1', stage.state === 'todo' ? 'text-mute' : 'text-fg')}
            >
              {stage.label}
              <span className="sr-only">{`, ${t(STATE_KEY[stage.state])}`}</span>
            </span>
            {stage.detail ? (
              <span className="shrink-0 text-mute tabular-nums">{stage.detail}</span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
