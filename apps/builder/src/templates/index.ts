/**
 * templates/index.ts: the starting pages a designer can pick when making a new page.
 *
 * Where it lives: apps/builder/src/templates, read by TemplatePicker.tsx (opened from the New page
 * button in Toolbar.tsx).
 * Problem: a blank canvas is slow to start from. A designer wants a whole page (a list of
 * repositories, a card game table) that they can then change, using the same elements and
 * components as any other page.
 * What it does: lists each template with its translated name and note, and a build function that
 * returns a Project. A template is project data, the same shape as an exported JSON file, so it
 * can be opened, edited and exported like any page.
 * Gotcha: build returns fresh node ids on every call, so picking a template twice never shares
 * nodes. Every node a template uses must be a registered component, or the canvas shows it as
 * missing (templates.test.ts checks this).
 */
import type { MsgKey } from '../catalog';
import { emptyProject, type Project } from '../model';
import { cardStudioTemplate } from './card-studio';
import { chessTemplate } from './chess';
import { codeHostingTemplate } from './code-hosting';

export type Translate = (key: MsgKey) => string;

export interface PageTemplate {
  id: string;
  name: MsgKey;
  note: MsgKey;
  build: (t: Translate) => Project;
}

export const TEMPLATES: PageTemplate[] = [
  {
    id: 'blank',
    name: 'Builder.Templates.Blank.Name',
    note: 'Builder.Templates.Blank.Note',
    build: (t) => ({ ...emptyProject(), name: t('Builder.Templates.Blank.Name') }),
  },
  {
    id: 'code-hosting',
    name: 'Builder.Templates.CodeHosting.Name',
    note: 'Builder.Templates.CodeHosting.Note',
    build: codeHostingTemplate,
  },
  {
    id: 'chess',
    name: 'Builder.Templates.Chess.Name',
    note: 'Builder.Templates.Chess.Note',
    build: chessTemplate,
  },
  {
    id: 'card-studio',
    name: 'Builder.Templates.CardStudio.Name',
    note: 'Builder.Templates.CardStudio.Note',
    build: cardStudioTemplate,
  },
];
