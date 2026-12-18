/**
 * demoPages.ts: every live demo page of the app, for the side panel and the command palette.
 *
 * Where it lives: apps/site/src. Read by nav.tsx (side panel) and Layout.tsx (command palette).
 * Problem: the demo app has a dozen pages but the wiki linked only to its front door, so pages like
 * 3D were reachable only by typing the address.
 * What it does: lists each demo route (under /demo, in the same app as the docs) with its label key.
 * Gotcha: add a demo route here when you add it to demo/routes.tsx and to scripts/routes.mjs.
 */
import {
  BookOpen,
  Boxes,
  Camera,
  Cloud,
  Crown,
  Database,
  FileText,
  Gamepad2,
  GitBranch,
  Keyboard,
  ListOrdered,
  type LucideIcon,
  Mail,
  Maximize2,
  MessageSquare,
  Settings,
  Sheet,
  Smartphone,
  SquareStack,
  Ticket,
  Volume2,
  Workflow,
} from 'lucide-react';

export interface DemoPage {
  /** Path under /demo, no slashes. Empty for the front page. */
  slug: string;
  key: string;
  Icon: LucideIcon;
}

export const DEMO_PAGES: DemoPage[] = [
  { slug: '', key: 'Site.Demo.Page.Components.Title', Icon: SquareStack },
  { slug: 'sync', key: 'Site.Demo.Page.Sync.Title', Icon: Cloud },
  { slug: 'assistant', key: 'Site.Demo.Page.Assistant.Title', Icon: MessageSquare },
  { slug: 'audio', key: 'Site.Demo.Page.Audio.Title', Icon: Volume2 },
  { slug: 'camera', key: 'Site.Demo.Page.Camera.Title', Icon: Camera },
  { slug: 'chess-board', key: 'Site.Demo.Page.ChessBoard.Title', Icon: Crown },
  { slug: 'pager', key: 'Site.Demo.Page.Pager.Title', Icon: BookOpen },
  { slug: 'shell', key: 'Site.Demo.Page.Shell.Title', Icon: Smartphone },
  { slug: 'wizard', key: 'Site.Demo.Page.Wizard.Title', Icon: ListOrdered },
  { slug: 'lightbox', key: 'Site.Demo.Page.Lightbox.Title', Icon: Maximize2 },
  { slug: 'image-viewer', key: 'Site.Demo.Page.ImageViewer.Title', Icon: Maximize2 },
  { slug: 'inputs', key: 'Site.Demo.Page.Inputs.Title', Icon: Keyboard },
  { slug: 'data', key: 'Site.Demo.Page.Data.Title', Icon: Database },
  { slug: 'settings', key: 'Site.Demo.Page.Settings.Title', Icon: Settings },
  { slug: 'graph', key: 'Site.Demo.Page.Graph.Title', Icon: Workflow },
  { slug: 'issues', key: 'Site.Demo.Page.Issues.Title', Icon: Ticket },
  { slug: 'github', key: 'Site.Demo.Page.Github.Title', Icon: GitBranch },
  { slug: 'gmail', key: 'Site.Demo.Page.Gmail.Title', Icon: Mail },
  { slug: 'sheets', key: 'Site.Demo.Page.Sheets.Title', Icon: Sheet },
  { slug: 'docs', key: 'Site.Demo.Page.Docs.Title', Icon: FileText },
  { slug: '3d', key: 'Site.Demo.Page.ThreeD.Title', Icon: Boxes },
  { slug: 'mini-unity', key: 'Site.Demo.Page.MiniUnity.Title', Icon: Gamepad2 },
];

/** The router path of a demo page. */
export const demoHref = (p: DemoPage): string => (p.slug ? `/demo/${p.slug}` : '/demo');
