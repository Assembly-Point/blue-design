/**
 * otel.ts: the tracing middleware that wraps every API request in a span
 * OpenTelemetry tracing records how long each request takes and where time goes, which is the first thing to check when the API feels slow.
 * The tracing middleware starts a span per request, records the method, route and status, and closes it when the response is ready.
 * It also feeds the request count and duration metrics from telemetry/metrics.ts, and writes one structured log line per request.
 * The tracer uses a console exporter for now, so the spans show up in the Worker logs without a collector.
 * When a real collector exists, swap the exporter here and no route has to change.
 */

import { context, SpanStatusCode, trace } from '@opentelemetry/api';
import {
  BasicTracerProvider,
  ConsoleSpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base';
import type { MiddlewareHandler } from 'hono';
import { log } from './telemetry/log';
import { httpDuration, httpRequests } from './telemetry/metrics';

// Minimal tracing hook. Swap ConsoleSpanExporter for an OTLP exporter when a collector exists.
const provider = new BasicTracerProvider({
  spanProcessors: [new SimpleSpanProcessor(new ConsoleSpanExporter())],
});
const tracer = provider.getTracer('blue-design-worker');

/** Traces, one structured log line and request metrics for every API request. */
export const tracing = (): MiddlewareHandler => async (c, next) => {
  const path = new URL(c.req.url).pathname;
  const span = tracer.startSpan(`${c.req.method} ${path}`, {
    attributes: { 'http.method': c.req.method, 'http.url': c.req.url },
  });
  const spanContext = trace.setSpan(context.active(), span);
  const started = Date.now();
  try {
    await context.with(spanContext, next);
    span.setAttribute('http.status_code', c.res.status);
  } catch (e) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: String(e) });
    throw e;
  } finally {
    const durationMs = Date.now() - started;
    const status = c.res.status;
    const attributes = { method: c.req.method, path, status };
    httpRequests.add(1, attributes);
    httpDuration.record(durationMs, attributes);
    context.with(spanContext, () =>
      log(status >= 500 ? 'error' : 'info', 'request', { ...attributes, durationMs }),
    );
    span.end();
  }
};

export { trace };
