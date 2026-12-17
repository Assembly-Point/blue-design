/**
 * blog-markdown.ts: turns one markdown post (content/blog/<slug>.md) into a SitePost.
 *
 * Problem: writing a post as a TypeScript object is awkward for long text; authors want a plain file.
 * What it does: parseBlogMarkdown reads the frontmatter (date, optional tags) and two sections, `## fr` and
 * `## en`. Each section starts with `title:` and `summary:` lines, then a blank line, then paragraphs
 * separated by blank lines. The slug comes from the file name. Bad input throws with the post and field named.
 * Gotcha: both languages are required, and the date must be ISO (YYYY-MM-DD), as in the TypeScript posts.
 */
import type { PostLang, PostText, SitePost } from './blog-posts';

const LANGS: PostLang[] = ['fr', 'en'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseFrontmatter(block: string, slug: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of block.split('\n')) {
    const line = raw.trim();
    if (line === '') continue;
    const m = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!m) throw new Error(`${slug}: bad frontmatter line "${line}"`);
    const [, key = '', value = ''] = m;
    out[key] = value.trim();
  }
  return out;
}

function parseText(lines: string[], where: string): PostText {
  const fields: Record<string, string> = {};
  let i = 0;
  const at = (n: number) => (lines[n] ?? '').trim();
  while (i < lines.length && at(i) === '') i++;
  for (; i < lines.length && at(i) !== ''; i++) {
    const m = /^(title|summary):\s*(.*)$/.exec(at(i));
    if (!m) throw new Error(`${where}: expected "title:" or "summary:", got "${at(i)}"`);
    const [, key = '', value = ''] = m;
    fields[key] = value.trim();
  }
  const body: string[] = [];
  let para: string[] = [];
  for (const line of lines.slice(i)) {
    if (line.trim() === '') {
      if (para.length) body.push(para.join(' '));
      para = [];
    } else {
      para.push(line.trim());
    }
  }
  if (para.length) body.push(para.join(' '));
  if (!fields.title || !fields.summary || body.length === 0) {
    throw new Error(`${where}: title, summary and at least one paragraph are required`);
  }
  return { title: fields.title, summary: fields.summary, body };
}

/** Parses the markdown source of one post. `slug` is the file name without .md. */
export function parseBlogMarkdown(source: string, slug: string): SitePost {
  const text = source.replace(/\r\n/g, '\n');
  const head = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!head) throw new Error(`${slug}: missing frontmatter between --- lines`);
  if (!SLUG.test(slug)) throw new Error(`${slug}: slug must be lowercase words joined by hyphens`);
  const meta = parseFrontmatter(head[1] ?? '', slug);
  const date = meta.date ?? '';
  if (!ISO_DATE.test(date)) throw new Error(`${slug}: date must be YYYY-MM-DD`);
  const tags = (meta.tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const parts = text.slice(head[0].length).split(/^## (fr|en)[ \t]*$/m);
  if ((parts[0] ?? '').trim() !== '') throw new Error(`${slug}: text before the "## fr" section`);
  const sections: Partial<Record<PostLang, string[]>> = {};
  for (let k = 1; k < parts.length; k += 2) {
    sections[parts[k] as PostLang] = (parts[k + 1] ?? '').split('\n');
    // parts[k] is the captured language ("fr" or "en"); the text after it is the section body.
  }
  for (const lang of LANGS) {
    if (!sections[lang]) throw new Error(`${slug}: missing "## ${lang}" section`);
  }
  const post: SitePost = {
    slug,
    date,
    text: {
      fr: parseText(sections.fr ?? [], `${slug} fr`),
      en: parseText(sections.en ?? [], `${slug} en`),
    },
  };
  if (tags.length) post.tags = tags;
  return post;
}
