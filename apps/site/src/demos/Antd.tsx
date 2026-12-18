/**
 * Antd.tsx: the Ant Design comparison demo, Blue Design controls set next to a lookalike in the Ant Design style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through LiveDemos and Pair.
 * Problem: "we look the same as Ant Design" is a claim readers should test, not trust. This page
 * puts the real Blue Design button, menu, dialog and input beside a look-alike so the gap is visible.
 * What it does: builds rows of paired examples (buttons, menus, a modal) using the shared LookParts
 * helpers and the Ant-styled CSS, and notes which library each lookalike imitates.
 * Gotcha: the Ant look is an approximation written for this demo, not the Ant library. Do not
 * ship its CSS in an app.
 */
import { Button, Dropdown, Input } from '@blue-design/ui';
import { Check, Copy, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import './antd-look.css';
import { Chakra } from './Chakra';
import { useComparisonT } from './catalog.comparisons';
import { BlueDesignModal, LookMenu, LookModal, LookSwitch } from './LookParts';
import { Pair as BasePair } from './Pair';

function A({
  title,
  blueDesign,
  other,
}: {
  title: string;
  blueDesign: React.ReactNode;
  other: React.ReactNode;
}) {
  return (
    <BasePair
      title={title}
      blueDesign={blueDesign}
      other={other}
      name="Ant Design"
      themeClass="antd"
    />
  );
}

export function Antd() {
  const t = useComparisonT();
  const [on, setOn] = useState(true);
  return (
    <>
      <h2 className="mb-1 mt-9 text-xl font-semibold">Ant Design and Chakra UI</h2>
      <p className="m-0 mb-4 text-sm text-mute">{t('Site.Comparisons.Look.Note')}</p>
      <A
        title={t('Site.Comparisons.Demo.Button.Title')}
        blueDesign={
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<Plus className="size-4" />}>
              Primary
            </Button>
            <Button variant="secondary" icon={<Copy className="size-4" />}>
              Default
            </Button>
            <Button
              variant="secondary"
              icon={<Pencil className="size-4" />}
              className="border-dashed"
            >
              Dashed
            </Button>
            <Button variant="ghost" icon={<Pencil className="size-4" />}>
              Text
            </Button>
          </div>
        }
        other={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="antd-btn" data-v="primary">
              Primary
            </button>
            <button type="button" className="antd-btn">
              Default
            </button>
            <button type="button" className="antd-btn" data-v="dashed">
              Dashed
            </button>
            <button type="button" className="antd-btn" data-v="text">
              Text
            </button>
          </div>
        }
      />
      <A
        title={t('Site.Comparisons.Demo.Input.Title')}
        blueDesign={
          <Input
            label={t('Site.Comparisons.Demo.Input.Username.Label')}
            placeholder={t('Site.Comparisons.Demo.Input.Username.Placeholder')}
            icon={<Pencil className="size-4" />}
          />
        }
        other={
          <div>
            <label className="antd-label" htmlFor="antd-user">
              {t('Site.Comparisons.Demo.Input.Username.Label')}
            </label>
            <input
              id="antd-user"
              className="antd-input"
              placeholder={t('Site.Comparisons.Demo.Input.Username.Placeholder')}
            />
          </div>
        }
      />
      <A
        title={t('Site.Comparisons.Demo.DropdownMenu.Title')}
        blueDesign={
          <Dropdown
            label={t('Site.Comparisons.Demo.Actions.Label')}
            items={[
              { id: 'edit', label: t('Site.Comparisons.Demo.Item.Edit.Label') },
              { id: 'duplicate', label: t('Site.Comparisons.Demo.Item.Duplicate.Label') },
              { id: 'delete', label: t('Site.Comparisons.Demo.Item.Delete.Label') },
            ].map((item) => ({ ...item, onSelect: () => {} }))}
          />
        }
        other={
          <LookMenu
            p="antd"
            label={t('Site.Comparisons.Demo.Actions.Label')}
            items={[
              t('Site.Comparisons.Demo.Item.Edit.Label'),
              t('Site.Comparisons.Demo.Item.Duplicate.Label'),
              t('Site.Comparisons.Demo.Item.Delete.Label'),
            ]}
          />
        }
      />
      <A
        title={t('Site.Comparisons.Demo.Modal.Title')}
        blueDesign={<BlueDesignModal />}
        other={
          <LookModal
            p="antd"
            root="antd"
            title={t('Site.Comparisons.Demo.Modal.Heading')}
            body={t('Site.Comparisons.Demo.Modal.Body')}
            cancel={t('Site.Comparisons.Demo.Modal.Cancel.Action')}
            confirm="OK"
            open={t('Site.Comparisons.Demo.Modal.Open.Action')}
          />
        }
      />
      <A
        title={t('Site.Comparisons.Demo.Switch.Title')}
        blueDesign={
          <div className="flex items-center gap-3">
            <Button
              variant={on ? 'primary' : 'secondary'}
              icon={<Check className="size-4" />}
              aria-pressed={on}
              onClick={() => setOn(!on)}
            >
              {on ? t('Site.Comparisons.Demo.On.Label') : t('Site.Comparisons.Demo.Off.Label')}
            </Button>
            <span className="rounded border border-acc/40 bg-acc/10 px-2 text-xs text-acc">
              {t('Site.Comparisons.Demo.Success.Label')}
            </span>
          </div>
        }
        other={
          <div className="flex items-center gap-4">
            <LookSwitch p="antd" label={t('Site.Comparisons.Demo.Notifications.Label')} />
            <span className="antd-tag">{t('Site.Comparisons.Demo.Success.Label')}</span>
          </div>
        }
      />
      <Chakra />
    </>
  );
}
