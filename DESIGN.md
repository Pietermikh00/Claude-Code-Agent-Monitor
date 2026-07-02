# DESIGN.md — Agent Dashboard

## Lineage

**TERMINAL / PHOSPHOR**, refined for an 8-hour cockpit rather than cosplay.

> An amber-phosphor ops console for watching Claude Code agents work — the
> visual grammar of a DEC/Wyse terminal and an audio patch-bay, not a SaaS
> landing page.

This is a real-time monitor for a *CLI* agent, read by developers who already
live in terminals. Grotesk-on-white (Swiss) or ledger-serif (Editorial) would
fight the subject matter. TERMINAL/PHOSPHOR is the one lineage that is
*about* the thing being monitored: box-drawing rules, monospace-forward type,
one signature phosphor hue, status LEDs, zero chrome. "Premium" here means
*restraint* — the amber is used exactly once per view, not sprayed across
every card.

This file is authoritative. Code obeys it; if a rule needs to change, this
file changes first.

## Never do

1. Never introduce a second accent hue, a gradient, or glassmorphism blur —
   the amber phosphor is the only color allowed to mean "this is the one
   that matters right now."
2. Never let a card/button/badge exceed the 3px global radius or grow a
   drop shadow — panels are told apart by a 1px hairline and a background
   step, the way a hardware panel is told apart by its bezel, not a shadow.
3. Never ship purple/indigo/violet or a neon/saturated status color —
   every non-accent hue in this app is desaturated to sit inside the same
   muted, warm-neutral world (see Categorical palette below).

## Type

Two families, both from the IBM Plex superfamily (designed to share metrics
and pair deliberately — not a random pairing):

- **Workhorse (dominant): IBM Plex Mono.** Nav, labels, buttons, table data,
  timestamps, token/cost readouts, headings, metadata. This *is* the
  terminal voice — a monitor for a CLI tool should read like one. Applied
  globally via `font-mono` on `<body>`.
- **Contrast (reserved): IBM Plex Sans.** Used *only* inside rendered
  markdown / conversation prose (`.prose-body`, the assistant/user message
  text) — multi-paragraph natural-language content where pure mono over many
  lines hurts reading speed. Never used for chrome.

Both bundled locally via `@fontsource/ibm-plex-mono` and
`@fontsource/ibm-plex-sans` (latin + vietnamese subsets, weights
400/500/600/700) — no CDN, works offline in the packaged Electron app.

Scale (Tailwind `text-*` keys are redefined at the token level so every
existing class in the codebase inherits the new scale — no per-component
edits):

| key | size / line-height | use |
|---|---|---|
| `text-xs` | 11 / 16 | micro-labels, uppercase metadata |
| `text-sm` | 12 / 16 | secondary meta, small badges |
| `text-base` | 13 / 20 | default UI body |
| `text-lg` | 14.5 / 20 | emphasized row text |
| `text-xl` | 16 / 24 | section sub-heads |
| `text-2xl` | 19 / 24 | card/panel headings |
| `text-3xl` | 23 / 28 | page headings |
| `text-4xl` | 28 / 32 | stat numbers |
| `text-5xl` | 34 / 36 | hero stat / splash |
| `text-6xl` | 42 / 44 | splash wordmark |

Label style (all metadata/eyebrows): 10–11px, uppercase, `tracking-wide`
(0.06–0.08em), ink-500/600.

Numeric columns get `font-variant-numeric: tabular-nums` (utility
`.tabular-nums`, applied wherever a column of numbers renders).

## Color

One warm-neutral hue family for ground + ink (hue 38°, "console housing"),
kept intentionally off the ubiquitous blue-slate that AI-generated dark UIs
default to.

**Surfaces** (`surface-0…5`, darkest → lightest step):
`#0c0b0a #131110 #1a1816 #21201d #2a2825 #35332f`

**Border**: `border` `#302d27`, `border-light` `#48443c` (1px hairline only,
no shadows for elevation).

**Ink** (overrides Tailwind's `gray`/`slate` — every existing `text-gray-*`
in the codebase inherits this automatically): 50 `#f5f3ef` → 950 `#1c1a17`,
warm hue 38°, tuned so `ink-400` and lighter clear 4.5:1 on every surface
step.

**Accent — ONE hue, ONE meaning** (overrides Tailwind's `amber`; also the
custom `accent` key): `#e99b25` (DEFAULT/500), `#eeb053` (hover/400),
`#cc8314` (active/600). Means exactly one thing everywhere it appears: *the
primary action, or "this is happening right now."* Used for: the single
primary button per view, the active nav item, and the `working` agent/session
status dot (with the one sanctioned glow token, see Motion).

**Semantic triad** (≤3, desaturated, print-muted — overrides
`emerald`+`green`→success, `yellow`→warn, `red`→danger):
- `success` `#61ae87` — completed / connected / positive delta
- `warn` `#b9a055` — waiting on you / degraded / approaching a limit
- `danger` `#c55549` — error / failed / destructive

`info` (overrides `blue`+`sky`, `#5a8db5`) is *not* a status color — it's a
neutral "read-only / informational" tone (e.g. read/fetch tool chips).

**Categorical palette** (non-semantic — for telling *categories* apart:
tool types, syntax tokens, model families; never used for status). A
bounded, named 7-hue set in the same muted recipe as everything else, closer
in spirit to a curated terminal ANSI palette than a rainbow chart default.
Overrides the remaining Tailwind families so every existing class keeps
working:

| token | hex (400) | overrides | used for |
|---|---|---|---|
| `rust` | `#cc8c75` | `violet` | write/mutate tool, assistant role, keyword tokens |
| `gold` | `#cca675` | `orange` | edit tool, scheduling, number/boolean tokens |
| `teal` | `#81c1bc` | `cyan`, `teal` | search tool (grep/glob), property tokens |
| `steel` | `#8895b9` | `indigo` | network/fetch chart strokes |
| `magenta` | `#bd84a8` | `fuchsia` | skill tool |
| `brick` | `#c1818d` | `pink` | agent/task delegation tool |
| `dustyrose` | `#b58c8d` | `rose` | todo-list tool, tag tokens (deliberately closer to neutral than `danger` — a todo update is not an error) |

Status re-mapping (was inconsistent — `working` used success-green,
`completed` used banned violet): `working`/`active` → **accent**,
`waiting` → **warn**, `completed` → **success**, `error` → **danger**,
`abandoned` → **ink** (neutral, colorless — it's the truly inert state).

## Geometry

- Radius: **one global value, 3px**, applied to every card/button/input/badge
  (Tailwind's `rounded`, `rounded-md/lg/xl/2xl/3xl` all resolve to it).
  `rounded-full` is preserved only for true circles — status LEDs, avatar
  chips — never for pill-shaped badges (badges are square-cornered tags,
  like a hardware nameplate, not SaaS pills).
- Borders: 1px hairline (`border`/`border-light`) is the only separator
  between panels. No box-shadow anywhere except the one glow token below —
  `boxShadow` is flattened to `none` for every default Tailwind shadow key.

## Spacing

Tailwind's default 4px-based scale, used at the 4/8/12/16/24/40/64 steps:
4/8 within a control, 12/16 between related rows, 24 between sections,
40/64 between unrelated regions. Never reuse a within-group step for a
between-group gap on the same screen.

## Motion

100–150ms, ease-out, opacity/transform only. `fade-in` and `slide-up` are
150ms (down from 300ms). The one exception, because this is a *live*
monitor: a crisp two-step blink (`animate-pulse-dot`, 1.2s, `steps(2)` —
a terminal cursor blink, not a soft breathing glow) on live/streaming status
dots, plus a single sanctioned `shadow-glow` token (a tight 6px accent-colored
glow) applied *only* to the `working` status LED — the one narrowly-scoped
"elevation" exception the directive allows, justified because a phosphor
dot without bloom reads as flat and dead on a monitor whose entire premise
is "this is alive right now."

## Icons

lucide-react, 1.5px stroke, `currentColor`, ≤16–20px, always paired with a
text label — unchanged from the existing convention, which already complied.

## Token source of truth

`client/tailwind.config.js` (`theme.extend.colors`, `borderRadius`,
`boxShadow`, `fontFamily`, `fontSize`, `animation`/`keyframes`) and
`client/src/index.css` (`@layer components` — `.card`, `.btn-primary`,
`.btn-ghost`, `.badge`, `.input`, `.label`, `.prose-body`). Zero raw hex/px
values belong in component files; if a color or size isn't a token, it's a
bug.

## Decision: extend vs. replace

The app already had a token layer (`surface-*`, `border`, `accent`, CSS
custom properties) — a real, if generic (Inter, indigo `#6366f1`, default
Tailwind `gray`/`emerald`/`red`/etc.), design system. This is an **extend +
retint** of that existing structure, not a replacement: the same token
*names* (`surface-0..5`, `border`, `accent`) survive so the diff stays
systematic (recolor the token, not each of the ~2,800 call sites), while
their *values* and the *addition* of `success`/`warn`/`danger`/`info` plus
the 7-hue categorical set turn them into a coherent, intentional palette
instead of Tailwind/shadcn scaffold defaults.
