/**
 * Urls.tsx: the /urls page, the one recommended URL tree every Blue Design app should follow.
 *
 * Where it lives: apps/site/src, the /urls route. The tree is the single reference for all apps.
 * Problem: every app invents its own paths (settings in one place, legal pages in another), and
 * people end up lost. One agreed tree makes links predictable across Folding, Hexalt, Storage and the rest.
 * What it does: shows the tree as an explorer (folders, files, a short "why" per path, and the rules),
 * inside a resizable SplitPane. Each node opens to show its children and its rules.
 * Gotcha: paths are relative to each app's own base, so /settings here means /app/settings in an app.
 * Keep this tree and the apps in step: change it here first, then the apps that follow it.
 */
import { cn, SplitPane } from '@blue-design/ui';
import { ChevronRight, File, Folder, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { type pagesMessages, usePagesT } from './catalog.pages';
import { useSiteT } from './i18n';

type PagesKey = keyof typeof pagesMessages.fr;

/** A node's text is a catalog key pair: `Why` always, `Rule1..n` when it has rules. */
type Node = {
  path: string;
  why: PagesKey;
  rules?: PagesKey[];
  children?: Node[];
};

// One recommended URL tree for an Assembly Point app. Paths are relative to the app's own base.
const TREE: Node = {
  path: '/',
  why: 'Site.Urls.Node.Root.Why',
  rules: ['Site.Urls.Node.Root.Rule1', 'Site.Urls.Node.Root.Rule2'],
  children: [
    {
      path: '/app',
      why: 'Site.Urls.Node.App.Why',
      rules: ['Site.Urls.Node.App.Rule1', 'Site.Urls.Node.App.Rule2'],
      children: [
        { path: '/app/<section>', why: 'Site.Urls.Node.AppSection.Why' },
        { path: '/app/<section>/<id>', why: 'Site.Urls.Node.AppItem.Why' },
      ],
    },
    {
      path: '/blog',
      why: 'Site.Urls.Node.Blog.Why',
      rules: ['Site.Urls.Node.Blog.Rule1', 'Site.Urls.Node.Blog.Rule2'],
      children: [
        { path: '/blog/<slug>', why: 'Site.Urls.Node.BlogSlug.Why' },
        { path: '/blog/tag/<tag>', why: 'Site.Urls.Node.BlogTag.Why' },
        { path: '/blog/rss.xml', why: 'Site.Urls.Node.BlogRss.Why' },
      ],
    },
    {
      path: '/wiki',
      why: 'Site.Urls.Node.Wiki.Why',
      children: [{ path: '/wiki/<topic>', why: 'Site.Urls.Node.WikiTopic.Why' }],
    },
    {
      path: '/docs',
      why: 'Site.Urls.Node.Docs.Why',
      children: [
        { path: '/docs/architecture', why: 'Site.Urls.Node.DocsArchitecture.Why' },
        { path: '/docs/api', why: 'Site.Urls.Node.DocsApi.Why' },
        { path: '/docs/contributing', why: 'Site.Urls.Node.DocsContributing.Why' },
      ],
    },
    {
      path: '/search',
      why: 'Site.Urls.Node.Search.Why',
      rules: ['Site.Urls.Node.Search.Rule1'],
    },
    {
      path: '/roadmap',
      why: 'Site.Urls.Node.Roadmap.Why',
      rules: ['Site.Urls.Node.Roadmap.Rule1'],
    },
    { path: '/changelog', why: 'Site.Urls.Node.Changelog.Why' },
    { path: '/status', why: 'Site.Urls.Node.Status.Why' },
    { path: '/tests', why: 'Site.Urls.Node.Tests.Why' },
    {
      path: '/settings',
      why: 'Site.Urls.Node.Settings.Why',
      children: [
        { path: '/settings/appearance', why: 'Site.Urls.Node.SettingsAppearance.Why' },
        { path: '/settings/language', why: 'Site.Urls.Node.SettingsLanguage.Why' },
        { path: '/settings/audio', why: 'Site.Urls.Node.SettingsAudio.Why' },
        { path: '/settings/shortcuts', why: 'Site.Urls.Node.SettingsShortcuts.Why' },
        { path: '/settings/security', why: 'Site.Urls.Node.SettingsSecurity.Why' },
        { path: '/settings/data', why: 'Site.Urls.Node.SettingsData.Why' },
        { path: '/settings/about', why: 'Site.Urls.Node.SettingsAbout.Why' },
      ],
    },
    {
      path: '/about',
      why: 'Site.Urls.Node.About.Why',
      children: [
        { path: '/about/credits', why: 'Site.Urls.Node.AboutCredits.Why' },
        { path: '/about/brand', why: 'Site.Urls.Node.AboutBrand.Why' },
        { path: '/about/licenses', why: 'Site.Urls.Node.AboutLicenses.Why' },
      ],
    },
    { path: '/privacy', why: 'Site.Urls.Node.Privacy.Why' },
    { path: '/terms', why: 'Site.Urls.Node.Terms.Why' },
    {
      path: '/api',
      why: 'Site.Urls.Node.Api.Why',
      children: [
        { path: '/api/health', why: 'Site.Urls.Node.ApiHealth.Why' },
        { path: '/api/docs', why: 'Site.Urls.Node.ApiDocs.Why' },
        { path: '/api/openapi.json', why: 'Site.Urls.Node.ApiOpenapi.Why' },
      ],
    },
    { path: '/og/<page>.png', why: 'Site.Urls.Node.OgImage.Why' },
    { path: '/sitemap.xml', why: 'Site.Urls.Node.Sitemap.Why' },
    { path: '/robots.txt', why: 'Site.Urls.Node.Robots.Why' },
  ],
};

const RULES: PagesKey[] = [
  'Site.Urls.Rule1',
  'Site.Urls.Rule2',
  'Site.Urls.Rule3',
  'Site.Urls.Rule4',
  'Site.Urls.Rule5',
  'Site.Urls.Rule6',
  'Site.Urls.Rule7',
];

function Row({
  node,
  depth,
  selected,
  onSelect,
}: {
  node: Node;
  depth: number;
  selected: string;
  onSelect: (n: Node) => void;
}) {
  const [open, setOpen] = useState(depth < 1);
  const has = !!node.children?.length;
  const Icon = has ? (open ? FolderOpen : Folder) : File;
  return (
    <li role="none">
      <div
        role="treeitem"
        aria-expanded={has ? open : undefined}
        aria-selected={selected === node.path}
        tabIndex={0}
        className={cn(
          'flex cursor-pointer items-center gap-1.5 rounded-md py-1 pr-2 text-sm outline-none',
          'hover:bg-panel focus-visible:ring-2 focus-visible:ring-acc',
          selected === node.path && 'bg-panel text-acc',
        )}
        style={{ paddingLeft: depth * 16 + 4 }}
        onClick={() => {
          onSelect(node);
          if (has) setOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(node);
            if (has) setOpen(!open);
          } else if (e.key === 'ArrowRight' && has) setOpen(true);
          else if (e.key === 'ArrowLeft' && has) setOpen(false);
        }}
      >
        <ChevronRight
          className={cn(
            'size-3.5 shrink-0 transition-transform',
            !has && 'invisible',
            open && 'rotate-90',
          )}
          aria-hidden
        />
        <Icon className="size-4 shrink-0" aria-hidden />
        <code>{node.path}</code>
      </div>
      {has && open ? (
        <ul role="group" className="m-0 list-none p-0">
          {node.children?.map((c) => (
            <Row key={c.path} node={c} depth={depth + 1} selected={selected} onSelect={onSelect} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function Urls() {
  const [sel, setSel] = useState<Node>(TREE);
  const t = usePagesT();
  const site = useSiteT();
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {site('Site.Page.Urls.Title')}
      </h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{t('Site.Urls.Description')}</p>
      <SplitPane
        id="urls"
        defaultSize={52}
        min={25}
        max={75}
        start={
          <div
            role="tree"
            aria-label={t('Site.Urls.Tree.Label')}
            className="m-0 list-none rounded-lg border border-line bg-bg p-2"
          >
            <ul role="group" className="m-0 list-none p-0">
              <Row node={TREE} depth={0} selected={sel.path} onSelect={setSel} />
            </ul>
          </div>
        }
        end={
          <div className="self-start rounded-lg border border-line bg-panel p-4 md:sticky md:top-0">
            <code className="text-acc">{sel.path}</code>
            <p className="mb-2 mt-2">{t(sel.why)}</p>
            {sel.rules?.length ? (
              <ul className="m-0 pl-5 text-sm text-mute">
                {sel.rules.map((r) => (
                  <li key={r}>{t(r)}</li>
                ))}
              </ul>
            ) : null}
          </div>
        }
      />
      <h2 className="mb-2 mt-9 text-xl font-semibold">{t('Site.Urls.Rules.Title')}</h2>
      <ul className="m-0 pl-5">
        {RULES.map((r) => (
          <li key={r} className="mb-1.5">
            {t(r)}
          </li>
        ))}
      </ul>
    </>
  );
}
