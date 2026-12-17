import { Button } from '@apds/ui';
import { Bold, Heading1, Heading2, Heading3, Italic } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type DocumentState, readDocument, sanitizeHtml, writeDocument } from './document-model';
import type { KeyValueStore } from './entity-store';

export interface DocumentLabels {
  title: string;
  titlePlaceholder: string;
  body: string;
  bodyPlaceholder: string;
  bold: string;
  italic: string;
  heading1: string;
  heading2: string;
  heading3: string;
  saving: string;
  saved: string;
}

export interface DocumentProps {
  /** Where the document is kept: localStorage works as is. */
  store: KeyValueStore;
  /** Key under which this document is saved. */
  storeKey: string;
  /** Title used when nothing is saved yet. */
  defaultTitle?: string;
  /** Quiet time after the last edit before the document is written. */
  autosaveMs?: number;
  labels?: DocumentLabels;
}

const DEFAULT_LABELS: DocumentLabels = {
  title: 'Title',
  titlePlaceholder: 'Untitled',
  body: 'Document',
  bodyPlaceholder: 'Start writing…',
  bold: 'Bold',
  italic: 'Italic',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  saving: 'Saving…',
  saved: 'Saved',
};

/**
 * Rich-text document: title, a contenteditable body with bold, italic and heading buttons,
 * and autosave to the given store after a short pause. Flushes pending edits on unmount.
 */
export function Documents({
  store,
  storeKey,
  defaultTitle = '',
  autosaveMs = 500,
  labels = DEFAULT_LABELS,
}: DocumentProps) {
  const [initial] = useState<DocumentState>(() => readDocument(store, storeKey, defaultTitle));
  const [title, setTitle] = useState(initial.title);
  const [dirtyView, setDirtyView] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const latest = useRef<DocumentState>(initial);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (!dirty.current) return;
    dirty.current = false;
    latest.current = { ...latest.current, updated: new Date().toISOString() };
    writeDocument(store, storeKey, latest.current);
    setDirtyView(false);
  }, [store, storeKey]);

  const schedule = useCallback(() => {
    dirty.current = true;
    setDirtyView(true);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(flush, autosaveMs);
  }, [flush, autosaveMs]);

  // Write the stored HTML once on mount; React never re-renders the editor body.
  useEffect(() => {
    if (editor.current) editor.current.innerHTML = initial.html;
  }, [initial.html]);

  useEffect(() => flush, [flush]);

  const onBodyInput = () => {
    if (!editor.current) return;
    latest.current = { ...latest.current, html: sanitizeHtml(editor.current.innerHTML) };
    schedule();
  };

  const onTitleChange = (value: string) => {
    setTitle(value);
    latest.current = { ...latest.current, title: value };
    schedule();
  };

  const format = (command: string, value?: string) => {
    editor.current?.focus();
    document.execCommand(command, false, value);
    onBodyInput();
  };

  const tools = [
    {
      key: 'bold',
      label: labels.bold,
      icon: <Bold className="size-4" />,
      run: () => format('bold'),
    },
    {
      key: 'italic',
      label: labels.italic,
      icon: <Italic className="size-4" />,
      run: () => format('italic'),
    },
    {
      key: 'h1',
      label: labels.heading1,
      icon: <Heading1 className="size-4" />,
      run: () => format('formatBlock', 'h1'),
    },
    {
      key: 'h2',
      label: labels.heading2,
      icon: <Heading2 className="size-4" />,
      run: () => format('formatBlock', 'h2'),
    },
    {
      key: 'h3',
      label: labels.heading3,
      icon: <Heading3 className="size-4" />,
      run: () => format('formatBlock', 'h3'),
    },
  ];

  return (
    <section aria-label={labels.body} className="flex flex-col gap-3 text-fg">
      <input
        aria-label={labels.title}
        placeholder={labels.titlePlaceholder}
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        className="bg-transparent text-2xl font-semibold outline-none placeholder:text-muted"
      />
      <div role="toolbar" aria-label={labels.body} className="flex flex-wrap gap-1">
        {tools.map((tool) => (
          <Button
            key={tool.key}
            variant="ghost"
            icon={tool.icon}
            aria-label={tool.label}
            title={tool.label}
            // Keep the text selection while the button is pressed.
            onMouseDown={(e) => e.preventDefault()}
            onClick={tool.run}
          />
        ))}
      </div>
      <div
        ref={editor}
        tabIndex={0}
        // biome-ignore lint/a11y/useSemanticElements: rich text needs a contentEditable div, a textarea cannot hold formatting
        role="textbox"
        aria-multiline="true"
        aria-label={labels.body}
        data-placeholder={labels.bodyPlaceholder}
        contentEditable
        suppressContentEditableWarning
        onInput={onBodyInput}
        onBlur={flush}
        className="min-h-48 rounded-apds border border-line bg-panel p-4 leading-relaxed outline-none focus-visible:border-acc empty:before:text-muted empty:before:content-[attr(data-placeholder)]"
      />
      <output aria-live="polite" className="text-xs text-muted">
        {dirtyView ? labels.saving : labels.saved}
      </output>
    </section>
  );
}
