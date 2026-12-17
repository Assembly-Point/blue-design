/**
 * variants.tsx: the save system's design options (status line, status pill, backup panel) for the gallery
 *
 * Context: the team compares the save status looks in the gallery and votes on them in the Vetos page. The
 * gallery needs saves that happen without a network, so this file runs a real save manager over fake targets
 * (local, cloud with a delay, and Drive, which can be made to need access).
 * What it implements: demo() builds a manager with three fake targets, saves one small sample document, and
 * returns the manager. Two prepared demos are made: a normal one and one where Drive needs access. The
 * VariantMeta entries then render the status line, pill and backup panel with them.
 * Gotcha: the sample document is "demo" with a tiny payload, never real content.
 */
import type { VariantMeta } from '../kit';
import { createFakeTarget } from './adapters';
import { createSaveManager } from './manager';
import { BackupPanel, SaveStatusLine, SaveStatusPill } from './SaveUI';
import { NeedsAccessError } from './types';

function demo(failDrive = false) {
  const drive = createFakeTarget('drive', 3, 300);
  if (failDrive) drive.failNext = new NeedsAccessError();
  const m = createSaveManager({
    targets: [createFakeTarget('local', 1), createFakeTarget('cloud', 2, 150), drive],
  });
  void m.save({ id: 'demo', name: 'demo', data: '{"a":1}', updatedAt: Date.now() });
  return { m, drive };
}
const d = demo();
const d2 = demo(true);

export const saveVariants: VariantMeta[] = [
  {
    id: 'save-status-line',
    component: 'SaveStatus',
    name: 'Line',
    note: 'One ranked sentence for the top bar.',
    render: () => <SaveStatusLine manager={d.m} />,
  },
  {
    id: 'save-status-pill',
    component: 'SaveStatus',
    name: 'Pill',
    note: 'Compact chip, text hidden on phones.',
    render: () => <SaveStatusPill manager={d.m} />,
  },
  {
    id: 'save-backup-stacked',
    component: 'BackupPanel',
    name: 'Stacked',
    note: 'Targets, back up now, history always visible.',
    render: () => (
      <BackupPanel
        manager={d.m}
        onBackup={() =>
          void d.m.save({
            id: 'demo',
            name: 'demo',
            data: String(Math.random()),
            updatedAt: Date.now(),
          })
        }
        onExport={() => undefined}
      />
    ),
  },
  {
    id: 'save-backup-compact',
    component: 'BackupPanel',
    name: 'Compact',
    note: 'History folded; Drive shows needs-access with a connect button.',
    render: () => (
      <BackupPanel
        layout="compact"
        manager={d2.m}
        onBackup={() =>
          void d2.m.save({
            id: 'demo',
            name: 'demo',
            data: String(Math.random()),
            updatedAt: Date.now(),
          })
        }
      />
    ),
  },
];
