/**
 * panel-route.ts: every panel and dialog gets its own path, so a link, a refresh and the Back button
 * restore it. Ported from the Card Studio router, framework-free.
 *
 * Addresses look like `<base>projects/<project id>/settings/about`. Opening a panel pushes an entry
 * marked as ours; closing it goes Back when we pushed it, and rewrites the address otherwise (a page
 * loaded straight onto a deep link), so closing never leaves the site. Old `#/...` links are rewritten.
 * The server must answer any `.../<prefix>/...` path with index.html.
 */

export interface ParsedPath {
  projectId: string | null;
  /** The place inside the project, for example ['settings', 'about']. */
  segments: string[];
}

export interface PanelRouterOptions {
  /** First path word, followed by the project id. */
  prefix?: string;
  /** Stands in for the id of work that is not saved yet. */
  unsavedId?: string;
  /** Marks the history entries this router pushed. */
  marker?: string;
  /** Folder the app is served from, ending in "/". Default: from document.baseURI. */
  base?: () => string;
}

export function parsePanelPath(
  relativePath: string,
  { prefix = 'projects', unsavedId = 'new' }: PanelRouterOptions = {},
): ParsedPath {
  const words = relativePath
    .split('/')
    .filter((word) => word !== '' && word !== 'index.html')
    .map((word) => decodeURIComponent(word));
  const id = words[1];
  // A bare prefix with no id is a panel of its own (the list of projects).
  if (words[0] !== prefix || id === undefined) return { projectId: null, segments: words };
  return { projectId: id === unsavedId ? null : id, segments: words.slice(2) };
}

export function buildPanelPath(
  projectId: string | null,
  segments: readonly string[],
  { prefix = 'projects', unsavedId = 'new' }: PanelRouterOptions = {},
): string {
  if (projectId === null && segments.length === 0) return '';
  return [prefix, projectId ?? unsavedId, ...segments].map(encodeURIComponent).join('/');
}

export function createPanelRouter(options: PanelRouterOptions = {}) {
  const marker = options.marker ?? 'ap-route';
  const base = options.base ?? (() => new URL('.', document.baseURI).pathname);
  let currentProjectId: () => string | null = () => null;
  let leaveBackPending = false;

  const urlFor = (segments: readonly string[], projectId: string | null): URL => {
    const url = new URL(location.href);
    url.pathname = base() + buildPanelPath(projectId, segments, options);
    url.hash = '';
    return url;
  };

  const read = (): ParsedPath => {
    const parsed = parsePanelPath(location.pathname.slice(base().length), options);
    if (!location.hash.startsWith('#/')) return parsed;
    const fromHash = parsePanelPath(location.hash.slice(2), options);
    const address = {
      projectId: fromHash.projectId ?? parsed.projectId,
      segments: fromHash.segments,
    };
    history.replaceState(history.state, '', urlFor(address.segments, address.projectId));
    return address;
  };

  /** 'push' adds a history entry (opening), 'replace' rewrites it (switching tabs inside). */
  const set = (segments: readonly string[], mode: 'push' | 'replace' = 'replace'): void => {
    const url = urlFor(segments, currentProjectId());
    if (url.pathname === location.pathname && !location.hash.startsWith('#/')) return;
    if (mode === 'push') history.pushState({ [marker]: true }, '', url);
    else history.replaceState(history.state, '', url);
  };

  return {
    read,
    set,
    /** The full address of a place with no project, for opening it in another window. */
    urlForNewWindow: (segments: readonly string[]) => urlFor(segments, null).href,
    setProject(provider: () => string | null): void {
      currentProjectId = provider;
    },
    /** Rewrites the id in the address after the work on screen changed. */
    syncProject(): void {
      const url = urlFor(read().segments, currentProjectId());
      if (url.pathname !== location.pathname) history.replaceState(history.state, '', url);
    },
    /** Closes the current panel. */
    leave(): void {
      if (read().segments.length === 0) return;
      if (history.state?.[marker]) {
        leaveBackPending = true;
        history.back();
      } else set([], 'replace');
    },
    /** True once, for the popstate caused by leave(), which must not switch projects. */
    takeLeaveBack(): boolean {
      const wasPending = leaveBackPending;
      leaveBackPending = false;
      return wasPending;
    },
    /** Returns the function that stops listening. */
    onChange(handler: (segments: string[]) => void): () => void {
      const listener = () => handler(read().segments);
      window.addEventListener('popstate', listener);
      return () => window.removeEventListener('popstate', listener);
    },
  };
}

export type PanelRouter = ReturnType<typeof createPanelRouter>;
