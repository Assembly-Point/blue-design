/**
 * variants.ts: the list of feedback variants the design wiki shows, one entry per demo.
 *
 * Where it lives: packages/feedback, next to Demos.tsx. Each component ships several variants
 * (toast levels, bell popover or panel, sheet placements, and so on). The wiki
 * reads this list to compare them.
 *
 * What it gives you: `variants` is an array of entries with an id, a component name, a
 * display name and a render function that draws the matching demo from Demos.tsx.
 *
 * Worth knowing: nothing in a production app imports this file. Add a variant here when you add
 * a new demo, or it will not show up in the wiki.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  AsyncDemo,
  BellDemo,
  ConfirmSheetDemo,
  ErrorDemo,
  InlineConfirmDemo,
  OfflineDemo,
  PushDemo,
  ReconnectDemo,
  SheetDemo,
  ToastDemo,
} from './demos/componentDemos';

export type VariantMeta = {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
};

export const variants: VariantMeta[] = [
  {
    id: 'toast-card',
    component: 'Toast',
    name: 'Corner card',
    note: 'Stacked cards bottom right with level icon and a countdown line.',
    render: () => h(ToastDemo, { variant: 'toast' }),
  },
  {
    id: 'bell-popover',
    component: 'NotificationBell',
    name: 'Popover inbox',
    note: 'Bell with unread count and a dropdown inbox, kept across reloads.',
    render: () => h(BellDemo, { variant: 'popover' }),
  },
  {
    id: 'confirm-inline',
    component: 'InlineConfirm',
    name: 'Inline confirm',
    note: 'Row swaps in place, focus moves in, Cancel restores focus to the trigger.',
    render: () => h(InlineConfirmDemo, {}),
  },
  {
    id: 'confirm-sheet',
    component: 'ConfirmSheet',
    name: 'Modal confirm',
    note: 'Centered alert dialog for actions that affect other people.',
    render: () => h(ConfirmSheetDemo),
  },
  {
    id: 'sheet-bottom',
    component: 'Sheet',
    name: 'Bottom sheet',
    note: 'Slides up on phones. Back button closes it, focus returns to the opener.',
    render: () => h(SheetDemo, { placement: 'bottom' }),
  },
  {
    id: 'error-block',
    component: 'ErrorBlock',
    name: 'Error with Copy for AI',
    note: 'Copies error, route, build and user agent in one click.',
    render: () => h(ErrorDemo),
  },
  {
    id: 'async-ok',
    component: 'AsyncButton',
    name: 'Async button',
    note: 'Pending with Cancel (AbortController), success state.',
    render: () => h(AsyncDemo, {}),
  },
  {
    id: 'offline-strip',
    component: 'OfflineStrip',
    name: 'Offline strip',
    note: 'Full-width strip with pending change count.',
    render: () => h(OfflineDemo, { variant: 'strip' }),
  },
  {
    id: 'reconnect-dialog',
    component: 'ReconnectDialog',
    name: 'Reconnect dialog',
    note: 'Spinner, last server activity, queued changes and resource bars with threshold colours.',
    render: () => h(ReconnectDemo),
  },
  {
    id: 'push-permission',
    component: 'PushPrompt',
    name: 'System notifications',
    note: 'Permission asked only after a click, never on load.',
    render: () => h(PushDemo),
  },
];
