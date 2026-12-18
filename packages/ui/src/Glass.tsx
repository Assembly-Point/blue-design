/**
 * Glass.tsx: the "liquid glass" panel used for floating surfaces.
 *
 * Where it lives: packages/ui, one of the visual building blocks every app shares. Use it
 * for panels and cards that should look like frosted glass over the page behind them.
 *
 * What it gives you: a plain div that takes the blue-design-glass class (blur, a bright rim and a
 * specular highlight, all defined in the theme CSS). On every pointer move it writes the
 * pointer position into the --mx and --my CSS variables, so the highlight follows the cursor.
 *
 * Worth knowing: it only sets two CSS variables and forwards every other prop, so it is safe
 * to add classes, handlers and refs to it. Your own onPointerMove still runs.
 */
import type { HTMLAttributes } from 'react';
import { cn } from './cn';

/** Liquid glass panel: blur, a bright rim and a specular highlight that follows the pointer. */
export function Glass({
  className,
  children,
  onPointerMove,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('blue-design-glass', className)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
        onPointerMove?.(e);
      }}
      {...rest}
    >
      <div className="relative">{children}</div>
    </div>
  );
}
