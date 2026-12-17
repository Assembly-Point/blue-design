/**
 * Antd.tsx: the Ant Design comparison demo, APDS controls set next to a lookalike in the Ant Design style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through LiveDemos and Pair.
 * Problem: "we look the same as Ant Design" is a claim readers should test, not trust. This page
 * puts the real APDS button, menu, dialog and input beside a look-alike so the gap is visible.
 * What it does: builds rows of paired examples (buttons, menus, a modal) using the shared LookParts
 * helpers and the Ant-styled CSS, and notes which library each lookalike imitates.
 * Gotcha: the Ant look is an approximation written for this demo, not the Ant library. Do not
 * ship its CSS in an app.
 */
import { Button, Dropdown, Input } from '@apds/ui';
import { Check, Copy, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import './antd-look.css';
import { Chakra } from './Chakra';
import { ApdsModal, LookMenu, LookModal, LookSwitch } from './LookParts';
import { Pair as BasePair } from './Pair';

function A({
  title,
  apds,
  other,
}: {
  title: string;
  apds: React.ReactNode;
  other: React.ReactNode;
}) {
  return <BasePair title={title} apds={apds} other={other} name="Ant Design" themeClass="antd" />;
}

export function Antd() {
  const [on, setOn] = useState(true);
  return (
    <>
      <h2 className="mb-1 mt-9 text-xl font-semibold">Ant Design and Chakra UI</h2>
      <p className="m-0 mb-4 text-sm text-mute">
        Default looks recreated with plain CSS: not the real packages.
      </p>
      <A
        title="Button"
        apds={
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
        title="Input"
        apds={
          <Input
            label="Username"
            placeholder="Enter username"
            icon={<Pencil className="size-4" />}
          />
        }
        other={
          <div>
            <label className="antd-label" htmlFor="antd-user">
              Username
            </label>
            <input id="antd-user" className="antd-input" placeholder="Enter username" />
          </div>
        }
      />
      <A
        title="Dropdown menu"
        apds={
          <Dropdown
            label="Actions"
            items={['Edit', 'Duplicate', 'Delete'].map((l) => ({
              id: l,
              label: l,
              onSelect: () => {},
            }))}
          />
        }
        other={<LookMenu p="antd" label="Actions" items={['Edit', 'Duplicate', 'Delete']} />}
      />
      <A
        title="Modal"
        apds={<ApdsModal />}
        other={
          <LookModal
            p="antd"
            root="antd"
            title="Delete project?"
            body="This cannot be undone."
            cancel="Cancel"
            confirm="OK"
            open="Open modal"
          />
        }
      />
      <A
        title="Switch and tag"
        apds={
          <div className="flex items-center gap-3">
            <Button
              variant={on ? 'primary' : 'secondary'}
              icon={<Check className="size-4" />}
              aria-pressed={on}
              onClick={() => setOn(!on)}
            >
              {on ? 'On' : 'Off'}
            </Button>
            <span className="rounded border border-acc/40 bg-acc/10 px-2 text-xs text-acc">
              Success
            </span>
          </div>
        }
        other={
          <div className="flex items-center gap-4">
            <LookSwitch p="antd" label="Notifications" />
            <span className="antd-tag">Success</span>
          </div>
        }
      />
      <Chakra />
    </>
  );
}
