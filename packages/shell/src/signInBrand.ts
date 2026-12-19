/**
 * signInBrand.ts: the look of the signed-out sign-in card (SecurityPanel) for each app.
 *
 * Context: the card sits behind a plain Google button, so it has to say which app is asking for the account.
 * Each app passes its own logo mark and name; the blurred backdrop is a tiny picture of the app itself.
 * BACKDROP_SCREENSHOT: the Settings window of the Blue Design demo (apps/site, Security section), shrunk to 128 px wide
 * as a WebP data URI. At that size no text is readable, so it is safe to show before sign-in and costs under 1 KB.
 * Regenerate it from a new screenshot with python3 and Pillow: resize to 128 px wide, save WebP quality 70, base64-encode.
 */
export interface SignInBrand {
  /** App name, shown as the heading of the card. */
  name: string;
  /** Inline SVG of the app's logo mark. Trusted markup from the app's own code. */
  logo: string;
  /** data:image/webp URI of a tiny screenshot of the app, blurred behind the card. */
  backdrop?: string;
  /** CSS colour of the glow under the logo, usually the logo's main colour at about 50% opacity. */
  accentShadow?: string;
}

/** Blue Design mark: the favicon (apps/site/public/favicon.svg) as inline SVG, so it shows before sign-in. */
export const BLUE_DESIGN_LOGO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#1d3f9a"/><circle cx="16" cy="16" r="6" fill="#7CF2C4"/></svg>';

export const BLUE_DESIGN_ACCENT_SHADOW = 'rgba(29, 63, 154, 0.5)';

export const BACKDROP_SCREENSHOT =
  'data:image/webp;base64,UklGRq4CAABXRUJQVlA4IKICAAAwEgCdASqAAFAAPp1Gnkolo6MhqzSaKLATiWcNvMW7woB6/76lZOxpL6PhJX4Xn8PK0f/ovSjBS79tp/zN35K48KWecPDVl1IT3Cw7FVMXc9ZwaAo0ck4awAk8XSxnZ8X2BJ7tzzAjR06lFdoQbAEPLR5SIDQ/DNc5mkGdI/MpzH5iN2Q2dJjNDj6FXGahB7SJSqDUx5tOoIQAAP79bEr6JTv3eeabHsUZk2MvhZWPjPNdnJckR/W/H6vaL5cfHEBdb4oPgsvtBvffPF5HnLWVi1ruL9No5mQPpqbvWP5viwt24dWmoNZbMX6wrsaXCNZYt3uAsDxK8+xI88suUd8xdFS/1OFDEEE44PsOFTbpTOJ5Cx5CYgBvsS/BDV1/D1vtkB8IoI89e2FqmFMtncvX+25eCx1joPhqJrnawHQAx88pttbhxjNCZY16y1tDZkmM06Y7pby55lUzO6xlU/gWpu7HWdJrk31FWUZRwNMH7om2+kVV85/hxqTbCzMgLLXGvrEX2UVdJQ0HudzkFVBhH9uFWycKZxtnm1X1LJ5afI96Cxe+g3LVB6F6oHSCeltc0Mmap+K+I9X875EkUZuDUwVm223WtlwLNO96IIxTXAZmv2ver4ncm7jzRJoZPplaPEfi7mG0p3F1T7C9MSf+tUozVSS7EBBEEte7cSoH8kVrlA8W7CSwnV9lMO7YTWbHy5F4B/4dr8n0CFoj4ohveTo7cBEpbrF9fRAo0m+Cd3SHfvvqRcCZEXOlsjbnU3Y7YCv7rGFKFpB32Lb3UAADOANT8KZbD+unkNX5u1xVMVsVfpXyxIILs3l7ojIMI3621qHOlzf9QJJShGlABh90zNckSAH/mRRJFdNvbxAYbhRKyICPzLNhwnpfITugRJgAAA==';
