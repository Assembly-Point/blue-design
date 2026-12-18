/**
 * RuleChain.tsx: a rule drawn as nodes, trigger then action, the way the node editor draws a workflow.
 *
 * Where it lives: packages/automations, used by the rule cards and the template cards on the Automations page.
 * What it does: one icon tile per step in the step's colour (trigger, then action), joined by a chevron. With
 * `labels` each tile also shows what the step is, so a rule card reads at a glance.
 * Colours are --ap-chart-* tokens, so the tiles follow every skin and both themes.
 */
import { Bell, ChevronRight, Clock, Database, type LucideIcon, Terminal } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Action, Trigger } from './model';

export type StepKind = 'schedule' | 'data' | 'notify' | 'command';

const STEP: Record<StepKind, { Icon: LucideIcon; color: string }> = {
  schedule: { Icon: Clock, color: 'var(--ap-chart-1)' },
  data: { Icon: Database, color: 'var(--ap-chart-2)' },
  notify: { Icon: Bell, color: 'var(--ap-chart-4)' },
  command: { Icon: Terminal, color: 'var(--ap-chart-3)' },
};

export const triggerStep = (tr: Pick<Trigger, 'kind'>): StepKind => tr.kind;
export const actionStep = (a: Pick<Action, 'kind'>): StepKind => a.kind;

export function StepTile({ kind, label }: { kind: StepKind; label?: string }) {
  const { Icon, color } = STEP[kind];
  const tint = { '--step': color } as CSSProperties;
  return (
    <span className="inline-flex min-w-0 items-center gap-2" style={tint}>
      <span
        className="grid size-9 shrink-0 place-items-center rounded-lg"
        style={{
          background: 'color-mix(in srgb, var(--step) 20%, transparent)',
          color: 'var(--step)',
        }}
      >
        <Icon className="size-[18px]" aria-hidden />
      </span>
      {label && <span className="min-w-0 break-words text-sm">{label}</span>}
    </span>
  );
}

export function RuleChain({
  trigger,
  action,
  triggerLabel,
  actionLabel,
}: {
  trigger: StepKind;
  action: StepKind;
  triggerLabel?: string;
  actionLabel?: string;
}) {
  // With labels the steps are wide: stack them on phones (down chevron) instead of letting the chevron dangle.
  const stack = Boolean(triggerLabel || actionLabel);
  return (
    <span
      className={
        stack
          ? 'flex flex-col items-start gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-2'
          : 'flex flex-wrap items-center gap-x-2 gap-y-2'
      }
    >
      <StepTile kind={trigger} label={triggerLabel} />
      <ChevronRight
        className={`size-4 shrink-0 text-mute ${stack ? 'ml-2.5 rotate-90 sm:ml-0 sm:rotate-0' : ''}`}
        aria-hidden
      />
      <StepTile kind={action} label={actionLabel} />
    </span>
  );
}
