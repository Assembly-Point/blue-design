/**
 * DriveConnect.tsx: the "Connect Google Drive" button, and once connected, "Save to Drive" and "Open from Drive"
 *
 * Context: Google Drive is a save place only after the person agrees to it. The app asks for the
 * narrowest scope (drive.file: only the files it creates or the person opens with it), once, through
 * Google's own consent popup. Without a client id in the build the button cannot work, so it is shown
 * disabled with the reason, never as a control that does nothing.
 * What it implements: DriveConnect renders the button from createDriveAuth(). When signed in it shows
 * the state and the two Drive actions. "Save to Drive" calls onSave and reports saving, saved or error.
 * "Open from Drive" lists the app's JSON files (newest first) in a dialog; picking one reads it and hands
 * the text to onOpen, which validates and loads it, and may return an undo. A refused or closed popup is
 * shown as an error line, and the button stays usable.
 * Gotcha: the consent popup must come from a click, so signIn() is only called from onClick. onOpen must
 * throw on a bad file; the error is shown and nothing is loaded.
 */
import { CloudUpload, FileText, FolderOpen, Save, Undo2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, type Lang, tk } from '../kit';
import type { DriveApi, DriveFile } from './drive';
import type { DriveAuth } from './drive-auth';
import { useT } from './status';

export interface DriveConnectProps {
  auth: DriveAuth;
  lang?: Lang;
  onSignedIn?: () => void;
  /** The Drive calls (list, read). Without it the two Drive actions are shown disabled. */
  api?: DriveApi;
  /** Saves the current items now. Rejects when the save fails. */
  onSave?: () => Promise<void>;
  /** Loads a file's text into the app. Throws when the text is not a valid save; returns an undo. */
  onOpen?: (data: string) => (() => void) | void;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function DriveConnect({
  auth,
  lang = 'fr',
  onSignedIn,
  api,
  onSave,
  onOpen,
}: DriveConnectProps) {
  const t = useT(lang);
  const [signedIn, setSignedIn] = useState(auth.token() !== null);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [listing, setListing] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [listFailed, setListFailed] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);
  const [undo, setUndo] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (!listing || !api?.listFiles) return;
    let alive = true;
    setListFailed(false);
    setFiles([]);
    api
      .listFiles()
      .then((list) => alive && setFiles(list))
      .catch(() => alive && setListFailed(true));
    return () => {
      alive = false;
    };
  }, [listing, api]);

  if (!auth.configured) {
    return (
      <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
        <Btn icon={<CloudUpload size={16} />} disabled>
          {t('Save.Drive.Connect.Action')}
        </Btn>
        <p style={{ color: tk('mute'), fontSize: 13, margin: 0 }}>
          {t('Save.Drive.NotConfigured')}
        </p>
      </div>
    );
  }

  if (signedIn) {
    const saveLine =
      saveState === 'saving'
        ? t('Save.Status.Saving')
        : saveState === 'saved'
          ? t('Save.Status.SavedDrive')
          : saveState === 'error'
            ? t('Save.Status.Error')
            : null;
    return (
      <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
        <p style={{ color: tk('ok'), fontSize: 13, margin: 0 }}>
          {t('Save.Target.Drive.Label')}: {t('Save.Status.SavedDrive')}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn
            icon={<Save size={16} />}
            disabled={!api || !onSave || saveState === 'saving'}
            onClick={() => {
              if (!onSave) return;
              setSaveState('saving');
              onSave()
                .then(() => setSaveState('saved'))
                .catch(() => setSaveState('error'));
            }}
          >
            {t('Save.Drive.Save.Action')}
          </Btn>
          <Btn
            icon={<FolderOpen size={16} />}
            disabled={!api?.listFiles || !onOpen}
            onClick={() => {
              setOpenError(null);
              setListing(true);
            }}
          >
            {t('Save.Drive.Open.Action')}
          </Btn>
        </div>
        {saveLine && (
          <p
            role="status"
            style={{
              color: saveState === 'error' ? tk('bad') : tk('mute'),
              fontSize: 13,
              margin: 0,
            }}
          >
            {saveLine}
          </p>
        )}
        {undo && (
          <p
            role="status"
            style={{
              color: tk('mute'),
              fontSize: 13,
              margin: 0,
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            {t('Save.Drive.Open.Loaded')}
            <Btn
              icon={<Undo2 size={16} />}
              onClick={() => {
                undo();
                setUndo(null);
              }}
            >
              {t('Save.Drive.Undo.Label')}
            </Btn>
          </p>
        )}
        {listing && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="drive-open-title"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.4)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 50,
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setListing(false);
            }}
          >
            <div
              style={{
                background: tk('panel'),
                color: tk('fg'),
                borderRadius: 12,
                padding: 16,
                width: 'min(420px, 92vw)',
                display: 'grid',
                gap: 12,
                border: `1px solid ${tk('line')}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <h2 id="drive-open-title" style={{ fontSize: 16, margin: 0 }}>
                  {t('Save.Drive.Open.Title')}
                </h2>
                <Btn
                  icon={<X size={16} />}
                  aria-label={t('Save.Drive.Close.Label')}
                  title={t('Save.Drive.Close.Label')}
                  onClick={() => setListing(false)}
                />
              </div>
              {listFailed && (
                <p role="alert" style={{ color: tk('bad'), fontSize: 13, margin: 0 }}>
                  {t('Save.Drive.List.Error')}
                </p>
              )}
              {openError && (
                <p role="alert" style={{ color: tk('bad'), fontSize: 13, margin: 0 }}>
                  {openError}
                </p>
              )}
              {!listFailed && files.length === 0 && (
                <p style={{ color: tk('mute'), fontSize: 13, margin: 0 }}>
                  {t('Save.Drive.Open.Empty')}
                </p>
              )}
              {files.length > 0 && (
                <ul
                  style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'grid',
                    gap: 6,
                    maxHeight: '50vh',
                    overflow: 'auto',
                  }}
                >
                  {files.map((file) => (
                    <li key={file.id}>
                      <Btn
                        icon={<FileText size={16} />}
                        style={{ width: '100%', justifyContent: 'space-between' }}
                        onClick={() => {
                          setOpenError(null);
                          api
                            ?.read(file.id)
                            .then((data) => {
                              const undoFn = onOpen?.(data);
                              setUndo(() => undoFn ?? null);
                              setListing(false);
                            })
                            .catch(() => setOpenError(t('Save.Drive.Open.Invalid')));
                        }}
                      >
                        <span>{file.name}</span>
                        <span style={{ color: tk('mute'), fontSize: 12 }}>
                          {new Date(file.modifiedTime).toLocaleString(
                            lang === 'fr' ? 'fr-CA' : 'en-CA',
                          )}
                        </span>
                      </Btn>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
      <Btn
        icon={<CloudUpload size={16} />}
        onClick={() => {
          setError(null);
          auth
            .signIn()
            .then(() => {
              setSignedIn(true);
              onSignedIn?.();
            })
            .catch(() => setError(t('Save.Status.NeedsAccess')));
        }}
      >
        {t('Save.Drive.Connect.Action')}
      </Btn>
      {error && (
        <p role="alert" style={{ color: tk('bad'), fontSize: 13, margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}
