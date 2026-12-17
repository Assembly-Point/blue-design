import { metrics } from '@opentelemetry/api';

// Instruments from the OpenTelemetry metrics API. Without a MeterProvider they are
// no-ops, so this costs nothing until an exporter is configured.
const meter = metrics.getMeter('apds-worker');

export const httpRequests = meter.createCounter('http.server.request.count', {
  description: 'Number of HTTP requests handled by the API',
});

export const httpDuration = meter.createHistogram('http.server.request.duration', {
  description: 'Duration of HTTP requests handled by the API',
  unit: 'ms',
});
