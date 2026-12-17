/**
 * variants.ts: the catalogue of every @apds/shell variant, each with a name and a short note.
 *
 * Context: APDS documents each component in several variants (the update strip or pill, the
 * compact or full mixer, the settings window on a phone or a desktop). apps/builder finds every
 * variants file under packages by glob and lists these entries, so this file is the list for
 * @apds/shell.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array. Each render returns a demo from demos.tsx.
 * Gotcha: keep ids unique and add every new variant here, or it will be missing from the builder.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  DemoCi,
  DemoCredits,
  DemoLicenses,
  DemoMixer,
  DemoSettings,
  DemoShell,
  DemoSplash,
  DemoUpdate,
} from './demos/componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'shell-frame',
    component: 'AppShell',
    name: 'Cadre complet',
    note: 'Barre du haut, panneaux redimensionnables, dock à onglets, barre mobile.',
    render: () => h(DemoShell),
  },
  {
    id: 'settings-sidebar',
    component: 'SettingsWindow',
    name: 'Barre latérale',
    note: 'Sections à gauche sur grand écran, défilement horizontal sur mobile.',
    render: () => h(DemoSettings, { variant: 'sidebar' }),
  },
  {
    id: 'settings-tabs',
    component: 'SettingsWindow',
    name: 'Onglets',
    note: 'Rangée d’onglets en haut, une section à la fois.',
    render: () => h(DemoSettings, { variant: 'tabs' }),
  },
  {
    id: 'settings-scroll',
    component: 'SettingsWindow',
    name: 'Défilement unique',
    note: 'Toutes les sections empilées, avec recherche floue.',
    render: () => h(DemoSettings, { variant: 'scroll' }),
  },
  {
    id: 'update-strip',
    component: 'UpdateBanner',
    name: 'Bandeau',
    note: 'Bandeau pleine largeur avec les notes et Recharger.',
    render: () => h(DemoUpdate, { kind: 'strip' }),
  },
  {
    id: 'update-pill',
    component: 'UpdateBanner',
    name: 'Pastille vivante',
    note: 'Petite pastille pulsante, un toucher pour recharger.',
    render: () => h(DemoUpdate, { kind: 'pill' }),
  },
  {
    id: 'update-changelog',
    component: 'UpdateBanner',
    name: 'Lien vers le journal',
    note: 'Bandeau qui mène aux nouveautés.',
    render: () => h(DemoUpdate, { kind: 'log' }),
  },
  {
    id: 'ci-pill',
    component: 'CiPill',
    name: 'Pastille CI',
    note: 'File, en cours avec durée estimée (médiane, plafonnée à 95 %), terminé.',
    render: () => h(DemoCi),
  },
  {
    id: 'mixer-strips',
    component: 'AudioMixer',
    name: 'Tranches verticales',
    note: 'Un curseur par bus et un général, façon console.',
    render: () => h(DemoMixer, { strips: true }),
  },
  {
    id: 'mixer-list',
    component: 'AudioMixer',
    name: 'Liste compacte',
    note: 'Une rangée par bus, idéale sur téléphone.',
    render: () => h(DemoMixer, { strips: false }),
  },
  {
    id: 'credits-roll',
    component: 'Credits',
    name: 'Défilement',
    note: 'Générique qui défile, pause au survol.',
    render: () => h(DemoCredits, { roll: true }),
  },
  {
    id: 'credits-carousel',
    component: 'Credits',
    name: 'Carrousel',
    note: 'Un crédit à la fois, précédent, suivant et pause.',
    render: () => h(DemoCredits, { roll: false }),
  },
  {
    id: 'licenses',
    component: 'Licenses',
    name: 'Page des licences',
    note: 'Licence d’APDS et avis de tiers.',
    render: () => h(DemoLicenses),
  },
  {
    id: 'splash',
    component: 'Splash',
    name: 'Écran de démarrage',
    note: 'Affiché seulement après un délai, ignorable, sans animation si réduit.',
    render: () => h(DemoSplash),
  },
];
