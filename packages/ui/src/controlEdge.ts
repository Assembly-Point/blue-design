/**
 * Control edges: how skins reach the borders and shadows of buttons and fields.
 *
 * Each skin sets `--ap-border-width` (Retro and Candy 2px, Soft studio 0px) and `--ap-control-shadow`.
 * Buttons follow the skin as is. Fields never go under 1px: a field's edge is what tells the user where
 * to type, and WCAG 1.4.11 asks for a 3:1 boundary, so accessibility wins over a skin's 0px.
 */

/** Border width for buttons: exactly the skin's width (Soft studio shows none, its shadow carries the edge). */
export const BUTTON_BORDER = 'border-[length:var(--ap-border-width)]';

/** Border width for fields, checkboxes and radios: the skin's width, never under 1px. */
export const FIELD_BORDER = 'border-[length:max(1px,var(--ap-border-width))]';

/** The skin's control shadow (Soft studio lift, Retro bevel); `none` in the default skin. */
export const CONTROL_SHADOW = 'shadow-(--ap-control-shadow)';
