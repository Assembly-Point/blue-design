/**
 * tool-rail-model.ts: the rules of a Photoshop-like tool rail, free of React.
 * Ported from the Card Studio shape rail: a group slot remembers the last tool picked from it.
 */

export interface ToolEntry<Icon = unknown> {
  id: string;
  label: string;
  icon: Icon;
  /** Shown in the tooltip as "Label (R)". Binding the key is the app's job. */
  shortcut?: string;
}

export interface ToolGroupEntry<Icon = unknown> {
  id: string;
  /** Names the group for screen readers. */
  label: string;
  /** The first tool is the one the slot shows until another is picked. */
  tools: readonly ToolEntry<Icon>[];
}

export type RailItem<Icon = unknown> =
  ToolEntry<Icon> | ToolGroupEntry<Icon> | { id: string; separator: true };

export function isGroup<Icon>(item: RailItem<Icon>): item is ToolGroupEntry<Icon> {
  return 'tools' in item;
}

/** The tool a group slot shows: the active one, else the last one used, else the first. */
export function slotTool<Icon>(
  group: ToolGroupEntry<Icon>,
  activeId: string,
  remembered: ReadonlyMap<string, string>,
): ToolEntry<Icon> | undefined {
  const byId = (id: string | undefined) => group.tools.find((tool) => tool.id === id);
  return byId(activeId) ?? byId(remembered.get(group.id)) ?? group.tools[0];
}

/**
 * A click on a group slot: an inactive group selects its shown tool straight away; the active group
 * (or an open one) toggles its list, so every group works with one click either way.
 */
export function pressGroup<Icon>(
  group: ToolGroupEntry<Icon>,
  activeId: string,
  isOpen: boolean,
): 'select' | 'open' | 'close' {
  if (isOpen) return 'close';
  return group.tools.some((tool) => tool.id === activeId) ? 'open' : 'select';
}
