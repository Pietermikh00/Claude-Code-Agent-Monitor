import { describe, it, expect } from "vitest";
import {
  buildRoomModel,
  deriveDeskStatus,
  occupantName,
  seedFrom,
  basename,
  pushBulletin,
  MAX_DESKS,
} from "../roomModel";
import type { Agent, DashboardEvent, Session, Stats } from "../../lib/types";

function session(over: Partial<Session> = {}): Session {
  return {
    id: "s1",
    name: null,
    status: "active",
    cwd: "/home/user/projects/acme",
    model: "claude-opus-4-8",
    started_at: "2026-07-03T10:00:00.000Z",
    ended_at: null,
    metadata: null,
    ...over,
  };
}

function agent(over: Partial<Agent> = {}): Agent {
  return {
    id: "a1",
    session_id: "s1",
    name: "Main Agent - Session s1",
    type: "main",
    subagent_type: null,
    status: "working",
    task: "do the thing",
    current_tool: "Edit",
    started_at: "2026-07-03T10:00:00.000Z",
    ended_at: null,
    updated_at: "2026-07-03T10:05:00.000Z",
    parent_agent_id: null,
    metadata: null,
    ...over,
  };
}

const stats: Stats = {
  total_sessions: 12,
  active_sessions: 3,
  active_agents: 4,
  total_agents: 40,
  total_events: 999,
  events_today: 88,
  ws_connections: 1,
  agents_by_status: {},
  sessions_by_status: {},
};

describe("basename", () => {
  it("handles unix and windows paths and empties", () => {
    expect(basename("/home/user/projects/acme")).toBe("acme");
    expect(basename("C:\\Users\\User\\repo")).toBe("repo");
    expect(basename(null)).toBeNull();
    expect(basename("")).toBeNull();
  });
});

describe("occupantName", () => {
  it("prefers a real session name", () => {
    expect(occupantName(session({ name: "Refactor auth" }), "s1")).toBe("Refactor auth");
  });
  it("ignores the auto-generated 'Session <id8>' placeholder and falls back to project", () => {
    expect(occupantName(session({ name: "Session abcd1234" }), "abcd1234ff")).toBe("acme");
  });
  it("falls back to the short id when there is no name or cwd", () => {
    expect(occupantName(session({ name: null, cwd: null }), "deadbeefcafe")).toBe("deadbeef");
  });
});

describe("seedFrom", () => {
  it("is deterministic and non-negative", () => {
    expect(seedFrom("s1")).toBe(seedFrom("s1"));
    expect(seedFrom("s1")).toBeGreaterThanOrEqual(0);
    expect(seedFrom("s1")).not.toBe(seedFrom("s2"));
  });
});

describe("deriveDeskStatus", () => {
  it("waiting wins when the session is blocked on input", () => {
    const s = session({ awaiting_input_since: "2026-07-03T10:04:00.000Z" });
    expect(deriveDeskStatus(s, agent({ status: "working" }), [])).toBe("waiting");
  });
  it("working when the main agent is working", () => {
    expect(deriveDeskStatus(session(), agent({ status: "working" }), [])).toBe("working");
  });
  it("working when only a subagent is working", () => {
    const main = agent({ status: "completed" });
    const sub = agent({ id: "sub1", type: "subagent", status: "working", parent_agent_id: "a1" });
    expect(deriveDeskStatus(session(), main, [sub])).toBe("working");
  });
  it("defaults an idle active session to working, not amber-waiting", () => {
    expect(deriveDeskStatus(session(), undefined, [])).toBe("working");
  });
});

describe("buildRoomModel", () => {
  it("maps one active session to one occupant with derived status and subagents", () => {
    const s = session({ id: "s1", name: "Refactor auth", cost: 1.23 });
    const main = agent({ id: "m1", session_id: "s1", status: "working" });
    const sub1 = agent({
      id: "sub1",
      session_id: "s1",
      type: "subagent",
      subagent_type: "brutal-critic",
      status: "working",
      parent_agent_id: "m1",
    });
    const sub2 = agent({
      id: "sub2",
      session_id: "s1",
      type: "subagent",
      status: "completed",
      parent_agent_id: "m1",
    });

    const model = buildRoomModel({
      activeSessions: [s],
      activeAgents: [main],
      allSubagents: [sub1, sub2],
      stats,
      totalCost: 4.56,
    });

    expect(model.occupants).toHaveLength(1);
    const occ = model.occupants[0]!;
    expect(occ.sessionId).toBe("s1");
    expect(occ.mainAgentId).toBe("m1");
    expect(occ.name).toBe("Refactor auth");
    expect(occ.project).toBe("acme");
    expect(occ.status).toBe("working");
    expect(occ.subagents).toHaveLength(2);
    expect(occ.activeSubagentCount).toBe(1);
    expect(occ.cost).toBeCloseTo(1.23);
    expect(model.scoreboard.totalSessions).toBe(12);
    expect(model.scoreboard.activeSubagents).toBe(1);
    expect(model.scoreboard.totalCost).toBe(4.56);
    expect(model.overflow).toBe(0);
  });

  it("caps desks at MAX_DESKS and reports overflow, keeping stable started_at order", () => {
    const sessions: Session[] = Array.from({ length: MAX_DESKS + 5 }, (_, i) =>
      session({
        id: `s${i}`,
        // later index => later start; newest-first keeps the highest indices
        started_at: `2026-07-03T10:${String(i).padStart(2, "0")}:00.000Z`,
      })
    );
    const model = buildRoomModel({
      activeSessions: sessions,
      activeAgents: [],
      allSubagents: [],
      stats,
      totalCost: null,
    });
    expect(model.occupants).toHaveLength(MAX_DESKS);
    expect(model.overflow).toBe(5);
    // newest session takes the first desk; the oldest 5 fall into the annex
    expect(model.occupants[0]!.sessionId).toBe(`s${MAX_DESKS + 4}`);
    expect(model.occupants.some((o) => o.sessionId === "s0")).toBe(false);
    expect(model.scoreboard.totalCost).toBeNull();
  });

  it("computes overflow from the server total, not the capped page", () => {
    // Only 30 sessions fetched (a capped page) but the server reports 150 active.
    const sessions: Session[] = Array.from({ length: 30 }, (_, i) =>
      session({ id: `s${i}`, started_at: `2026-07-03T10:${String(i).padStart(2, "0")}:00.000Z` })
    );
    const model = buildRoomModel({
      activeSessions: sessions,
      activeAgents: [],
      allSubagents: [],
      stats,
      totalCost: null,
      activeSessionsTotal: 150,
    });
    expect(model.occupants).toHaveLength(MAX_DESKS);
    expect(model.overflow).toBe(150 - MAX_DESKS);
  });

  it("treats a subagent awaiting input as waiting, not working", () => {
    const main = agent({ id: "m1", session_id: "s1", status: "working" });
    const sub = agent({
      id: "sub1",
      session_id: "s1",
      type: "subagent",
      status: "working",
      awaiting_input_since: "2026-07-03T10:04:00.000Z",
      parent_agent_id: "m1",
    });
    const model = buildRoomModel({
      activeSessions: [session({ id: "s1" })],
      activeAgents: [main],
      allSubagents: [sub],
      stats,
      totalCost: null,
    });
    // the awaiting subagent is not counted as an active helper ...
    expect(model.occupants[0]!.activeSubagentCount).toBe(0);
    expect(model.scoreboard.activeSubagents).toBe(0);
    // ... and it escalates the desk to "waiting" (something needs the user),
    // which outranks the still-running main.
    expect(model.occupants[0]!.status).toBe("waiting");
  });

  it("marks a session waiting when it is awaiting input", () => {
    const s = session({ id: "s1", awaiting_input_since: "2026-07-03T10:04:00.000Z" });
    const model = buildRoomModel({
      activeSessions: [s],
      activeAgents: [agent({ session_id: "s1" })],
      allSubagents: [],
      stats,
      totalCost: null,
    });
    expect(model.occupants[0]!.status).toBe("waiting");
  });
});

describe("pushBulletin", () => {
  const ev = (id: number, session_id = "s1"): DashboardEvent => ({
    id,
    session_id,
    agent_id: null,
    event_type: "PreToolUse",
    tool_name: "Edit",
    summary: `event ${id}`,
    data: null,
    created_at: "2026-07-03T10:00:00.000Z",
  });

  it("prepends and dedupes by id", () => {
    const list = [ev(1)];
    const next = pushBulletin(list, ev(2));
    expect(next.map((e) => e.id)).toEqual([2, 1]);
    // duplicate id is a no-op (same reference back)
    expect(pushBulletin(next, ev(2))).toBe(next);
  });

  it("caps the list length", () => {
    let list: DashboardEvent[] = [];
    for (let i = 0; i < 30; i++) list = pushBulletin(list, ev(i), 15);
    expect(list).toHaveLength(15);
    expect(list[0]!.id).toBe(29);
  });
});
