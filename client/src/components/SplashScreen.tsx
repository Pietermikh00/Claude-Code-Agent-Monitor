/**
 * @file SplashScreen.tsx
 * @description Branding splash shown once per browser session on app load. A
 * dark-tech "constellation" overlay built around the node-graph brand mark:
 * a time-aware greeting, a bold (localized) tagline, and two subtexts reveal
 * in a staggered cascade. The tagline and the subtext pair are picked at
 * random (per mount) from localized pools in `splash.json`, so the copy is
 * fresh each session. The overlay holds for ~2.5s, then fades out and
 * unmounts. Clicking anywhere skips it; honors
 * `prefers-reduced-motion`. CSS-only animations (no extra deps).
 * @author Son Nguyen <hoangson091104@gmail.com>
 */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const SESSION_KEY = "splash-shown-v1";
const HOLD_MS = 1400; // visible dwell after the entrance settles
const EXIT_MS = 150; // fade-out duration — see DESIGN.md → Motion

/** Map the local hour to a greeting bucket. */
function greetingKey(hour: number): "morning" | "afternoon" | "evening" | "night" {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

export function SplashScreen() {
  const { t } = useTranslation("splash");
  // Show at most once per tab session. Read synchronously so we never flash an
  // empty overlay on a repeat mount (StrictMode double-invoke, refresh, etc.).
  const [mounted, setMounted] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [exiting, setExiting] = useState(false);
  const exitTimer = useRef<number | null>(null);
  const doneTimer = useRef<number | null>(null);

  // Pick the tagline + subtext pair ONCE per mount from the localized pools.
  // Falls back to the singular keys if a locale ships no array. Must run as an
  // unconditional hook (before the early return below).
  const [copy] = useState(() => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!;
    const taglines = t("taglines", { returnObjects: true }) as unknown as string[];
    const subs = t("subs", { returnObjects: true }) as unknown as string[][];
    const tagline = Array.isArray(taglines) && taglines.length > 0 ? pick(taglines) : t("tagline");
    const pair = Array.isArray(subs) && subs.length > 0 ? pick(subs) : [t("sub1"), t("sub2")];
    return {
      tagline,
      sub1: pair?.[0] ?? t("sub1"),
      sub2: pair?.[1] ?? t("sub2"),
    };
  });

  const beginExit = () => {
    if (exiting) return;
    setExiting(true);
    doneTimer.current = window.setTimeout(() => setMounted(false), EXIT_MS);
  };

  useEffect(() => {
    if (!mounted) return;
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* sessionStorage may be unavailable (private mode) - show anyway */
    }
    exitTimer.current = window.setTimeout(beginExit, HOLD_MS);
    return () => {
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  if (!mounted) return null;

  const hour = new Date().getHours();
  const greeting = t(`greeting.${greetingKey(hour)}`);

  return (
    <div
      role="dialog"
      aria-label={`${greeting}. ${copy.tagline}`}
      onClick={beginExit}
      className={`splash-root ${exiting ? "splash-exit" : ""}`}
    >
      <style>{SPLASH_CSS}</style>

      <div className="splash-content">
        {/* Brand mark - the node-graph hexagon, flat accent fill, no glow
            (matches public/favicon.svg — see DESIGN.md → "Never do"). */}
        <div className="splash-mark" aria-hidden="true">
          <BrandMark />
        </div>

        <div className="splash-greeting">
          <span className="splash-rule" />
          <span className="splash-dot" />
          <span className="splash-greeting-text">{greeting}</span>
          <span className="splash-rule" />
        </div>

        <h1 className="splash-tagline">{copy.tagline}</h1>

        <p className="splash-sub">{copy.sub1}</p>
        <p className="splash-sub splash-sub-muted">{copy.sub2}</p>

        <div className="splash-brand">{t("brand")}</div>
      </div>
    </div>
  );
}

/** The hexagon node-graph brand mark — mirrors public/favicon.svg exactly:
 *  flat accent fill, ink connectors, no gradient/glow. */
function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" width="72" height="72" className="splash-svg">
      <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="#e99b25" />
      <circle cx="16" cy="16" r="3" fill="#0c0b0a" />
      <line
        x1="16"
        y1="13"
        x2="16"
        y2="7"
        stroke="#0c0b0a"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <line
        x1="18.6"
        y1="17.5"
        x2="24"
        y2="20.5"
        stroke="#0c0b0a"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <line
        x1="13.4"
        y1="17.5"
        x2="8"
        y2="20.5"
        stroke="#0c0b0a"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="16" cy="6" r="1.8" fill="#0c0b0a" />
      <circle cx="24.5" cy="21" r="1.8" fill="#0c0b0a" />
      <circle cx="7.5" cy="21" r="1.8" fill="#0c0b0a" />
    </svg>
  );
}

// One quiet fade-in for the whole block (not a per-line stagger) at 150ms,
// ease-out, opacity/transform only — see DESIGN.md → Motion. No gradients,
// no blur, no glow: a flat amber mark on a flat ground.
const SPLASH_CSS = `
.splash-root {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #0c0b0a;
  cursor: pointer;
}
.splash-root.splash-exit {
  animation: splashFadeOut ${EXIT_MS}ms ease-out both;
}
.splash-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 0 1.5rem;
  max-width: 34rem;
  opacity: 0;
  animation: splashRise 150ms ease-out 40ms forwards;
}
.splash-mark {
  display: inline-flex;
  margin-bottom: 2rem;
}
.splash-svg { display: block; }

.splash-greeting {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  margin-bottom: 1.25rem;
}
.splash-greeting-text {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #eeb053;
  white-space: nowrap;
}
.splash-rule {
  height: 1px;
  width: clamp(1.5rem, 6vw, 3rem);
  background: #302d27;
}
.splash-dot {
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  flex-shrink: 0;
  background: #e99b25;
}
.splash-tagline {
  font-size: clamp(1.5rem, 3.6vw, 2.4rem);
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #e8e4de;
  margin: 0 0 1.25rem;
  text-wrap: balance;
}
.splash-sub {
  font-size: 0.85rem;
  line-height: 1.6;
  color: #a29a8b;
  margin: 0 auto;
  max-width: 30rem;
}
.splash-sub-muted { color: #797163; margin-top: 0.35rem; }
.splash-brand {
  margin-top: 2.25rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #5f594f;
}

@keyframes splashFadeOut {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes splashRise {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .splash-root.splash-exit,
  .splash-content {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
`;
