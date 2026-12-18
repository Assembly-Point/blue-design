import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script
import { iconlessButtons } from './check-button-icons.mjs';

const lines = (source: string): number[] => iconlessButtons(source);

describe('icon-less button check', () => {
  it('flags a labelled <Button> without an icon prop', () => {
    expect(lines('const a = <Button onClick={go}>Save</Button>;')).toEqual([1]);
    expect(lines('const a = <Button>{t("Save")}</Button>;')).toEqual([1]);
  });

  it('accepts a <Button> with an icon, an icon-only one and one that spreads props', () => {
    expect(lines('const a = <Button icon={<Plus />}>Add</Button>;')).toEqual([]);
    expect(lines('const a = <Button aria-label="Close" icon={<X />} />;')).toEqual([]);
    expect(lines('const a = <Button {...props}>Add</Button>;')).toEqual([]);
  });

  it('flags a plain <button> whose label has no icon element beside it', () => {
    expect(lines('const a = <button type="button">Reset</button>;')).toEqual([1]);
  });

  it('accepts a plain <button> with an icon element or an icon value, also inside a condition', () => {
    expect(lines('const a = <button><X /> Reset</button>;')).toEqual([]);
    expect(lines('const a = <button>{o.icon}{o.label}</button>;')).toEqual([]);
    expect(lines('const a = <button>{on ? <Dot /> : <Ring />}{o.label}</button>;')).toEqual([]);
  });

  it('reports the line of each offender', () => {
    const source = ['const a = (', '  <div>', '    <Button>One</Button>', '  </div>', ');'].join(
      '\n',
    );
    expect(lines(source)).toEqual([3]);
  });
});
