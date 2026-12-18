/**
 * InputsIndex.tsx: the /demo/inputs root page, one card for each way a computer takes input.
 *
 * Where it lives: apps/site/src/inputs. The camera and microphone already had their own pages, so the
 * cards link to them instead of copying them.
 * What it does: lists every input page with its icon and a one-line description, in the same grid on
 * phones and desktops.
 * Gotcha: add a card here and a route in demo/routes.tsx when you add an input page.
 */
import { Link } from '@tanstack/react-router';
import {
  Camera,
  ClipboardList,
  Gamepad2,
  Hand,
  Keyboard,
  type LucideIcon,
  Mic,
  MousePointer2,
  PenTool,
  Smartphone,
} from 'lucide-react';
import { H1, Lead } from '../Headings';
import { useSiteT } from '../i18n';
import { useInputsT } from './i18n';

interface Card {
  to: string;
  Icon: LucideIcon;
  title: string;
  short: string;
}

export function InputsIndex() {
  const t = useInputsT();
  const site = useSiteT();
  const cards: Card[] = [
    {
      to: '/demo/inputs/keyboard',
      Icon: Keyboard,
      title: t('Inputs.Keyboard.Title'),
      short: t('Inputs.Keyboard.Short'),
    },
    {
      to: '/demo/inputs/mouse',
      Icon: MousePointer2,
      title: t('Inputs.Mouse.Title'),
      short: t('Inputs.Mouse.Short'),
    },
    {
      to: '/demo/inputs/touch',
      Icon: Hand,
      title: t('Inputs.Touch.Title'),
      short: t('Inputs.Touch.Short'),
    },
    {
      to: '/demo/inputs/pen',
      Icon: PenTool,
      title: t('Inputs.Pen.Title'),
      short: t('Inputs.Pen.Short'),
    },
    {
      to: '/demo/inputs/gamepad',
      Icon: Gamepad2,
      title: t('Inputs.Gamepad.Title'),
      short: t('Inputs.Gamepad.Short'),
    },
    {
      to: '/demo/inputs/clipboard',
      Icon: ClipboardList,
      title: t('Inputs.Clipboard.Title'),
      short: t('Inputs.Clipboard.Short'),
    },
    {
      to: '/demo/inputs/sensors',
      Icon: Smartphone,
      title: t('Inputs.Sensors.Title'),
      short: t('Inputs.Sensors.Short'),
    },
    {
      to: '/demo/camera',
      Icon: Camera,
      title: site('Site.Demo.Page.Camera.Title'),
      short: t('Inputs.Camera.Short'),
    },
    {
      to: '/audio/microphone',
      Icon: Mic,
      title: site('Site.Page.Microphone.Title'),
      short: t('Inputs.Mic.Short'),
    },
  ];
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div>
        <H1>{t('Inputs.Title')}</H1>
        <Lead>{t('Inputs.Lead')}</Lead>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, Icon, title, short }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex h-full flex-col gap-2 rounded-blue-design border border-line bg-panel p-4 no-underline hover:border-mute"
            >
              <span className="flex items-center gap-2 font-semibold">
                <Icon className="size-5 shrink-0" aria-hidden />
                {title}
              </span>
              <span className="text-sm text-mute">{short}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
