/**
 * @file ShellTitlebar.tsx
 * @description The macOS-style window titlebar that tops every route (see
 * DESIGN-OFFICE.md §9 — the shell reskin). Purely chrome: three decorative
 * traffic-light dots (this is a browser tab, not a real OS window — they
 * don't close/minimize anything), the same live/offline connection signal
 * Sidebar's footer already shows, and the Kenney asset credit. No app
 * branding here — the Sidebar already carries the brand block, so this
 * stays a quiet strip rather than a second logo.
 * @author UI craftsman pass, 2026-07-03
 */
import { useTranslation } from "react-i18next";
import "./shell.css";

interface ShellTitlebarProps {
  wsConnected: boolean;
}

export function ShellTitlebar({ wsConnected }: ShellTitlebarProps) {
  const { t } = useTranslation();
  return (
    <div className="shl-titlebar">
      <div className="shl-traffic" aria-hidden="true">
        <span className="shl-traffic-dot shl-traffic-dot--red" />
        <span className="shl-traffic-dot shl-traffic-dot--amber" />
        <span className="shl-traffic-dot shl-traffic-dot--green" />
      </div>
      <div className="shl-titlebar-spacer" />
      <span className={`shl-pip ${wsConnected ? "shl-pip--live" : "shl-pip--off"}`}>
        <span className="shl-pip-dot" aria-hidden="true" />
        {wsConnected ? t("nav:live") : t("nav:disconnected")}
      </span>
      <span className="shl-credit">Art: Kenney (kenney.nl), CC0</span>
    </div>
  );
}
