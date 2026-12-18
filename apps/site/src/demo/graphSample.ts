/**
 * graphSample.ts: a realistic sample workflow for the node editor demo page.
 *
 * Where it lives: apps/site/src/demo, read by GraphDemo.tsx.
 * Problem: the node editor had no page, so nobody could see its wires, groups or problems.
 * What it does: nine nodes of three kinds (source, process, output), typed pins, one group, and one
 * wire that breaks the type rules (text into files), so the page shows a real problem.
 * Gotcha: the graph is built directly, not with connect(), so the bad wire survives on purpose.
 * Labels are catalog keys: pass a translator in and the sample follows the language.
 */
import type { Graph } from '@blue-design/charts';

export type SampleLabel = (key: SampleKey) => string;

export const SAMPLE_NODE_KEYS = {
  load: 'Site.Demo.Graph.Node.Load',
  template: 'Site.Demo.Graph.Node.Template',
  dedupe: 'Site.Demo.Graph.Node.Dedupe',
  exif: 'Site.Demo.Graph.Node.Exif',
  geo: 'Site.Demo.Graph.Node.Geo',
  rename: 'Site.Demo.Graph.Node.Rename',
  map: 'Site.Demo.Graph.Node.Map',
  exportFiles: 'Site.Demo.Graph.Node.ExportFiles',
  csv: 'Site.Demo.Graph.Node.Csv',
  group: 'Site.Demo.Graph.Group.Prep',
} as const;

export type SampleKey = (typeof SAMPLE_NODE_KEYS)[keyof typeof SAMPLE_NODE_KEYS];

/** The sample workflow. `label` turns each catalog key into the text shown on the node. */
export function sampleGraph(label: SampleLabel): Graph {
  return {
    nodes: [
      {
        id: 'load',
        label: label(SAMPLE_NODE_KEYS.load),
        kind: 'source',
        x: 0,
        y: 0,
        inputs: [],
        outputs: ['files'],
        outTypes: ['files'],
      },
      {
        id: 'template',
        label: label(SAMPLE_NODE_KEYS.template),
        kind: 'source',
        x: 0,
        y: 330,
        inputs: [],
        outputs: ['text'],
        outTypes: ['text'],
      },
      {
        id: 'dedupe',
        label: label(SAMPLE_NODE_KEYS.dedupe),
        kind: 'process',
        x: 266,
        y: 0,
        inputs: ['files'],
        inTypes: ['files'],
        outputs: ['files'],
        outTypes: ['files'],
      },
      {
        id: 'exif',
        label: label(SAMPLE_NODE_KEYS.exif),
        kind: 'process',
        x: 590,
        y: 0,
        inputs: ['files'],
        inTypes: ['files'],
        outputs: ['meta'],
        outTypes: ['meta'],
      },
      {
        id: 'geo',
        label: label(SAMPLE_NODE_KEYS.geo),
        kind: 'process',
        x: 856,
        y: 330,
        inputs: ['meta', 'files'],
        inTypes: ['meta', 'files'],
        outputs: ['place'],
        outTypes: ['place'],
      },
      {
        id: 'map',
        label: label(SAMPLE_NODE_KEYS.map),
        kind: 'output',
        x: 1108,
        y: 0,
        inputs: ['place'],
        inTypes: ['place'],
        outputs: [],
      },
      {
        id: 'rename',
        label: label(SAMPLE_NODE_KEYS.rename),
        kind: 'process',
        x: 590,
        y: 210,
        inputs: ['files', 'text'],
        inTypes: ['files', 'text'],
        outputs: ['files'],
        outTypes: ['files'],
      },
      {
        id: 'export',
        label: label(SAMPLE_NODE_KEYS.exportFiles),
        kind: 'output',
        x: 1108,
        y: 290,
        inputs: ['files'],
        inTypes: ['files'],
        outputs: [],
      },
      {
        id: 'csv',
        label: label(SAMPLE_NODE_KEYS.csv),
        kind: 'output',
        x: 1108,
        y: 145,
        inputs: ['meta'],
        inTypes: ['meta'],
        outputs: [],
      },
    ],
    edges: [
      { id: 'w1', from: { node: 'load', pin: 0 }, to: { node: 'dedupe', pin: 0 } },
      { id: 'w2', from: { node: 'dedupe', pin: 0 }, to: { node: 'exif', pin: 0 } },
      { id: 'w3', from: { node: 'dedupe', pin: 0 }, to: { node: 'rename', pin: 0 } },
      { id: 'w4', from: { node: 'template', pin: 0 }, to: { node: 'rename', pin: 1 } },
      { id: 'w5', from: { node: 'rename', pin: 0 }, to: { node: 'export', pin: 0 } },
      { id: 'w6', from: { node: 'exif', pin: 0 }, to: { node: 'geo', pin: 0 } },
      { id: 'w7', from: { node: 'exif', pin: 0 }, to: { node: 'csv', pin: 0 } },
      { id: 'w8', from: { node: 'geo', pin: 0 }, to: { node: 'map', pin: 0 } },
      // Invalid on purpose: text cannot go into a files input.
      { id: 'w9', from: { node: 'template', pin: 0 }, to: { node: 'geo', pin: 1 } },
    ],
    groups: [{ id: 'prep', label: label(SAMPLE_NODE_KEYS.group), members: ['exif', 'geo'] }],
  };
}
