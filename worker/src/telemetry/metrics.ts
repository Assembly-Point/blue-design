/**
 * metrics.ts: the counters and timers that describe the API traffic
 * These are the numbers behind the dashboards: how many requests came in and how long each one took.
 * httpRequests counts each request and httpDuration records how long it took, using the OpenTelemetry metrics names.
 * The instruments are created from one meter called blue-design-worker, so every exporter sees them under the same name.
 * Without a MeterProvider configured they do nothing, so the code costs nothing until a metrics backend is added.
 * The otel.ts middleware is the only caller, which keeps the numbers consistent.
 */

import { metrics } from '@opentelemetry/api';

// Instruments from the OpenTelemetry metrics API. Without a MeterProvider they are
// no-ops, so this costs nothing until an exporter is configured.
const meter = metrics.getMeter('blue-design-worker');

export const httpRequests = meter.createCounter('http.server.request.count', {
  description: 'Number of HTTP requests handled by the API',
});

export const httpDuration = meter.createHistogram('http.server.request.duration', {
  description: 'Duration of HTTP requests handled by the API',
  unit: 'ms',
});
