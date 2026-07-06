/**
 * @file OfficeRoom.tsx
 * @description The room stage — a furnished top-down office floorplan. A wall
 * band (windows + the scoreboard + wall decor) frames a tall floor made of
 * four zones: workstations (occupied desks = live sessions, padded out with
 * dimmed vacant desks so the grid never looks understaffed), a break room,
 * a meeting area, and a storage wall — plus rugs/plants/bins dressing the
 * plane throughout. See DESIGN-OFFICE.md §13 for the brief this implements.
 */

import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid } from "lucide-react";
import { Desk } from "./Desk";
import { Scoreboard } from "./Scoreboard";
import { Sprite } from "./Sprite";
import {
  WindowRow,
  WallDecor,
  LoungeZone,
  MeetingZone,
  StorageZone,
  CornerPlantTopRight,
  CornerPlantRight,
  CornerBin,
  VacantDesk,
} from "./Furniture";
import { objectUrl, PX } from "./sprites";
import type { RoomModel } from "./roomModel";

export type TimeOfDay = "day" | "golden" | "night";

interface OfficeRoomProps {
  model: RoomModel;
  timeOfDay: TimeOfDay;
  onOpen: (sessionId: string) => void;
  loading?: boolean;
}

/** Minimum number of workstation slots shown at all times. Below this, vacant
 *  (unoccupied) desks pad the grid out — pure decoration keyed off
 *  `occupants.length`, never touching roomModel/useOfficeRoom. This is what
 *  keeps 1-2 active sessions (the common real case) from reading as a mostly
 *  empty room — see DESIGN-OFFICE.md §13 bug #1. */
const MIN_WORKSTATIONS = 8;

export const OfficeRoom = memo(function OfficeRoom({
  model,
  timeOfDay,
  onOpen,
  loading = false,
}: OfficeRoomProps) {
  const navigate = useNavigate();
  const { occupants, overflow, scoreboard } = model;
  const vacantCount = Math.max(0, MIN_WORKSTATIONS - occupants.length);

  return (
    <div className="of-room of-pixelated relative overflow-hidden">
      {/* ── Wall band: windows (their own row — never behind the board), then
          the scoreboard flanked by wall art/clock ───────────────────────── */}
      <div className="of-wall relative flex flex-col gap-3 px-4 pb-4 pt-3">
        <WindowRow />
        <div className="flex items-end justify-center gap-4">
          <WallDecor side="left" />
          <div className="w-full max-w-3xl">
            <Scoreboard data={scoreboard} />
          </div>
          <WallDecor side="right" />
        </div>
      </div>

      {/* ── Floor: workstations + break room + meeting + storage ────────── */}
      <div
        className="of-floor relative"
        style={{
          backgroundImage: `url(${objectUrl("floorTan")})`,
          backgroundRepeat: "repeat",
          backgroundSize: `${PX}px ${PX}px`,
          minHeight: 660,
        }}
      >
        <CornerPlantTopRight />
        <CornerPlantRight />
        <CornerBin />

        {/* Workstations */}
        <section className="relative z-[2] px-6 pb-2 pt-8 sm:px-8">
          <h3 className="of-zone-label">
            <LayoutGrid className="h-3 w-3" aria-hidden="true" /> Workstations
          </h3>
          <div>
            {/* Status line sits in normal flow ABOVE the rug bar (not
                overlaid on it — an absolute rug bar here used to strike
                through this text at the empty/loading state). */}
            {loading ? (
              <p className="mb-2 text-xs font-medium" style={{ color: "var(--of-ink-4)" }}>
                Opening the office…
              </p>
            ) : occupants.length === 0 ? (
              <p className="mb-2 text-xs font-medium" style={{ color: "var(--of-ink-4)" }}>
                Nobody&apos;s clocked in — the desks are ready when a session starts.
              </p>
            ) : null}
            <div className="of-rug-bar" aria-hidden="true" />
            <div
              className="grid justify-items-center gap-x-6 gap-y-10 pb-2 pt-4"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))" }}
            >
              {occupants.map((o) => (
                <Desk key={o.id} occupant={o} onOpen={onOpen} />
              ))}
              {Array.from({ length: vacantCount }).map((_, i) => (
                <VacantDesk key={`vacant-${i}`} />
              ))}
            </div>
          </div>
        </section>

        {/* Break room / meeting / storage */}
        <div className="relative z-[2] flex flex-wrap justify-center gap-6 px-6 pb-8 pt-4 sm:px-8">
          <LoungeZone />
          <MeetingZone />
          <StorageZone />
        </div>

        {overflow > 0 && (
          <div className="relative z-[2] flex justify-center pb-6">
            <button
              type="button"
              onClick={() => navigate("/kanban")}
              className="of-tile inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: "var(--of-border-wood-soft)",
                backgroundColor: "rgba(239, 230, 214, 0.9)",
                color: "var(--of-ink-2)",
                boxShadow: "var(--of-shadow-soft)",
              }}
            >
              <Sprite name="doorWood" scale={1} />+{overflow} more in the annex →
            </button>
          </div>
        )}
      </div>

      {/* ── Day/night ambient tint ───────────────────────────────────────── */}
      <div className={`of-daynight of-daynight--${timeOfDay}`} aria-hidden="true" />
    </div>
  );
});
