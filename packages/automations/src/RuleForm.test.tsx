import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { emptyForm, type FormState, RuleForm } from './RuleForm';

let last: FormState = emptyForm();

/** Holds the form state the way RulesPage does, and exposes the latest value to the test. */
function Host() {
  const [form, setForm] = useState(emptyForm);
  last = form;
  return (
    <RuleForm
      lang="en"
      form={form}
      onChange={setForm}
      commandIds={['app.export', 'app.reload']}
      error={null}
    />
  );
}

describe('RuleForm', () => {
  it('switching to a data trigger and a command action fills the matching fields', async () => {
    const user = userEvent.setup();
    render(<Host />);
    const selects = screen.getAllByRole('combobox') as HTMLSelectElement[];
    // Trigger kind is the first select; the action kind follows the schedule mode.
    await user.selectOptions(selects[0] as HTMLSelectElement, 'data');
    expect(last.triggerKind).toBe('data');
    await user.click(screen.getByRole('checkbox'));
    expect(last.prefix).toBe(true);
    const action = screen.getAllByRole('combobox').at(-1) as HTMLSelectElement;
    await user.selectOptions(action, 'command');
    const command = screen.getAllByRole('combobox').at(-1) as HTMLSelectElement;
    expect([...command.options].map((o) => o.value)).toEqual(['', 'app.export', 'app.reload']);
    await user.selectOptions(command, 'app.reload');
    expect(last).toMatchObject({ actionKind: 'command', commandId: 'app.reload' });
  });

  it('labels every field, so typing in "Name" sets the name', async () => {
    const user = userEvent.setup();
    render(<Host />);
    await user.type(screen.getByLabelText('Name'), 'Nightly');
    expect(last.name).toBe('Nightly');
  });
});
