import { Button, Lightbox } from '@blue-design/ui';
import { Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { useSiteT } from '../i18n';

/** A sample diagram as an SVG data URL: no network, and it stays sharp at any zoom. */
const DIAGRAM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#16202a"/><g fill="none" stroke="#7CF2C4" stroke-width="6"><polygon points="260,90 380,160 380,300 260,370 140,300 140,160"/><polygon points="540,90 660,160 660,300 540,370 420,300 420,160"/></g><g fill="#7CF2C4"><circle cx="260" cy="230" r="26"/><circle cx="540" cy="230" r="26"/></g></svg>`;
const DIAGRAM_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(DIAGRAM_SVG)}`;

/** A button that opens the lightbox on a sample diagram, to check zoom, pan and keys. */
export function LightboxDemo() {
  const t = useSiteT();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Lightbox.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Lightbox.Intro')}</p>
      <div>
        <Button
          variant="secondary"
          icon={<Maximize2 className="size-4" />}
          onClick={() => setOpen(true)}
        >
          {t('Site.Demo.Lightbox.Open.Action')}
        </Button>
      </div>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={DIAGRAM_SRC}
        alt={t('Site.Demo.Lightbox.Image.Alt')}
        title={t('Site.Demo.Page.Lightbox.Title')}
      />
    </div>
  );
}
