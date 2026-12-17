/**
 * Chakra.tsx: the Chakra UI comparison demo, APDS controls set next to a lookalike in the Chakra style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through Pair.
 * Problem: readers compare design systems by how they look and behave. A side-by-side with Chakra
 * shows where APDS matches it and where it differs.
 * What it does: builds paired rows (buttons, menus, modal) with the shared LookParts helpers and
 * the Chakra-styled CSS, one APDS component on the left and the lookalike on the right.
 * Gotcha: the Chakra look is written for this demo and is not the Chakra library. Keep it out of apps.
 */
import { Button, Dropdown, Input } from '@apds/ui';
import { Pencil, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import './chakra-look.css';
import { ApdsModal, LookMenu, LookModal, LookSwitch } from './LookParts';
import { Pair as BasePair } from './Pair';

function C({ title, apds, other }: { title: string; apds: ReactNode; other: ReactNode }) {
  return <BasePair title={title} apds={apds} other={other} name="Chakra UI" themeClass="chakra" />;
}

const MENU = ['Download', 'Create a copy', 'Mark as draft'];

export function Chakra() {
  return (
    <>
      <C
        title="Button"
        apds={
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
        title="Input"
        apds={
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            icon={<Pencil className="size-4" />}
          />
        }
        other={
          <div>
            <label className="chakra-label" htmlFor="chakra-email">
              Email
            </label>
            <input
              id="chakra-email"
              type="email"
              className="chakra-input"
              placeholder="you@example.com"
            />
          </div>
        }
      />
      <C
        title="Menu"
        apds={
          <Dropdown
            label="Actions"
            items={MENU.map((l) => ({ id: l, label: l, onSelect: () => {} }))}
          />
        }
        other={<LookMenu p="chakra" label="Actions" items={MENU} />}
      />
      <C
        title="Modal"
        apds={<ApdsModal />}
        other={
          <LookModal
            p="chakra"
            root="chakra"
            title="Delete project?"
            body="This cannot be undone."
            cancel="Cancel"
            confirm="Delete"
            open="Open modal"
          />
        }
      />
      <C
        title="Switch and badge"
        apds={
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" defaultChecked className="size-4 accent-acc" />
              Email alerts
            </label>
            <span className="rounded bg-acc/15 px-1 text-xs font-bold uppercase text-acc">New</span>
          </div>
        }
        other={
          <div className="flex items-center gap-4">
            <LookSwitch p="chakra" label="Email alerts" />
            <span className="chakra-badge">New</span>
          </div>
        }
      />
    </>
  );
}
