/**
 * GamepadInput.tsx: the /demo/inputs/gamepad page, every connected controller with its buttons and sticks.
 *
 * Where it lives: apps/site/src/inputs. Reads navigator.getGamepads() on a timer, since the browser has
 * no event for each button change.
 * What it does: lists each controller by its id, a bar per button (filled by its pressure), and the
 * axes of the sticks as values from -1 to 1.
 * Gotcha: browsers only show a controller after a button is pressed on it, which the lead says.
 */
import { useEffect, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Readout, Stage } from './shared';

interface Pad {
  index: number;
  id: string;
  buttons: number[];
  axes: number[];
}

const snapshot = (): Pad[] =>
  Array.from(navigator.getGamepads?.() ?? [])
    .filter((g): g is Gamepad => g?.connected === true)
    .map((g) => ({
      index: g.index,
      id: g.id,
      buttons: g.buttons.map((b) => b.value),
      axes: [...g.axes],
    }));

export function GamepadInput() {
  const t = useInputsT();
  const [pads, setPads] = useState<Pad[]>([]);

  useEffect(() => {
    const tick = () => setPads(snapshot());
    tick();
    const timer = window.setInterval(tick, 50);
    window.addEventListener('gamepadconnected', tick);
    window.addEventListener('gamepaddisconnected', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('gamepadconnected', tick);
      window.removeEventListener('gamepaddisconnected', tick);
    };
  }, []);

  return (
    <InputsPage title={t('Inputs.Gamepad.Title')} lead={t('Inputs.Gamepad.Lead')}>
      {pads.length === 0 ? (
        <Stage className="text-sm text-mute">{t('Inputs.Gamepad.Empty')}</Stage>
      ) : (
        pads.map((pad) => (
          <Stage key={pad.index} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Readout label={t('Inputs.Gamepad.Title')} value={pad.id} />
              <Readout
                label={t('Inputs.Gamepad.Buttons')}
                value={pad.buttons.filter((v) => v > 0.05).length}
              />
            </div>
            <div>
              <h2 className="m-0 mb-2 text-sm font-semibold">{t('Inputs.Gamepad.Buttons')}</h2>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {pad.buttons.map((v, i) => (
                  <div
                    // Button positions are fixed by the controller, so the index is the key.
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed positions
                    key={i}
                    className="relative h-8 overflow-hidden rounded-blue-design-sm border border-line bg-surface"
                  >
                    <span
                      className="absolute inset-y-0 left-0 bg-accent-solid"
                      style={{ width: `${Math.round(v * 100)}%` }}
                    />
                    <span className="relative flex h-full items-center justify-center text-xs tabular-nums">
                      {i}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="m-0 mb-2 text-sm font-semibold">{t('Inputs.Gamepad.Axes')}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {pad.axes.map((v, i) => (
                  // Axes are numbered by the controller, so the index is the stable key.
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed positions
                  <Readout key={i} label={`${i}`} value={v.toFixed(2)} />
                ))}
              </div>
            </div>
          </Stage>
        ))
      )}
    </InputsPage>
  );
}
