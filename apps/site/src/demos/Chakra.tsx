/**
 * Chakra.tsx: the Chakra UI comparison demo, Blue Design controls set next to a lookalike in the Chakra style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through Pair.
 * Problem: readers compare design systems by how they look and behave. A side-by-side with Chakra
 * shows where Blue Design matches it and where it differs.
 * What it does: builds paired rows (buttons, menus, modal) with the shared LookParts helpers and
 * the Chakra-styled CSS, one Blue Design component on the left and the lookalike on the right.
 * Gotcha: the Chakra look is written for this demo and is not the Chakra library. Keep it out of apps.
 */
import { Button, Dropdown, Input } from '@blue-design/ui';
import { Pencil, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import './chakra-look.css';
import { useComparisonT } from './catalog.comparisons';
import { BlueDesignModal, LookMenu, LookModal, LookSwitch } from './LookParts';
import { Pair as BasePair } from './Pair';

function C({
  title,
  blueDesign,
  other,
}: {
  title: string;
  blueDesign: ReactNode;
  other: ReactNode;
}) {
  return (
    <BasePair
      title={title}
      blueDesign={blueDesign}
      other={other}
      name="Chakra UI"
      themeClass="chakra"
    />
  );
}

export function Chakra() {
  const t = useComparisonT();
  const menu = [
    t('Site.Comparisons.Demo.Item.Download.Label'),
    t('Site.Comparisons.Demo.Item.Copy.Label'),
    t('Site.Comparisons.Demo.Item.Draft.Label'),
  ];
  return (
    <>
      <C
        title={t('Site.Comparisons.Demo.Button.Title')}
        blueDesign={
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<Plus className="size-4" />}>
              Solid
            </Button>
            <Button variant="secondary" icon={<Pencil className="size-4" />}>
              Outline
            </Button>
            <Button variant="ghost" icon={<Pencil className="size-4" />}>
              Ghost
            </Button>
          </div>
        }
        other={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chakra-btn">
              Solid
            </button>
            <button type="button" className="chakra-btn" data-v="outline">
              Outline
            </button>
            <button type="button" className="chakra-btn" data-v="ghost">
              Ghost
            </button>
          </div>
        }
      />
      <C
        title={t('Site.Comparisons.Demo.Input.Title')}
        blueDesign={
          <Input
            label={t('Site.Comparisons.Demo.Input.Email.Label')}
            type="email"
            placeholder={t('Site.Comparisons.Demo.Input.Email.Placeholder')}
            icon={<Pencil className="size-4" />}
          />
        }
        other={
          <div>
            <label className="chakra-label" htmlFor="chakra-email">
              {t('Site.Comparisons.Demo.Input.Email.Label')}
            </label>
            <input
              id="chakra-email"
              type="email"
              className="chakra-input"
              placeholder={t('Site.Comparisons.Demo.Input.Email.Placeholder')}
            />
          </div>
        }
      />
      <C
        title={t('Site.Comparisons.Demo.Menu.Title')}
        blueDesign={
          <Dropdown
            label={t('Site.Comparisons.Demo.Actions.Label')}
            items={menu.map((l) => ({ id: l, label: l, onSelect: () => {} }))}
          />
        }
        other={
          <LookMenu p="chakra" label={t('Site.Comparisons.Demo.Actions.Label')} items={menu} />
        }
      />
      <C
        title={t('Site.Comparisons.Demo.Modal.Title')}
        blueDesign={<BlueDesignModal />}
        other={
          <LookModal
            p="chakra"
            root="chakra"
            title={t('Site.Comparisons.Demo.Modal.Heading')}
            body={t('Site.Comparisons.Demo.Modal.Body')}
            cancel={t('Site.Comparisons.Demo.Modal.Cancel.Action')}
            confirm={t('Site.Comparisons.Demo.Modal.Delete.Action')}
            open={t('Site.Comparisons.Demo.Modal.Open.Action')}
          />
        }
      />
      <C
        title={t('Site.Comparisons.Demo.Switch.Badge.Title')}
        blueDesign={
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" defaultChecked className="size-4 accent-acc" />
              {t('Site.Comparisons.Demo.EmailAlerts.Label')}
            </label>
            <span className="rounded bg-acc/15 px-1 text-xs font-bold uppercase text-acc">
              {t('Site.Comparisons.Demo.New.Label')}
            </span>
          </div>
        }
        other={
          <div className="flex items-center gap-4">
            <LookSwitch p="chakra" label={t('Site.Comparisons.Demo.EmailAlerts.Label')} />
            <span className="chakra-badge">{t('Site.Comparisons.Demo.New.Label')}</span>
          </div>
        }
      />
    </>
  );
}
