/**
 * builtin.fr.ts: the Québec French copy of the starter specs (states, accessibility notes, variant notes).
 *
 * Where it lives: @blue-design/specs, next to builtin.ts. Keyed by spec id, so a spec is translated in one place.
 * Problem: the wiki showed the state, a11y and variant texts in English even on the French pages.
 * What it does: SPEC_FR holds the typed French copy; localizedSpecCopy picks the French copy or falls
 * back to the English text in the spec. builtin.fr.test.ts fails when a spec gets no French copy.
 * Gotcha: the arrays in a11y must keep the same order and length as the English ones.
 */
import type { ComponentSpec, SpecState } from '@blue-design/core';

export interface SpecCopy {
  states: Record<SpecState, string>;
  a11y: string[];
  /** Variant id to one-sentence note. */
  variants: Record<string, string>;
}

const SHAPE_STATES: Record<SpecState, string> = {
  empty: 'Sans objet : une forme a toujours une taille fixe',
  loading: 'Sans objet : il n’a pas de données à charger',
  error: 'Sans objet : il ne peut pas échouer',
  disabled: 'Sans objet : il est décoratif',
};

const SHAPE_A11Y = [
  'Présentation marquée : elle ne porte jamais un sens seule, associez-la à du texte.',
];

const CONTAINER_STATES: Record<SpecState, string> = {
  empty: 'Garde sa taille minimale pour rester une zone de dépôt.',
  loading: 'Sans objet : il n’a pas de données à charger',
  error: 'Sans objet : il ne peut pas échouer',
  disabled: 'Sans objet : il n’est pas interactif',
};

export const SPEC_FR: Record<string, SpecCopy> = {
  box: {
    states: {
      empty: 'Garde sa taille minimale pour rester une zone de dépôt.',
      loading: 'Sans objet : il n’a pas de données à charger',
      error: 'Sans objet : il ne peut pas échouer',
      disabled: 'Sans objet : il n’est pas interactif',
    },
    a11y: ['Choisissez la balise de repère (section, nav, main) qui correspond au contenu.'],
    variants: {
      panel: 'Un cadre sur la couleur de panneau.',
      accent: 'Rempli de la couleur d’accent pour mettre en valeur.',
      plain: 'Sans fond ni bordure, seulement l’espacement.',
    },
  },
  text: {
    states: {
      empty: 'Sans objet : un texte vide n’affiche rien',
      loading: 'Sans objet : il n’a pas de données à charger',
      error: 'Sans objet : il affiche la chaîne qu’il reçoit',
      disabled: 'Sans objet : il n’est pas interactif',
    },
    a11y: [
      'Choisissez le niveau de titre (h1 à h3) selon le plan du document, pas selon la taille.',
      'Le texte et le fond gardent un contraste de 4,5:1.',
    ],
    variants: {
      body: 'Paragraphe de texte ordinaire.',
      heading: 'Un grand titre.',
      muted: 'Texte secondaire discret.',
    },
  },
  button: {
    states: {
      empty: 'Sans objet : un bouton a toujours une étiquette',
      loading:
        'L’application hôte le désactive et affiche une roue pendant que l’action s’exécute.',
      error: 'L’application hôte affiche l’erreur à côté ; le bouton reste actif pour réessayer.',
      disabled: 'Rendu avec l’attribut disabled et un aspect atténué.',
    },
    a11y: [
      'Élément bouton ou lien natif, pour que le clavier et les lecteurs d’écran fonctionnent.',
      'Les icônes sont masquées aux lecteurs ; l’étiquette porte le sens.',
    ],
    variants: {
      primary: 'L’action principale, remplie de la couleur d’accent.',
      secondary: 'Une action à contour.',
      ghost: 'Une action discrète sans contour.',
      link: 'Devient un lien quand il a une adresse.',
    },
  },
  input: {
    states: {
      empty: 'Affiche le texte indicatif (placeholder).',
      loading: 'Sans objet : il n’a pas de données à charger',
      error: 'L’application hôte définit aria-invalid et relie le message avec aria-describedby.',
      disabled: 'L’application hôte définit l’attribut disabled et un aspect atténué.',
    },
    a11y: [
      'Chaque champ a une étiquette visible qui entoure la saisie.',
      'Les erreurs sont reliées avec aria-describedby.',
    ],
    variants: {
      text: 'Un champ de texte simple.',
      email: 'Demande au clavier une saisie de courriel.',
      search: 'Un champ de recherche.',
      password: 'Masque ce qui est saisi.',
    },
  },
  image: {
    states: {
      empty: 'Affiche une image neutre de remplacement.',
      loading: 'L’application hôte affiche un squelette jusqu’au chargement du fichier.',
      error: 'L’application hôte remplace l’image par le substitut si le fichier échoue.',
      disabled: 'Sans objet : il n’est pas interactif',
    },
    a11y: [
      'Le texte alternatif est toujours défini ; n’utilisez un alt vide que pour la décoration.',
    ],
    variants: {
      cover: 'Remplit le cadre et rogne.',
      contain: 'Montre l’image entière.',
      round: 'Coins entièrement arrondis.',
    },
  },
  stack: {
    states: CONTAINER_STATES,
    a11y: [
      'L’ordre dans le balisage est l’ordre de lecture ; ne le réordonnez jamais seulement avec le CSS.',
    ],
    variants: {
      column: 'Les éléments se suivent de haut en bas.',
      row: 'Les éléments se suivent de gauche à droite.',
      wrap: 'Une rangée qui passe à la ligne sur les petits écrans.',
    },
  },
  grid: {
    states: CONTAINER_STATES,
    a11y: ['L’ordre dans le balisage est l’ordre de lecture.'],
    variants: {
      two: 'Deux colonnes égales.',
      three: 'Trois colonnes égales.',
      tight: 'Deux colonnes avec un petit espacement.',
    },
  },
  icon: {
    states: SHAPE_STATES,
    a11y: [
      'Décoratif par défaut (sans étiquette) ; donnez-lui une étiquette quand il porte un sens.',
    ],
    variants: {
      accent: 'Une icône de couleur d’accent.',
      muted: 'Une icône discrète.',
      large: 'Une grande icône pour les états vides.',
    },
  },
  circle: {
    states: SHAPE_STATES,
    a11y: SHAPE_A11Y,
    variants: {
      accent: 'Le point : attention ou présence.',
      ok: 'Un point vert pour la réussite.',
      warn: 'Un point ambre pour la prudence.',
    },
  },
  square: {
    states: SHAPE_STATES,
    a11y: SHAPE_A11Y,
    variants: {
      ok: 'Le bloc de contenu dans la couleur ok.',
      accent: 'Un bloc de couleur d’accent.',
      muted: 'Un bloc discret.',
    },
  },
  triangle: {
    states: SHAPE_STATES,
    a11y: SHAPE_A11Y,
    variants: {
      warn: 'Le repère de direction dans la couleur warn.',
      accent: 'Un repère de couleur d’accent.',
      small: 'Un repère compact.',
    },
  },
};

/**
 * The state, a11y and variant copy of a spec in the chosen language.
 * French falls back to the English text of the spec when a spec has no French copy.
 */
export function localizedSpecCopy(spec: ComponentSpec, lang: 'fr' | 'en') {
  const fr = lang === 'fr' ? SPEC_FR[spec.id] : undefined;
  return {
    states: fr?.states ?? spec.states,
    a11y: fr?.a11y ?? spec.a11y,
    variantNote: (variantId: string, english: string) => fr?.variants[variantId] ?? english,
  };
}
