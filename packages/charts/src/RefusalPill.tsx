/**
 * RefusalPill.tsx: the reason a wire was refused, drawn in the graph next to the input pin it was
 * dropped on. The text is the reason itself (for example "texte ne peut pas se connecter à fichiers"),
 * so the cause is readable without hovering. Sizes divide by the zoom so it stays legible.
 */
interface Props {
  at: { x: number; y: number };
  text: string;
  k: number;
}

export function RefusalPill({ at, text, k }: Props) {
  // Constant size on screen: the pill is a message, so it does not shrink when the graph is zoomed out.
  const s = 1 / Math.max(0.2, k);
  const h = 22 * s;
  const w = (text.length * 6.6 + 22) * s;
  const x = at.x + 10 * s;
  const y = at.y + 8 * s;
  return (
    <g pointerEvents="none">
      <title>{text}</title>
      <rect x={x} y={y} width={w} height={h} rx={4 * s} fill="var(--ap-danger)" />
      {/* Inline style: charts.css sets `.apc-svg text` size and colour, which would win over attributes. */}
      <text
        x={x + 8 * s}
        y={y + h / 2}
        dominantBaseline="middle"
        style={{ fontSize: 12 * s, fill: 'var(--ap-bg)' }}
      >
        {`✕ ${text}`}
      </text>
    </g>
  );
}
