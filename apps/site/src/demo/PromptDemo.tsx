import {
  Button,
  PROMPT_CHOICES,
  Prompt,
  type PromptChoice,
  type PromptTone,
} from '@blue-design/ui';
import { Check, ClipboardList, ShieldAlert, Trash2 } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { Ds } from '../farm/xray';
import { type ShowcaseMsgKey, useShowcaseT } from './catalog.showcase';

type ShowcaseT = ReturnType<typeof useShowcaseT>;

interface Case {
  key: string;
  label: string;
  icon: ReactNode;
  title: string;
  message: string;
  tone: PromptTone;
  choices: PromptChoice[];
}

/** The batches Biscuit may have tasted; picking one is the "enter a batch number" prompt. */
const BATCHES = [11, 12, 13];

const CHOICE_KEY: Record<string, ShowcaseMsgKey> = {
  yes: 'Demo.Showcase.Prompt.Choice.Yes.Label',
  cancel: 'Demo.Showcase.Prompt.Choice.Cancel.Label',
  delete: 'Demo.Showcase.Prompt.Choice.Delete.Label',
  no: 'Demo.Showcase.Prompt.Choice.No.Label',
};

/** The label of an answer: a batch number, or one of the ready-made choices (the ui package has no labelKey). */
function choiceLabel(id: string, t: ShowcaseT): string {
  if (id.startsWith('batch-'))
    return t('Demo.Showcase.Prompt.Batch.Choice.Label', { n: id.slice(6) });
  return t(CHOICE_KEY[id] ?? 'Demo.Showcase.Prompt.Choice.No.Label');
}

function localize(choices: PromptChoice[], t: ShowcaseT): PromptChoice[] {
  return choices.map((c) => ({ ...c, label: choiceLabel(c.id, t) }));
}

function buildCases(t: ShowcaseT): Case[] {
  return [
    {
      key: 'batch',
      label: t('Demo.Showcase.Prompt.Batch.Action'),
      icon: <ClipboardList className="size-4" />,
      title: t('Demo.Showcase.Prompt.Batch.Title'),
      message: t('Demo.Showcase.Prompt.Batch.Message'),
      tone: 'question',
      choices: BATCHES.map((n) => ({
        id: `batch-${n}`,
        label: t('Demo.Showcase.Prompt.Batch.Choice.Label', { n }),
        icon: <Check className="size-4" />,
        variant: n === 12 ? 'primary' : 'secondary',
      })),
    },
    {
      key: 'leave',
      label: t('Demo.Showcase.Prompt.Leave.Action'),
      icon: <ShieldAlert className="size-4" />,
      title: t('Demo.Showcase.Prompt.Leave.Title'),
      message: t('Demo.Showcase.Prompt.Leave.Message'),
      tone: 'warning',
      choices: localize(PROMPT_CHOICES.yesNoCancel, t),
    },
    {
      key: 'discard',
      label: t('Demo.Showcase.Prompt.Discard.Action'),
      icon: <Trash2 className="size-4" />,
      title: t('Demo.Showcase.Prompt.Discard.Title'),
      message: t('Demo.Showcase.Prompt.Discard.Message'),
      tone: 'danger',
      choices: localize(PROMPT_CHOICES.confirmDelete, t),
    },
  ];
}

/** Opens each ready-made Prompt and shows the answer it returned. */
export function PromptDemo() {
  const t = useShowcaseT();
  const cases = useMemo(() => buildCases(t), [t]);
  const [active, setActive] = useState<Case | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <Ds name="Prompt">
      <div className="flex flex-wrap items-center gap-3">
        {cases.map((c) => (
          <Button key={c.key} icon={c.icon} onClick={() => setActive(c)}>
            {c.label}
          </Button>
        ))}
        {answer ? (
          <output className="self-center text-sm text-mute" aria-live="polite">
            {t('Demo.Showcase.Prompt.Answer.Label', { answer: choiceLabel(answer, t) })}
          </output>
        ) : null}
      </div>
      <Prompt
        open={active !== null}
        title={active?.title ?? ''}
        message={active?.message}
        tone={active?.tone}
        choices={active?.choices ?? []}
        onChoose={(id) => {
          setAnswer(id);
          setActive(null);
        }}
      />
    </Ds>
  );
}
