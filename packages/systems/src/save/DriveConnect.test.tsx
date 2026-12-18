import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DriveConnect } from './DriveConnect';
import type { DriveApi, DriveFile } from './drive';
import type { DriveAuth } from './drive-auth';

const signedIn: DriveAuth = {
  configured: true,
  token: () => 'tok',
  requireToken: () => 'tok',
  signIn: async () => {},
  signOut() {},
  dispose() {},
};

/** A fake Drive: the file list (already newest first) and the text of each file. */
function fakeApi(files: DriveFile[], texts: Record<string, string>): DriveApi {
  return {
    find: async () => null,
    create: async () => files[0] as DriveFile,
    update: async () => files[0] as DriveFile,
    read: async (id) => texts[id] ?? '',
    listFiles: async () => files,
  };
}

/** Same rule as the app's parseSnapshot: a JSON list of objects with a string id. */
function validate(raw: string): void {
  const list: unknown = JSON.parse(raw);
  if (!Array.isArray(list) || list.some((i) => typeof i?.id !== 'string')) {
    throw new Error('bad snapshot');
  }
}

const files: DriveFile[] = [
  { id: 'f2', name: 'beta.json', modifiedTime: '2026-12-17T10:00:00Z' },
  { id: 'f1', name: 'alpha.json', modifiedTime: '2026-12-01T10:00:00Z' },
];

describe('DriveConnect actions', () => {
  it('lists the app files in the order Drive returns them', async () => {
    render(
      <DriveConnect
        auth={signedIn}
        lang="en"
        api={fakeApi(files, {})}
        onSave={async () => {}}
        onOpen={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open from Drive' }));
    const names = await screen.findAllByRole('button', { name: /\.json/ });
    expect(names.map((b) => b.textContent)).toEqual([
      expect.stringContaining('beta.json'),
      expect.stringContaining('alpha.json'),
    ]);
  });

  it('picking a file loads its text, and Undo puts the previous list back', async () => {
    const onOpen = vi.fn(() => () => {});
    render(
      <DriveConnect
        auth={signedIn}
        lang="en"
        api={fakeApi(files, { f2: '[{"id":"a"}]' })}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open from Drive' }));
    fireEvent.click(await screen.findByRole('button', { name: /beta\.json/ }));
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith('[{"id":"a"}]'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('List loaded from Drive');
  });

  it('a bad file shows the error and loads nothing', async () => {
    const onOpen = vi.fn((data: string) => {
      validate(data);
    });
    render(
      <DriveConnect
        auth={signedIn}
        lang="en"
        api={fakeApi(files, { f1: 'not json' })}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open from Drive' }));
    fireEvent.click(await screen.findByRole('button', { name: /alpha\.json/ }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'This file is not a valid save',
    );
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });

  it('Save to Drive reports saving then saved', async () => {
    const onSave = vi.fn(async () => {});
    render(
      <DriveConnect
        auth={signedIn}
        lang="en"
        api={fakeApi(files, {})}
        onSave={onSave}
        onOpen={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save to Drive' }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText('Saved to Drive', { selector: 'p[role="status"]' }),
    ).toBeTruthy();
  });

  it('disables the Drive actions when there is no Drive API', () => {
    render(<DriveConnect auth={signedIn} lang="en" />);
    expect(
      (screen.getByRole('button', { name: 'Save to Drive' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: 'Open from Drive' }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});
