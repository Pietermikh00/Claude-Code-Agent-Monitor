# DESIGN-OFFICE.md — "The Office" pixel-art home view

> This governs the **home / overview** experience only. It supersedes the
> Terminal/Phosphor look **for the home screen and app shell chrome**; the
> functional inner pages (Sessions, SessionDetail, Kanban, Workflows,
> Analytics, ActivityFeed, Run, CcConfig, Settings) keep their existing
> information design and are only _reskinned to harmonize_, never rebuilt.
>
> Read `client/public/assets/office/MANIFEST.md` for the exact sprite files,
> tile sizes, and frame coordinates you must render against.

---

## 1. The idea (one sentence)

The dashboard's home is a **cozy top-down pixel-art office, seen from above**,
where **every active Claude Code session is a little person working at a desk**,
a **scoreboard on the wall** shows the fleet's headline numbers, a **bulletin
board** streams recent activity, and the house cat wanders through — all framed
inside a **clean, Apple-like desktop window**. Click a desk to open that
session. It is the same live data as the old Monitor tab, re-projected as a
place instead of a list.

## 2. Aesthetic lineage — "macOS window × Stardew-cozy office"

Two real, nameable references, fused deliberately:

- **The frame is Apple.** A calm desktop-app window: a soft titlebar with the
  three traffic-light dots (decorative), generous rounded corners, one hairline
  border, a soft ambient shadow, translucent "material" panels for the
  scoreboard and toolbar, SF-like UI type (we already ship IBM Plex Sans — keep
  it for chrome), restrained spacing. Nothing skeuomorphic-loud; it should feel
  like a first-party macOS app that happens to contain a game.
- **The world is cozy pixel.** Inside the window's content area lives the room:
  warm wood floors, a rug, plants, a coffee machine, big windows, desks with
  glowing monitors, and cute wholesome pixel people. Lineage = classic top-down
  RPG interiors (Stardew Valley / Kenney roguelike-city warmth), **not**
  pink-kawaii, not neon. Friendly, warm, a little handmade.

**Cuteness rule:** cute via _warmth, roundness, small idle animations, and
personality_ — **never** via pink pastel overload. Palette leans warm neutrals
(wood, cream, sage, sky) with the brand amber as the one "hot" accent.

## 3. Palette

Keep the existing brand **amber `#e99b25`** as the single accent — it maps
perfectly to "**working = warm lamp/monitor glow**". Everything else is a cozy
room:

| Role                     | Token intent                             | Hex (starting point)              |
| ------------------------ | ---------------------------------------- | --------------------------------- |
| Window chrome / material | translucent warm white over blur         | `#faf7f2` @ ~72%                  |
| Room floor (wood)        | warm oak                                 | `#c9a06a` / plank lines `#b98b52` |
| Rug / carpet             | muted sage or terracotta                 | `#8fa87e` / `#c47b5a`             |
| Wall                     | soft cream plaster                       | `#efe6d6`                         |
| Desk wood                | walnut                                   | `#7a5230`                         |
| Accent — **working**     | brand amber (glow)                       | `#e99b25`                         |
| **waiting**              | soft honey/amber-2 (calmer than working) | `#f2c66a`                         |
| **completed**            | sage green                               | `#6ea86a`                         |
| **error**                | warm clay red (not fire-engine)          | `#d1584f`                         |
| Ink / text on chrome     | warm charcoal                            | `#2c2722`                         |
| Night tint (see §7)      | deep indigo overlay                      | `#1c2233` @ low alpha             |

Status colors **must** stay legible on the wood floor and reuse the meaning
already in `STATUS_CONFIG` (working=accent, waiting=warn, completed=success,
error=danger). Do not introduce a 5th status color.

## 4. Data contract — render THIS, never call the API directly

All room data comes from the hook I already wrote and tested:

```ts
import { useOfficeRoom } from "../office/useOfficeRoom";
const { model, bulletin, connected, loading, error, reload } = useOfficeRoom();
// model: { occupants: RoomOccupant[]; overflow: number; scoreboard: Scoreboard }
```

Types live in `client/src/office/roomModel.ts` (`RoomOccupant`, `RoomSubagent`,
`Scoreboard`). **Do not** add `fetch`/`api.*` calls in the room components — the
hook is the single source of truth and already handles polling, the shared
`eventBus` WebSocket path, debouncing, and the `session_deleted` /
`data_cleared` broadcasts. If you need a datum that isn't on `RoomOccupant`, add
it to `roomModel.ts` (and its test), not to a component.

### Data → world mapping (authoritative)

| Datum                                                   | World element                                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `model.occupants[]` (one per active session)            | one **person at a desk** with a monitor + nameplate                                   |
| `occupant.status`                                       | the person's **pose/animation** (table below)                                         |
| `occupant.name` / `occupant.project` / `occupant.model` | desk **nameplate** + hover tooltip                                                    |
| `occupant.currentTool`                                  | tiny prop/label on the desk ("Edit", "Bash"…)                                         |
| `occupant.task`                                         | tooltip line                                                                          |
| `occupant.subagents[]` / `activeSubagentCount`          | small **helper sprites** clustered by the desk; count badge                           |
| `occupant.cost`                                         | coin/receipt detail in the tooltip                                                    |
| `occupant.characterSeed`                                | **which** character sprite (deterministic — a session keeps its person)               |
| `model.overflow`                                        | a "**+N more**" sign / door to an "annex" (don't render >MAX_DESKS desks)             |
| `model.scoreboard`                                      | the **wall scoreboard** (6 numbers)                                                   |
| `bulletin[]`                                            | the **bulletin/notice board** ticker (recent events)                                  |
| `connected`                                             | a small "live" pip on the window titlebar (green when true)                           |
| empty `occupants`                                       | a **quiet, tidy empty room** (no one clocked in) + friendly line; Tabby still wanders |

### Pose / animation by status

| `status`    | Pose                                                         | Motion                                       |
| ----------- | ------------------------------------------------------------ | -------------------------------------------- |
| `working`   | seated, facing monitor, monitor **glows amber**              | gentle typing bob (2-frame), soft glow pulse |
| `waiting`   | seated but turned/looking up, **"?" or bubble** over head    | slow idle; bubble fades in/out               |
| `completed` | stands / small celebrate, **green ✓** pops                   | one-shot pop, then calm                      |
| `error`     | slight shake, **red "!"** over head, monitor tinted clay-red | short shake, then settle                     |

## 5. Layout

Inside the window content area, three bands compose over the room:

1. **Top strip (titlebar + toolbar):** window traffic lights, app name ("Agent
   Office"), the live pip, the **Monitor / Health** segmented toggle (preserved
   from Dashboard), and a Refresh button (calls `reload`). This replaces the old
   Dashboard header but keeps its controls.
2. **The room (hero):** the bird's-eye office. Desks laid out on a soft grid
   (wrap responsively). The **scoreboard** hangs on the back wall; the
   **bulletin board** on a side wall. Plants/rug/coffee-machine dress the space.
   Tabby the cat (existing component) roams the floor.
3. **No third band by default** — the room fills the space. On short viewports,
   the scoreboard may dock to a slim top shelf.

**Monitor vs Health:** the segmented toggle stays. `Monitor` = the room.
`Health` = the existing System Health panels (the six cards from `Dashboard.tsx`
`SystemHealthTab`) reskinned to sit on the cozy surface — keep every metric and
tooltip. You may lift `SystemHealthTab` into its own component; do not drop any
of its data.

## 6. Rendering approach (hard technical rules)

- **DOM sprite layers, not `<canvas>`/WebGL, not a game engine.** Reasons:
  desks must be real focusable/clickable elements (a11y + routing), it must
  render in jsdom for the snapshot tests without crashing, and it must stay
  light. Compose absolutely-positioned layers: floor → rug/decor → desks →
  people → FX (bubbles/glow) → HTML overlay (scoreboard, tooltips).
- **Pixel crispness:** every sprite uses `image-rendering: pixelated`. Slice
  spritesheets with `background-position` (integer steps) or use single-frame
  `<img>`; animate walk/typing with CSS `steps()` — never sub-pixel tween a
  pixel sprite.
- **Responsive scale:** scale the whole room with a single CSS transform / clamp
  so it never triggers horizontal page scroll (global rule: the body never
  scrolls sideways). Desks reflow on narrow widths.
- **Bounded work:** never render more than `MAX_DESKS` (24) people; the hook
  already caps and gives you `overflow`. Memoize per-occupant sprites by
  `id`+`status` so a scoreboard tick doesn't re-animate everyone.
- **Assets are local:** load only from `/assets/office/...` (bundled). No remote
  CDNs, no external hosts (the desktop app runs under a strict origin; remote
  fetches are blocked by design). Embed nothing you can't ship in `public/`.
- **`prefers-reduced-motion`:** when set, drop idle loops and one-shots to a
  static frame + instant state changes. Provide this — it's both a11y and a
  brutal-critic checklist item.

## 7. Day / night (ambient, optional-but-nice)

Tint the room by the local clock (`new Date().getHours()`): warm daylight
through the windows ~7–18, golden hour ~18–20, cozy lamp-lit night otherwise
(indigo overlay + lit desk lamps). Purely cosmetic; must not depend on any
server time and must not cause layout shift.

## 8. Sound

None. Silent by default. Do not add audio.

## 9. Shell reskin (in scope, keep it light)

- **Window frame:** wrap the app (in `Layout.tsx`) so the whole dashboard reads
  as one macOS-style window: titlebar feel, rounded content, soft shadow. Keep
  the existing collapsible `Sidebar` and its **exact** nav routes/labels; restyle
  it as a tidy macOS source-list (icons + labels, warm neutrals, amber active
  state). Do not remove `UpdateNotifier` or `Tabby`.
- **SplashScreen:** re-theme the boot splash as a tiny "opening the office"
  pixel moment (lights turn on / cat stretches). Keep its timing/dismiss logic.
- **Inner pages:** only swap tokens/incidental classes so they don't clash with
  the warmer chrome. **No structural page rewrites.** Their tests must still pass
  with only deliberate snapshot regen.

## 10. Non-negotiable preservation constraints (a regression here = failure)

1. **Every route in `App.tsx` still resolves and works.** The room becomes the
   index (`/`) home; nothing else is removed. If you replace `Dashboard` at `/`,
   keep the Monitor/Health toggle and the Health content reachable.
2. **All existing client tests pass** (`cd client && npm test`) except the 3
   known pre-existing locale-snapshot failures. Screen snapshots WILL change —
   review the diff, then regenerate deliberately with `npx vitest run -u`. Never
   blind-update to force green.
3. **Reuse `useOfficeRoom`** for all room data. No new API calls in components.
4. **Do not weaken security:** leave `MarkdownContent.isSafeHref`, the
   `sameOriginGuard`, the WS Origin check, and the SSRF guard exactly as they
   are. This is a cosmetic feature; it touches no server route.
5. **Keep `Tabby`, `UpdateNotifier`, notifications, i18n** working. New
   user-facing strings should go through the existing i18n setup where practical
   (or at least be centralized), not hardcoded ad hoc everywhere.
6. **Assets:** only use files documented in `assets/office/MANIFEST.md`. Honour
   their licenses — if any asset is CC-BY/OGA-BY (not CC0), add the required
   attribution to a visible **Credits** spot (e.g. an "ⓘ" in the window
   titlebar or the About/Settings area) and to `MANIFEST.md`. CC0 needs no
   attribution but list it anyway.
7. **Verify with your eyes and hands:** run the app, screenshot the room in
   working / waiting / empty states, read the screenshots back, and prove the
   wiring by mutating data (e.g. start a session or seed one) and watching a new
   person appear + the scoreboard tick. The room is worthless if it doesn't move
   with the data.

## 11. Suggested file layout (adjust as needed)

```
client/src/office/
  roomModel.ts        (done — pure derivation + types)
  useOfficeRoom.ts    (done — the data hook)
  Office.tsx          (new — the home page; replaces Dashboard at "/")
  OfficeRoom.tsx      (new — the room stage: floor/decor/desk grid)
  Desk.tsx            (new — one occupant: desk + person + FX + click→/sessions/:id)
  Person.tsx          (new — character sprite + pose animation from status)
  Scoreboard.tsx      (new — the 6 wall numbers from model.scoreboard)
  BulletinBoard.tsx   (new — recent events ticker from `bulletin`)
  SystemHealth.tsx    (new — lifted from Dashboard.tsx SystemHealthTab, verbatim data)
  sprites.ts          (new — sprite atlas coords from MANIFEST.md, one place)
  office.css          (new — pixel-rendering + keyframes; or Tailwind where clean)
```

Keep `Dashboard.tsx` around until `Office.tsx` fully replaces it (then either
delete it or leave it unrouted — your call, but the Health data must survive).

## 12. Token implementation (polish pass, 2026-07-03)

**Decision: EXTEND, scoped — not a rewrite of `DESIGN.md`.** The root
`DESIGN.md` (Terminal/Phosphor) still governs every inner page and its
Tailwind token source (`tailwind.config.js` radius/shadow stay flat/none
globally — untouched). This section's tokens apply **only** to the two
scopes §2/§9 name: the office room and the app shell chrome. They live in
their own files precisely so they never leak into Sessions/Kanban/etc:

- `client/src/office/office.css` — `:root` custom properties (`--of-*`) for
  the room palette (floor/wall/desk/status/ink/paper), office-only geometry
  (`--of-radius-room/panel/chip`, `--of-shadow-room/panel/soft`), plus the
  keyframes. Components reference these via `var(--of-*)`; no component
  hardcodes a hex/px value directly (grep `--of-` for the full set).
- `client/src/components/shell.css` — `:root` custom properties (`--shl-*`)
  for the window chrome (titlebar height, traffic-light hues — reusing the
  same working/waiting/completed/error tokens, radius, shadow, hairline,
  translucent material). Imported by `Layout.tsx`/`Sidebar.tsx` only.

Both files are additive: they don't touch `tailwind.config.js` or
`index.css`'s `@layer components`, so every non-office page keeps rendering
through the original flat-3px/no-shadow Terminal tokens untouched.

**Sidebar/titlebar are dark, not literal cream/wood.** §9 says "warm
neutrals" — read against the existing ink scale (`surface-0…5`, already a
warm hue-38 near-black, not slate/blue-black), the sidebar and titlebar stay
dark to avoid a jarring light strip against the terminal-styled inner pages
sitting right next to them. "Cozy" is delivered via rounder geometry, the
traffic lights, the connection pip, and amber active states — not a literal
palette swap. The room itself (inside the Office page) is the one place that
goes fully warm/cream/wood, per §3.

**Scroll model preserved.** The titlebar is a slim, full-width fixed strip
above the existing fixed sidebar/normal-flow main; `<main>` keeps the
document as its scroll container (unchanged) rather than becoming its own
`overflow` box, because several inner pages (Run, CcConfig, Settings,
Workflows) read `window`-level scroll position for sticky/scroll-spy
behavior — moving the scroll container would be an application-logic-risking
change this pass explicitly avoids. The "floating window" reads as a
titlebar + rounded, shadowed content panes rather than a literal margined
window-on-desktop, for that reason.

**Never do (this pass), on top of the universal bans:**

1. Never let `--of-*`/`--shl-*` tokens leak into `tailwind.config.js` or
   `index.css` — inner pages must keep rendering pixel-identical outside the
   Office route and the shell chrome.
2. Never reintroduce `backdrop-blur`/glassmorphism or a background gradient
   in the room or shell (both existed pre-polish and were removed — see
   Scoreboard's old `backdrop-blur-sm` and the wall's old
   `bg-gradient-to-b`); translucency is alpha-only, never blur.
3. Never put emoji in office chrome (the old desk tooltip's 📁/⚙/🔧 glyphs
   were replaced with `lucide-react` icons + text labels) — Part I's ban
   applies here same as everywhere else.

---

## §13 — Expansion pass: "furnish the office" (2026-07-04, round 2)

The v1.4.0 room shipped as **a desk grid on a big empty wood floor**. That reads
as unfinished/scuffed, especially with only 1–2 active sessions (the common
case). This pass turns it into a **furnished top-down office floorplan** that
looks lived-in at any occupancy. You have a generous asset budget — read the
newly expanded **`client/public/assets/office/MANIFEST.md` → "Furniture & decor
catalog"** and use as much as makes the room feel real. Load only from
`/assets/office/...` (self-contained, no remote hosts).

### Bugs to fix (verify each is gone with a screenshot)
1. **Barren floor** — the dominant issue. Empty wood dominates. Fill the room
   with furniture zones (below) so it's never mostly-empty, even at 1 desk.
2. **Floor grid seams** — the repeating wood tile shows harsh gridlines. Fix by
   some combination of: a seamless/lower-contrast floor tile, zone **rugs** that
   break up the plane, and/or a subtle vignette. The floor should read as a
   surface, not graph paper.
3. **Tabby overlaps the notice board** — the wandering cat renders over the
   bulletin panel's text. Constrain Tabby's roam area to the room floor, and/or
   put it below the panels in z-order. It must never cover UI text.
4. **Cramped desks** — desks/people nearly touch the row below; nameplates
   crowd. Give workstations more breathing room and clearer rows/pods.
5. **Weak room read** — thin wall, windows hidden behind the scoreboard,
   letterbox proportions, floating annex button + "break room" label in dead
   space. Give the room real walls, better height, and anchor the loose labels.
6. **Flat CSS monitors** — the desk "monitor" is a plain CSS rect. Prefer a
   small pixel sprite (there's a screen/computer sprite) or at least make it read
   as an object, so it doesn't clash with the sprite art. Keep the status glow.

### The floorplan — zones (dress the whole space)
Compose a real office seen from above. Suggested zones (adapt for good layout):
- **Workstations** (the live data): occupied desks = sessions. Arrange in tidy
  pods/rows with space. **Optional but encouraged — vacant desks:** render a
  fixed workstation capacity so the area looks staffed; empty slots show a dimmed
  empty desk + chair (no nameplate, no person). This is purely visual padding of
  the grid — do NOT change `roomModel`/`useOfficeRoom` data; occupant desks come
  from `model.occupants`, vacant ones are decoration.
- **Lounge / break room** corner: sofa + coffee table + coffee machine + water
  cooler + a rug + a plant. (Anchor the existing "break room" label here.)
- **Meeting area**: a conference table with chairs + a whiteboard on the wall.
- **Library / storage**: bookshelves + filing cabinets along a wall.
- **Decor throughout**: rugs to define zones, potted plants (variety), a wall
  clock, wall art, floor/desk lamps, maybe a rug under the workstations.
- **Walls**: frame the room (top + sides) with wall + windows so it reads as an
  interior, not a floating slab. Day/night light should fall through the windows.

### Proportions, scale, depth
- Make the room **taller / less letterbox**; let it fill the available height so
  furniture has room. It may grow beyond a short band — that's fine.
- Keep pixels crisp (integer scale, `image-rendering: pixelated`). You may bump
  the tile scale for cuteness if the layout still fits without horizontal page
  scroll (global rule: body never scrolls sideways).
- Add gentle depth: soft contact shadows under furniture/people (a top-down-game
  convention, already used on desks), a subtle wall-to-floor transition.

### Hard constraints (unchanged from the rest of this doc)
- **Do not touch the data contract**: `roomModel.ts` / `useOfficeRoom.ts` types
  and the API/WebSocket wiring stay as-is. Vacant desks + furniture are pure
  decoration driven by nothing but `model.occupants.length`.
- Keep every route working, the Health tab verbatim, Tabby + UpdateNotifier
  mounted, `prefers-reduced-motion` honored, and the DEV `?office_demo=1` fixture
  working (it's your best full-room screenshot target).
- Keep `cd client && npm test` green (review + deliberately regen the Office
  snapshot; never blind-update) and `cd client && npm run build` green.
- No remote asset hosts; honor asset licenses (add attribution for any non-CC0).
- **Verify with screenshots**: full demo room (`?office_demo=1`), the real/sparse
  state (1–2 desks — this is the one that must NOT look empty now), empty room,
  and a narrow viewport. Read them back and iterate until the bugs above are gone.
