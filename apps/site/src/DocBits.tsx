/**
 * DocBits.tsx: the two small pieces every handbook page shares, the dogfooding callout and the code block.
 *
 * Where it lives: apps/site/src. Used by Docs.tsx (Wiki and Docs pages), DocTopicPage.tsx and demo/DocsDemo.tsx.
 * Problem: the first rule of the handbook (Biscuit tastes every batch) must read the same everywhere it
 * appears, and every snippet needs the same copy button and the same look.
 * What it does: DogfoodCallout quotes DOGFOOD.docs from farm/domain.ts in a warm callout; CodeBlock
 * shows a snippet in a themed block with a copy button that says what happened.
 * Gotcha: the callout text is the single DOGFOOD.docs paragraph. Do not retype it in a page.
 */
import { frTypography } from '@blue-design/i18n';
import { Badge, Button, useCopy } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { Check, Copy, Dog } from 'lucide-react';
import { useHandbookT } from './catalog.handbook';
import { DOGFOOD } from './farm/domain';
import { useLang } from './useLang';

/** Text with `code` spans: an id, a path or a command in monospace that never breaks across lines. */
export function Inline({ text }: { text: string }) {
  return text.split('`').map((part, i) =>
    i % 2 === 1 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts are a fixed split of one string
      <code key={i} className="whitespace-nowrap font-mono text-[0.9em] text-acc">
        {part}
      </code>
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts are a fixed split of one string
      <span key={i}>{part}</span>
    ),
  );
}

/** The dogfooding rule as a callout. `link` adds a way to the full rule, for the index pages. */
export function DogfoodCallout({ link = false }: { link?: boolean }) {
  const t = useHandbookT();
  const lang = useLang();
  const text = DOGFOOD.docs[lang];
  return (
    <aside
      aria-label={t('Site.Handbook.Dogfood.Title')}
      className="mb-7 flex max-w-[48rem] gap-3.5 rounded-blue-design border border-line border-l-4 border-l-acc bg-panel p-4"
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-acc/15 text-acc"
      >
        <Dog className="size-5" />
      </span>
      <div className="min-w-0">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge tone="accent">{t('Site.Handbook.Dogfood.Rule.Label')}</Badge>
          <strong className="text-sm">{t('Site.Handbook.Dogfood.Title')}</strong>
        </div>
        <p className="m-0 leading-relaxed">{lang === 'fr' ? frTypography(text) : text}</p>
        {link ? (
          <Link
            to="/wiki/dogfooding"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-acc hover:underline"
          >
            {t('Site.Handbook.Dogfood.Link.Action')}
          </Link>
        ) : null}
      </div>
    </aside>
  );
}

/** A snippet in a themed block. The copy button swaps its icon and label for a moment. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const t = useHandbookT();
  const { copy, state } = useCopy();
  const name = label ?? t('Site.Handbook.Code.Label');
  const Icon = state === 'copied' ? Check : Copy;
  const text =
    state === 'copied'
      ? t('Site.Handbook.Code.Copied.Label')
      : state === 'failed'
        ? t('Site.Handbook.Code.Failed.Label')
        : t('Site.Handbook.Code.Copy.Action');
  return (
    <figure className="m-0 overflow-hidden rounded-blue-design border border-line bg-bg">
      <figcaption className="flex items-center justify-between gap-2 border-b border-line bg-panel py-1 pl-3.5 pr-1.5 text-xs text-mute">
        <span>{name}</span>
        <Button variant="ghost" icon={<Icon aria-hidden />} onClick={() => copy(code)}>
          {text}
        </Button>
      </figcaption>
      {/* A scrolling code block takes focus so a keyboard user can scroll it sideways. */}
      <pre
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard (axe scrollable-region-focusable)
        tabIndex={0}
        className="m-0 max-w-full overflow-x-auto p-3.5 text-[0.8125rem] leading-relaxed"
      >
        <code className="font-mono">{code}</code>
      </pre>
    </figure>
  );
}
