/**
 * changelog-notes.mjs: the latest release notes, read from CHANGELOG.md for version.json.
 *
 * Context: the "new version is ready" banner has to say what is new. The build already writes
 * version.json next to the app, so it also writes the newest changelog lines there, and the running
 * app reads them when a new build is waiting.
 * What it implements: latestChangelogNotes(text, count) returns { en, fr }, the first `count` entries
 * of the changelog in each language. An entry is a "- English line" bullet, optionally followed by an
 * indented "  fr: French line" (AGENTS.md section 6). The file is newest first, so the first entries
 * are the newest. An entry without a French line reuses its English text, so both lists stay aligned.
 * Gotcha: a bullet can wrap onto indented continuation lines; they are joined with a space. Timestamps
 * some projects put before the text ("2026-12-10 05:54Z · ") are removed.
 */

/** Removes a leading UTC stamp such as "2026-12-10 05:54Z · " from a changelog line. */
function stripStamp(line) {
  return line.replace(/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}Z)?\s*·\s*/, '');
}

/**
 * @param {string} text Contents of CHANGELOG.md.
 * @param {number} [count] How many entries to keep (the newest ones).
 * @returns {{ en: string[], fr: string[] }}
 */
export function latestChangelogNotes(text, count = 4) {
  const entries = [];
  let current = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const bullet = /^- (.+)$/.exec(rawLine);
    if (bullet) {
      current = { en: stripStamp(bullet[1].trim()), fr: '' };
      entries.push(current);
      continue;
    }
    if (!current) continue;
    const indented = /^\s+(.+)$/.exec(rawLine);
    if (!indented) {
      // A blank line or a heading ends the entry.
      current = null;
      continue;
    }
    const frenchLine = /^fr:\s*(.+)$/.exec(indented[1].trim());
    if (frenchLine) current.fr = frenchLine[1];
    else if (current.fr) current.fr += ` ${indented[1].trim()}`;
    else current.en += ` ${indented[1].trim()}`;
  }

  const newest = entries.slice(0, count);
  return {
    en: newest.map((entry) => entry.en),
    fr: newest.map((entry) => entry.fr || entry.en),
  };
}
