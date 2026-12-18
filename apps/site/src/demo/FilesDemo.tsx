/**
 * FilesDemo.tsx: try the file drop kit (FileDropZone, useFileDrop, ingestFiles) by hand.
 *
 * Where it lives: apps/demo, shown in the Showcase. It is also the test bed for drag and drop.
 * Pick a scope (one area or the whole page), what to accept, import or link, and whether to
 * convert on the device, then drop files. Every result shows what happened to it.
 */
import {
  Button,
  type ConvertRule,
  FileDropZone,
  type IngestedFile,
  type IngestMode,
  releaseFiles,
} from '@blue-design/ui';
import { Link2, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDemosT } from './catalog.demos';

type DemosT = ReturnType<typeof useDemosT>;

const ACCEPTS = {
  any: undefined,
  images: 'image/*',
  data: ['.csv', '.json', '.txt'],
} as const;
type AcceptKey = keyof typeof ACCEPTS;

const CONVERT: ConvertRule[] = [
  { from: 'image/*', to: 'image/webp', quality: 0.8, maxSize: 1024 },
  { from: '.csv', to: 'application/json' },
];

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="m-0 flex items-center gap-2 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      <span className="text-sm text-mute">{label}</span>
      {options.map((o) => (
        <Button
          key={o.value}
          icon={<span className="size-2 rounded-full bg-current" />}
          variant={o.value === value ? 'primary' : 'secondary'}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Button>
      ))}
    </fieldset>
  );
}

function kb(n: number) {
  return n >= 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;
}

function Preview({ item }: { item: IngestedFile }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    if (!item.file?.type.startsWith('image/')) return;
    const url = item.url ?? URL.createObjectURL(item.file);
    setSrc(url);
    return () => {
      if (!item.url) URL.revokeObjectURL(url);
    };
  }, [item]);
  if (!src) return <span className="size-10 shrink-0 rounded bg-fg/10" aria-hidden="true" />;
  return <img src={src} alt="" className="size-10 shrink-0 rounded object-cover" />;
}

function describe(i: IngestedFile, t: DemosT): string {
  if (i.status === 'rejected')
    return t('Demo.Files.Item.Rejected.Status', { reason: i.reason ?? '' });
  if (i.status === 'linked') return t('Demo.Files.Item.Linked.Status');
  if (i.converted) return t('Demo.Files.Item.Converted.Status', { type: i.type ?? '' });
  if (i.convertError) return t('Demo.Files.Item.ConvertError.Status', { error: i.convertError });
  return t('Demo.Files.Item.Imported.Status');
}

export function FilesDemo() {
  const t = useDemosT();
  const [scope, setScope] = useState<'area' | 'page'>('area');
  const [accept, setAccept] = useState<AcceptKey>('any');
  const [mode, setMode] = useState<IngestMode>('import');
  const [convert, setConvert] = useState<'off' | 'on'>('off');
  const [items, setItems] = useState<IngestedFile[]>([]);
  const [error, setError] = useState('');

  const clear = () => {
    releaseFiles(items);
    setItems([]);
  };
  useEffect(() => () => releaseFiles(items), [items]);

  const common = {
    accept: ACCEPTS[accept],
    mode,
    linkAbove: 5 * 1024 * 1024,
    convert: convert === 'on' ? CONVERT : undefined,
    maxSize: 50 * 1024 * 1024,
    paste: true,
    onError: (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    onFiles: (next: IngestedFile[]) => {
      setError('');
      setItems((prev) => [...next, ...prev]);
    },
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Choice
          label={t('Demo.Files.Scope.Label')}
          value={scope}
          options={[
            { value: 'area', label: t('Demo.Files.Scope.Area.Label') },
            { value: 'page', label: t('Demo.Files.Scope.Page.Label') },
          ]}
          onChange={setScope}
        />
        <Choice
          label={t('Demo.Files.Accept.Label')}
          value={accept}
          options={[
            { value: 'any', label: t('Demo.Files.Accept.Any.Label') },
            { value: 'images', label: t('Demo.Files.Accept.Images.Label') },
            { value: 'data', label: t('Demo.Files.Accept.Data.Label') },
          ]}
          onChange={setAccept}
        />
        <Choice
          label={t('Demo.Files.Mode.Label')}
          value={mode}
          options={[
            { value: 'import', label: t('Demo.Files.Mode.Import.Label') },
            { value: 'link', label: t('Demo.Files.Mode.Link.Label') },
            { value: 'auto', label: t('Demo.Files.Mode.Auto.Label') },
          ]}
          onChange={setMode}
        />
        <Choice
          label={t('Demo.Files.Convert.Label')}
          value={convert}
          options={[
            { value: 'off', label: t('Demo.Files.Convert.Off.Label') },
            { value: 'on', label: t('Demo.Files.Convert.On.Label') },
          ]}
          onChange={setConvert}
        />
      </div>

      <FileDropZone
        {...common}
        scope="area"
        disabled={scope === 'page'}
        label={scope === 'page' ? t('Demo.Files.Drop.Page.Label') : t('Demo.Files.Drop.Area.Label')}
        dropLabel={t('Demo.Files.Drop.Active.Label')}
        invalidLabel={t('Demo.Files.Drop.Invalid.Label')}
      />
      {scope === 'page' ? (
        <FileDropZone
          {...common}
          scope="page"
          label={t('Demo.Files.Drop.Anywhere.Label')}
          dropLabel={t('Demo.Files.Drop.Active.Label')}
          invalidLabel={t('Demo.Files.Drop.Invalid.Label')}
        />
      ) : null}

      {error ? (
        <p role="alert" className="m-0 text-bad">
          {error}
        </p>
      ) : null}

      {items.length > 0 ? (
        <>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 rounded-lg border border-line p-2">
                <Preview item={i} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 break-words font-medium">
                    {i.status === 'linked' ? <Link2 size={14} aria-hidden="true" /> : null}
                    {i.name}
                  </div>
                  <div
                    className={i.status === 'rejected' ? 'text-sm text-bad' : 'text-sm text-mute'}
                  >
                    {i.size ? `${kb(i.size)}, ` : ''}
                    {describe(i, t)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div>
            <Button icon={<Trash2 size={16} />} onClick={clear}>
              {t('Demo.Files.Clear.Action')}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
