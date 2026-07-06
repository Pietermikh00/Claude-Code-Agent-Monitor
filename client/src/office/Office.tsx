/**
 * @file Office.tsx
 * @description The dashboard home, re-imagined as a cozy top-down pixel office.
 * The Monitor tab renders the live room (people at desks) + the notice board;
 * the Health tab preserves the original System Health panels verbatim. All data
 * comes from useOfficeRoom (the feature-preserving seam) — this page adds no
 * API calls of its own.
 */

import "./office.css";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, RefreshCw, Server, Sofa } from "lucide-react";
import { SystemHealthTab } from "../pages/Dashboard";
import { useOfficeRoom } from "./useOfficeRoom";
import { OfficeRoom, type TimeOfDay } from "./OfficeRoom";
import { BulletinBoard } from "./BulletinBoard";
import { officeDemoEnabled } from "./demoData";

function currentTimeOfDay(): TimeOfDay {
  const h = new Date().getHours();
  if (h >= 7 && h < 18) return "day";
  if (h >= 18 && h < 20) return "golden";
  return "night";
}

type Tab = "monitor" | "health";

export function Office() {
  const navigate = useNavigate();
  const { model, bulletin, loading, error, reload } = useOfficeRoom();

  const demo = officeDemoEnabled();
  const [tab, setTab] = useState<Tab>(() => {
    try {
      // `?tab=health` deep-links straight to System Health for one visit. It is
      // a READ-ONLY override — it is NEVER written back to localStorage (see
      // selectTab), so a shared/bookmarked link can't poison the saved default.
      const fromQuery = new URLSearchParams(window.location.search).get("tab");
      if (fromQuery === "monitor" || fromQuery === "health") return fromQuery;
      const stored = localStorage.getItem("office_tab");
      return stored === "monitor" || stored === "health" ? stored : "monitor";
    } catch {
      return "monitor";
    }
  });
  // Persist ONLY on an explicit user click — never persist a query-seeded value.
  const selectTab = useCallback((t: Tab) => {
    setTab(t);
    try {
      localStorage.setItem("office_tab", t);
    } catch {
      /* ignore */
    }
  }, []);

  const [tod, setTod] = useState<TimeOfDay>(currentTimeOfDay);
  useEffect(() => {
    const id = setInterval(() => setTod(currentTimeOfDay()), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const onOpen = useCallback((sid: string) => navigate(`/sessions/${sid}`), [navigate]);

  return (
    // NOTE: deliberately no `animate-fade-in` here (unlike other pages) — a
    // CSS animation naming keyframes that touch opacity/transform makes an
    // element a stacking context for as long as the class is applied (not
    // just mid-animation), which would trap every `.of-board` panel's
    // z-index (see office.css) inside this wrapper instead of letting it
    // compare against Tabby's fixed z-index at the document root — exactly
    // the bug DESIGN-OFFICE.md §13 #3 describes. See office.css's `.of-board`
    // comment for the other half of this fix.
    <div className="flex flex-col gap-4">
      {/* ── Page toolbar: room-specific controls. Window-level chrome (traffic
          lights, the live/offline pip) now lives in the shell titlebar — see
          ShellTitlebar.tsx — so this stays a slim, cozy-toned strip rather
          than a second header. ─────────────────────────────────────────── */}
      <div
        className="of-board of-board--light flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
        style={{ borderRadius: "var(--of-radius-panel)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center"
            style={{
              borderRadius: "var(--of-radius-chip)",
              backgroundColor: "rgba(233,155,37,0.16)",
            }}
          >
            <Sofa className="h-4.5 w-4.5" style={{ color: "var(--of-working)" }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold" style={{ color: "var(--of-ink)" }}>
                Agent Office
              </h1>
              {demo && (
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                  style={{
                    color: "var(--of-error)",
                    border: "1px solid var(--of-error)",
                    backgroundColor: "rgba(209,88,79,0.12)",
                  }}
                >
                  Demo data
                </span>
              )}
            </div>
            <p className="text-xs" style={{ color: "var(--of-ink-5)" }}>
              Your Claude Code fleet, one desk per session
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex p-0.5"
            style={{
              borderRadius: "var(--of-radius-chip)",
              border: "1px solid var(--of-border-wood-soft)",
              backgroundColor: "rgba(0,0,0,0.05)",
            }}
          >
            <button
              onClick={() => selectTab("monitor")}
              className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderRadius: "var(--of-radius-chip)",
                color: tab === "monitor" ? "var(--of-ink)" : "var(--of-ink-5)",
                backgroundColor: tab === "monitor" ? "rgba(233,155,37,0.22)" : "transparent",
              }}
            >
              <Activity className="h-3.5 w-3.5" /> Office
            </button>
            <button
              onClick={() => selectTab("health")}
              className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderRadius: "var(--of-radius-chip)",
                color: tab === "health" ? "var(--of-ink)" : "var(--of-ink-5)",
                backgroundColor: tab === "health" ? "rgba(233,155,37,0.22)" : "transparent",
              }}
            >
              <Server className="h-3.5 w-3.5" /> Health
            </button>
          </div>
          <button
            onClick={reload}
            className="flex flex-shrink-0 items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors"
            style={{ borderRadius: "var(--of-radius-chip)", color: "var(--of-ink-2)" }}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          className="of-tile px-4 py-2 text-sm"
          style={{
            border: "1px solid var(--of-error)",
            backgroundColor: "rgba(209, 88, 79, 0.12)",
            color: "var(--of-error)",
          }}
        >
          Couldn&apos;t reach the server: {error}{" "}
          <button onClick={reload} className="ml-2 underline">
            retry
          </button>
        </div>
      )}

      {tab === "monitor" ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
          <OfficeRoom model={model} timeOfDay={tod} onOpen={onOpen} loading={loading} />
          {/* `position: sticky` unconditionally creates its own stacking
              context (regardless of z-index) — so `.of-board`'s z-index on
              BulletinBoard below only wins comparisons *inside* this div
              unless this div itself is also given a z-index above Tabby's.
              See office.css's `.of-board` comment for the other half. */}
          <div className="of-sticky-panel lg:sticky lg:top-4">
            <BulletinBoard events={bulletin} />
          </div>
        </div>
      ) : (
        <div className="of-board of-board--light p-4">
          <SystemHealthTab />
        </div>
      )}
    </div>
  );
}
