/**
 * @file Desk.tsx
 * @description One workstation = one active session. A person sits behind a
 * desk with a glowing monitor; status drives the monitor glow and the overhead
 * mark; up to two live subagents appear as tiny helpers with a "+N" overflow
 * badge. The whole workstation is a button that opens the session detail
 * (/sessions/:id) — the same navigation the AgentCard uses.
 */

import { memo } from "react";
import { FolderOpen, Cpu, Wrench, DollarSign, Users2 } from "lucide-react";
import type { EffectiveAgentStatus } from "../lib/types";
import { fmtCost, formatModelName } from "../lib/format";
import {
  objectStyle,
  PX,
  DESK_STAGE_W as STAGE_W,
  DESK_STAGE_H as STAGE_H,
  DESK_PERSON as PERSON,
  DESK_TOP_W as DESK_W,
  DESK_TOP_H as DESK_H,
} from "./sprites";
import { Person } from "./Person";
import { seedFrom, type RoomOccupant } from "./roomModel";

interface StatusMeta {
  color: string;
  label: string;
  mark: string | null;
  fxClass: string;
}

// Colors route through the office tokens (--of-* in office.css) rather than
// literal hex, so the room's status palette has exactly one source of truth.
const STATUS_META: Record<EffectiveAgentStatus, StatusMeta> = {
  working: { color: "var(--of-working)", label: "Working", mark: null, fxClass: "" },
  waiting: {
    color: "var(--of-waiting)",
    label: "Waiting for input",
    mark: "?",
    fxClass: "of-bubble",
  },
  completed: {
    color: "var(--of-completed)",
    label: "Completed",
    mark: "✓",
    fxClass: "of-fx--done",
  },
  error: { color: "var(--of-error)", label: "Error", mark: "!", fxClass: "of-fx--error" },
};

interface DeskProps {
  occupant: RoomOccupant;
  onOpen: (sessionId: string) => void;
}

/** Custom memo comparator: buildRoomModel makes fresh occupant objects every
 *  poll/WS tick, so a reference check would never bail. Compare the fields that
 *  actually drive this desk's render (onOpen is a stable useCallback). */
function deskPropsEqual(a: DeskProps, b: DeskProps): boolean {
  if (a.onOpen !== b.onOpen) return false;
  const x = a.occupant;
  const y = b.occupant;
  if (
    x.id !== y.id ||
    x.name !== y.name ||
    x.project !== y.project ||
    x.model !== y.model ||
    x.status !== y.status ||
    x.currentTool !== y.currentTool ||
    x.task !== y.task ||
    x.cost !== y.cost ||
    x.characterSeed !== y.characterSeed ||
    x.activeSubagentCount !== y.activeSubagentCount ||
    x.subagents.length !== y.subagents.length
  ) {
    return false;
  }
  for (let i = 0; i < x.subagents.length; i++) {
    if (x.subagents[i]!.id !== y.subagents[i]!.id) return false;
    if (x.subagents[i]!.status !== y.subagents[i]!.status) return false;
  }
  return true;
}

export const Desk = memo(function Desk({ occupant, onOpen }: DeskProps) {
  const meta = STATUS_META[occupant.status];
  const model = formatModelName(occupant.model);
  const shownHelpers = occupant.subagents
    .slice()
    .sort((a, b) => (a.status === "working" ? -1 : 0) - (b.status === "working" ? -1 : 0))
    .slice(0, 2);
  const extraHelpers = occupant.subagents.length - shownHelpers.length;

  // aria-label carries the full description for a11y; the visual .of-tooltip
  // below (icons + text, no native `title`) is the sighted-hover equivalent —
  // see DESIGN-OFFICE.md §12 (no emoji in office chrome).
  const ariaLabel = [
    occupant.name,
    meta.label,
    occupant.project ? `project ${occupant.project}` : null,
    model ? `model ${model}` : null,
    occupant.currentTool ? `running ${occupant.currentTool}` : null,
    occupant.cost > 0 ? `cost ${fmtCost(occupant.cost)}` : null,
    occupant.activeSubagentCount > 0 ? `${occupant.activeSubagentCount} active helpers` : null,
    occupant.task,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <button
      type="button"
      onClick={() => onOpen(occupant.sessionId)}
      className="group relative flex flex-col items-center gap-2 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
      aria-label={`${ariaLabel}. Open session details.`}
    >
      {/* custom tooltip (replaces the native title + emoji glyphs). Visual-only:
          aria-hidden because the button's aria-label above already carries the
          full description — this would otherwise double-announce in a screen
          reader's virtual/browse cursor (it isn't display:none, just
          opacity-gated, so it stays in the a11y tree unless hidden). */}
      <div className="of-tooltip" role="tooltip" aria-hidden="true">
        <p className="text-[11px] font-semibold leading-snug">{occupant.name}</p>
        <p className="mb-1 text-[10px] leading-snug" style={{ color: "var(--of-ink-4)" }}>
          {meta.label}
        </p>
        <dl className="space-y-0.5 text-[10px] leading-snug">
          {occupant.project && (
            <div className="flex items-center gap-1.5">
              <FolderOpen className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{occupant.project}</span>
            </div>
          )}
          {model && (
            <div className="flex items-center gap-1.5">
              <Cpu className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{model}</span>
            </div>
          )}
          {occupant.currentTool && (
            <div className="flex items-center gap-1.5">
              <Wrench className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{occupant.currentTool}</span>
            </div>
          )}
          {occupant.cost > 0 && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              <span>{fmtCost(occupant.cost)}</span>
            </div>
          )}
          {occupant.activeSubagentCount > 0 && (
            <div className="flex items-center gap-1.5">
              <Users2 className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              <span>{occupant.activeSubagentCount} active helper(s)</span>
            </div>
          )}
        </dl>
        {occupant.task && (
          <p
            className="mt-1 border-t pt-1 text-[10px] italic leading-snug"
            style={{ borderColor: "var(--of-border-wood-soft)" }}
          >
            {occupant.task}
          </p>
        )}
      </div>

      <div
        className="relative transition-transform duration-150 group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5"
        style={{ width: STAGE_W, height: STAGE_H }}
      >
        {/* soft contact shadow (grounds the sprite — a top-down-game
            convention, not a UI drop-shadow/glassmorphism) */}
        <span className="pointer-events-none absolute inset-x-2 bottom-1 h-3 rounded-full bg-black/20 blur-[2px]" />
        {/* focus/hover emphasis ring on the floor */}
        <span className="pointer-events-none absolute inset-x-2 bottom-1 h-3 rounded-full bg-black/15 blur-[2px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity" />

        {/* person (behind the desk) */}
        <div className="absolute" style={{ left: (STAGE_W - PERSON) / 2, top: 4, zIndex: 1 }}>
          <Person seed={occupant.characterSeed} status={occupant.status} />
        </div>

        {/* desk */}
        <div
          className="of-pixelated absolute"
          style={{ left: (STAGE_W - DESK_W) / 2, bottom: 4, zIndex: 2, ...objectStyle("desk") }}
        />

        {/* monitor on the desk: a small pixel screen prop (computer.png,
            clipped) sitting inside the status-colored, glowing bezel — reads
            as an object instead of a flat CSS rect while keeping the exact
            same glow mechanics (.of-monitor/.of-monitor--working, unchanged)
            — see DESIGN-OFFICE.md §13 bug #6. */}
        <div
          className={`of-monitor absolute overflow-hidden rounded-[2px] border${
            occupant.status === "working" ? " of-monitor--working" : ""
          }`}
          style={{
            left: (STAGE_W - 34) / 2,
            top: DESK_H - 2,
            width: 34,
            height: 24,
            zIndex: 3,
            backgroundColor: meta.color,
            borderColor: "rgba(0,0,0,0.35)",
            opacity: occupant.status === "waiting" ? 0.7 : 1,
          }}
          aria-hidden="true"
        >
          <div
            className="of-pixelated absolute"
            style={{ ...objectStyle("computer", 1), left: 9, top: 0 }}
          />
        </div>

        {/* overhead status mark */}
        {meta.mark && (
          <span
            className={`of-fx absolute grid place-items-center rounded-full text-[11px] font-bold text-white ${meta.fxClass}`}
            style={{
              left: STAGE_W / 2 + 8,
              top: -2,
              width: 18,
              height: 18,
              backgroundColor: meta.color,
              boxShadow: "var(--of-shadow-soft)",
              zIndex: 5,
            }}
            aria-hidden="true"
          >
            {meta.mark}
          </span>
        )}

        {/* live helpers (subagents) */}
        {shownHelpers.length > 0 && (
          <div
            className="absolute flex items-end gap-0.5"
            style={{ right: -6, bottom: 6, zIndex: 4 }}
          >
            {shownHelpers.map((s) => (
              <div key={s.id} style={{ width: PX * 0.66, height: PX * 0.66 }}>
                <div style={{ transform: "scale(0.66)", transformOrigin: "bottom left" }}>
                  <Person seed={seedFrom(s.id)} status={s.status} scale={2} />
                </div>
              </div>
            ))}
            {extraHelpers > 0 && (
              <span className="mb-0.5 rounded bg-black/55 px-1 text-[9px] font-mono text-white">
                +{extraHelpers}
              </span>
            )}
          </div>
        )}
      </div>

      {/* nameplate */}
      <div className="w-[104px] text-center">
        <div className="truncate text-[11px] font-semibold" style={{ color: "var(--of-ink-2)" }}>
          {occupant.name}
        </div>
        {occupant.project && (
          <div className="truncate text-[9px]" style={{ color: "var(--of-ink-4)" }}>
            {occupant.project}
          </div>
        )}
      </div>
    </button>
  );
}, deskPropsEqual);
