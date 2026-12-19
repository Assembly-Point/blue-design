// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { inertOutside } from './inert';

afterEach(() => {
  document.body.innerHTML = '';
});

function page() {
  document.body.innerHTML = `
    <header id="top"></header>
    <main id="app">
      <section id="list"></section>
      <div id="host"><div id="modal"><button id="inside">Ok</button></div><p id="note"></p></div>
    </main>
    <div id="toast" inert></div>`;
  const byId = (id: string) => document.getElementById(id) as HTMLElement;
  return byId;
}

describe('inertOutside', () => {
  it('makes every branch outside the modal inert and leaves the modal and its ancestors live', () => {
    const byId = page();
    inertOutside(byId('modal'));
    const inert = ['top', 'list', 'note', 'toast'].map((id) => byId(id).hasAttribute('inert'));
    const live = ['app', 'host', 'modal', 'inside'].map((id) => byId(id).hasAttribute('inert'));
    expect(inert).toEqual([true, true, true, true]);
    expect(live).toEqual([false, false, false, false]);
  });

  it('restores only what it changed', () => {
    const byId = page();
    const restore = inertOutside(byId('modal'));
    restore();
    const inert = ['top', 'list', 'note', 'toast'].map((id) => byId(id).hasAttribute('inert'));
    // The toast was already inert before the modal opened, so it stays that way.
    expect(inert).toEqual([false, false, false, true]);
  });

  it('gives back the page in order when two modals stack', () => {
    const byId = page();
    const restoreFirst = inertOutside(byId('modal'));
    const second = document.createElement('div');
    document.body.append(second);
    const restoreSecond = inertOutside(second);
    expect(byId('app').hasAttribute('inert')).toBe(true);
    restoreSecond();
    expect(byId('app').hasAttribute('inert')).toBe(false);
    expect(byId('top').hasAttribute('inert')).toBe(true);
    restoreFirst();
    expect(byId('top').hasAttribute('inert')).toBe(false);
  });

  it('keeps the page inert when the first modal closes before the second', () => {
    const byId = page();
    const restoreFirst = inertOutside(byId('modal'));
    const second = document.createElement('div');
    document.body.append(second);
    const restoreSecond = inertOutside(second);
    restoreFirst();
    restoreFirst();
    expect(byId('top').hasAttribute('inert')).toBe(true);
    restoreSecond();
    expect(byId('top').hasAttribute('inert')).toBe(false);
    expect(byId('toast').hasAttribute('inert')).toBe(true);
  });
});
