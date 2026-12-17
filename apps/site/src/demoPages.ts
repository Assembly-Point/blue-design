/**
 * demoPages.ts: every page of the demo app, so the wiki can link to each one.
 *
 * Where it lives: apps/site/src. Read by nav.tsx (side panel) and Layout.tsx (command palette).
 * Problem: the demo app has a dozen pages but the wiki linked only to its front door, so pages like
 * 3D were reachable only by typing the address.
 * What it does: lists each demo route with its label key. The demo is a separate app under /design/demo,
 * so these are full page loads, not router links.
 * Gotcha: add a demo route here when you add it to apps/demo/src/router.tsx.
 */
import {
  Boxes,
  Cloud,
  Database,
  FileText,
  GitBranch,
  type LucideIcon,
  Mail,
  MessageSquare,
  Settings,
  Sheet,
  SquareStack,
  Ticket,
  Volume2,
} from 'lucide-react';

export interface DemoPage {
  /** Path under /design/demo, no slashes. Empty for the front page. */
  slug: string;
  key: string;
  Icon: LucideIcon;
}

export const DEMO_PAGES: DemoPage[] = [
  { slug: '', key: 'Site.Demo.Page.Components.Title', Icon: SquareStack },
  { slug: 'sync', key: 'Site.Demo.Page.Sync.Title', Icon: Cloud },
  { slug: 'assistant', key: 'Site.Demo.Page.Assistant.Title', Icon: MessageSquare },
  { slug: 'audio', key: 'Site.Demo.Page.Audio.Title', Icon: Volume2 },
  { slug: 'data', key: 'Site.Demo.Page.Data.Title', Icon: Database },
  { slug: 'settings', key: 'Site.Demo.Page.Settings.Title', Icon: Settings },
  { slug: 'issues', key: 'Site.Demo.Page.Issues.Title', Icon: Ticket },
  { slug: 'github', key: 'Site.Demo.Page.Github.Title', Icon: GitBranch },
  { slug: 'gmail', key: 'Site.Demo.Page.Gmail.Title', Icon: Mail },
  { slug: 'sheets', key: 'Site.Demo.Page.Sheets.Title', Icon: Sheet },
  { slug: 'docs', key: 'Site.Demo.Page.Docs.Title', Icon: FileText },
  { slug: '3d', key: 'Site.Demo.Page.ThreeD.Title', Icon: Boxes },
];

/** The address of a demo page. Trailing slash: the build writes one index.html per route. */
export const demoHref = (p: DemoPage): string =>
  p.slug ? `/design/demo/${p.slug}/` : '/design/demo/';
