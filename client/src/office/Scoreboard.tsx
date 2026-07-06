/**
 * @file Scoreboard.tsx
 * @description The "leaderboard on the wall" — the same six headline numbers the
 * old Dashboard showed (total sessions, active agents, active subagents, events
 * today, total events, total cost), styled as a chunky board hung in the room.
 */

import { memo } from "react";
import { FolderOpen, Bot, GitBranch, Zap, Activity, DollarSign } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { fmt, fmtCost } from "../lib/format";
import type { Scoreboard as ScoreboardData } from "./roomModel";

interface Tile {
  key: string;
  label: string;
  value: string;
  raw: string;
  icon: LucideIcon;
  accent?: boolean;
}

function tiles(s: ScoreboardData): Tile[] {
  return [
    {
      key: "sessions",
      label: "Sessions",
      value: fmt(s.totalSessions),
      raw: s.totalSessions.toLocaleString(),
      icon: FolderOpen,
    },
    {
      key: "agents",
      label: "Active agents",
      value: fmt(s.activeAgents),
      raw: s.activeAgents.toLocaleString(),
      icon: Bot,
      accent: true,
    },
    {
      key: "subagents",
      label: "Active helpers",
      value: fmt(s.activeSubagents),
      raw: s.activeSubagents.toLocaleString(),
      icon: GitBranch,
      accent: true,
    },
    {
      key: "today",
      label: "Events today",
      value: fmt(s.eventsToday),
      raw: s.eventsToday.toLocaleString(),
      icon: Zap,
    },
    {
      key: "total",
      label: "Total events",
      value: fmt(s.totalEvents),
      raw: s.totalEvents.toLocaleString(),
      icon: Activity,
    },
    {
      key: "cost",
      label: "Total cost",
      value: s.totalCost === null ? "—" : fmtCost(s.totalCost),
      raw: s.totalCost === null ? "loading" : `$${s.totalCost.toFixed(2)}`,
      icon: DollarSign,
    },
  ];
}

export const Scoreboard = memo(function Scoreboard({ data }: { data: ScoreboardData }) {
  return (
    <section aria-label="Fleet scoreboard" className="of-board of-board--dark of-mount px-3 py-2.5">
      <div className="mb-2 flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: "var(--of-working)", boxShadow: "0 0 6px var(--of-working)" }}
        />
        <h2
          className="text-[11px] font-bold uppercase tracking-[0.15em]"
          style={{ color: "var(--of-board-heading)" }}
        >
          Today at the office
        </h2>
      </div>
      {/* auto-fit (not a `sm:` viewport breakpoint) — this board sits inside a
          variable-width room column, not a fixed-viewport layout, so tile
          count must respond to the CONTAINER's width or it overlaps/crowds
          when the room column itself is narrow even on a wide screen —
          found while verifying the narrow-viewport case in DESIGN-OFFICE.md
          §13. */}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(72px, 1fr))" }}
      >
        {tiles(data).map((t) => {
          const Icon = t.icon;
          return (
            <div
              key={t.key}
              title={`${t.label}: ${t.raw}`}
              className="of-tile flex flex-col items-center border border-white/5 bg-black/25 px-1.5 py-1.5"
            >
              <Icon
                className="mb-1 h-3.5 w-3.5"
                style={{ color: t.accent ? "var(--of-working)" : "var(--of-board-ink-muted)" }}
              />
              <span
                className="font-mono text-base font-extrabold leading-none"
                style={{ color: t.accent ? "var(--of-waiting)" : "var(--of-board-value)" }}
              >
                {t.value}
              </span>
              <span
                className="mt-1 text-center text-[8px] uppercase tracking-wide"
                style={{ color: "var(--of-ink-5)" }}
              >
                {t.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
});
