/**
 * @file Furniture.tsx
 * @description Static decoration for the office floorplan — the lounge/break
 * room, the meeting area, the storage wall, wall-mounted decor, the window
 * row, and a vacant (unoccupied) desk. None of these depend on `model`; every
 * component here takes zero (or stable, primitive) props so React.memo bails
 * out completely on every OfficeRoom re-render (a fresh `model` object arrives
 * on every poll tick / WS event) — the furniture layer renders once and is
 * never re-painted for a data tick. See DESIGN-OFFICE.md §13 ("furnish the
 * floorplan with zones") for the brief this implements.
 */

import { memo } from "react";
import { Coffee, Users, Archive } from "lucide-react";
import { Sprite } from "./Sprite";
// Desk stage geometry is shared from sprites.ts so a vacant desk lines up
// pixel-for-pixel with an occupied one (Desk.tsx) inside the same CSS grid.
import { DESK_STAGE_W as STAGE_W, DESK_STAGE_H as STAGE_H, DESK_TOP_W as DESK_W } from "./sprites";

/** One row of wall windows, framed above the scoreboard (never behind it —
 *  see DESIGN-OFFICE.md §13 bug #5). */
export const WindowRow = memo(function WindowRow() {
  return (
    <div className="flex items-center justify-around px-2" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <Sprite key={i} name={i % 2 === 0 ? "windowGlass" : "windowPane"} scale={3} />
      ))}
    </div>
  );
});

/** Wall clock + framed art hung either side of the scoreboard. */
export const WallDecor = memo(function WallDecor({ side }: { side: "left" | "right" }) {
  return (
    <div className="hidden shrink-0 items-end gap-3 md:flex" aria-hidden="true">
      {side === "left" ? (
        <>
          <Sprite name="clock" scale={2} />
          <Sprite name="wallArtLandscape" scale={2} />
        </>
      ) : (
        <>
          <Sprite name="wallArtPortrait" scale={2} />
          <Sprite name="wallArtLandscape" scale={2} flip />
        </>
      )}
    </div>
  );
});

/** Break room corner: sofa, rug, water cooler, fridge, a potted plant. This is
 *  the anchor for the "break room" label (previously a floating chip in dead
 *  floor space — see §13 bug #5). */
export const LoungeZone = memo(function LoungeZone() {
  return (
    <div className="of-zone-panel" style={{ width: 292 }}>
      <div className="of-zone-label">
        <Coffee className="h-3 w-3" aria-hidden="true" /> Break room
      </div>
      <div className="relative flex items-end justify-center gap-3 pt-2" style={{ minHeight: 148 }}>
        <Sprite
          name="rugTan"
          scale={3}
          className="pointer-events-none absolute opacity-90"
          style={{ left: "50%", bottom: 4, transform: "translateX(-50%)", zIndex: 0 }}
        />
        <Sprite name="plant2" scale={2} className="of-sway relative" style={{ zIndex: 1 }} />
        <Sprite name="sofaGray" scale={3} className="relative" style={{ zIndex: 1 }} />
        <div className="relative flex flex-col items-center gap-2" style={{ zIndex: 1 }}>
          <Sprite name="watercooler" scale={3} />
          <Sprite name="fridge" scale={3} />
        </div>
      </div>
    </div>
  );
});

/** Meeting area: a whiteboard on the wall behind a conference table (two
 *  tables pushed together) with chairs on all four sides. */
export const MeetingZone = memo(function MeetingZone() {
  return (
    <div className="of-zone-panel" style={{ width: 280 }}>
      <div className="of-zone-label">
        <Users className="h-3 w-3" aria-hidden="true" /> Meeting
      </div>
      <div className="flex flex-col items-center gap-1 pt-2">
        <Sprite name="whiteboard" scale={3} />
        <div className="flex items-center" style={{ marginTop: 10 }}>
          <Sprite name="chairWood" scale={3} />
          <div className="relative" style={{ width: DESK_W }}>
            <Sprite
              name="chair"
              scale={2}
              className="absolute left-1/2"
              style={{ top: -22, transform: "translateX(-50%)" }}
            />
            <div className="flex">
              <Sprite name="table" scale={3} />
              <Sprite name="table" scale={3} />
            </div>
            <Sprite
              name="chair"
              scale={2}
              className="absolute left-1/2"
              style={{ bottom: -22, transform: "translateX(-50%)" }}
            />
          </div>
          <Sprite name="chairWood2" scale={3} />
        </div>
      </div>
    </div>
  );
});

/** Storage wall: wardrobe, metal filing cabinet, a stack of crates. */
export const StorageZone = memo(function StorageZone() {
  return (
    <div className="of-zone-panel" style={{ width: 252 }}>
      <div className="of-zone-label">
        <Archive className="h-3 w-3" aria-hidden="true" /> Storage
      </div>
      <div className="flex items-end justify-center gap-3 pt-2" style={{ minHeight: 148 }}>
        <Sprite name="wardrobe" scale={3} />
        <Sprite name="cabinetMetal" scale={3} />
        <Sprite name="cratesStack" scale={2} />
      </div>
    </div>
  );
});

/** Corner greenery + bins scattered where a zone panel doesn't already fill
 *  the floor — cheap variety, no data dependency. Top-right (not top-left):
 *  the workstation zone's label sits flush left, so a top-left plant would
 *  collide with its icon/text. */
export const CornerPlantTopRight = memo(function CornerPlantTopRight() {
  return (
    <Sprite
      name="plant"
      scale={2}
      className="of-sway pointer-events-none absolute right-2 top-0"
      style={{ zIndex: 0 }}
    />
  );
});

export const CornerPlantRight = memo(function CornerPlantRight() {
  return (
    <Sprite
      name="plant3"
      scale={2}
      className="of-sway pointer-events-none absolute bottom-2 right-2"
      style={{ zIndex: 0 }}
    />
  );
});

export const CornerBin = memo(function CornerBin() {
  return (
    <Sprite
      name="binOrange"
      scale={2}
      className="pointer-events-none absolute bottom-2 left-2"
      style={{ zIndex: 0 }}
    />
  );
});

/** An unoccupied workstation: a dimmed desk + chair, no person, no nameplate.
 *  Purely visual padding of the workstation grid so it never looks staffed at
 *  1/8th capacity — see DESIGN-OFFICE.md §13. Sized to match Desk.tsx exactly
 *  (an invisible nameplate placeholder keeps grid rows the same height as a
 *  row of real, occupied desks). */
export const VacantDesk = memo(function VacantDesk() {
  return (
    <div className="of-desk-vacant flex flex-col items-center gap-2" aria-hidden="true">
      <div className="relative" style={{ width: STAGE_W, height: STAGE_H }}>
        <span className="pointer-events-none absolute inset-x-2 bottom-1 h-3 rounded-full bg-black/10 blur-[2px]" />
        <Sprite
          name="chairWood"
          scale={2}
          className="absolute"
          style={{ left: (STAGE_W - 32) / 2, top: 26 }}
        />
        <Sprite
          name="desk"
          scale={3}
          className="absolute"
          style={{ left: (STAGE_W - DESK_W) / 2, bottom: 4 }}
        />
      </div>
      <div className="w-[104px] text-center" style={{ visibility: "hidden" }}>
        <div className="truncate text-[11px] font-semibold">vacant</div>
      </div>
    </div>
  );
});
