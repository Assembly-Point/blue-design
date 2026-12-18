/**
 * console-banner.ts: the banner a Blue Design app prints to the browser console when it starts.
 *
 * Context: developers often open the console first. Every app prints the same friendly block there
 * (name, version, build time, a few rows and a hint), in the shared console style, so the first
 * thing they see tells them what is running. The style follows the team's console standard.
 * What it implements: BannerInfo (what to show), bannerLines (builds the text lines, with a small
 * ASCII wordmark when asked), and printBanner (sends the lines to the console, or to any sink the
 * caller gives, and reports whether it printed).
 * Gotcha: printBanner never throws. A broken banner must not stop the app from starting.
 */
export interface BannerInfo {
  name: string;
  version?: string;
  build?: string;
  rows?: Record<string, string>;
  hint?: string;
  /** ASCII wordmark, optional. */
  art?: boolean;
}

const WORDMARK = [
  '    _   ___  ___  ___ ',
  '   /_\\ | _ \\|   \\/ __|',
  '  / _ \\|  _/| |) \\__ \\',
  ' /_/ \\_\\_|  |___/|___/',
];
const RULE = `  ${'-'.repeat(66)}`;

export function bannerLines(info: BannerInfo): string[] {
  const out: string[] = [];
  if (info.art) out.push(...WORDMARK, '');
  const right = [info.version ? `v${info.version}` : '', info.build ? `build ${info.build}` : '']
    .filter(Boolean)
    .join(' ');
  const gap = right ? ' '.repeat(Math.max(2, 66 - info.name.length - right.length)) : '';
  out.push(`  ${info.name}${gap}${right}`, RULE);
  for (const [k, v] of Object.entries(info.rows ?? {})) out.push(`  ${k.padEnd(10)} ${v}`);
  if (info.hint) out.push(RULE, `  ${info.hint}`);
  return out;
}

/** Prints the banner. Returns whether it printed; swallows every error. */
export function printBanner(info: BannerInfo, sink: (s: string) => void = console.log): boolean {
  try {
    sink(bannerLines(info).join('\n'));
    return true;
  } catch {
    return false;
  }
}
