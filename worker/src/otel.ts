import { SpanStatusCode, trace } from '@opentelemetry/api';
import {
  BasicTracerProvider,
  ConsoleSpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base';
import type { MiddlewareHandler } from 'hono';

// Minimal tracing hook. Swap ConsoleSpanExporter for an OTLP exporter when a collector exists.
const provider = new BasicTracerProvider({
  spanProcessors: [new SimpleSpanProcessor(new ConsoleSpanExporter())],
});
const tracer = provider.getTracer('apds-worker');

export const tracing = (): MiddlewareHandler => async (c, next) => {
  const span = tracer.startSpan(`${c.req.method} ${new URL(c.req.url).pathname}`, {
    attributes: { 'http.method': c.req.method, 'http.url': c.req.url },
  });
  try {
    await next();
    span.setAttribute('http.status_code', c.res.status);
  } catch (e) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: String(e) });
    throw e;
  } finally {
    span.end();
  }
};

export { trace };
