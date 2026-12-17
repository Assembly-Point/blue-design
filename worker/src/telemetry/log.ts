import { trace } from '@opentelemetry/api';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Structured JSON log line, correlated with the active trace when one exists.
 * Workers capture console output, so one JSON object per line is enough to ship
 * to any OTLP-compatible backend later without changing call sites.
 */
export function log(
  level: LogLevel,
  message: string,
  attributes: Record<string, string | number | boolean> = {},
): void {
  const ctx = trace.getActiveSpan()?.spanContext();
  const record = {
    time: new Date().toISOString(),
    severity: level.toUpperCase(),
    message,
    ...(ctx ? { trace_id: ctx.traceId, span_id: ctx.spanId } : {}),
    attributes,
  };
  const line = JSON.stringify(record);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}
