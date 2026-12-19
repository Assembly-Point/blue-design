/**
 * SignInCard.tsx: the signed-out face of an app with Google sign-in.
 *
 * Context: a signed-out visitor should see which app is asking for the account, not an empty settings page.
 * The card layers a blurred backdrop (a tiny screenshot of the app), a soft vignette, and a solid panel that
 * holds the logo, the app name and the Google button. Only the look changes; sign-in itself is GoogleSignInButton.
 * Gotcha: the backdrop is a data URI from the app's own code, so nothing private is fetched before sign-in.
 */
import type { CSSProperties } from 'react';
import { GoogleSignInButton } from './GoogleSignIn';
import type { SignInBrand } from './signInBrand';

export function SignInCard({ brand }: { brand: SignInBrand }) {
  // Inline style only when a backdrop is given, so the CSS fallback colour still shows without one.
  const backdropStyle = brand.backdrop
    ? { backgroundImage: `url('${brand.backdrop}')` }
    : undefined;
  const logoStyle = brand.accentShadow
    ? ({ '--accent-shadow': brand.accentShadow } as CSSProperties)
    : undefined;
  return (
    <div className="aps-signin-card">
      <div className="aps-signin-backdrop" style={backdropStyle} aria-hidden />
      <div className="aps-signin-shade" aria-hidden />
      <div className="aps-signin-panel">
        {/* The logo is decorative: the heading already names the app. */}
        {/* The SVG is drawn as an image, so it cannot run script even though it comes from the app's own code. */}
        <div className="aps-signin-logo" style={logoStyle} aria-hidden>
          <img alt="" src={`data:image/svg+xml,${encodeURIComponent(brand.logo)}`} />
        </div>
        <h2 className="aps-signin-name">{brand.name}</h2>
        <GoogleSignInButton />
      </div>
    </div>
  );
}
