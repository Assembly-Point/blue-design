import {
  Button,
  PROMPT_CHOICES,
  Prompt,
  type PromptChoice,
  type PromptTone,
} from '@blue-design/ui';
import { HelpCircle, ShieldAlert, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';

type DemosT = ReturnType<typeof useDemosT>;

interface Case {
  key: string;
  label: string;
  icon: React.ReactNode;
  title: string;
  message: string;
  tone: PromptTone;
  choices: PromptChoice[];
}

/** The ready-made choice labels, translated through the catalog (the ui package has no labelKey). */
function choiceLabel(id: string, t: DemosT): string {
  if (id === 'yes') return t('Demo.Prompt.Choice.Yes.Label');
  if (id === 'cancel') return t('Demo.Prompt.Choice.Cancel.Label');
  if (id === 'delete') return t('Demo.Prompt.Choice.Delete.Label');
  return t('Demo.Prompt.Choice.No.Label');
}

function localize(choices: PromptChoice[], t: DemosT): PromptChoice[] {
  return choices.map((c) => ({ ...c, label: choiceLabel(c.id, t) }));
}

function buildCases(t: DemosT): Case[] {
  return [
    {
      key: 'yn',
      label: t('Demo.Prompt.Case.YesNo.Action'),
      icon: <HelpCircle className="size-4" />,
      title: t('Demo.Prompt.YesNo.Title'),
      message: t('Demo.Prompt.YesNo.Message'),
      tone: 'question',
      choices: localize(PROMPT_CHOICES.yesNo, t),
    },
    {
      key: 'ync',
      label: t('Demo.Prompt.Case.YesNoCancel.Action'),
      icon: <ShieldAlert className="size-4" />,
      title: t('Demo.Prompt.YesNoCancel.Title'),
      message: t('Demo.Prompt.YesNoCancel.Message'),
      tone: 'warning',
      choices: localize(PROMPT_CHOICES.yesNoCancel, t),
    },
    {
      key: 'del',
      label: t('Demo.Prompt.Case.Delete.Action'),
      icon: <Trash2 className="size-4" />,
      title: t('Demo.Prompt.Delete.Title'),
      message: t('Demo.Prompt.Delete.Message'),
      tone: 'danger',
      choices: localize(PROMPT_CHOICES.confirmDelete, t),
    },
  ];
}

/** Opens each ready-made Prompt and shows the answer it returned. */
export function PromptDemo() {
  const t = useDemosT();
  const cases = useMemo(() => buildCases(t), [t]);
  const [active, setActive] = useState<Case | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <>
      {cases.map((c) => (
        <Button key={c.key} icon={c.icon} onClick={() => setActive(c)}>
          {c.label}
        </Button>
      ))}
      {answer ? (
        <output className="self-center text-sm text-mute" aria-live="polite">
          {t('Demo.Prompt.Answer.Label', { answer: choiceLabel(answer, t) })}
        </output>
      ) : null}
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
    </>
  );
}
