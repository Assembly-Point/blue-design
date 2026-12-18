/**
 * index.ts: public entry point of the map system (an interactive map with layers and a selected event)
 *
 * Context: a Blue Design app that shows places imports the map from '@blue-design/systems'. The app passes its
 * events and categories in, and the map takes care of drawing, selecting and sharing the view.
 * What it exposes: the map screen (MapShell) and the pure map model (model), with the event and layer
 * types, the layer diff, the event picking, the neighbour lookup for previous and next, and the URL helpers.
 * Gotcha: this file only re-exports, so importing it does not load the map engine by itself. Only
 * rendering MapShell does.
 */
export * from './MapShell';
export * from './model';
