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
      className={cn('apds-glass', className)}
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
