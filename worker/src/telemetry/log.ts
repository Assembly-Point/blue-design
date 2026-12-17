/**
 * log.ts: writes structured log lines that carry the current trace id
 * Logs in production are only useful if they can be matched to a request, so this function adds the trace id to every line.
 * log(level, message, fields) writes one JSON object per line, which the Worker console keeps and any collector can parse.
 * When an OpenTelemetry span is active, the trace id and span id are added automatically, so one request's logs line up.
 * LogLevel limits the choices to debug, info, warn and error, so typos are caught at compile time.
 * Use this helper rather than console.log in the worker, so every log line has the same shape.
 */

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
