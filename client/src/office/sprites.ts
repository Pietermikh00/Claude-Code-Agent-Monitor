/**
 * @file sprites.ts
 * @description Single source of truth for the office sprite atlas — file URLs,
 * sheet dimensions, tile size, and the exact frame coordinates measured in
 * client/public/assets/office/MANIFEST.md. All art is Kenney CC0 (no
 * attribution required; credited anyway in the About/credits spot).
 *
 * Everything is authored at 16×16 and upscaled by an integer SCALE with
 * nearest-neighbour (`.pixelated`, see office.css) so pixels stay crisp.
 */

import type { CSSProperties } from "react";

export const TILE = 16;
/** Integer upscale factor. 16 → 48px tiles: chunky and readable. */
export const SCALE = 3;
export const PX = TILE * SCALE; // 48

// ── Workstation stage geometry — the SINGLE source of truth shared by Desk.tsx
// (an occupied desk) and Furniture.tsx (a vacant desk), so the two always line
// up pixel-for-pixel in the same CSS grid. Change here, both follow.
export const DESK_STAGE_W = PX * 2; // 96
export const DESK_STAGE_H = PX * 2; // 96
export const DESK_PERSON = PX; // 48 (character footprint)
export const DESK_TOP_W = PX * 2; // 96 (desk sprite footprint)
export const DESK_TOP_H = PX; // 48

const BASE = "/assets/office/sprites";

export const SHEETS = {
  interior: { url: `${BASE}/tileset-interior.png`, w: 432, h: 288 },
  city: { url: `${BASE}/tileset-modern-city.png`, w: 592, h: 448 },
  characters: { url: `${BASE}/characters.png`, w: 64, h: 288 },
} as const;

export type SheetName = keyof typeof SHEETS;

/** Standalone one-object sprites (already cropped). Dimensions + provenance are
 *  measured in MANIFEST.md ("Furniture & decor catalog") — do not eyeball new
 *  entries, copy them from there. */
export const OBJECTS = {
  // ── pre-existing (workstation) ──────────────────────────────────────────
  desk: { url: `${BASE}/desk.png`, w: 32, h: 16 },
  chair: { url: `${BASE}/chair.png`, w: 16, h: 16 },
  computer: { url: `${BASE}/computer.png`, w: 16, h: 32 },
  plant: { url: `${BASE}/plant.png`, w: 16, h: 32 },
  floor: { url: `${BASE}/floor-wood.png`, w: 16, h: 16 },

  // ── §13 expansion: seating ───────────────────────────────────────────────
  chairWood: { url: `${BASE}/chair-wood.png`, w: 16, h: 16 },
  chairWood2: { url: `${BASE}/chair-wood-2.png`, w: 16, h: 16 },
  armchairGreen: { url: `${BASE}/armchair-green.png`, w: 16, h: 16 },
  sofaGray: { url: `${BASE}/sofa-gray.png`, w: 50, h: 16 },
  couchGreen: { url: `${BASE}/couch-green.png`, w: 48, h: 16 },
  benchWood: { url: `${BASE}/bench-wood.png`, w: 50, h: 16 },

  // ── tables & desks ────────────────────────────────────────────────────
  deskDrawers: { url: `${BASE}/desk-drawers.png`, w: 32, h: 16 },
  table: { url: `${BASE}/table.png`, w: 16, h: 16 },
  table2: { url: `${BASE}/table-2.png`, w: 16, h: 16 },

  // ── storage ───────────────────────────────────────────────────────────
  wardrobe: { url: `${BASE}/wardrobe.png`, w: 16, h: 33 },
  cabinetMetal: { url: `${BASE}/cabinet-metal.png`, w: 16, h: 16 },
  cratesStack: { url: `${BASE}/crates-stack.png`, w: 32, h: 48 },

  // ── break-room appliances ───────────────────────────────────────────────
  fridge: { url: `${BASE}/fridge.png`, w: 16, h: 16 },
  microwave: { url: `${BASE}/microwave.png`, w: 16, h: 16 },
  watercooler: { url: `${BASE}/watercooler.png`, w: 16, h: 16 },

  // ── decor & wall-mounted ─────────────────────────────────────────────────
  whiteboard: { url: `${BASE}/whiteboard.png`, w: 32, h: 16 },
  wallArtPortrait: { url: `${BASE}/wall-art-portrait.png`, w: 16, h: 16 },
  wallArtLandscape: { url: `${BASE}/wall-art-landscape.png`, w: 16, h: 16 },
  clock: { url: `${BASE}/clock.png`, w: 16, h: 16 },

  // ── plants (variety) ─────────────────────────────────────────────────────
  plant2: { url: `${BASE}/plant-2.png`, w: 16, h: 32 },
  plant3: { url: `${BASE}/plant-3.png`, w: 16, h: 32 },

  // ── rugs (3-wide, break the floor plane) ─────────────────────────────────
  rugTan: { url: `${BASE}/rug-tan.png`, w: 50, h: 16 },
  rugGray: { url: `${BASE}/rug-gray.png`, w: 50, h: 16 },
  rugBeige: { url: `${BASE}/rug-beige.png`, w: 50, h: 16 },

  // ── seamless base floor (lower-contrast than floor-wood) ─────────────────
  floorTan: { url: `${BASE}/floor-tan.png`, w: 16, h: 16 },

  // ── walls / windows / doors ───────────────────────────────────────────
  windowGlass: { url: `${BASE}/window-glass.png`, w: 16, h: 16 },
  windowPane: { url: `${BASE}/window-pane.png`, w: 16, h: 16 },
  doorWood: { url: `${BASE}/door-wood.png`, w: 16, h: 32 },

  // ── bins ──────────────────────────────────────────────────────────────
  binOrange: { url: `${BASE}/bin-orange.png`, w: 16, h: 16 },
  trashBin: { url: `${BASE}/trash-bin.png`, w: 16, h: 16 },
} as const;

export type ObjectName = keyof typeof OBJECTS;

/** The 6 people in characters.png. Each is a 4-col (L/FRONT/BACK/R) × 3-row
 *  (walk frames) block; the middle row is the idle frame. `blockRow0` is the
 *  top row of that character's 3-row block. Front column = local col 1. */
export const CHARACTER_COUNT = 6;
export const CHARACTER_FRONT_COL = 1; // L=0, FRONT=1, BACK=2, R=3
export function characterBlockRow0(index: number): number {
  return (((index % CHARACTER_COUNT) + CHARACTER_COUNT) % CHARACTER_COUNT) * 3;
}

/**
 * Inline style that shows one 16×16 frame of a sheet, upscaled by SCALE, with a
 * nearest-neighbour background. Pair with the `.pixelated` class.
 */
export function sheetFrameStyle(
  sheet: SheetName,
  col: number,
  row: number,
  scale = SCALE
): CSSProperties {
  const s = SHEETS[sheet];
  return {
    width: TILE * scale,
    height: TILE * scale,
    backgroundImage: `url(${s.url})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: `${s.w * scale}px ${s.h * scale}px`,
    backgroundPosition: `-${col * TILE * scale}px -${row * TILE * scale}px`,
  };
}

/** Inline style rendering a whole one-object sprite upscaled by SCALE. */
export function objectStyle(name: ObjectName, scale = SCALE): CSSProperties {
  const o = OBJECTS[name];
  return {
    width: o.w * scale,
    height: o.h * scale,
    backgroundImage: `url(${o.url})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: `${o.w * scale}px ${o.h * scale}px`,
    backgroundPosition: "0 0",
  };
}

/** URL of a one-object sprite (for use as a repeating floor, etc.). */
export function objectUrl(name: ObjectName): string {
  return OBJECTS[name].url;
}

/**
 * Character sprite geometry for a given person index and pose.
 * Returns the front-facing frame styles plus the CSS custom props that drive
 * the "typing" walk-cycle keyframes (see office.css `.person--working`).
 */
export function characterStyle(index: number, scale = SCALE): CSSProperties {
  const row0 = characterBlockRow0(index);
  const idleRow = row0 + 1;
  const col = CHARACTER_FRONT_COL;
  const s = SHEETS.characters;
  const yFrom = -(row0 * TILE * scale);
  const yTo = -((row0 + 3) * TILE * scale); // steps(3) never reaches this row
  return {
    width: TILE * scale,
    height: TILE * scale,
    backgroundImage: `url(${s.url})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: `${s.w * scale}px ${s.h * scale}px`,
    // Static default = the idle (middle) frame; .person--working overrides
    // background-position-y via the keyframe using the vars below.
    backgroundPositionX: `-${col * TILE * scale}px`,
    backgroundPositionY: `-${idleRow * TILE * scale}px`,
    // Custom props consumed by the walk-cycle keyframe.
    ["--walk-from" as string]: `${yFrom}px`,
    ["--walk-to" as string]: `${yTo}px`,
  };
}
