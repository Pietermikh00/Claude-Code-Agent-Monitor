/**
 * @file BulletinBoard.tsx
 * @description The office notice board — the live activity feed as pinned notes.
 * Same event→status mapping and click-to-open-session behaviour the old
 * Dashboard activity list used.
 */

import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { timeAgo } from "../lib/format";
import type { DashboardEvent, EffectiveAgentStatus } from "../lib/types";

const DOT: Record<EffectiveAgentStatus, string> = {
  working: "var(--of-working)",
  waiting: "var(--of-waiting)",
  completed: "var(--of-completed)",
  error: "var(--of-error)",
};

/** Mirror of the Dashboard activity row's event → status heuristic. */
function eventStatus(e: DashboardEvent): EffectiveAgentStatus {
  const summary = e.summary?.toLowerCase() ?? "";
  if (e.event_type === "Stop") return summary.includes("error") ? "error" : "completed";
  if (e.event_type === "APIError" || summary.includes("error")) return "error";
  if (e.event_type === "PreToolUse") return "working";
  return "waiting";
}

interface BulletinBoardProps {
  events: DashboardEvent[];
  limit?: number;
}

export const BulletinBoard = memo(function BulletinBoard({
  events,
  limit = 30,
}: BulletinBoardProps) {
  const navigate = useNavigate();
  const rows = events.slice(0, limit);

  return (
    // Height follows the content (up to the viewport) rather than being forced
    // full-height — so a short feed no longer leaves a big empty panel below it.
    <section
      aria-label="Recent activity"
      className="of-board of-board--light of-mount flex max-h-[calc(100vh-5.5rem)] flex-col"
    >
      <div
        className="flex items-center gap-2 border-b px-3 py-2"
        style={{ borderColor: "var(--of-border-wood-soft)" }}
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--of-error)" }} />
        <h2
          className="text-[11px] font-bold uppercase tracking-[0.15em]"
          style={{ color: "var(--of-ink-3)" }}
        >
          Notice board
        </h2>
      </div>
      {rows.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs" style={{ color: "var(--of-ink-6)" }}>
          Quiet in here. No activity yet.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {rows.map((e, i) => (
            <li
              key={e.id ?? i}
              style={i > 0 ? { borderTop: "1px solid var(--of-border-wood-soft)" } : undefined}
            >
              <button
                type="button"
                onClick={() => navigate(`/sessions/${e.session_id}`)}
                className="of-bulletin-row flex w-full items-center gap-2 px-3 py-2 text-left transition-colors"
                title={e.summary || e.event_type}
              >
                <span
                  className="h-2 w-2 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: DOT[eventStatus(e)] }}
                />
                <span
                  className="min-w-0 flex-1 truncate text-xs"
                  style={{ color: "var(--of-ink)" }}
                >
                  {e.summary || e.event_type}
                </span>
                {e.tool_name && (
                  <span
                    className="flex-shrink-0 font-mono text-[10px]"
                    style={{ color: "var(--of-ink-6)" }}
                  >
                    {e.tool_name}
                  </span>
                )}
                <span className="flex-shrink-0 text-[10px]" style={{ color: "var(--of-ink-6)" }}>
                  {timeAgo(e.created_at)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
});
