import { Button } from '@apds/ui';
import { Check, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { CROSS_QUESTIONS } from './crossQuestions';
import { t } from './i18n';
import { useVetos } from './store';
import type { UrlState } from './url';

function Card({
  id,
  index,
  title,
  proposal,
  open,
  focused,
  ui,
  onFocus,
}: {
  id: string;
  index: number;
  title: string;
  proposal: string;
  open: boolean;
  focused: boolean;
  ui: UrlState;
  onFocus: () => void;
}) {
  const d = useVetos((s) => s.decisions[id]);
  const decide = useVetos((s) => s.decide);
  const setComment = useVetos((s) => s.setComment);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focused) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [focused]);
  return (
    <article
      ref={ref}
      className="v-card"
      data-focused={focused}
      data-verdict={d?.verdict ?? 'none'}
      data-testid="cross-card"
      onPointerDown={onFocus}
      onFocusCapture={onFocus}
    >
      <header>
        <h3>{`${index + 1}. ${title}`}</h3>
        <code>{id}</code>
      </header>
      <p className="v-note">
        <strong>{`${t(ui.lang, 'proposal')} : `}</strong>
        {proposal}
      </p>
      {open && <p className="v-hint">{t(ui.lang, 'openQuestion')}</p>}
      <fieldset className="v-actions v-fieldset">
        <legend className="v-sr">{title}</legend>
        <Button
          className="v-btn"
          data-verdict="yes"
          icon={<Check size={16} aria-hidden="true" />}
          aria-pressed={d?.verdict === 'yes'}
          onClick={() => decide(id, 'cross', 'yes')}
        >
          {t(ui.lang, 'yes')}
          <kbd>Y</kbd>
        </Button>
        <Button
          className="v-btn"
          data-verdict="no"
          icon={<X size={16} aria-hidden="true" />}
          aria-pressed={d?.verdict === 'no'}
          onClick={() => decide(id, 'cross', 'no')}
        >
          {t(ui.lang, 'no')}
          <kbd>N</kbd>
        </Button>
      </fieldset>
      <textarea
        className="v-comment"
        data-comment={id}
        rows={2}
        aria-label={t(ui.lang, 'comment')}
        placeholder={t(ui.lang, 'comment')}
        value={d?.comment ?? ''}
        onChange={(e) => setComment(id, 'cross', e.target.value)}
      />
    </article>
  );
}

export function CrossApp({ ui, set }: { ui: UrlState; set: (p: Partial<UrlState>) => void }) {
  const decisions = useVetos((s) => s.decisions);
  const list = CROSS_QUESTIONS.filter((q) => !ui.undecided || !decisions[q.id]?.verdict);
  return (
    <section className="v-list" aria-label={t(ui.lang, 'decisions')}>
      {list.length === 0 && <p className="v-empty">{t(ui.lang, 'noMatch')}</p>}
      {list.map((q, i) => (
        <Card
          key={q.id}
          id={q.id}
          index={CROSS_QUESTIONS.indexOf(q) ?? i}
          title={q.title}
          proposal={q.proposal}
          open={q.open}
          focused={ui.focus === q.id}
          ui={ui}
          onFocus={() => set({ focus: q.id })}
        />
      ))}
    </section>
  );
}
