/**
 * DriveConnect.tsx: the "Connect Google Drive" button (consent for the drive.file scope)
 *
 * Context: Google Drive is a save place only after the person agrees to it. The app asks for the
 * narrowest scope (drive.file: only the files it creates or the person opens with it), once, through
 * Google's own consent popup. Without a client id in the build the button cannot work, so it is shown
 * disabled with the reason, never as a control that does nothing.
 * What it implements: DriveConnect renders the button from createDriveAuth(). When signed in it shows
 * the state instead. A refused or closed popup is shown as an error line, and the button stays usable.
 * Gotcha: the consent popup must come from a click, so signIn() is only called from onClick.
 */
import { CloudUpload } from 'lucide-react';
import { useState } from 'react';
import { Btn, type Lang, tk } from '../kit';
import type { DriveAuth } from './drive-auth';
import { useT } from './status';

export interface DriveConnectProps {
  auth: DriveAuth;
  lang?: Lang;
  onSignedIn?: () => void;
}

export function DriveConnect({ auth, lang = 'fr', onSignedIn }: DriveConnectProps) {
  const t = useT(lang);
  const [signedIn, setSignedIn] = useState(auth.token() !== null);
  const [error, setError] = useState<string | null>(null);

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
    return (
      <p style={{ color: tk('ok'), fontSize: 13, margin: 0 }}>
        {t('Save.Target.Drive.Label')}: {t('Save.Status.SavedDrive')}
      </p>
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
