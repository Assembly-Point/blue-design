/**
 * graphSample.ts: the sample workflow of the node editor: water, readings and orders of Ferme Bleuet.
 *
 * Where it lives: apps/site/src/demo, read by GraphDemo.tsx.
 * Problem: the node editor needs a page where its wires, groups and problems are visible, and a farm
 * graph shows them better than abstract boxes: water from the well, a soil probe that reads moisture,
 * a planner that opens the valves, and buyer orders that pack the picked berries into crates.
 * What it does: nine nodes of three kinds (source, process, output), typed pins, one group (irrigation),
 * and one wire that breaks the type rules (a buyer order plugged into the planner's water input), so the
 * page shows a real problem.
 * Gotcha: the graph is built directly, not with connect(), so the bad wire survives on purpose.
 * Labels are catalog keys: pass a translator in and the sample follows the language.
 */
import type { Graph } from '@blue-design/charts';

export type SampleLabel = (key: SampleKey) => string;

export const SAMPLE_NODE_KEYS = {
  pump: 'Demo.Orchard.Node.Pump',
  orders: 'Demo.Orchard.Node.Orders',
  picked: 'Demo.Orchard.Node.Picked',
  filter: 'Demo.Orchard.Node.Filter',
  probe: 'Demo.Orchard.Node.Probe',
  planner: 'Demo.Orchard.Node.Planner',
  pack: 'Demo.Orchard.Node.Pack',
  valves: 'Demo.Orchard.Node.Valves',
  ship: 'Demo.Orchard.Node.Ship',
  group: 'Demo.Orchard.Group.Irrigation',
} as const;

export type SampleKey = (typeof SAMPLE_NODE_KEYS)[keyof typeof SAMPLE_NODE_KEYS];

/** The sample workflow. `label` turns each catalog key into the text shown on the node. */
export function sampleGraph(label: SampleLabel): Graph {
  return {
    nodes: [
      {
        id: 'pump',
        label: label(SAMPLE_NODE_KEYS.pump),
        kind: 'source',
        x: 0,
        y: 0,
        inputs: [],
        outputs: ['water'],
        outTypes: ['water'],
      },
      {
        id: 'orders',
        label: label(SAMPLE_NODE_KEYS.orders),
        kind: 'source',
        x: 0,
        y: 450,
        inputs: [],
        outputs: ['order'],
        outTypes: ['order'],
      },
      {
        id: 'picked',
        label: label(SAMPLE_NODE_KEYS.picked),
        kind: 'source',
        x: 266,
        y: 310,
        inputs: [],
        outputs: ['berries'],
        outTypes: ['berries'],
      },
      {
        id: 'filter',
        label: label(SAMPLE_NODE_KEYS.filter),
        kind: 'process',
        x: 266,
        y: 0,
        inputs: ['water'],
        inTypes: ['water'],
        outputs: ['water'],
        outTypes: ['water'],
      },
      {
        id: 'probe',
        label: label(SAMPLE_NODE_KEYS.probe),
        kind: 'process',
        x: 590,
        y: 0,
        inputs: ['water'],
        inTypes: ['water'],
        outputs: ['reading'],
        outTypes: ['reading'],
      },
      {
        id: 'planner',
        label: label(SAMPLE_NODE_KEYS.planner),
        kind: 'process',
        x: 856,
        y: 110,
        inputs: ['reading', 'water'],
        inTypes: ['reading', 'water'],
        outputs: ['plan'],
        outTypes: ['plan'],
      },
      {
        id: 'valves',
        label: label(SAMPLE_NODE_KEYS.valves),
        kind: 'output',
        x: 1108,
        y: 0,
        inputs: ['plan'],
        inTypes: ['plan'],
        outputs: [],
      },
      {
        id: 'pack',
        label: label(SAMPLE_NODE_KEYS.pack),
        kind: 'process',
        x: 590,
        y: 310,
        inputs: ['berries', 'order'],
        inTypes: ['berries', 'order'],
        outputs: ['crates'],
        outTypes: ['crates'],
      },
      {
        id: 'ship',
        label: label(SAMPLE_NODE_KEYS.ship),
        kind: 'output',
        x: 1108,
        y: 310,
        inputs: ['crates'],
        inTypes: ['crates'],
        outputs: [],
      },
    ],
    edges: [
      { id: 'w1', from: { node: 'pump', pin: 0 }, to: { node: 'filter', pin: 0 } },
      { id: 'w2', from: { node: 'filter', pin: 0 }, to: { node: 'probe', pin: 0 } },
      { id: 'w3', from: { node: 'probe', pin: 0 }, to: { node: 'planner', pin: 0 } },
      { id: 'w4', from: { node: 'planner', pin: 0 }, to: { node: 'valves', pin: 0 } },
      { id: 'w5', from: { node: 'picked', pin: 0 }, to: { node: 'pack', pin: 0 } },
      { id: 'w6', from: { node: 'orders', pin: 0 }, to: { node: 'pack', pin: 1 } },
      { id: 'w7', from: { node: 'pack', pin: 0 }, to: { node: 'ship', pin: 0 } },
      // Invalid on purpose: a buyer order cannot feed the water input of the planner.
      { id: 'w8', from: { node: 'orders', pin: 0 }, to: { node: 'planner', pin: 1 } },
    ],
    groups: [
      { id: 'irrigation', label: label(SAMPLE_NODE_KEYS.group), members: ['probe', 'planner'] },
    ],
  };
}
