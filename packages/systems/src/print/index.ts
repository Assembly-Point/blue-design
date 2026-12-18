/**
 * index.ts: public entry point of the print module (label preview before printing).
 *
 * Context: apps that print labels (storage, inventory) need to show the label at its real size first.
 * What it exposes: LabelPreview (the preview with its Print button) and the print catalog (messages).
 * Gotcha: this file only re-exports, so importing it has no side effects.
 */
export * from './LabelPreview';
export * from './messages';
