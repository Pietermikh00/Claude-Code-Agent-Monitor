/**
 * @file demoData.ts
 * @description DEV-ONLY synthetic room, used to design and screenshot the
 * office with a full, varied cast (every status pose, subagents, overflow)
 * WITHOUT touching the real SQLite store or spawning agents.
 *
 * Hard gate: {@link officeDemoEnabled} returns false unless the build is a Vite
 * dev build (`import.meta.env.DEV`) AND the operator opted in via `?office_demo=1`
 * or `localStorage.office_demo = "1"`. In a production desktop build,
 * `import.meta.env.DEV` is statically `false`, so this branch is dead-stripped
 * and never runs for a real user. It is a design aid only.
 */

import type { DashboardEvent } from "../lib/types";
import type { RoomModel, RoomOccupant, RoomSubagent } from "./roomModel";
import { seedFrom } from "./roomModel";

function demoParam(): string | null {
  try {
    if (!import.meta.env.DEV) return null;
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("office_demo");
    if (fromQuery) return fromQuery;
    return window.localStorage.getItem("office_demo");
  } catch {
    return null;
  }
}

/** True only in a dev build with an explicit opt-in (`?office_demo=1` or
 *  `?office_demo=empty` — see {@link officeDemoIsEmpty}). */
export function officeDemoEnabled(): boolean {
  const v = demoParam();
  return v === "1" || v === "empty";
}

/** `?office_demo=empty` (or `localStorage.office_demo = "empty"`) renders the
 *  zero-occupant room instead of the full varied cast — a second dev-only
 *  screenshot target for verifying the furnished-but-empty state (vacant
 *  desks + all furniture zones, nobody clocked in) without touching the real
 *  store. Same hard gate as {@link officeDemoEnabled}. */
export function officeDemoIsEmpty(): boolean {
  return demoParam() === "empty";
}

function sub(
  id: string,
  subagentType: string,
  status: RoomSubagent["status"],
  currentTool: string | null = null
): RoomSubagent {
  return { id, name: subagentType, subagentType, status, currentTool };
}

function occ(o: Partial<RoomOccupant> & { id: string }): RoomOccupant {
  return {
    sessionId: o.id,
    mainAgentId: `main-${o.id}`,
    name: o.name ?? o.id,
    project: o.project ?? "demo",
    model: o.model ?? "claude-opus-4-8",
    status: o.status ?? "working",
    currentTool: o.currentTool ?? null,
    task: o.task ?? null,
    subagents: o.subagents ?? [],
    activeSubagentCount: (o.subagents ?? []).filter((s) => s.status === "working").length,
    cost: o.cost ?? 0,
    characterSeed: seedFrom(o.id),
    updatedAt: "2026-07-03T12:00:00.000Z",
    startedAt: "2026-07-03T11:00:00.000Z",
    ...o,
  };
}

export function demoRoomModel(): RoomModel {
  // Fully fictional fixture data — generic dev-shop placeholders, no real
  // project or personal names (this file lives in a public repo).
  const occupants: RoomOccupant[] = [
    occ({
      id: "demo-atlas",
      name: "Atlas gateway",
      project: "atlas",
      status: "working",
      currentTool: "Edit",
      task: "Wiring the analysis panel to the core service",
      cost: 3.42,
      subagents: [
        sub("s1", "ui-craftsman", "working", "Write"),
        sub("s2", "brutal-critic", "working", "Read"),
        sub("s3", "researcher", "completed"),
      ],
    }),
    occ({
      id: "demo-billing",
      name: "Billing sync",
      project: "billing-service",
      status: "waiting",
      task: "Awaiting permission to edit firewall rules",
      cost: 0.87,
    }),
    occ({
      id: "demo-checkout",
      name: "Checkout flow",
      project: "storefront",
      status: "working",
      currentTool: "Bash",
      cost: 1.95,
      subagents: [sub("c1", "deep-researcher", "working", "WebFetch")],
    }),
    occ({
      id: "demo-docs",
      name: "Docs portal",
      project: "docs-site",
      status: "completed",
      task: "Ported the content pipeline; tests green",
      cost: 0.54,
    }),
    occ({
      id: "demo-migrate",
      name: "Schema migration",
      project: "data-platform",
      status: "error",
      task: "150 rows failed — resolver threw",
      cost: 0.12,
    }),
    occ({
      id: "demo-search",
      name: "Search reindex",
      project: "search-index",
      status: "working",
      currentTool: "Grep",
      cost: 2.31,
    }),
    occ({
      id: "demo-mobile",
      name: "Mobile build",
      project: "mobile-app",
      status: "waiting",
      task: "Waiting on a green CI run",
      cost: 0.4,
    }),
    occ({
      id: "demo-etl",
      name: "Nightly ETL",
      project: "analytics",
      status: "working",
      currentTool: "WebFetch",
      cost: 1.1,
      subagents: [sub("d1", "researcher", "working"), sub("d2", "researcher", "working")],
    }),
    occ({
      id: "demo-webhooks",
      name: "Webhook relay",
      project: "integrations",
      status: "working",
      currentTool: "Read",
      cost: 0.77,
    }),
    occ({
      id: "demo-design",
      name: "Design system",
      project: "ui-kit",
      status: "completed",
      cost: 0.99,
    }),
    occ({ id: "demo-sandbox", name: "Sandbox", project: "sandbox", status: "working", cost: 0.05 }),
  ];

  return {
    occupants,
    overflow: 6,
    scoreboard: {
      totalSessions: 128,
      activeAgents: 11,
      activeSubagents: 6,
      eventsToday: 3472,
      totalEvents: 91043,
      totalCost: 214.87,
    },
  };
}

/** The zero-occupant counterpart to {@link demoRoomModel} — see
 *  {@link officeDemoIsEmpty}. Lets the furnished-but-empty room (all zones +
 *  a full row of vacant desks, "Nobody's clocked in") be screenshotted on
 *  demand instead of only inferred from the unit test fixture. */
export function demoEmptyRoomModel(): RoomModel {
  return {
    occupants: [],
    overflow: 0,
    scoreboard: {
      totalSessions: 0,
      activeAgents: 0,
      activeSubagents: 0,
      eventsToday: 0,
      totalEvents: 0,
      totalCost: 0,
    },
  };
}

export function demoBulletin(): DashboardEvent[] {
  const rows: Array<[string, string, string | null, string]> = [
    ["PreToolUse", "Editing the request handler", "Edit", "demo-atlas"],
    ["PostToolUse", "Ran the test suite — all green", "Bash", "demo-checkout"],
    ["Notification", "Waiting for your input", null, "demo-billing"],
    ["Stop", "Completed: content pipeline ported", null, "demo-docs"],
    ["APIError", "429 rate limit — retrying", null, "demo-migrate"],
    ["SubagentStop", "Reviewer finished the pass", null, "demo-atlas"],
    ["PreToolUse", "Fetching an upstream dependency", "WebFetch", "demo-etl"],
    ["PreToolUse", "Grepping the codebase", "Grep", "demo-search"],
  ];
  return rows.map(([event_type, summary, tool_name, session_id], i) => ({
    id: 10_000 - i,
    session_id,
    agent_id: null,
    event_type,
    tool_name,
    summary,
    data: null,
    created_at: "2026-07-03T12:00:00.000Z",
  }));
}
