/**
 * workModel.ts: pure data helpers for the work-app demos (GitHub-, Gmail-, Docs-like).
 *
 * Where it lives: apps/demo/src, shared by GithubDemo, GmailDemo and DocsDemo.
 * Problem: the demo screens need the same small transforms (file paths to a tree, search over
 * mail threads, headings from a document) and those must be testable without React.
 * What it does: buildTree turns flat paths into nested folders, filterThreads matches a query
 * against sender, subject and body, outline lists the headings of a Markdown-like text.
 */

export interface TreeEntry {
  name: string;
  path: string;
  children: TreeEntry[];
}

/** Folders first, then files, each group sorted by name. Paths use "/" separators. */
export function buildTree(paths: readonly string[]): TreeEntry[] {
  const root: TreeEntry = { name: '', path: '', children: [] };
  for (const full of paths) {
    const parts = full.split('/').filter(Boolean);
    let node = root;
    let acc = '';
    for (const name of parts) {
      acc = acc ? `${acc}/${name}` : name;
      let next = node.children.find((c) => c.name === name);
      if (!next) {
        next = { name, path: acc, children: [] };
        node.children.push(next);
      }
      node = next;
    }
  }
  const sortRec = (nodes: TreeEntry[]) => {
    nodes.sort((a, b) => {
      const dirA = a.children.length > 0 ? 0 : 1;
      const dirB = b.children.length > 0 ? 0 : 1;
      return dirA - dirB || a.name.localeCompare(b.name);
    });
    for (const n of nodes) sortRec(n.children);
  };
  sortRec(root.children);
  return root.children;
}

export interface MailThread {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: string;
  unread: boolean;
}

export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Case- and accent-insensitive match on sender, subject and body. Empty query keeps everything. */
export function filterThreads<T extends MailThread>(threads: readonly T[], query: string): T[] {
  const q = fold(query);
  if (q === '') return [...threads];
  return threads.filter((t) => fold(`${t.from} ${t.subject} ${t.body}`).includes(q));
}

export interface Heading {
  level: number;
  text: string;
  line: number;
}

/** Headings of a Markdown-like text: lines starting with 1 to 3 "#" characters. */
export function outline(markdown: string): Heading[] {
  const out: Heading[] = [];
  markdown.split('\n').forEach((raw, i) => {
    const m = /^(#{1,3})\s+(.+?)\s*$/.exec(raw);
    if (m && m[1] && m[2]) out.push({ level: m[1].length, text: m[2], line: i });
  });
  return out;
}
