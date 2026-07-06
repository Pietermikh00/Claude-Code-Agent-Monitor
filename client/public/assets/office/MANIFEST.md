# Office Asset Manifest

2D pixel-art assets for a cozy top-down "office room" UI. All assets are **CC0 (public domain)** from **Kenney.nl** — no attribution required (crediting Kenney is appreciated but optional).

- Public URL base: `/assets/office/sprites/<name>`
- Tile grid: **16×16 px**, packed (no margin/spacing) unless noted.
- Coordinate conventions used below:
  - `(col,row)` = grid cell index (0-based).
  - `(x,y)` = top-left pixel of that cell = `(col*16, row*16)`.
  - Linear tile index within a sheet = `row * <columns> + col`.

---

## Source packs (all CC0)

| Pack                                                                               | Version | License | Source page                                    | Raw zip                                                |
| ---------------------------------------------------------------------------------- | ------- | ------- | ---------------------------------------------- | ------------------------------------------------------ |
| Kenney **RPG Urban Pack**                                                          | —       | CC0 1.0 | https://kenney.nl/assets/rpg-urban-pack        | `_raw/kenney_rpg-urban-pack.zip`                       |
| Kenney **Roguelike / Modern City**                                                 | —       | CC0 1.0 | https://kenney.nl/assets/roguelike-modern-city | `_raw/kenney_roguelike-modern-city.zip`                |
| Kenney **Roguelike / RPG Pack** (fetched 2026-07-04; crops used, sheet NOT copied) | —       | CC0 1.0 | https://kenney.nl/assets/roguelike-rpg-pack    | `Spritesheet/roguelikeSheet_transparent.png` (968×526) |
| Kenney **Roguelike Characters** (fetched, not used in sprites)                     | 2.0     | CC0 1.0 | https://kenney.nl/assets/roguelike-characters  | `_raw/kenney_roguelike-characters.zip`                 |
| Kenney **Tiny Town** (fetched, not used in sprites)                                | —       | CC0 1.0 | https://kenney.nl/assets/tiny-town             | `_raw/kenney_tiny-town.zip`                            |

License text: `../KENNEY-CC0-LICENSE.txt` (CC0 1.0 Universal — https://creativecommons.org/publicdomain/zero/1.0/). Free for personal, educational and commercial use; redistribution allowed.

**Attribution string (optional, recommended):** `Art by Kenney (kenney.nl), CC0 1.0`

---

## Files in `sprites/`

| File                      | Dimensions (W×H) | Tile size       | Grid (cols×rows) | Source pack                  | Depicts                                                                                    |
| ------------------------- | ---------------- | --------------- | ---------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `tileset-interior.png`    | 432×288          | 16×16           | 27×18            | RPG Urban Pack               | Main interior tileset: floors, walls, furniture, doors, windows, plants + **6 characters** |
| `tileset-modern-city.png` | 592×448          | 16×16           | 37×28            | Roguelike/Modern City        | Supplementary tileset: desks, glass windows, appliances, floors, plants, lamps, bins       |
| `characters.png`          | 64×288           | 16×16           | 4×18             | RPG Urban Pack (crop)        | Standalone people sheet — **6 characters**, 4 facing directions × 3 walk frames each       |
| `desk.png`                | 32×16            | (single object) | —                | Roguelike/Modern City (crop) | Wooden desk / table, top-down                                                              |
| `chair.png`               | 16×16            | (single object) | —                | Roguelike/Modern City (crop) | Round stool / seat, top-down (approximate — see gaps)                                      |
| `computer.png`            | 16×32            | (single object) | —                | Roguelike/Modern City (crop) | Teal screen machine (arcade/vending) — computer/monitor stand-in (see gaps)                |
| `plant.png`               | 16×48            | (single object) | —                | RPG Urban Pack (crop)        | Green leafy plant with planter box at base                                                 |
| `floor-wood.png`          | 16×16            | 16×16           | —                | Roguelike/Modern City (crop) | Warm tan/wood floor tile                                                                   |

Total `sprites/` footprint: ~48 KB.

---

## `tileset-interior.png` (RPG Urban Pack) — 27 cols × 18 rows, 16×16

Linear index = `row*27 + col`. Key frames (col,row → x,y):

### Floors

| What                        | (col,row) | (x,y)  | Notes                               |
| --------------------------- | --------- | ------ | ----------------------------------- |
| Green tiled floor / court   | (0,0)     | (0,0)  | solid green fill; cols 0–1 rows 0–1 |
| Gray stone / concrete floor | (5,0)     | (80,0) | cols 5–9 rows 0–1                   |
| Beige / tan room floor      | (0,2)     | (0,32) | cols 0–4 rows 2–3                   |

### Walls

| What                  | (col,row) | (x,y)    | Notes                               |
| --------------------- | --------- | -------- | ----------------------------------- |
| Red brick wall        | (12,1)    | (192,16) | red brick fill; cols 11–14 rows 0–2 |
| Orange/tan brick wall | (12,4)    | (192,64) | cols 11–14 rows 3–5                 |

### Furniture / props

| What                     | (col,row) | (x,y)     | Notes                                       |
| ------------------------ | --------- | --------- | ------------------------------------------- |
| Street lamp / floor lamp | (2,6)     | (32,96)   | tall lamp post; lamps at cols 0–7 rows 6–7  |
| Bench / seat (orange)    | (7,8)     | (112,128) | 2 tiles tall (rows 8–9)                     |
| Metal table / counter    | (0,10)    | (0,160)   | gray counter; cols 0–1 rows 10–11           |
| Crate / box              | (3,10)    | (48,160)  | wooden crate; produce crates at cols 4–7    |
| Door (white glass)       | (15,8)    | (240,128) | glass door with green band                  |
| Door (blue)              | (15,11)   | (240,176) | solid door; doors run col 15 rows 8–13      |
| Green tree / plant       | (16,8)    | (256,128) | 3 tiles tall (rows 8–10), planter at row 10 |
| Potted plant base        | (16,10)   | (256,160) | pot/planter tile only                       |
| Autumn (orange) tree     | (16,11)   | (256,176) | 3 tiles tall (rows 11–13)                   |

> Water/pool tiles: cols 15–19 rows 3–4. Cars (not office): cols 20–26 rows 12–17.

### Characters (embedded in this tileset, cols 23–26, all 18 rows)

Layout: **4 columns = facing directions**, **3 rows = walk frames**.
Columns → **col 23 = face LEFT, col 24 = FRONT (faces viewer), col 25 = BACK, col 26 = face RIGHT.**
Each character occupies a 4-col × 3-row block; the **middle row** of the block is the standing/idle frame.

Front-facing idle frame for each of the 6 people (use **col 24**):

| #   | Person                                           | rows (block) | Front idle (col,row) | (x,y)     |
| --- | ------------------------------------------------ | ------------ | -------------------- | --------- |
| 1   | Green-shirt person                               | 0–2          | (24,1)               | (384,16)  |
| 2   | Red-shirt person                                 | 3–5          | (24,4)               | (384,64)  |
| 3   | Blue/purple-shirt person                         | 6–8          | (24,7)               | (384,112) |
| 4   | Construction worker (orange hard-hat + overalls) | 9–11         | (24,10)              | (384,160) |
| 5   | Bald / tan older man                             | 12–14        | (24,13)              | (384,208) |
| 6   | Dark-hair woman (orange headband)                | 15–17        | (24,16)              | (384,256) |

---

## `characters.png` (standalone crop of the 6 people) — 4 cols × 18 rows, 16×16

Same content as cols 23–26 above, re-indexed to a 4-column sheet.
Columns → **local col 0 = LEFT, col 1 = FRONT, col 2 = BACK, col 3 = RIGHT.** 3 rows per character = walk frames (middle = idle). Linear index = `row*4 + col`.

Front-facing idle frame for each person (use **local col 1**, x=16):

| #   | Person               | Front idle (col,row) | (x,y)    |
| --- | -------------------- | -------------------- | -------- |
| 1   | Green-shirt          | (1,1)                | (16,16)  |
| 2   | Red-shirt            | (1,4)                | (16,64)  |
| 3   | Blue/purple-shirt    | (1,7)                | (16,112) |
| 4   | Construction worker  | (1,10)               | (16,160) |
| 5   | Bald / tan older man | (1,13)               | (16,208) |
| 6   | Headband woman       | (1,16)               | (16,256) |

> For a "seated at desk" look, render the person's front-idle frame and let the desk tile overlap the lower ~6 px of the sprite (there is no dedicated seated pose — see gaps).

---

## `tileset-modern-city.png` (Roguelike / Modern City) — 37 cols × 28 rows, 16×16

Linear index = `row*37 + col`. Key frames (col,row → x,y):

### Floors

| What                       | (col,row) | (x,y)    | Notes                                                                                                                                                                           |
| -------------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Warm tan / wood floor      | (3,19)    | (48,304) | == `floor-wood.png`; corrected 2026-07-03 — row 18 in this sheet is actually a lamp-post sprite (verified by pixel sampling), the real tan floor tile is one row down at row 19 |
| Blue-gray tile floor       | (0,18)    | (0,288)  | cols 0–1 rows 18–20                                                                                                                                                             |
| Light blue-gray tile floor | (5,18)    | (80,288) | cols 5–7 rows 18–20                                                                                                                                                             |

### Walls / windows

| What                      | (col,row) | (x,y)     | Notes                                     |
| ------------------------- | --------- | --------- | ----------------------------------------- |
| Gray brick wall           | (5,3)     | (80,48)   | cols 5–9 rows 2–8                         |
| Tan brick wall            | (10,3)    | (160,48)  | cols 10–13 rows 3–8                       |
| **Glass window (clear)**  | (14,11)   | (224,176) | large glass panels, cols 14–19 rows 10–12 |
| Tall glass window/display | (20,11)   | (320,176) | cols 20–22 rows 10–12                     |

### Furniture / office props

| What                                                | (col,row) | (x,y)     | Notes                                                     |
| --------------------------------------------------- | --------- | --------- | --------------------------------------------------------- |
| **Wooden desk / table**                             | (17,15)   | (272,240) | == `desk.png` (spans cols 17–18); surface + legs          |
| Desk with drawers                                   | (17,16)   | (272,256) | dresser/desk variant                                      |
| Wooden cabinet / wardrobe (bookshelf-like)          | (16,15)   | (256,240) | tall vertical wooden unit                                 |
| **Round stool / chair**                             | (12,14)   | (192,224) | == `chair.png`; top-down seat                             |
| **Teal screen machine** (computer/monitor stand-in) | (12,15)   | (192,240) | == `computer.png` (spans rows 15–16); arcade/vending unit |
| Crate / open box                                    | (13,16)   | (208,256) | wooden crates cols 13–14 rows 15–16                       |
| White appliance (fridge/washer)                     | (14,11)\* | —         | kitchen/laundry cluster near cols 14–15 rows 11–13        |
| Street/floor lamp                                   | (1,16)    | (16,256)  | lamp posts cols 0–9 rows 16–17                            |
| Trash bin / bucket                                  | (12,13)   | (192,208) | bins & buckets cols 12–14 row 13                          |

### Plants

| What                 | (col,row) | (x,y)     | Notes                           |
| -------------------- | --------- | --------- | ------------------------------- |
| Green tree / plant   | (30,5)    | (480,80)  | green trees cols 30–33 rows 5–7 |
| Autumn (orange) tree | (30,7)    | (480,112) | cols 30–36 rows 7–8             |

> Also present: bathroom fixtures (toilets/sinks, cols 34–36 row 3), long reception-style counters (cols 31–36 rows 4–8), road/asphalt tiles (cols 8–13 rows 18–24), cars (cols 34–36 lower rows). Not core to the office but available.

---

## `roguelikeSheet_transparent.png` (Roguelike / RPG Pack) — 57 cols × 31 rows, 16×16 **with 1 px spacing**

Fetched 2026-07-04 from Kenney (CC0). **NOT copied into `sprites/`** — only individual items were cropped out (see catalog below). This sheet is **spaced**: tiles are 16×16 but separated by 1 px, so **stride = 17 px**. Pixel origin of tile `(col,row)` = **`(col*17, row*17)`**. A multi-tile crop keeps the internal 1 px gaps, so a 3-wide crop is `16*3+2 = 50` px wide and a 2-tall crop is `16*2+1 = 33` px tall. Grid: `cols = (968+1)/17 = 57`, `rows = (526+1)/17 = 31`.

Themed cozy/medieval-fantasy but the furniture (chairs, tables, sofas, benches, wardrobes, dressers, rugs, floor tiles) is neutral enough to blend with the modern chibi office look. Torches/gravestones/banners/weapons on this sheet are intentionally **not** used.

---

## Furniture & decor catalog (cropped sprites)

Every file below is an **individual object PNG** in `sprites/`, cropped and pixel-verified (`\x89PNG` header + non-zero opaque pixels + measured dimensions). All are **CC0 (Kenney)** — no attribution required. Coordinate key: `SRC` = source sheet, `(col,row)` = grid cell, `(x,y)` = top-left pixel. **UR** = `tileset-interior.png` (stride 16). **RMC** = `tileset-modern-city.png` (stride 16). **RPG** = `roguelikeSheet_transparent.png` (**stride 17** — `x=col*17,y=row*17`). Render everything at 16×16 authored size; upscale by an integer factor with nearest-neighbour / `image-rendering: pixelated`.

### Seating

| File                 | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                     |
| -------------------- | ----- | --- | --------- | --------- | ----------------------------------------------------------- |
| `chair.png`          | 16×16 | RMC | (12,14)   | (192,224) | Round stool / top-down seat (pre-existing)                  |
| `chair-wood.png`     | 16×16 | RPG | (21,2)    | (357,34)  | Wooden chair with backrest (faces right)                    |
| `chair-wood-2.png`   | 16×16 | RPG | (22,2)    | (374,34)  | Wooden chair with backrest (faces left)                     |
| `armchair-green.png` | 16×16 | RPG | (12,2)    | (204,34)  | Green upholstered cushioned seat / armchair                 |
| `couch-green.png`    | 48×16 | RMC | (31,4)    | (496,64)  | Green upholstered bench / small couch (3-wide, brown frame) |
| `sofa-gray.png`      | 50×16 | RPG | (23,3)    | (391,51)  | Long gray padded sofa / bench (3 tiles, incl. 1px gaps)     |
| `bench.png`          | 16×32 | UR  | (7,8)     | (112,128) | Orange 2-seat bench (2 tiles tall)                          |
| `bench-wood.png`     | 50×16 | RPG | (26,3)    | (442,51)  | Long wooden bench (3 tiles)                                 |

### Tables & desks

| File               | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                                |
| ------------------ | ----- | --- | --------- | --------- | ---------------------------------------------------------------------- |
| `desk.png`         | 32×16 | RMC | (17,15)   | (272,240) | Wooden desk / table (pre-existing, 2-wide)                             |
| `desk-drawers.png` | 32×16 | RMC | (17,16)   | (272,256) | Desk with drawer fronts (2-wide)                                       |
| `table.png`        | 16×16 | RPG | (16,0)    | (272,0)   | Small square wooden table                                              |
| `table-2.png`      | 16×16 | RPG | (19,6)    | (323,102) | Wooden table with visible legs (3⁄4 view) — good conference-table tile |
| `metal-table.png`  | 32×16 | UR  | (0,10)    | (0,160)   | Gray metal counter / worktable (2-wide)                                |
| `nightstand.png`   | 16×16 | RPG | (19,2)    | (323,34)  | Small wooden side table / nightstand                                   |

### Storage (cabinets, lockers, crates, boxes, barrels)

| File                | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                       |
| ------------------- | ----- | --- | --------- | --------- | ------------------------------------------------------------- |
| `wardrobe.png`      | 16×33 | RPG | (29,3)    | (493,51)  | Tall wooden wardrobe / cabinet with mirror top (2 tiles tall) |
| `cabinet-metal.png` | 16×16 | RPG | (19,1)    | (323,17)  | Gray metal cabinet / filing-cabinet stand-in                  |
| `locker.png`        | 16×32 | UR  | (3,12)    | (48,192)  | Tall orange locker / storage cabinet (2 tiles tall)           |
| `crates-stack.png`  | 32×48 | RMC | (20,14)   | (320,224) | Stack of wooden crates / plank wall (2-wide, 3-tall)          |
| `barrel.png`        | 16×16 | RPG | (23,0)    | (391,0)   | Wooden barrel with metal bands                                |
| `barrel-2.png`      | 16×16 | RPG | (27,0)    | (459,0)   | Wooden barrel / keg variant                                   |
| `box.png`           | 16×16 | RMC | (13,16)   | (208,256) | Closed cardboard box / crate                                  |
| `box-2.png`         | 16×16 | RMC | (14,16)   | (224,256) | Closed cardboard box variant                                  |
| `box-open.png`      | 16×16 | RMC | (13,15)   | (208,240) | Open cardboard box                                            |
| `crate-wood.png`    | 16×16 | UR  | (3,10)    | (48,160)  | Wooden crate / packing box                                    |
| `produce-crate.png` | 16×16 | RMC | (11,18)   | (176,288) | Wooden crate with green produce                               |

### Kitchen / break-room appliances & fixtures

| File              | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                              |
| ----------------- | ----- | --- | --------- | --------- | -------------------------------------------------------------------- |
| `fridge.png`      | 16×16 | RMC | (30,14)   | (480,224) | Fridge (round window + side handle)                                  |
| `washer.png`      | 16×16 | RMC | (27,14)   | (432,224) | Washing machine (round dial)                                         |
| `microwave.png`   | 16×16 | RMC | (25,14)   | (400,224) | Microwave / small oven (slot + display)                              |
| `stove.png`       | 16×16 | RMC | (26,14)   | (416,224) | Stove / cooktop (burner dots on top)                                 |
| `watercooler.png` | 16×16 | RMC | (28,14)   | (448,224) | Water cooler / dispenser (side spout)                                |
| `vending.png`     | 16×32 | RMC | (31,14)   | (496,224) | Vending machine (gray body, orange front) — 2 tiles tall             |
| `sink.png`        | 16×16 | RMC | (36,2)    | (576,32)  | Sink / washbasin (front)                                             |
| `toilet.png`      | 16×16 | RMC | (35,3)    | (560,48)  | Toilet bowl (top-down; has slight green floor halo — mask if needed) |

### Counters

| File                 | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                  |
| -------------------- | ----- | --- | --------- | --------- | -------------------------------------------------------- |
| `counter-orange.png` | 48×16 | RMC | (31,7)    | (496,112) | Orange reception / service counter (3-wide, white frame) |
| `counter-teal.png`   | 48×16 | RMC | (34,4)    | (544,64)  | Teal display / reception counter (3-wide)                |

### Decor & wall-mounted

| File                     | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                                              |
| ------------------------ | ----- | --- | --------- | --------- | ------------------------------------------------------------------------------------ |
| `whiteboard.png`         | 32×16 | UR  | (8,13)    | (128,208) | Large white framed board (whiteboard / display panel, 2-wide)                        |
| `whiteboard-2.png`       | 32×16 | UR  | (8,14)    | (128,224) | White board with green marker stripe (2-wide)                                        |
| `wall-art-portrait.png`  | 16×16 | UR  | (12,13)   | (192,208) | Framed portrait painting (brown frame)                                               |
| `wall-art-landscape.png` | 16×16 | UR  | (12,14)   | (192,224) | Framed landscape painting (tan frame)                                                |
| `wall-art-red.png`       | 16×16 | UR  | (12,11)   | (192,176) | Framed red abstract art                                                              |
| `wall-art-frame.png`     | 16×16 | UR  | (13,13)   | (208,208) | Framed picture (brown)                                                               |
| `wall-art-mirror.png`    | 16×32 | UR  | (12,12)   | (192,192) | Tall framed mirror / arched picture (2 tiles tall)                                   |
| `clock.png`              | 16×16 | RPG | (44,1)    | (748,17)  | Round white disc — wall-clock stand-in (approximate; originally a wheel/shield face) |
| `candlestick.png`        | 16×16 | RPG | (19,7)    | (323,119) | Small candlestick — desk-lamp / candle accent (tiny)                                 |
| `mailbox.png`            | 16×16 | UR  | (8,11)    | (128,176) | Blue mailbox / drop box                                                              |

### Lighting

| File               | W×H   | SRC | (col,row) | (x,y)     | Depicts                                       |
| ------------------ | ----- | --- | --------- | --------- | --------------------------------------------- |
| `lamp-bollard.png` | 16×16 | RMC | (20,13)   | (320,208) | White bollard / floor lamp post (small light) |
| `candlestick.png`  | 16×16 | RPG | (19,7)    | (323,119) | see Decor — doubles as a small light accent   |

### Room dividers

| File          | W×H   | SRC | (col,row) | (x,y)     | Depicts                                    |
| ------------- | ----- | --- | --------- | --------- | ------------------------------------------ |
| `railing.png` | 48×16 | RMC | (20,17)   | (320,272) | Metal railing / low divider (3-wide)       |
| `hedge.png`   | 32×16 | UR  | (4,12)    | (64,192)  | Green hedge / low planter divider (2-wide) |

### Plants

| File          | W×H   | SRC | (col,row) | (x,y)     | Depicts                                                                     |
| ------------- | ----- | --- | --------- | --------- | --------------------------------------------------------------------------- |
| `plant.png`   | 16×48 | UR  | (16,8)    | (256,128) | Green leafy potted tree/plant with planter box (pre-existing, 3 tiles tall) |
| `plant-2.png` | 16×48 | UR  | (16,11)   | (256,176) | Autumn (orange) potted tree with planter box (3 tiles tall)                 |
| `plant-3.png` | 16×48 | UR  | (17,8)    | (272,128) | Small green potted tree with planter box (3 tiles tall)                     |
| `hedge.png`   | 32×16 | UR  | (4,12)    | (64,192)  | see Dividers — also usable as greenery                                      |

### Rugs / carpets

| File            | W×H   | SRC | (col,row) | (x,y)     | Depicts                                       |
| --------------- | ----- | --- | --------- | --------- | --------------------------------------------- |
| `rug-tan.png`   | 50×16 | RPG | (27,25)   | (459,425) | Tan/brown bordered rug (3-wide, white border) |
| `rug-gray.png`  | 50×16 | RPG | (27,26)   | (459,442) | Gray bordered rug (3-wide)                    |
| `rug-beige.png` | 50×16 | RPG | (27,27)   | (459,459) | Beige bordered rug (3-wide)                   |

### Floors (seamless — center tile of a 3×3 auto-tile block)

| File               | W×H   | SRC | (col,row) | (x,y)     | Depicts                                      |
| ------------------ | ----- | --- | --------- | --------- | -------------------------------------------- |
| `floor-wood.png`   | 16×16 | RMC | (3,19)    | (48,304)  | Warm tan/wood floor (pre-existing, seamless) |
| `floor-brown.png`  | 16×16 | RPG | (1,26)    | (17,442)  | Brown wood plank floor (seamless)            |
| `floor-gray.png`   | 16×16 | RPG | (4,26)    | (68,442)  | Light gray stone floor (seamless)            |
| `floor-tan.png`    | 16×16 | RPG | (7,26)    | (119,442) | Beige / sand floor (seamless)                |
| `floor-green.png`  | 16×16 | RPG | (10,26)   | (170,442) | Green floor / lawn (seamless)                |
| `floor-orange.png` | 16×16 | RPG | (13,26)   | (221,442) | Orange / terracotta floor (seamless)         |
| `floor-teal.png`   | 16×16 | RPG | (16,26)   | (272,442) | Teal / cyan floor (seamless)                 |

### Walls / windows / doors

| File                | W×H   | SRC | (col,row) | (x,y)     | Depicts                                    |
| ------------------- | ----- | --- | --------- | --------- | ------------------------------------------ |
| `window-glass.png`  | 16×16 | RMC | (26,15)   | (416,240) | Glass window, brown wood frame             |
| `window-pane.png`   | 16×16 | RMC | (26,16)   | (416,256) | 4-pane window, wood frame                  |
| `window-blinds.png` | 16×16 | UR  | (11,11)   | (176,176) | Window with horizontal blinds / bar        |
| `door-glass.png`    | 16×32 | RMC | (29,15)   | (464,240) | Tall glass door, arched (2 tiles tall)     |
| `door-wood.png`     | 16×32 | RMC | (30,15)   | (480,240) | Glass/wood door with handle (2 tiles tall) |

### Bins

| File             | W×H   | SRC | (col,row) | (x,y)     | Depicts                                |
| ---------------- | ----- | --- | --------- | --------- | -------------------------------------- |
| `trash-bin.png`  | 16×16 | RMC | (12,13)   | (192,208) | Dark trash bin                         |
| `bin-orange.png` | 16×16 | RMC | (31,3)    | (496,48)  | Orange cylindrical bin / recycling can |
| `bin-white.png`  | 16×16 | RMC | (32,3)    | (512,48)  | White/gray cylindrical bin             |

**Total `sprites/` footprint after this pass:** 73 PNGs, ~138 KB (incl. the two 16–23 KB tilesets). Each cropped object is 80–350 bytes.

---

## Recommended usage

- **Base floor:** `floor-wood.png` (warm) or `tileset-modern-city.png` (3,18); for a cooler look use the blue-gray tile at (0,18). Render at **16×16**, tiled.
- **Walls:** `tileset-interior.png` red/orange brick (12,1)/(12,4) for a warm room, or `tileset-modern-city.png` gray/tan brick for neutral. Add glass windows from `tileset-modern-city.png` (14,11).
- **Furniture (dense fill):** see the **Furniture & decor catalog** above for 60+ ready object sprites. Quick recipe for a lived-in office: line desks (`desk.png`, `desk-drawers.png`) with `chair-wood*.png`; put `computer.png` on each desk; add a meeting corner with `table-2.png` + `chair-wood.png` ×4; a lounge with `sofa-gray.png` / `couch-green.png` + `rug-*.png`; a break area with `fridge.png` + `microwave.png` + `watercooler.png` + `vending.png` + `counter-*.png`; storage wall with `wardrobe.png` / `cabinet-metal.png` / `locker.png` / `crates-stack.png` / `box*.png`; greenery via `plant.png` / `plant-2.png` / `plant-3.png`; wall decor via `wall-art-*.png` + `clock.png` + `whiteboard*.png`; scatter `trash-bin.png` / `bin-*.png`. Use `railing.png` / `hedge.png` as cubicle dividers.
- **Floors & rugs:** seven seamless floor colours (`floor-wood/brown/gray/tan/green/orange/teal.png`) tile at 16×16; drop `rug-*.png` (3-wide) on top to define zones.
- **People (seated/working):** `characters.png` — pick the **front-idle frame (local col 1)** for each of the 6 people; place behind/over a desk. 6 distinct variants available immediately; more color/role variants exist in the roguelike-characters zip if needed.
- **Render tile size:** everything is authored at **16×16**. Upscale by an integer factor (e.g. 2×→32px, 3×→48px, 4×→64px) with **nearest-neighbor** / `image-rendering: pixelated` to keep crisp pixels.

---

## Gaps & caveats (read before coding)

1. **No dedicated desktop computer/monitor sprite.** At 16-px top-down none of the CC0 packs ship a clear PC/monitor. `computer.png` is a teal arcade/vending machine used as a screen/tech stand-in. Alternatives: place a small dark rectangle on the desk, or use `vending.png` for a break-room machine. Still the clearest remaining gap; a true monitor would need a dedicated modern-interior CC0 pack (see gap #7).
2. **No seated/working character pose.** Characters are walk-cycle sheets; use the **front-idle frame** and overlap the desk over the legs to imply sitting.
3. **Chairs — now covered.** In addition to `chair.png` (round stool), `chair-wood.png` / `chair-wood-2.png` are proper backrest chairs (two facings), and `armchair-green.png` is a cushioned armchair. Seating also includes `couch-green.png`, `sofa-gray.png`, `bench.png`, `bench-wood.png`.
4. **Characters are cozy/modern but child-proportioned** (chibi RPG style) — friendly, not kawaii-overload, matching the brief. **Only 6 person variants** are cropped (`characters.png`); more variety would need the roguelike-characters pack (fantasy paperdoll parts) or a recolor pass. This is a minor open gap vs. the brief's "more people" ask.
5. **Style mix.** Seating/tables/storage/rugs/floors cropped from the **Roguelike/RPG pack** are cozy-medieval in theme (wooden, warm) rather than sleek-modern, but blend acceptably with the Kenney chibi office look. Appliances, counters, bins, windows, doors, wall-art come from the **modern** RMC/Urban sheets and match tightly.
6. **A few approximate labels:** `clock.png` is really a round wheel/shield disc used as a wall-clock stand-in; `toilet.png` carries a slight green-floor halo (mask the green if placing on a non-green tile); `candlestick.png` is tiny (accent, not a full floor lamp); `sink.png` reads a bit blobby at 16 px.
7. **Still not found in CC0-verified sources:** a true **bookshelf with books** (use `wardrobe.png` / `cabinet-metal.png` / `crates-stack.png` as storage stand-ins), a **printer**, a **server rack**, a **dedicated conference table** (tile `table.png`/`table-2.png` into a block), and a sleek **PC monitor**. A CC0/CC-BY OpenGameArt "modern office" or LPC-interior tileset would fill these — none was fetched in this pass because reliable direct-zip CC0 sources for those specific items weren't confirmed.
8. Two earlier packs (**Tiny Town**, **Roguelike Characters**) were staged in `_raw/` in a prior session but **not** copied into `sprites/` — Tiny Town is village-exterior, and the roguelike character sheet is fantasy paperdoll parts. The `_raw/` folder is no longer present locally; re-fetch from the Kenney URLs above (CC0) if needed. The Roguelike/RPG **item** sheet fetched this pass was likewise cropped-then-discarded (not copied whole).
