/**
 * @file roomModel.ts
 * @description Pure, framework-free derivation of the "office room" view model
 * from the same live data the Dashboard consumes (active sessions, active
 * agents, subagents, aggregate stats, recent events). The room is a cosmetic
 * re-projection of existing data — one desk (occupant) per active session, with
 * a person whose pose is driven by the session's effective status. Keeping the
 * derivation pure and typed lets the pixel-art layer render deterministically
 * and lets us unit-test the mapping without a DOM.
 *
 * Feature-preservation contract: this module invents no new backend calls and
 * changes no API shapes. It only reshapes Session/Agent/Stats/DashboardEvent
 * (see lib/types) into occupants + a scoreboard. If the underlying data is
 * wrong, the room is wrong in exactly the same way the Dashboard is.
 */

import type { Agent, DashboardEvent, EffectiveAgentStatus, Session, Stats } from "../lib/types";
import { effectiveAgentStatus, isSessionAwaitingInput } from "../lib/types";

/** Hard cap on rendered desks so a fleet of 100 active sessions can't tank the
 *  render loop. Overflow is surfaced as a count, never silently dropped. */
export const MAX_DESKS = 24;

/** A live subagent working (or recently finished) under a session's main agent.
 *  Rendered as a small "helper" near the desk. */
export interface RoomSubagent {
  id: string;
  name: string;
  subagentType: string | null;
  status: EffectiveAgentStatus;
  currentTool: string | null;
}

/** One person at one desk. Keyed by session — a session always maps to the same
 *  desk/character for its whole life. */
export interface RoomOccupant {
  /** Stable identity for sprite + desk assignment (the session id). */
  id: string;
  sessionId: string;
  /** The session's main agent id when known (for nav / labelling); null if the
   *  main agent row isn't in the active fetch (e.g. main done, subagent still
   *  running). Navigation uses sessionId regardless. */
  mainAgentId: string | null;
  /** Cleaned display name: real session title, else project folder, else id8. */
  name: string;
  /** Project folder basename for the desk nameplate; null when unknown. */
  project: string | null;
  /** Formatted-elsewhere raw model string (may be null). */
  model: string | null;
  /** Desk pose driver. */
  status: EffectiveAgentStatus;
  /** Tool the session is currently running, if any (shown as a little prop). */
  currentTool: string | null;
  /** Main agent task text, for the desk tooltip. */
  task: string | null;
  subagents: RoomSubagent[];
  activeSubagentCount: number;
  cost: number;
  /** Deterministic 0..(n-1) character variant so a session's person is stable. */
  characterSeed: number;
  updatedAt: string;
  startedAt: string;
}

/** The wall scoreboard — the same six headline numbers the Dashboard shows. */
export interface Scoreboard {
  totalSessions: number;
  activeAgents: number;
  activeSubagents: number;
  eventsToday: number;
  totalEvents: number;
  /** null while the (separate) cost request is still in flight. */
  totalCost: number | null;
}

export interface RoomModel {
  occupants: RoomOccupant[];
  /** Active sessions beyond MAX_DESKS that aren't rendered as desks. */
  overflow: number;
  scoreboard: Scoreboard;
}

const AUTO_NAME_RE = /^Session [0-9a-f]{8}$/i;

/** djb2 string hash → non-negative int. Deterministic across reloads so the
 *  same session keeps the same character/desk. */
export function seedFrom(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) {
    h = ((h << 5) + h + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Basename of a unix/windows path, or null. */
export function basename(p: string | null | undefined): string | null {
  if (!p) return null;
  const parts = p.split(/[\\/]/).filter(Boolean);
  return parts.length ? parts[parts.length - 1]! : null;
}

/** Human label for a desk: real session name → project folder → short id. */
export function occupantName(session: Session | undefined, sessionId: string): string {
  const raw = session?.name?.trim() || "";
  if (raw && !AUTO_NAME_RE.test(raw)) return raw;
  const proj = basename(session?.cwd);
  if (proj) return proj;
  return sessionId.slice(0, 8);
}

/**
 * Desk pose for a session. Priority, most-urgent first:
 *   waiting  → the session, its main agent, OR any subagent is blocked on a
 *              permission prompt / user input (uses effectiveAgentStatus so a
 *              "working" agent flagged awaiting_input is correctly amber)
 *   working  → the session's main agent or any subagent is actively running,
 *              or the session is active but momentarily between tools
 *   error/completed → only reachable when an ended session is passed in
 *              (defensive; the live path only ever passes status:"active"
 *              sessions, so these fire only for the DEV demo fixture).
 */
export function deriveDeskStatus(
  session: Session | undefined,
  main: Agent | undefined,
  subs: Agent[]
): EffectiveAgentStatus {
  if (session && isSessionAwaitingInput(session)) return "waiting";
  if (main && effectiveAgentStatus(main) === "waiting") return "waiting";
  if (subs.some((s) => effectiveAgentStatus(s) === "waiting")) return "waiting";
  const anyWorking =
    (main && effectiveAgentStatus(main) === "working") ||
    subs.some((s) => effectiveAgentStatus(s) === "working");
  if (anyWorking) return "working";
  if (session?.status === "error") return "error";
  if (session?.status === "completed") return "completed";
  // Active session, nothing mid-tool: keep the person seated and working rather
  // than flagging idle attention (which "waiting" amber would wrongly imply).
  return "working";
}

/**
 * Reshape live data into the room model. Inputs mirror exactly what the
 * Dashboard already loads:
 *  - `activeSessions`: sessions.list({ status: "active" })
 *  - `activeAgents`:   working + waiting agents (mains and subagents)
 *  - `allSubagents`:   every subagent of the active sessions
 *  - `stats`, `totalCost`: headline numbers
 */
export function buildRoomModel(input: {
  activeSessions: Session[];
  activeAgents: Agent[];
  allSubagents: Agent[];
  stats: Stats | null;
  totalCost: number | null;
  /** Server's true count of active sessions (sessions.list `total`). The
   *  fetched `activeSessions` array is itself capped (limit:100), so overflow
   *  must be computed from this to stay accurate past 100 active sessions. */
  activeSessionsTotal?: number;
}): RoomModel {
  const { activeSessions, activeAgents, allSubagents, stats, totalCost, activeSessionsTotal } =
    input;

  // Main agent per session (from the working+waiting fetch), if present.
  const mainBySession = new Map<string, Agent>();
  for (const a of activeAgents) {
    if (a.type === "main" && !mainBySession.has(a.session_id)) {
      mainBySession.set(a.session_id, a);
    }
  }

  // Subagents grouped by their session.
  const subsBySession = new Map<string, Agent[]>();
  for (const s of allSubagents) {
    const list = subsBySession.get(s.session_id);
    if (list) list.push(s);
    else subsBySession.set(s.session_id, [s]);
  }

  // Newest sessions first: when there are more active sessions than desks, the
  // freshest sessions (the ones you're most likely watching right now) get the
  // seats; older ones fall into the overflow annex. Rendered newest-first.
  const ordered = [...activeSessions].sort((a, b) => b.started_at.localeCompare(a.started_at));

  const kept = ordered.slice(0, MAX_DESKS);
  // Overflow from the server's true active count when provided, since `ordered`
  // itself is a capped page and would undercount past its own limit.
  const totalActive = Math.max(activeSessionsTotal ?? ordered.length, ordered.length);
  const overflow = Math.max(0, totalActive - kept.length);

  const occupants: RoomOccupant[] = kept.map((session) => {
    const main = mainBySession.get(session.id);
    const subs = subsBySession.get(session.id) ?? [];
    const status = deriveDeskStatus(session, main, subs);
    const roomSubs: RoomSubagent[] = subs.map((s) => ({
      id: s.id,
      name: s.name,
      subagentType: s.subagent_type,
      status: effectiveAgentStatus(s),
      currentTool: s.current_tool,
    }));
    return {
      id: session.id,
      sessionId: session.id,
      mainAgentId: main?.id ?? null,
      name: occupantName(session, session.id),
      project: basename(session.cwd),
      model: session.model,
      status,
      currentTool: main?.current_tool ?? null,
      task: main?.task ?? null,
      subagents: roomSubs,
      activeSubagentCount: subs.filter((s) => effectiveAgentStatus(s) === "working").length,
      cost: typeof session.cost === "number" ? session.cost : 0,
      characterSeed: seedFrom(session.id),
      updatedAt: main?.updated_at ?? session.last_activity ?? session.started_at,
      startedAt: session.started_at,
    };
  });

  const scoreboard: Scoreboard = {
    totalSessions: stats?.total_sessions ?? 0,
    activeAgents: stats?.active_agents ?? 0,
    activeSubagents: allSubagents.filter((a) => effectiveAgentStatus(a) === "working").length,
    eventsToday: stats?.events_today ?? 0,
    totalEvents: stats?.total_events ?? 0,
    totalCost,
  };

  return { occupants, overflow, scoreboard };
}

/** Prepend a live event to the bulletin list, de-duping by id, capped. */
export function pushBulletin(
  prev: DashboardEvent[],
  incoming: DashboardEvent,
  cap = 15
): DashboardEvent[] {
  if (incoming.id && prev.some((e) => e.id === incoming.id)) return prev;
  return [incoming, ...prev].slice(0, cap);
}
