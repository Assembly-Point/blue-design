// Parses the "## Retro" line of handoff files and finds repeated friction.
// Used by scripts/retro.mjs (the /proud command's evidence step).

// Each field is "Name:" except Perfect?, which handoffs write as "Perfect? no;" (colon optional).
const FIELDS = [
  { name: 'Duration', re: /Duration:/ },
  { name: 'Verified how', re: /Verified how:/ },
  { name: 'Wasted time on', re: /Wasted time on:/ },
  { name: 'Faster next time', re: /Faster next time:/ },
  { name: 'Perfect?', re: /Perfect\?:?/ },
  { name: 'Follow-up', re: /Follow-up:/ },
];

/** Split one Retro line ("Duration: x; Verified how: y; ...") into a field map. */
export function parseRetro(markdown) {
  const match = /^## Retro\s*\n([\s\S]*?)(?=\n## |\s*$)/m.exec(markdown);
  if (!match) return null;
  const text = match[1].replace(/\s+/g, ' ').trim();
  const hits = FIELDS.map(({ name, re }) => {
    const m = re.exec(text);
    return { name, at: m ? m.index : -1, len: m ? m[0].length : 0 };
  })
    .filter((f) => f.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out = {};
  hits.forEach((f, i) => {
    const end = i + 1 < hits.length ? hits[i + 1].at : text.length;
    out[f.name] = text
      .slice(f.at + f.len, end)
      .replace(/;\s*$/, '')
      .trim();
  });
  return out;
}

const STOP = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'not',
  'was',
  'were',
  'but',
  'min',
  'nothing',
  'none',
]);

/** Words (4+ letters) that show up in "Wasted time on" across at least `min` different handoffs. */
export function repeatedFriction(retros, min = 2) {
  const seen = new Map();
  for (const { file, retro } of retros) {
    const words = new Set(
      (retro['Wasted time on'] ?? '')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4 && !STOP.has(w)),
    );
    for (const w of words) seen.set(w, [...(seen.get(w) ?? []), file]);
  }
  return [...seen.entries()]
    .filter(([, files]) => files.length >= min)
    .map(([word, files]) => ({ word, files }))
    .sort((a, b) => b.files.length - a.files.length);
}

/** Retros that were not perfect and name a follow-up. */
export function openFollowUps(retros) {
  return retros
    .filter(({ retro }) => /^no/i.test(retro['Perfect?'] ?? '') && retro['Follow-up'])
    .map(({ file, retro }) => ({ file, followUp: retro['Follow-up'] }));
}
