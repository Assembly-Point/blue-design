/**
 * ClipboardInput.tsx: the /demo/inputs/clipboard page, copy text out and see what a paste brings in.
 *
 * Where it lives: apps/site/src/inputs. Uses the clipboard API for copying and the paste event for
 * reading, since the paste event needs no permission prompt.
 * What it does: copies the sample text with the button; on paste it lists every MIME type the clipboard
 * offers (text/plain, text/html, image/png...) and shows a pasted image.
 * Gotcha: writeText can be refused outside a secure page or without a user gesture; the page then says so.
 */
import { Button } from '@apds/ui';
import { Check, Copy } from 'lucide-react';
import { type ClipboardEvent, useEffect, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Stage } from './shared';

const SAMPLE = 'APDS: the clipboard test. Paste this text anywhere.';

export function ClipboardInput() {
  const t = useInputsT();
  const [types, setTypes] = useState<string[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [denied, setDenied] = useState(false);

  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE);
      setCopied(true);
      setDenied(false);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setDenied(true);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const data = e.clipboardData;
    setTypes([...data.types]);
    const file = [...data.files].find((f) => f.type.startsWith('image/'));
    // The effect above revokes the previous image URL when this one replaces it.
    if (file) setImage(URL.createObjectURL(file));
  };

  return (
    <InputsPage title={t('Inputs.Clipboard.Title')} lead={t('Inputs.Clipboard.Lead')}>
      <div>
        <Button
          variant="secondary"
          icon={
            copied ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Copy className="size-4" aria-hidden />
            )
          }
          onClick={copy}
        >
          {copied ? t('Inputs.Clipboard.Copied') : t('Inputs.Clipboard.Copy.Action')}
        </Button>
        {denied && <p className="m-0 mt-2 text-sm text-mute">{t('Inputs.Clipboard.Denied')}</p>}
      </div>
      <Stage className="flex flex-col gap-3">
        <div
          role="textbox"
          aria-label={t('Inputs.Clipboard.Area')}
          aria-multiline="true"
          tabIndex={0}
          contentEditable
          suppressContentEditableWarning
          onPaste={onPaste}
          className="min-h-40 whitespace-pre-wrap rounded-apds-sm border border-line bg-surface p-3 text-sm outline-none focus-visible:border-accent-solid"
        >
          {''}
        </div>
        {image && (
          <img
            src={image}
            alt={t('Inputs.Clipboard.Image')}
            className="max-h-60 w-fit rounded-apds-sm border border-line"
          />
        )}
      </Stage>
      <Stage>
        <h2 className="m-0 mb-2 text-sm font-semibold">{t('Inputs.Clipboard.Types')}</h2>
        {types.length === 0 ? (
          <p className="m-0 text-sm text-mute">{t('Inputs.Clipboard.Empty')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {types.map((type) => (
              <li
                key={type}
                className="rounded-apds-sm border border-line bg-surface px-2 py-1 text-xs tabular-nums"
              >
                {type}
              </li>
            ))}
          </ul>
        )}
      </Stage>
    </InputsPage>
  );
}
