/** A site blog post. Mirrors BlogPost in @apds/shell (kept local: the site does not depend on the shell package). */
export interface SitePost {
  slug: string;
  title: string;
  summary: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  tags?: string[];
}

/** Site blog posts, newest first. Add a post here; the page and the feed both read this list. */
export const SITE_POSTS: SitePost[] = [];
