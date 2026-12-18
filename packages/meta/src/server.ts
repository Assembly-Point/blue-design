/**
 * server.ts: the server-only entry of @blue-design/meta (Hono route and resvg PNG rendering)
 * Import this from a Worker or Node. A browser bundle imports the main entry (or ./client) instead, so it never pulls resvg-wasm or Hono.
 */
export { type FontBuffers, svgToPng } from './render.js';
export { type OgRouteOptions, ogRoute } from './route.js';
