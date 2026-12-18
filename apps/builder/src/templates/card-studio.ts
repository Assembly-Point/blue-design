/**
 * templates/card-studio.ts: a starter page laid out like the Card Studio app (pop-up card design).
 *
 * Where it lives: apps/builder/src/templates, offered by index.ts.
 * Problem: a designer who wants a pop-up card studio page would otherwise rebuild the menu bar,
 * the template list, the preview and the design fields by hand, one at a time.
 * What it does: returns a Project of existing elements only (box, stack, text, input, button,
 * icon, image). The page has three columns: a template list on the left, a preview in the middle
 * and the design fields (width, height, depth, angle) on the right, with the export actions in the
 * header. Every node stays editable and exports to plain HTML with no new component.
 * Gotcha: this is a layout only. Nothing computes a fold or exports a pattern here: the real
 * studio is the Folding app. The template names and the millimetre placeholders are examples.
 * The text is translated when the page is built, so the picker passes its translator.
 */
import type { MsgKey } from '../catalog';
import { type BNode, emptyProject, makeNode, type Project } from '../model';
import type { Translate } from './index';

const stack = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('stack', props),
  children,
});

const box = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('box', props),
  children,
});

const text = (t: Translate, key: MsgKey, props: Record<string, unknown> = {}): BNode =>
  makeNode('text', { text: t(key), ...props });

/** One design field: a labelled number input, so the designer can type a size in millimetres. */
const numberField = (t: Translate, name: string, label: MsgKey, placeholder: string): BNode =>
  makeNode('input', {
    label: t(label),
    name,
    type: 'number',
    placeholder,
  });

/** One entry in the template list: a large icon with the template name under it. */
const modelCard = (t: Translate, name: MsgKey): BNode =>
  box({ as: 'div', padding: 12, radius: 10, background: 'none', border: true }, [
    stack({ direction: 'column', align: 'center', gap: 8 }, [
      makeNode('icon', { name: 'star', size: 48, tone: 'acc', label: '' }),
      text(t, name, { as: 'span', size: 'sm', weight: '600', align: 'center' }),
    ]),
  ]);

export function cardStudioTemplate(t: Translate): Project {
  const menuButton = (key: MsgKey): BNode =>
    makeNode('button', { label: t(key), variant: 'ghost', icon: 'none', href: '' });

  const header = box({ as: 'header', padding: 16, radius: 0, background: 'panel', border: false }, [
    stack({ direction: 'row', align: 'center', justify: 'space-between', gap: 12, wrap: true }, [
      stack({ direction: 'row', align: 'center', gap: 10 }, [
        makeNode('icon', { name: 'star', size: 24, tone: 'acc', label: '' }),
        text(t, 'Builder.Templates.CardStudio.Name', { as: 'h2', size: 'lg', weight: '600' }),
      ]),
      stack({ direction: 'row', align: 'center', gap: 4, wrap: true }, [
        menuButton('Builder.Templates.CardStudio.Menu.File'),
        menuButton('Builder.Templates.CardStudio.Menu.Edit'),
        menuButton('Builder.Templates.CardStudio.Menu.View'),
        menuButton('Builder.Templates.CardStudio.Menu.Help'),
        makeNode('button', {
          label: t('Builder.Templates.CardStudio.Laser.Label'),
          variant: 'secondary',
          icon: 'arrow',
          href: '',
        }),
        makeNode('button', {
          label: t('Builder.Templates.CardStudio.Export.Label'),
          variant: 'primary',
          icon: 'arrow',
          href: '',
        }),
      ]),
    ]),
  ]);

  const templates = box(
    { as: 'aside', padding: 16, radius: 10, background: 'panel', border: true },
    [
      stack({ direction: 'column', gap: 12 }, [
        text(t, 'Builder.Templates.CardStudio.Templates.Title', {
          as: 'h3',
          size: 'md',
          weight: '600',
        }),
        makeNode('input', {
          label: t('Builder.Templates.CardStudio.Search.Label'),
          name: 'q',
          type: 'search',
          placeholder: t('Builder.Templates.CardStudio.Search.Placeholder'),
        }),
        {
          ...makeNode('grid', { columns: 2, gap: 12, padding: 0 }),
          children: [
            modelCard(t, 'Builder.Templates.CardStudio.Model.Cube'),
            modelCard(t, 'Builder.Templates.CardStudio.Model.Pyramid'),
            modelCard(t, 'Builder.Templates.CardStudio.Model.GiftBox'),
            modelCard(t, 'Builder.Templates.CardStudio.Model.Tarot'),
          ],
        },
      ]),
    ],
  );

  // The preview is the centre column: the view switch on top, then the picture of the card.
  const preview = box({ as: 'main', padding: 16, radius: 10, background: 'panel', border: true }, [
    stack({ direction: 'column', gap: 12, align: 'stretch' }, [
      stack({ direction: 'row', align: 'center', justify: 'space-between', gap: 8, wrap: true }, [
        stack({ direction: 'row', align: 'center', gap: 4, wrap: true }, [
          makeNode('button', {
            label: t('Builder.Templates.CardStudio.View.Flat'),
            variant: 'secondary',
            icon: 'none',
            href: '',
          }),
          makeNode('button', {
            label: t('Builder.Templates.CardStudio.View.Open'),
            variant: 'ghost',
            icon: 'none',
            href: '',
          }),
          makeNode('button', {
            label: t('Builder.Templates.CardStudio.View.Closed'),
            variant: 'ghost',
            icon: 'none',
            href: '',
          }),
        ]),
      ]),
      makeNode('image', {
        alt: t('Builder.Templates.CardStudio.Name'),
        width: 320,
        radius: 8,
        fit: 'contain',
      }),
    ]),
  ]);

  const design = box({ as: 'aside', padding: 16, radius: 10, background: 'panel', border: true }, [
    stack({ direction: 'column', gap: 12 }, [
      text(t, 'Builder.Templates.CardStudio.Design.Title', { as: 'h3', size: 'md', weight: '600' }),
      numberField(t, 'width', 'Builder.Templates.CardStudio.Design.Width', '105'),
      numberField(t, 'height', 'Builder.Templates.CardStudio.Design.Height', '85'),
      numberField(t, 'depth', 'Builder.Templates.CardStudio.Design.Depth', '35'),
      numberField(t, 'angle', 'Builder.Templates.CardStudio.Design.Angle', '90'),
      makeNode('button', {
        label: t('Builder.Templates.CardStudio.Design.Reset.Label'),
        variant: 'ghost',
        icon: 'x',
        href: '',
      }),
    ]),
  ]);

  const body = stack({ direction: 'row', align: 'flex-start', gap: 16, padding: 16, wrap: true }, [
    templates,
    preview,
    design,
  ]);

  return {
    ...emptyProject(),
    name: t('Builder.Templates.CardStudio.Name'),
    root: [header, body],
  };
}
