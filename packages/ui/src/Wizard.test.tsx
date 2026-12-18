import { I18nProvider } from '@blue-design/i18n/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Wizard, type WizardStepDef } from './Wizard';
import { createWizard, type WizardState } from './wizardState';

const steps: WizardStepDef[] = [
  {
    id: 'name',
    title: 'Name',
    required: true,
    validate: (value) => (value === 'ok' ? null : 'Name must be "ok".'),
  },
  { id: 'color', title: 'Colour' },
  { id: 'review', title: 'Review' },
];

function Harness({ onFinish, onCancel }: { onFinish: () => void; onCancel?: () => void }) {
  const [state, setState] = useState<WizardState>(() => createWizard(steps));
  return (
    <Wizard
      steps={steps}
      state={state}
      onChange={setState}
      onFinish={onFinish}
      onCancel={onCancel}
      renderStep={(index, api) =>
        index === 0 ? (
          <input
            aria-label="Name"
            value={(api.answer as string) ?? ''}
            onChange={(event) => api.setAnswer(event.target.value)}
          />
        ) : (
          <p>Content {index + 1}</p>
        )
      }
    />
  );
}

const renderWizard = (props: { onFinish?: () => void; onCancel?: () => void } = {}) =>
  render(
    <I18nProvider initialLocale="en" persist={false}>
      <Harness onFinish={props.onFinish ?? vi.fn()} onCancel={props.onCancel} />
    </I18nProvider>,
  );

describe('Wizard', () => {
  it('blocks Next with the step message while the answer is invalid', () => {
    renderWizard();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('alert').textContent).toContain('Name must be "ok".');
    expect(screen.getByText('Name', { selector: 'h2' })).toBeTruthy();
    expect(screen.queryByText('Content 2')).toBeNull();
  });

  it('keeps the typed value when Next is blocked and moves on once it is valid', () => {
    renderWizard();
    const field = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    fireEvent.change(field, { target: { value: 'nope' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(field.value).toBe('nope');
    fireEvent.change(field, { target: { value: 'ok' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Content 2')).toBeTruthy();
  });

  it('asks before cancelling on Escape and cancels only when confirmed', () => {
    const onCancel = vi.fn();
    renderWizard({ onCancel });
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Name' }), { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Quit' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows the step count for the phone layout', () => {
    renderWizard();
    expect(screen.getByText('Step 1 of 3', { exact: false })).toBeTruthy();
  });
});
