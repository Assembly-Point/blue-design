/**
 * SplashMark3D.tsx: the animated Card Studio mark, a card that folds open and shuts on a loop.
 *
 * Ported from Card Studio's start-up splash (v6/index.html in Assembly-Point/Folding). The geometry
 * and the hinge kinematics are the same: the back panel turns about the spine, the top of the step
 * turns the other way so it stays level, and the front follows the back. The paint is Card Studio's
 * own mark colours, so it reads as the same brand wherever it shows. Motion stops under
 * prefers-reduced-motion (the card stands open and still).
 */
import './SplashMark3D.css';

export function SplashMark3D() {
  return (
    <div className="ap-mark3d" aria-hidden="true">
      <div className="ap-mark3d-card">
        <div className="ap-mark3d-face ap-mark3d-shade ap-mark3d-floor-shade" />
        <div className="ap-mark3d-face ap-mark3d-floor">
          <svg aria-hidden="true" width="112" height="64" viewBox="0 0 112 64">
            <path d="M0 0H30V28H82V0H112V64H0Z" fill="#f4f6f9" stroke="#c9d1d9" />
            <path d="M0 0H30M82 0H112M30 28H82" stroke="#2ea043" strokeWidth="2" />
            <path d="M30 0V28M82 0V28" stroke="#ff3b30" strokeWidth="2" />
          </svg>
        </div>
        <div className="ap-mark3d-hinge ap-mark3d-back-hinge">
          <div className="ap-mark3d-face ap-mark3d-shade ap-mark3d-back-shade" />
          <div className="ap-mark3d-face ap-mark3d-back">
            <svg aria-hidden="true" width="112" height="64" viewBox="0 0 112 64">
              <path d="M0 0H112V64H82V36H30V64H0Z" fill="#dfe5ec" stroke="#c9d1d9" />
              <path d="M0 64H30M82 64H112M30 36H82" stroke="#2ea043" strokeWidth="2" />
              <path d="M30 36V64M82 36V64" stroke="#ff3b30" strokeWidth="2" />
            </svg>
          </div>
          <div className="ap-mark3d-face ap-mark3d-cover">
            <svg aria-hidden="true" width="112" height="64" viewBox="0 0 112 64">
              <path d="M0 0H112V64H82V36H30V64H0Z" fill="#2f81f7" />
            </svg>
          </div>
          <div className="ap-mark3d-hinge ap-mark3d-top-hinge">
            <div className="ap-mark3d-face ap-mark3d-top">
              <svg aria-hidden="true" width="52" height="28" viewBox="0 0 52 28">
                <rect width="52" height="28" fill="#ffffff" />
                <path d="M0 0V28M52 0V28" stroke="#ff3b30" strokeWidth="2" />
                <path d="M0 28H52" stroke="#2f81f7" strokeWidth="2.6" />
              </svg>
            </div>
            <div className="ap-mark3d-hinge ap-mark3d-front-hinge">
              <div className="ap-mark3d-face ap-mark3d-front">
                <svg aria-hidden="true" width="52" height="28" viewBox="0 0 52 28">
                  <rect width="52" height="28" fill="#c3ccd6" />
                  <path d="M0 0V28M52 0V28" stroke="#ff3b30" strokeWidth="2" />
                  <path d="M0 0H52" stroke="#2f81f7" strokeWidth="2.6" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
