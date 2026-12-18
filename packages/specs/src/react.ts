/**
 * react.ts: draws an El description (and so a whole spec) as React elements.
 *
 * Where it lives: @blue-design/specs. The builder canvas, the wiki demos and the Vetos variants all use it,
 * and the HTML export uses elToHtml from @blue-design/core, so both outputs come from the same El.
 */
import { type ComponentSpec, type El, headless, specProps } from '@blue-design/core';
import { createElement, type ReactNode } from 'react';

const VOID = new Set(['img', 'input', 'br', 'hr']);
const reactAttr: Record<string, string> = { class: 'className', for: 'htmlFor' };

export function elToReact(el: El, children?: ReactNode): ReactNode {
  const props: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(el.attrs ?? {})) {
    if (v !== undefined && v !== false) props[reactAttr[k] ?? k] = v;
  }
  props.style = Object.fromEntries(Object.entries(el.style ?? {}).filter(([, v]) => v !== ''));
  if (VOID.has(el.tag)) return createElement(el.tag, props);
  if (el.html !== undefined) props.dangerouslySetInnerHTML = { __html: el.html };
  return createElement(
    el.tag,
    props,
    ...(el.html !== undefined ? [] : [el.text, children].filter((c) => c !== undefined)),
  );
}

export const specToReact = (
  spec: ComponentSpec,
  props: Record<string, unknown> = {},
  children?: ReactNode,
  opts: { headless?: boolean } = {},
): ReactNode => {
  const el = spec.el(specProps(spec, props) as never);
  return elToReact(opts.headless ? headless(el) : el, children);
};
