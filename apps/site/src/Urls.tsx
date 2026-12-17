/**
 * Urls.tsx: the /urls page, the one recommended URL tree every APDS app should follow.
 *
 * Where it lives: apps/site/src, the /urls route. The tree is the single reference for all apps.
 * Problem: every app invents its own paths (settings in one place, legal pages in another), and
 * people end up lost. One agreed tree makes links predictable across Folding, Hexalt, Storage and the rest.
 * What it does: shows the tree as an explorer (folders, files, a short "why" per path, and the rules),
 * inside a resizable SplitPane. Each node opens to show its children and its rules.
 * Gotcha: paths are relative to each app's own base, so /settings here means /app/settings in an app.
 * Keep this tree and the apps in step: change it here first, then the apps that follow it.
 */
import { cn, SplitPane } from '@apds/ui';
import { ChevronRight, File, Folder, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { usePagesT } from './catalog.pages';
import { useSiteT } from './i18n';

type Node = {
  path: string;
  why: string;
  rules?: string[];
  children?: Node[];
};

// One recommended URL tree for an Assembly Point app. Paths are relative to the app's own base.
const TREE: Node = {
  path: '/',
  why: 'Landing page: what the app is, one primary action, a link into the app.',
  rules: [
    'Rich og: and twitter: tags with a 1200x630 image.',
    'Never redirects a first-time visitor away.',
  ],
  children: [
    {
      path: '/app',
      why: 'The app itself. Every view, tab, filter and open item is in the URL, so a link restores it.',
      rules: [
        'State in the path or query: /app/projects/42?tab=history&q=roof.',
        'Popups and inspectors are URL state too (?open=42).',
      ],
      children: [
        { path: '/app/<section>', why: 'One page per top-level area (calendar, table, map).' },
        {
          path: '/app/<section>/<id>',
          why: 'One item. Shareable, and the link previews with its own card.',
        },
      ],
    },
    {
      path: '/blog',
      why: 'News, release notes and how-tos. Every app should have one: it explains the product, feeds search engines and gives people a reason to come back.',
      rules: [
        'Newest first, one post per URL, a short summary on the list.',
        'Each post has its own og:image and description.',
      ],
      children: [
        {
          path: '/blog/<slug>',
          why: 'A post. Lowercase words with hyphens, no dates in the slug.',
        },
        { path: '/blog/tag/<tag>', why: 'Posts for one topic.' },
        { path: '/blog/rss.xml', why: 'Feed for readers and for the in-app "what is new" banner.' },
      ],
    },
    {
      path: '/wiki',
      why: 'The user guide: how to use the app, written for people.',
      children: [
        {
          path: '/wiki/<topic>',
          why: 'One task or concept per page, linked from the app with a help icon.',
        },
      ],
    },
    {
      path: '/docs',
      why: 'The developer docs: how it works under the hood.',
      children: [
        { path: '/docs/architecture', why: 'Layers, data flow, storage, sync.' },
        { path: '/docs/api', why: 'Human guide to the API, next to the generated reference.' },
        { path: '/docs/contributing', why: 'How to run, test and ship it.' },
      ],
    },
    {
      path: '/search',
      why: 'Global search results page. Ctrl+K opens the same search as a popup.',
      rules: ['/search?q=term is a real, shareable URL.'],
    },
    {
      path: '/roadmap',
      why: 'What is next and in progress, with votes.',
      rules: ['Votes are tied to a signed-in user or a server-issued id, never a client header.'],
    },
    { path: '/changelog', why: 'Every change in plain words, newest first.' },
    {
      path: '/status',
      why: 'Is it up? Own services and third-party ones, with a verdict sentence.',
    },
    {
      path: '/tests',
      why: 'Visible test results: passing and failing, with the build they ran on.',
    },
    {
      path: '/settings',
      why: 'Preferences and account. Opens as a popup over the app when possible; the URL still works on its own.',
      children: [
        {
          path: '/settings/appearance',
          why: 'Skin, light or dark, yellow filter, UI scale, units.',
        },
        { path: '/settings/language', why: 'French or English.' },
        {
          path: '/settings/audio',
          why: 'Music and sound effects: on or off, with a volume slider for each.',
        },
        { path: '/settings/shortcuts', why: 'Rebindable keyboard shortcuts.' },
        { path: '/settings/security', why: 'Account, sessions and devices, sign out everywhere.' },
        { path: '/settings/data', why: 'Export all my data, delete all my data, save targets.' },
        {
          path: '/settings/about',
          why: 'Build version and time, update check, credits, licences.',
        },
      ],
    },
    {
      path: '/about',
      why: 'Who made it and why.',
      children: [
        { path: '/about/credits', why: 'People, tools and assets.' },
        { path: '/about/brand', why: 'Logo, colours and downloadable PNG and SVG files.' },
        { path: '/about/licenses', why: 'The licence this app uses and third-party notices.' },
      ],
    },
    { path: '/privacy', why: 'What is stored and why.' },
    { path: '/terms', why: 'Terms of use.' },
    {
      path: '/api',
      why: 'The Worker API, on the same origin so there is no CORS to manage.',
      children: [
        { path: '/api/health', why: 'Cheap check for monitors.' },
        {
          path: '/api/docs',
          why: 'Interactive reference (Scalar) generated from the OpenAPI spec.',
        },
        { path: '/api/openapi.json', why: 'The spec itself.' },
      ],
    },
    { path: '/og/<page>.png', why: 'Generated share cards for link previews.' },
    { path: '/sitemap.xml', why: 'Every public URL, for search engines.' },
    { path: '/robots.txt', why: 'What crawlers may read.' },
  ],
};

const RULES = [
  'Real paths, never #. Every page, tab, filter and open item has its own URL.',
  'Lowercase words separated by hyphens. Short, readable, stable.',
  'One canonical URL per page. Renamed pages keep a permanent redirect.',
  'Unknown URLs return a real 404 status with a page that suggests the right place.',
  'Language by ?lang=fr or en, with the browser language as the default. Same path in both.',
  'The base path belongs to the app. Never touch another app or the shared zone.',
  'Every public page has title "App name · Page", a description and a share image.',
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
            <p className="mb-2 mt-2">{sel.why}</p>
            {sel.rules?.length ? (
              <ul className="m-0 pl-5 text-sm text-mute">
                {sel.rules.map((r) => (
                  <li key={r}>{r}</li>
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
            {r}
          </li>
        ))}
      </ul>
    </>
  );
}
