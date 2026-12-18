import { NodeEditor, type ValidationIssue, validateGraph } from '@apds/charts';
import { useMemo } from 'react';
import { useSiteT } from '../i18n';
import { type SampleKey, sampleGraph } from './graphSample';

/**
 * The node editor on a sample workflow, with the problems the validator finds listed under it.
 * Gotcha: the editor draws no badge on a node yet, so problems are listed with the node name.
 */
export function GraphDemo() {
  const t = useSiteT();
  const graph = useMemo(() => sampleGraph((key: SampleKey) => t(key)), [t]);
  const issues = useMemo(() => validateGraph(graph), [graph]);
  const nameOf = (id?: string) => {
    const node = graph.nodes.find((n) => n.id === id);
    return node ? node.label : '';
  };
  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Graph.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Graph.Intro')}</p>
      <NodeEditor
        initial={graph}
        tone="calm"
        height={420}
        inspector
        status={{ load: 'done', dedupe: 'failed', exif: 'running' }}
      />
      <section className="flex flex-col gap-2" aria-labelledby="graph-issues">
        <h2 id="graph-issues" className="m-0 text-lg font-semibold">
          {t('Site.Demo.Graph.Issues.Title')}
        </h2>
        {issues.length === 0 ? (
          <p className="m-0 text-sm text-mute">{t('Site.Demo.Graph.Issues.None')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {issues.map((issue) => (
              <li
                key={issue.message}
                className="rounded-apds border border-line p-3 text-sm"
                data-level={issue.level}
              >
                <strong>{nameOf(issue.node)}</strong> {issueText(issue, t)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function issueText(issue: ValidationIssue, t: (key: IssueKey) => string): string {
  return issue.code === 'type-mismatch'
    ? t('Site.Demo.Graph.Issue.TypeMismatch')
    : t('Site.Demo.Graph.Issue.Other');
}

type IssueKey = 'Site.Demo.Graph.Issue.TypeMismatch' | 'Site.Demo.Graph.Issue.Other';
