import { fireEvent, render, screen } from '@testing-library/react';
import { Star } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { AppContextMenu } from './AppContextMenu';

const rightClick = (el: Element, init: MouseEventInit = {}) =>
  fireEvent.contextMenu(el, { clientX: 20, clientY: 30, ...init });

describe('AppContextMenu', () => {
  it('opens the Page menu on plain content and closes it again on Escape', () => {
    render(
      <>
        <p>Hello</p>
        <AppContextMenu lang="en" />
      </>,
    );
    expect(screen.queryByRole('menu')).toBeNull();
    rightClick(screen.getByText('Hello'));
    expect(screen.getByRole('menuitem', { name: /Reload/ })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('puts focus on the first row that can be chosen, not on a disabled Copy', () => {
    render(
      <>
        <p>Hello</p>
        <AppContextMenu lang="en" />
      </>,
    );
    rightClick(screen.getByText('Hello'));
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: /Select all/ }));
  });

  it('gives a text field the Edit commands', () => {
    render(
      <>
        <input aria-label="Name" />
        <AppContextMenu lang="en" />
      </>,
    );
    rightClick(screen.getByLabelText('Name'));
    expect(screen.getByRole('menuitem', { name: /Paste/ })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: /Reload/ })).toBeNull();
  });

  it('uses the rows an app registered for a data-ctx mark, titled with its label', () => {
    const run = vi.fn();
    render(
      <>
        <div data-ctx="card" data-ctx-id="7" data-ctx-label="Birthday">
          Card
        </div>
        <AppContextMenu
          lang="en"
          marks={{
            card: (m) => [{ id: 'star', label: `Star ${m.id}`, icon: Star, run }],
          }}
        />
      </>,
    );
    rightClick(screen.getByText('Card'));
    expect(screen.getByRole('menu', { name: 'Birthday' })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: /Star 7/ }));
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('leaves the event alone when a component already handled it, on Shift, and on data-native-menu', () => {
    render(
      <>
        <p>Plain</p>
        <p data-native-menu="">Native</p>
        <button
          type="button"
          onContextMenu={(e) => {
            e.preventDefault();
          }}
        >
          Own
        </button>
        <AppContextMenu lang="en" />
      </>,
    );
    rightClick(screen.getByText('Own'));
    expect(screen.queryByRole('menu')).toBeNull();
    rightClick(screen.getByText('Plain'), { shiftKey: true });
    expect(screen.queryByRole('menu')).toBeNull();
    rightClick(screen.getByText('Native'));
    expect(screen.queryByRole('menu')).toBeNull();
    // The browser menu stays: the module did not call preventDefault for these.
    expect(rightClick(screen.getByText('Native'))).toBe(true);
  });

  it('draws the menu inside an open dialog, which sits above everything else', () => {
    render(
      <>
        <dialog open data-testid="dlg">
          <p>Inside</p>
        </dialog>
        <p>Outside</p>
        <AppContextMenu lang="en" />
      </>,
    );
    rightClick(screen.getByText('Inside'));
    expect(screen.getByTestId('dlg').contains(screen.getByRole('menu'))).toBe(true);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    rightClick(screen.getByText('Outside'));
    expect(screen.getByTestId('dlg').contains(screen.getByRole('menu'))).toBe(false);
  });

  it('does not open a second menu when right-clicking its own menu', () => {
    render(
      <>
        <p>Hello</p>
        <AppContextMenu lang="en" />
      </>,
    );
    rightClick(screen.getByText('Hello'));
    rightClick(screen.getByRole('menuitem', { name: /Reload/ }));
    expect(screen.getAllByRole('menu')).toHaveLength(1);
  });
});
