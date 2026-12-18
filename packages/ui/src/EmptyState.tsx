/**
 * EmptyState.tsx: what a screen shows when there is nothing in it yet, with the next step.
 *
 * Where it lives: packages/ui. Use it wherever a list, table or page can be empty. Say what is
 * missing in a few words, and give one button that starts the first item, instead of a bare
 * "No files found".
 *
 * What it gives you: an optional icon (an inbox by default), a title, and an optional action
 * button that carries its own icon. Without an action it is only the title, so a view that has
 * nothing to offer does not invent a button.
 *
 * Worth knowing: the title is the message, so keep it to one sentence. The action is a plain
 * Button, so it follows the same popup and focus rules as every other button in the system.
 */
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { cn } from './cn';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
}

export interface EmptyStateProps {
  title: string;
  /** Defaults to an inbox icon. Pass null to show the title alone. */
  icon?: ReactNode | null;
  action?: EmptyStateAction;
  className?: string;
}

export function EmptyState({ title, icon, action, className }: EmptyStateProps) {
  const glyph = icon === null ? null : (icon ?? <Inbox aria-hidden="true" size={24} />);
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-blue-design-sm border border-dashed border-line p-6 text-center',
        className,
      )}
    >
      {glyph && <span className="text-mute">{glyph}</span>}
      <p className="m-0 break-words text-fg">{title}</p>
      {action && (
        <Button
          variant="primary"
          icon={action.icon ?? <Inbox aria-hidden="true" size={16} />}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
