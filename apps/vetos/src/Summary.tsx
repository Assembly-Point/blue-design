/**
 * Summary.tsx: the summary view of Vetos, a table of every variant with its verdict, ready to export.
 *
 * Where it lives: apps/vetos/src, one of the four views of App.tsx.
 * Problem: after reviewing, the team needs one table to read and to share in a message or in
 * a document, with the decision on each variant and a comment when there is one.
 * What it does: rowsFor turns the variants into export rows (component, variant, verdict, note).
 * The view then offers a copy to the clipboard and a download as JSON or Markdown, using the
 * shared exporters from @apds/variants.
 * Gotcha: the export reads the saved decisions, not the text on screen, so an unsaved change
 * shows up only after the store has written it.
 */
import { copyText } from '@apds/ui';
import {
  componentsOf,
  type ExportRow,
  exportJson,
  exportMarkdown,
  progress,
  type RegisteredVariant,
} from '@apds/variants';
import { Check, CircleHelp, ClipboardCopy, Download, FileJson, FileText, X } from 'lucide-react';
import { useState } from 'react';
import { CROSS_QUESTIONS } from './crossQuestions';
import { type MessageKey, t } from './i18n';
import { useVetos } from './store';
import type { UrlState } from './url';

export const rowsFor = (variants: RegisteredVariant[]): ExportRow[] => [
  ...variants.map((v) => ({ id: v.key, group: v.component, name: v.name, note: v.note })),
  ...CROSS_QUESTIONS.map((q) => ({ id: q.id, group: 'Cross-app', name: q.title })),
];

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export function Summary({ variants, ui }: { variants: RegisteredVariant[]; ui: UrlState }) {
  const decisions = useVetos((s) => s.decisions);
  const [copied, setCopied] = useState('');
  const say = (k: MessageKey) => t(ui.lang, k);
  const rows = rowsFor(variants);
  const count = (verdict: string) =>
    Object.values(decisions).filter((d) => d.verdict === verdict).length;
  const all = progress(
    rows.map((r) => r.id),
    decisions,
  );

  const exporters = [
    {
      id: 'json',
      label: say('exportJson'),
      icon: FileJson,
      text: () => exportJson(rows, decisions),
      file: 'apds-decisions.json',
      type: 'application/json',
    },
    {
      id: 'md',
      label: say('exportMd'),
      icon: FileText,
      text: () => exportMarkdown(rows, decisions),
      file: 'apds-decisions.md',
      type: 'text/markdown',
    },
  ];

  return (
    <section className="v-summary" aria-label={say('summary')}>
      <div className="v-tiles">
        {(
          [
            ['keep', Check],
            ['veto', X],
            ['maybe', CircleHelp],
          ] as const
        ).map(([verdict, Icon]) => (
          <div key={verdict} className="v-tile" data-verdict={verdict}>
            <Icon size={18} aria-hidden="true" />
            <strong>{count(verdict)}</strong>
            <span>{say(verdict)}</span>
          </div>
        ))}
        <div className="v-tile">
          <strong>{`${all.decided} / ${all.total}`}</strong>
          <span>{say('decided')}</span>
        </div>
      </div>

      <table className="v-table">
        <thead>
          <tr>
            <th scope="col">{say('components')}</th>
            <th scope="col">{say('keep')}</th>
            <th scope="col">{say('veto')}</th>
            <th scope="col">{say('maybe')}</th>
            <th scope="col">{say('undecided')}</th>
          </tr>
        </thead>
        <tbody>
          {componentsOf(variants).map((c) => {
            const keys = variants.filter((v) => v.component === c).map((v) => v.key);
            const n = (verdict: string) =>
              keys.filter((k) => decisions[k]?.verdict === verdict).length;
            return (
              <tr key={c}>
                <th scope="row">
                  <a href={`?c=${encodeURIComponent(c)}`}>{c}</a>
                </th>
                <td>{n('keep')}</td>
                <td>{n('veto')}</td>
                <td>{n('maybe')}</td>
                <td>{keys.filter((k) => !decisions[k]?.verdict).length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="v-export">
        {exporters.map(({ id, label, icon: Icon, text, file, type }) => (
          <div key={id} className="v-export-row">
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
            <button
              type="button"
              className="v-btn"
              onClick={async () => {
                if (await copyText(text())) setCopied(id);
              }}
            >
              <ClipboardCopy size={16} aria-hidden="true" />
              {copied === id ? say('copied') : say('copy')}
            </button>
            <button type="button" className="v-btn" onClick={() => save(file, text(), type)}>
              <Download size={16} aria-hidden="true" />
              {say('download')}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
