import type { ReactElement } from 'react';
import { buildMeta } from './build.js';
import type { MetaInput } from './schema.js';

/**
 * Renders the head tags. React 19 hoists <title>, <meta> and <link> into <head>, so this works in
 * client apps; for crawlers use rewriteHead on the Worker, because they do not run JS.
 */
export function Meta(props: MetaInput): ReactElement {
  const tags = buildMeta(props);
  return (
    <>
      {tags.map((t, i) => {
        if (t.tag === 'title') return <title key="title">{t.text}</title>;
        const key = `${t.tag}-${t.attrs.property ?? t.attrs.name ?? t.attrs.rel}-${i}`;
        return t.tag === 'meta' ? <meta key={key} {...t.attrs} /> : <link key={key} {...t.attrs} />;
      })}
    </>
  );
}
