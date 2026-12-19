/**
 * react.tsx: the <Meta> component that puts link-preview tags into a React app's head.
 *
 * Where it lives: packages/meta. Client-side apps drop <Meta title=... description=... image=... /> on each
 * page, and the tags are built with buildMeta (build.ts), the same as on the server.
 *
 * What it gives you: a single <Meta> component. React 19 moves the title and meta elements it renders up
 * into the document head, so the page's own metadata updates as the person navigates. Tags that the static
 * head already carries are removed after mount, so each page has one of each (headDedupe.ts).
 *
 * Worth knowing: social crawlers do not run React, so <Meta> alone is not enough for link previews. Pair
 * it with rewriteHead (html.ts) in the Worker so the first HTML response already carries the tags.
 */
import { type ReactElement, useEffect } from 'react';
import { buildMeta } from './build.js';
import { OWNED_ATTR, staleHeadNodes } from './headDedupe.js';
import type { MetaInput } from './schema.js';

/**
 * Renders the head tags. React 19 hoists <title>, <meta> and <link> into <head>, so this works in
 * client apps; for crawlers use rewriteHead on the Worker, because they do not run JS.
 */
export function Meta(props: MetaInput): ReactElement {
  const tags = buildMeta(props);
  const tagsKey = JSON.stringify(tags);
  useEffect(() => {
    // The static head may already hold the same tags; keep only the ones this component rendered.
    for (const el of staleHeadNodes(document.head, JSON.parse(tagsKey))) el.remove();
  }, [tagsKey]);
  return (
    <>
      {tags.map((t, i) => {
        if (t.tag === 'title') {
          return (
            <title key="title" {...{ [OWNED_ATTR]: '' }}>
              {t.text}
            </title>
          );
        }
        const key = `${t.tag}-${t.attrs.property ?? t.attrs.name ?? t.attrs.rel}-${i}`;
        const owned = { [OWNED_ATTR]: '' };
        if (t.tag === 'script') {
          // JSON-LD: the text is already escaped for a script body by build.ts.
          return (
            <script
              key={key}
              {...t.attrs}
              {...owned}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON built by buildMeta, "<" escaped
              dangerouslySetInnerHTML={{ __html: t.text }}
            />
          );
        }
        return t.tag === 'meta' ? (
          <meta key={key} {...t.attrs} {...owned} />
        ) : (
          <link key={key} {...t.attrs} {...owned} />
        );
      })}
    </>
  );
}
