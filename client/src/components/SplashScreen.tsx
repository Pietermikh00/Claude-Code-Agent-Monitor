/**
 * @file SplashScreen.tsx
 * @description Branding splash shown once per browser session on app load —
 * "opening the office" (DESIGN-OFFICE.md §9): a tiny pixel diorama (desk,
 * seated Kenney character, a monitor that lights up amber once, Tabby
 * already waiting) above a time-aware greeting, a bold (localized) tagline,
 * and two subtexts. The tagline and the subtext pair are picked at random
 * (per mount) from localized pools in `splash.json`, so the copy is fresh
 * each session. The overlay holds ~1.4s after the entrance settles, then
 * fades out and unmounts. Clicking anywhere skips it; honors
 * `prefers-reduced-motion`. CSS-only animations (no extra deps).
 * @author Son Nguyen <hoangson091104@gmail.com>
 */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { characterStyle, objectStyle } from "../office/sprites";
import { CatAvatar } from "./Tabby/CatAvatar";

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
  // Static read at mount (the splash lives ~1.5s — no need for a live
  // matchMedia listener); gates both the CSS entrance and the CatAvatar's
  // own internal cursor-tracking/animation.
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
  );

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
        {/* "Opening the office" — a tiny pixel moment (DESIGN-OFFICE.md §9):
            the desk lamp/monitor lights up once, the cat's already stretched
            out and waiting. Same Kenney sprites the room uses, not a new
            asset. Reduced-motion collapses this straight to its lit state. */}
        <div className="splash-mark" aria-hidden="true">
          <OfficeScene reducedMotion={reducedMotion} />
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

/** A tiny pixel diorama: one desk, one seated Kenney character, a monitor
 *  that lights up amber once on entrance, and Tabby already curled up beside
 *  the desk. Reuses the exact office sprites/tokens (sprites.ts) rather than
 *  a bespoke splash asset — "opening the office" is literally this scene. */
function OfficeScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="splash-scene">
      <div className="splash-desk-stage">
        <div className="splash-person" style={characterStyle(2)} />
        <div className="splash-desk" style={objectStyle("desk")} />
        <div className="splash-monitor" />
      </div>
      <div className="splash-cat">
        <CatAvatar mood="happy" reducedMotion={reducedMotion} size={40} />
      </div>
    </div>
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
  margin-bottom: 1.75rem;
}

/* "Opening the office" pixel diorama — same geometry ratio Desk.tsx uses
   (person top:4, desk overlaps its lower ~8px) so it reads as the same
   room, just smaller. Self-contained: no dependency on office.css. */
.splash-scene {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 16px;
}
.splash-desk-stage {
  position: relative;
  width: 96px;
  height: 96px;
}
.splash-person,
.splash-desk {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  position: absolute;
}
.splash-person {
  left: 24px;
  top: 4px;
}
.splash-desk {
  left: 0;
  bottom: 4px;
}
.splash-monitor {
  position: absolute;
  left: 33px;
  top: 46px;
  width: 30px;
  height: 18px;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.4);
  background-color: #3a352c;
  animation: splashMonitorOn 500ms ease-out 550ms both;
}
.splash-cat {
  display: flex;
  align-items: flex-end;
  padding-bottom: 8px;
  opacity: 0;
  animation: splashRise 200ms ease-out 700ms forwards;
}
@keyframes splashMonitorOn {
  from {
    background-color: #3a352c;
    box-shadow: none;
  }
  to {
    background-color: #e99b25;
    box-shadow: 0 0 8px 2px rgba(233, 155, 37, 0.55);
  }
}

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
  .splash-content,
  .splash-cat {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    opacity: 1 !important;
    transform: none !important;
  }
  .splash-monitor {
    animation: none !important;
    background-color: #e99b25 !important;
    box-shadow: 0 0 8px 2px rgba(233, 155, 37, 0.55) !important;
  }
}
`;
