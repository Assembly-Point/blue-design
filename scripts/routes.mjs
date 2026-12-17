// Known client-side routes per app base path. Add a route here when an app gets a page.
export const ROUTES = {
  '/design': [
    'philosophy',
    'elements',
    'components',
    'systems',
    'magic',
    'audio',
    'roadmap',
    'status',
    'urls',
    'comparisons',
  ],
  '/design/demo': ['sync', 'assistant'],
};

// Renamed or guessed URLs keep working: [from, to]. Written to dist/_redirects as permanent redirects.
export const REDIRECTS = [
  ['/design/url-structure', '/design/urls'],
  ['/design/url-structure/', '/design/urls'],
];
