/**
 * variants.ts: the list of feedback variants the design wiki shows, one entry per demo.
 *
 * Where it lives: packages/feedback, next to Demos.tsx. Each component ships several variants
 * (toast levels, bell popover or panel, sheet placements, and so on), and the wiki and the Vetos
 * page read this list so the team can compare them and veto the ones they dislike.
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
  SheetDemo,
  ToastDemo,
} from './componentDemos';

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
    id: 'toast-snackbar',
    component: 'Toast',
    name: 'Undo snackbar',
    note: 'Dark bar with a timed Undo. Use for reversible actions, no confirm needed.',
    render: () => h(ToastDemo, { variant: 'snackbar' }),
  },
  {
    id: 'toast-rail',
    component: 'Toast',
    name: 'Notice rail',
    note: 'Full-width strip at the top, calm and persistent for system notices.',
    render: () => h(ToastDemo, { variant: 'rail' }),
  },
  {
    id: 'bell-popover',
    component: 'NotificationBell',
    name: 'Popover inbox',
    note: 'Bell with unread count and a dropdown inbox, kept across reloads.',
    render: () => h(BellDemo, { variant: 'popover' }),
  },
  {
    id: 'bell-panel',
    component: 'NotificationBell',
    name: 'Full panel inbox',
    note: 'Inbox fills the phone screen, a side panel on wide screens.',
    render: () => h(BellDemo, { variant: 'panel' }),
  },
  {
    id: 'confirm-inline',
    component: 'InlineConfirm',
    name: 'Inline confirm',
    note: 'Row swaps in place, focus moves in, Cancel restores focus to the trigger.',
    render: () => h(InlineConfirmDemo, {}),
  },
  {
    id: 'confirm-typed',
    component: 'InlineConfirm',
    name: 'Typed word confirm',
    note: 'Confirm enables only after the word is typed. For irreversible actions.',
    render: () => h(InlineConfirmDemo, { word: 'delete' }),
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
    id: 'sheet-centered',
    component: 'Sheet',
    name: 'Centered sheet',
    note: 'Classic dialog with the same focus and Back handling.',
    render: () => h(SheetDemo, { placement: 'centered' }),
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
    id: 'async-fail',
    component: 'AsyncButton',
    name: 'Async button, failing',
    note: 'Error message with Retry.',
    render: () => h(AsyncDemo, { fail: true }),
  },
  {
    id: 'offline-strip',
    component: 'OfflineStrip',
    name: 'Offline strip',
    note: 'Full-width strip with pending change count.',
    render: () => h(OfflineDemo, { variant: 'strip' }),
  },
  {
    id: 'offline-pill',
    component: 'OfflineStrip',
    name: 'Offline pill',
    note: 'Floating pill, less intrusive.',
    render: () => h(OfflineDemo, { variant: 'pill' }),
  },
  {
    id: 'push-permission',
    component: 'PushPrompt',
    name: 'System notifications',
    note: 'Permission asked only after a click, never on load.',
    render: () => h(PushDemo),
  },
];
