/**
 * PromptDemo.tsx: a gallery of the Prompt dialog, the question box that asks before a risky action.
 *
 * Where it lives: apps/demo/src, one section of the Showcase page.
 * Problem: a question such as "Delete this?" must be clear, must show the consequence, and must
 * never trap the user. Each app needs the same look for yes/no, warnings and destructive choices.
 * What it does: lists ready-made cases (yes/no, a warning, a delete) and opens each one as a live
 * Prompt, then shows which choice was picked.
 * Gotcha: the primary action sits on the right, as the popup rules require. Keep that order when
 * adding a case.
 */
import { Button, PROMPT_CHOICES, Prompt, type PromptChoice, type PromptTone } from '@apds/ui';
import { HelpCircle, ShieldAlert, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Case {
  key: string;
  label: string;
  icon: React.ReactNode;
  title: string;
  message: string;
  tone: PromptTone;
  choices: PromptChoice[];
}

const CASES: Case[] = [
  {
    key: 'yn',
    label: 'Yes / No',
    icon: <HelpCircle className="size-4" />,
    title: 'Save your changes?',
    message: 'Your edits have not been saved yet.',
    tone: 'question',
    choices: PROMPT_CHOICES.yesNo,
  },
  {
    key: 'ync',
    label: 'Yes / No / Cancel',
    icon: <ShieldAlert className="size-4" />,
    title: 'Leave without saving?',
    message: 'Unsaved changes will be lost.',
    tone: 'warning',
    choices: PROMPT_CHOICES.yesNoCancel,
  },
  {
    key: 'del',
    label: 'Delete',
    icon: <Trash2 className="size-4" />,
    title: 'Delete this item?',
    message: 'This cannot be undone.',
    tone: 'danger',
    choices: PROMPT_CHOICES.confirmDelete,
  },
];

/** Opens each ready-made Prompt and shows the answer it returned. */
export function PromptDemo() {
  const [active, setActive] = useState<Case | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <>
      {CASES.map((c) => (
        <Button key={c.key} icon={c.icon} onClick={() => setActive(c)}>
          {c.label}
        </Button>
      ))}
      {answer ? (
        <output className="self-center text-sm text-mute" aria-live="polite">
          Answer: <strong className="text-fg">{answer}</strong>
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
