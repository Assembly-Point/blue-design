/**
 * HarvestDialog.tsx: the "Harvest field 3 now?" popup of the demo front page.
 *
 * Where it lives: apps/site/src/demo, the Dialog section of the Showcase.
 * What it does: a Dialog with a cancel and a primary action (last, on the right). Confirming starts the
 * harvest for real: a notification in the bell and a shower of blueberry confetti, the same effect as the
 * Particles page. The backdrop sliders sit in the dialog so the user's blur and darkness can be tried.
 */
import { announce } from '@blue-design/feedback';
import { BackdropControls, Button, Dialog, particles } from '@blue-design/ui';
import { Check, Wheat, X } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';
import { useShowcaseT } from './catalog.showcase';

export function HarvestDialog() {
  const t = useShowcaseT();
  const [open, setOpen] = useState(false);

  const harvest = () => {
    setOpen(false);
    // Confetti falls from the top centre of the screen, where the eye already is after the popup closes.
    particles.burst('confetti', window.innerWidth / 2, window.innerHeight * 0.4, 1.2);
    announce({
      level: 'success',
      title: t('Demo.Showcase.Dialog.Done.Title'),
      body: t('Demo.Showcase.Dialog.Done.Body'),
      source: 'Showcase',
    });
  };

  return (
    <Ds name="Dialog">
      <Button icon={<Wheat className="size-4" />} onClick={() => setOpen(true)}>
        {t('Demo.Showcase.Dialog.Open.Action')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('Demo.Showcase.Dialog.Popup.Title')}
        footer={
          <>
            <Button variant="ghost" icon={<X className="size-4" />} onClick={() => setOpen(false)}>
              {t('Demo.Showcase.Dialog.Cancel.Action')}
            </Button>
            <Button variant="primary" icon={<Check className="size-4" />} onClick={harvest}>
              {t('Demo.Showcase.Dialog.Confirm.Action')}
            </Button>
          </>
        }
      >
        <p className="mb-4 mt-0 text-mute">{t('Demo.Showcase.Dialog.Popup.Description')}</p>
        <BackdropControls />
      </Dialog>
    </Ds>
  );
}
