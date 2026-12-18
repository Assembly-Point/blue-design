import { Alert, Badge, Button, cn, Input, Textarea } from '@blue-design/ui';
import { ArrowLeft, ListFilter, Mail, MailOpen, Reply, Search, Send, Tag, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { weight } from './berrySage';
import { useCommsT } from './catalog.comms';
import {
  type BuyerMail,
  buyerOf,
  draftReply,
  filterMailRows,
  MAIL_LABELS,
  MAILS,
  type MailLabel,
  type MailRow,
  mailRows,
} from './farmMail';
import { useFarmPrefs } from './farmPrefs';

// Mail inbox (blueberry farm sample data): search, label filter, a reading pane, labels and a reply.
// Stacks on phones: the list shows first, the reader replaces it when a mail is picked.
// Sample data only: nothing here reads or sends real mail.

const TAG_KEYS = {
  order: 'Demo.Inbox.Tag.Order.Label',
  question: 'Demo.Inbox.Tag.Question.Label',
  invoice: 'Demo.Inbox.Tag.Invoice.Label',
} as const;

const FILTER_KEYS = {
  all: 'Demo.Inbox.Filter.All.Action',
  order: 'Demo.Inbox.Filter.Order.Action',
  question: 'Demo.Inbox.Filter.Question.Action',
  invoice: 'Demo.Inbox.Filter.Invoice.Action',
} as const;

const TAG_TONE = { order: 'accent', question: 'warn', invoice: 'neutral' } as const;

function Reader({
  row,
  mail,
  replied,
  onBack,
  onLabel,
  onSent,
}: {
  row: MailRow;
  mail: BuyerMail;
  replied: boolean;
  onBack: () => void;
  onLabel: (label: MailLabel) => void;
  onSent: () => void;
}) {
  const t = useCommsT();
  const lang = useLang();
  const { units } = useFarmPrefs();
  const buyer = buyerOf(mail);
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <>
      <Button
        variant="ghost"
        className="self-start md:hidden"
        icon={<ArrowLeft aria-hidden className="size-4" />}
        onClick={onBack}
      >
        {t('Demo.Inbox.Reader.Back.Action')}
      </Button>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="m-0 text-lg font-semibold">{row.subject}</h2>
        <Badge tone={TAG_TONE[row.label]}>{t(TAG_KEYS[row.label])}</Badge>
      </div>
      <p className="m-0 text-sm text-mute">
        {t('Demo.Inbox.Reader.From.Label', { author: `${buyer.name} <${buyer.email}>` })}
        {' · '}
        {row.date}
        {' · '}
        {t('Demo.Inbox.Reader.Weekly.Label', { weight: weight(buyer.kgPerWeek, units, lang) })}
      </p>
      <p className="m-0 leading-relaxed">{row.body}</p>

      <Ds name="Button">
        <div
          role="group"
          aria-label={t('Demo.Inbox.Tag.Group.Label')}
          className="flex flex-wrap gap-1"
        >
          {MAIL_LABELS.map((l) => (
            <Button
              key={l}
              variant={row.label === l ? 'primary' : 'ghost'}
              icon={<Tag aria-hidden className="size-4" />}
              aria-pressed={row.label === l}
              onClick={() => onLabel(l)}
            >
              {t(TAG_KEYS[l])}
            </Button>
          ))}
        </div>
      </Ds>

      {replied ? (
        <Ds name="Alert">
          <Alert tone="success" title={t('Demo.Inbox.Reply.Sent.Title', { buyer: buyer.name })}>
            {t('Demo.Inbox.Reply.Sent.Body')}
          </Alert>
        </Ds>
      ) : draft === null ? (
        <Button
          variant="primary"
          className="self-start"
          icon={<Reply aria-hidden className="size-4" />}
          onClick={() => setDraft(draftReply(mail, lang))}
        >
          {t('Demo.Inbox.Reply.Action')}
        </Button>
      ) : (
        <Ds name="Textarea">
          <div className="flex flex-col gap-2">
            <Textarea
              label={t('Demo.Inbox.Reply.Field.Label')}
              rows={6}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="ghost"
                icon={<X aria-hidden className="size-4" />}
                onClick={() => setDraft(null)}
              >
                {t('Demo.Inbox.Reply.Cancel.Action')}
              </Button>
              <Button
                variant="primary"
                icon={<Send aria-hidden className="size-4" />}
                disabled={draft.trim() === ''}
                onClick={onSent}
              >
                {t('Demo.Inbox.Reply.Send.Action')}
              </Button>
            </div>
          </div>
        </Ds>
      )}
    </>
  );
}

export function GmailDemo() {
  const t = useCommsT();
  const lang = useLang();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MailLabel | 'all'>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [labels, setLabels] = useState<Record<string, MailLabel>>({});
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [replied, setReplied] = useState<ReadonlySet<string>>(new Set());

  const rows = useMemo(() => mailRows(lang, labels, read), [lang, labels, read]);
  const shown = useMemo(() => filterMailRows(rows, query, filter), [rows, query, filter]);
  const current = rows.find((r) => r.id === selected) ?? null;
  const currentMail = MAILS.find((m) => m.id === selected) ?? null;

  const open = (id: string) => {
    setSelected(id);
    setRead((prev) => new Set(prev).add(id));
  };

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="m-0 text-xl font-semibold">{t('Demo.Inbox.Title')}</h1>
        <span className="text-xs text-mute">
          {t('Demo.Inbox.Sample.Label')} · {t('Demo.Inbox.Count', { count: shown.length })}
        </span>
      </header>

      <div className="grid min-h-80 grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className={cn('flex flex-col gap-2', current && 'hidden md:flex')}>
          <Ds name="Input">
            <Input
              type="search"
              label={t('Demo.Inbox.Search.Label')}
              placeholder={t('Demo.Inbox.Search.Placeholder')}
              icon={<Search aria-hidden className="size-4" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Ds>
          <div
            role="group"
            aria-label={t('Demo.Inbox.Filter.Label')}
            className="flex flex-wrap gap-1"
          >
            {(['all', ...MAIL_LABELS] as const).map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'primary' : 'ghost'}
                icon={<ListFilter aria-hidden className="size-4" />}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {t(FILTER_KEYS[f])}
              </Button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="py-8 text-center text-mute">{t('Demo.Inbox.List.Empty')}</p>
          ) : (
            <ul
              aria-label={t('Demo.Inbox.List.Label')}
              className="m-0 list-none divide-y divide-line overflow-hidden rounded-blue-design border border-line p-0"
            >
              {shown.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    aria-current={m.id === selected ? 'true' : undefined}
                    onClick={() => open(m.id)}
                    className={cn(
                      'flex w-full items-start gap-3 whitespace-normal border-0 bg-transparent px-3 py-2 text-left text-fg hover:bg-acc/10',
                      m.id === selected && 'bg-acc/15',
                    )}
                  >
                    {m.unread ? (
                      <Mail
                        aria-label={t('Demo.Inbox.Unread.Label')}
                        className="mt-0.5 size-4 shrink-0 text-acc"
                      />
                    ) : (
                      <MailOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-mute" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate text-sm', m.unread && 'font-semibold')}>
                        {m.from}
                      </span>
                      <span className="block truncate text-sm text-mute">{m.subject}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-1">
                        <Badge tone={TAG_TONE[m.label]}>{t(TAG_KEYS[m.label])}</Badge>
                        {replied.has(m.id) && (
                          <Badge tone="ok">{t('Demo.Inbox.Replied.Label')}</Badge>
                        )}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-mute">{m.date.slice(5)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <article
          className={cn(
            'flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-4',
            !current && 'hidden md:flex',
          )}
        >
          {current && currentMail ? (
            <Reader
              key={current.id}
              row={current}
              mail={currentMail}
              replied={replied.has(current.id)}
              onBack={() => setSelected(null)}
              onLabel={(label) => setLabels((prev) => ({ ...prev, [current.id]: label }))}
              onSent={() => setReplied((prev) => new Set(prev).add(current.id))}
            />
          ) : (
            <p className="m-auto text-center text-mute">{t('Demo.Inbox.Reader.Empty')}</p>
          )}
        </article>
      </div>
    </section>
  );
}
