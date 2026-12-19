/**
 * shared.tsx: the frame and the readouts every Inputs page uses.
 *
 * Where it lives: apps/site/src/inputs. Each input page is a small file that fills this frame.
 * What it does: InputsPage adds the back link to the Inputs root, the title and the lead. Readout is
 * one labelled value. Stage is the bordered panel that holds an interactive area.
 * Gotcha: keep the area of each test touch-friendly (touch-action none where the page reads drags).
 */
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { H1, Lead } from '../Headings';
import { useInputsT } from './i18n';

export function InputsPage({
  title,
  lead,
  children,
  wide,
}: {
  title: string;
  lead: string;
  children: ReactNode;
  /** A page with a side panel needs more than the reading width. */
  wide?: boolean;
}) {
  const t = useInputsT();
  return (
    <div className={`flex flex-col gap-5 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
      <Link
        to="/demo/inputs"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-mute hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t('Inputs.Back')}
      </Link>
      <div>
        <H1>{title}</H1>
        <Lead>{lead}</Lead>
      </div>
      {children}
    </div>
  );
}

/** The message key of each pointer kind, from PointerEvent.pointerType. */
export const POINTER_KEYS: Record<
  string,
  'Inputs.Pointer.Mouse' | 'Inputs.Pointer.Pen' | 'Inputs.Pointer.Touch'
> = {
  mouse: 'Inputs.Pointer.Mouse',
  pen: 'Inputs.Pointer.Pen',
  touch: 'Inputs.Pointer.Touch',
};

export function Readout({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-blue-design-sm border border-line bg-panel px-3 py-2">
      <span className="text-xs text-mute">{label}</span>
      <span className="truncate text-sm font-semibold tabular-nums">{value}</span>
    </div>
  );
}

export function Stage({
  children,
  className = '',
  scroll = false,
}: {
  children: ReactNode;
  className?: string;
  /** A stage that scrolls sideways takes focus, so keyboard users can reach its content. */
  scroll?: boolean;
}) {
  return (
    <div
      tabIndex={scroll ? 0 : undefined}
      className={`rounded-blue-design border border-line bg-panel p-4 ${className}`}
    >
      {children}
    </div>
  );
}
