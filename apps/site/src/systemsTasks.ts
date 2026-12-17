import type { RoadmapStatus } from './data';

/** A task. A leaf has a status; a parent is the sum of its children. Roadmap titles stay the top level. */
export interface Task {
  t: string;
  s?: RoadmapStatus;
  c?: Task[];
}

const L = (t: string, s: RoadmapStatus = 'next'): Task => ({ t, s });
const N = (t: string, ...c: Task[]): Task => ({ t, c });

/** Sub and sub-sub tasks per roadmap item, keyed by the exact roadmap title. Items without an entry stay one leaf. */
export const SUBTASKS: Record<string, Task[]> = {
  'Global search and AI palette (Ctrl+K)': [
    N(
      'Palette window',
      L('Open on Ctrl+K and from a button', 'done'),
      L('Keyboard navigation and focus trap', 'done'),
      L('Recent commands first'),
    ),
    N(
      'Search',
      L('Fuzzy matching and ranking', 'done'),
      L('Search pages, settings and data'),
      L('Highlight the matched letters'),
    ),
    N(
      'AI mode',
      L('Ask in plain words'),
      L('Run the command it suggests, with a preview'),
      L('Voice input', 'later'),
    ),
  ],
  'Undo and redo': [
    N(
      'History engine',
      L('Command stack with grouping', 'done'),
      L('Limit and memory use', 'done'),
    ),
    N(
      'Interface',
      L('Ctrl+Z and Ctrl+Shift+Z', 'done'),
      L('Undo and redo buttons with the action name', 'done'),
      L('History list popup', 'done'),
    ),
    N(
      'Everywhere',
      L('Every destructive action offers Undo'),
      L('Survives a page reload', 'later'),
    ),
  ],
  'Rebindable shortcuts': [
    N(
      'Registry',
      L('Every command declares a default key', 'done'),
      L('Conflict detection', 'done'),
    ),
    N(
      'Settings panel',
      L('List with search', 'done'),
      L('Record a new key'),
      L('Reset one or all'),
    ),
    N('Storage', L('Remember per person'), L('Sync across devices', 'later')),
  ],
  'Local, cloud and Google Drive saves': [
    N(
      'Local',
      L('IndexedDB save and reload'),
      L('Autosave with a saved indicator'),
      L('Export to a file'),
    ),
    N(
      'Cloud',
      L('Worker + D1 save endpoint'),
      L('Conflict handling', 'done'),
      L('Version history of a save'),
    ),
    N(
      'Google Drive',
      L('Sign-in scope and consent'),
      L('Save and open a file'),
      L('Refresh the token quietly'),
    ),
  ],
  'Export and delete all stored data': [
    N('Export', L('One archive with every store'), L('Readable JSON and original files')),
    N(
      'Delete',
      L('Name exactly what will go'),
      L('Delete local data'),
      L('Delete cloud data'),
      L('Receipt of what was deleted'),
    ),
  ],
  'Settings window': [
    N(
      'Shell',
      L('Popup, not a page change', 'done'),
      L('Sections: appearance, language, audio, shortcuts, security, data, about'),
      L('Each section has a URL'),
    ),
    N(
      'Controls',
      L('Search inside settings'),
      L('Reset a section'),
      L('Changes apply live with Undo'),
    ),
  ],
  'User profile': [
    N('Identity', L('Name and avatar'), L('Language and units')),
    N('Preferences', L('Theme, skin and scale'), L('Notification choices')),
  ],
  'First-class Google sign in': [
    N('Flow', L('Sign in popup'), L('Sign out everywhere'), L('Account chooser')),
    N('Worker', L('OAuth callback route'), L('Session cookie'), L('Refresh and revoke')),
    N('Privacy', L('Say what is shared before consent'), L('Delete the account')),
  ],
  'Security page: account, sessions, sign-ins': [
    N('Sessions', L('List devices and last seen'), L('Sign out one or all')),
    N('Sign-ins', L('History of sign-ins'), L('Alert on a new device')),
    N('Account', L('Connected services'), L('Delete the account')),
  ],
  'Experimental features switch': [
    N('Registry', L('Flag list with a description'), L('Default off, remembered')),
    N('Interface', L('Switch in Settings'), L('Experimental badge on the feature')),
  ],
  'Developer mode toggle': [
    N('Toggle', L('Switch in Settings > About'), L('Unlock by tapping the version')),
    N('Tools', L('Show ids and paths'), L('Debug panel'), L('Log viewer')),
  ],
  'Audio mixer (music, sfx, sliders)': [
    N('Engine', L('Web Audio graph', 'later'), L('Music and sfx buses', 'later')),
    N('Sliders', L('Master, music, sfx', 'later'), L('Mute and remembered levels', 'later')),
  ],
  'Performance window and quality presets': [
    N('Panel', L('Live fps and frame time', 'done'), L('Memory and long tasks', 'done')),
    N(
      'Presets',
      L('Low, medium, high, ultra', 'done'),
      L('Apply to charts and 3D', 'done'),
      L('Auto pick by device', 'later'),
    ),
  ],
  'Entity component system for complex data': [
    N('Core', L('Entities and typed components', 'done'), L('Queries over components', 'done')),
    N('Integration', L('Bind to tables and inspector', 'done'), L('Persist and sync', 'later')),
  ],
  Automations: [
    N('Triggers', L('On a schedule', 'later'), L('On a data change', 'later')),
    N('Actions', L('Run a command', 'later'), L('Notify', 'later')),
    N('Builder', L('Visual rule editor', 'later'), L('Test run with a log', 'later')),
  ],
  'AI assistants with voice chat and style options': [
    N('Chat', L('Streaming replies', 'later'), L('History and context', 'later')),
    N('Voice', L('Speech to text', 'later'), L('Text to speech', 'later')),
    N('Style', L('Tone and length options', 'later'), L('Per-app persona', 'later')),
  ],
  'History page with comparison': [
    N('List', L('Timeline of changes'), L('Filter by person, type, date')),
    N('Compare', L('Side by side diff'), L('Restore one version')),
  ],
  'Onboarding flow': [
    N('Steps', L('Welcome and language'), L('Pick a theme'), L('Short tour with skip')),
    N('Behaviour', L('Remember progress'), L('Replay from Settings')),
  ],
  'Async operations: pending, success, error, retry, cancel': [
    N(
      'States',
      L('Pending with a spinner', 'done'),
      L('Success and error', 'done'),
      L('Retry', 'done'),
      L('Cancel', 'done'),
    ),
    N(
      'Interface',
      L('AsyncButton', 'done'),
      L('Error block with details', 'done'),
      L('Progress for long jobs'),
    ),
  ],
  'Client-side prediction with server reconciliation': [
    N(
      'Engine',
      L('Optimistic apply', 'done'),
      L('Ordered op log', 'done'),
      L('Reconcile on server reply', 'done'),
    ),
    N('Failure', L('Roll back with a message'), L('Replay after reconnect')),
    N('Proof', L('Unit tests for conflicts', 'done'), L('Demo with a slow server', 'done')),
  ],
  'Offline-first local storage: save and reload without a connection': [
    N('Storage', L('IndexedDB wrapper'), L('Schema migrations')),
    N(
      'Sync',
      L('Queue while offline', 'done'),
      L('Offline banner', 'done'),
      L('Flush on reconnect'),
    ),
    N('Service worker', L('Cache the shell'), L('Update prompt')),
  ],
  'Notification system (toasts, inbox, push)': [
    N(
      'Toasts',
      L('Stack and timing', 'done'),
      L('Undo action in a toast', 'done'),
      L('Screen reader announce', 'done'),
    ),
    N(
      'Inbox',
      L('Bell with unread count', 'done'),
      L('Mark read and clear', 'done'),
      L('Persist the inbox'),
    ),
    N(
      'Push',
      L('Permission prompt', 'done'),
      L('Subscribe on the Worker'),
      L('Send and click-through'),
    ),
  ],
  'Fuzzy search': [
    N(
      'Matcher',
      L('Subsequence scoring', 'done'),
      L('Typo tolerance', 'done'),
      L('Accent folding', 'done'),
    ),
    N('Interface', L('Highlight matches'), L('Search box component')),
  ],
  'Audio settings page (/settings/audio): music and sfx': [
    N('Page', L('Route and layout', 'done'), L('Music and sfx sliders')),
    N('Behaviour', L('Preview sound'), L('Remember levels')),
  ],
  'Adaptive performance: detect weak devices, economy mode (battery and leaf icon)': [
    N(
      'Detection',
      L('Memory and cores', 'doing'),
      L('Battery saver', 'doing'),
      L('Slow connection', 'doing'),
      L('Reduced motion', 'doing'),
      L('Sustained low fps', 'doing'),
    ),
    N(
      'Economy mode',
      L('Fewer animations', 'doing'),
      L('Lighter 3D and pixel ratio', 'doing'),
      L('No heavy effects'),
    ),
    N('Interface', L('Battery and leaf icon, always visible'), L('Undo and user override')),
  ],
  'Splash screens': [
    N('Design', L('Logo and progress'), L('Reduced motion version')),
    N('Behaviour', L('Show only on a cold start'), L('Never block longer than needed')),
  ],
  'New version available banner': [
    N('Detect', L('Poll version.json', 'done'), L('Compare sha and build time', 'done')),
    N('Banner', L('Reload button'), L('Keep unsaved work')),
  ],
  'CI live display (build coming, ETA, refresh)': [
    N('Data', L('Read the workflow run'), L('Estimate from past runs')),
    N('Interface', L('Build coming badge'), L('Refresh when live')),
  ],
  'Roadmap page with votes': [
    N('Page', L('Columns by status', 'done'), L('Filter and search')),
    N('Votes', L('Vote button'), L('Worker endpoint and D1 table'), L('One vote per person')),
  ],
  'Status page for third-party services': [
    N('Checks', L('Health endpoint', 'done'), L('Third-party probes')),
    N('Page', L('Page with last fetched time', 'done'), L('History of incidents')),
  ],
  'About, credits, licenses, brand pages': [
    N('Pages', L('/about/credits'), L('/about/brand', 'doing'), L('/about/licenses')),
    N('Data', L('Generate licenses from dependencies')),
  ],
  'Wiki and developer docs pages': [
    N('Wiki', L('Philosophy, Elements, Components, Systems', 'done'), L('Search across pages')),
    N('Docs', L('API docs at /api/docs'), L('Per-component props tables')),
  ],
  'Visible test results': [
    N('Collect', L('Vitest JSON report'), L('Playwright report')),
    N('Show', L('/tests page'), L('Fail first, then slowest')),
  ],
  'Exposed debug logs and console': [
    N('Capture', L('Browser console buffer'), L('Server log tail')),
    N('Show', L('Panel with copy'), L('Crash report with context', 'done')),
  ],
  'Link previews: og and twitter metadata with a 1200x630 share image on every app and page': [
    N('Meta helper', L('Meta component', 'doing'), L('Locale and alt text')),
    N('Share card', L('1200x630 generator'), L('Per page text')),
    N('Proof', L('Demo page'), L('Facebook Sharing Debugger check')),
  ],
  'Blog (/blog) with RSS for every app': [
    N('Blog', L('Post list and post page'), L('Markdown source')),
    N('Feed', L('RSS feed'), L('Per app feed')),
  ],
  'sitemap.xml and robots.txt per app': [
    N('Files', L('Generate sitemap.xml'), L('robots.txt')),
    N('Build', L('Run in the build script'), L('Test that every route is listed')),
  ],
};
