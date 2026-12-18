/**
 * MotionRequiredBanner.tsx: the warning at the top of a demo that needs motion to make sense.
 *
 * Where it lives: apps/site. Put it first on any page whose demo is its animation (particles, wave,
 * spinners). It shows only while the device asks for reduced motion, and says plainly that the demo
 * will not render properly here, so a still stage is not mistaken for a bug.
 * Gotcha: the setting lives in the system, not in the app, so the banner has no dismiss button and
 * no override; it disappears the moment the system setting changes.
 */
import { Alert, useReducedMotion } from '@blue-design/ui';
import { useLandingT } from './catalog.landing';

export function MotionRequiredBanner() {
  const t = useLandingT();
  if (!useReducedMotion()) return null;
  return (
    <Alert tone="warning" title={t('Site.Motion.Banner.Title')} className="mb-6">
      {t('Site.Motion.Banner.Text')}
    </Alert>
  );
}
