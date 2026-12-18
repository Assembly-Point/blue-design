/**
 * FieldJournal.tsx: the farm's field journal, a Documents editor that saves as you type.
 *
 * Where it lives: apps/site/src/demo, composed by DataDemo.
 * Problem: Documents starts empty, which shows nothing. A journal that already has today's entry shows the
 * editor doing its job (headings, lists, bold) while staying editable and saved.
 * What it does: writes the seed entry once per language (never over what the user typed), then mounts
 * Documents on that key. One entry per language, so switching language shows the journal in that language.
 */
import { localAdapter, registerKey } from '@blue-design/core/storage';
import { Documents, writeDocument } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import type { Lang } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { FarmSection } from './FarmSection';
import { journalSeed } from './journalText';

const journalKeys = registerKey({
  key: 'apds:demo:journal:',
  version: 1,
  label: 'Demo field journal',
  fallback: null,
  format: 'json',
  prefix: true,
});

/** Seeds the entry for a language the first time it is opened. */
function seededKey(lang: Lang): string {
  const key = journalKeys.at(lang).key;
  const store = localAdapter();
  if (store.getItem(key) === null) {
    const seed = journalSeed(lang);
    writeDocument(store, key, { title: seed.title, html: seed.html, updated: null });
  }
  return key;
}

export function FieldJournal() {
  const t = useDemosT();
  const { locale } = useLocale();
  const lang: Lang = locale === 'en' ? 'en' : 'fr';
  const labels = {
    title: t('Demo.Data.Document.Title.Label'),
    titlePlaceholder: t('Demo.Data.Document.Title.Placeholder'),
    body: t('Demo.Data.Document.Body.Label'),
    bodyPlaceholder: t('Demo.Data.Document.Body.Placeholder'),
    bold: t('Demo.Data.Document.Bold.Label'),
    italic: t('Demo.Data.Document.Italic.Label'),
    heading1: t('Demo.Data.Document.Heading1.Label'),
    heading2: t('Demo.Data.Document.Heading2.Label'),
    heading3: t('Demo.Data.Document.Heading3.Label'),
    saving: t('Demo.Data.Document.Saving.Status'),
    saved: t('Demo.Data.Document.Saved.Status'),
  };
  return (
    <FarmSection id="journal" title={t('Demo.Data.Journal.Title')}>
      <Ds name="Documents">
        <Documents
          key={lang}
          store={localAdapter()}
          storeKey={seededKey(lang)}
          defaultTitle={t('Demo.Data.Document.Title.Placeholder')}
          labels={labels}
        />
      </Ds>
    </FarmSection>
  );
}
