/**
 * @file useOfficeRoom.ts
 * @description React hook that feeds the pixel-art office room. It loads the
 * exact same live data the Dashboard's Monitor tab uses (active sessions,
 * working+waiting agents, subagents, headline stats, total cost, recent events)
 * and reshapes it via roomModel.buildRoomModel. Real-time updates arrive over
 * the shared eventBus (WebSocket) with the same debounce the Dashboard uses,
 * and it honours the session_deleted / data_cleared broadcasts so desks vanish
 * the moment their session is purged.
 *
 * This is the feature-preserving seam: the visual layer renders whatever this
 * hook returns and never talks to the API directly.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { api } from "../lib/api";
import { eventBus } from "../lib/eventBus";
import type {
  Agent,
  DashboardEvent,
  Session,
  SessionDeletedPayload,
  Stats,
  WSMessage,
} from "../lib/types";
import {
  buildRoomModel,
  MAX_DESKS,
  pushBulletin,
  type RoomModel,
  type Scoreboard,
} from "./roomModel";
import {
  demoBulletin,
  demoEmptyRoomModel,
  demoRoomModel,
  officeDemoEnabled,
  officeDemoIsEmpty,
} from "./demoData";

const EMPTY_SCOREBOARD: Scoreboard = {
  totalSessions: 0,
  activeAgents: 0,
  activeSubagents: 0,
  eventsToday: 0,
  totalEvents: 0,
  totalCost: null,
};

const EMPTY_MODEL: RoomModel = {
  occupants: [],
  overflow: 0,
  scoreboard: EMPTY_SCOREBOARD,
};

export interface OfficeRoomState {
  model: RoomModel;
  bulletin: DashboardEvent[];
  connected: boolean;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useOfficeRoom(): OfficeRoomState {
  const [model, setModel] = useState<RoomModel>(EMPTY_MODEL);
  const [bulletin, setBulletin] = useState<DashboardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cost is fetched on its own (slower endpoint); cache it so an in-flight cost
  // request doesn't blank the scoreboard number on every 10s poll.
  const lastCostRef = useRef<number | null>(null);

  // Monotonic load id. The 10s poll and the 300ms WS debounce can overlap, and
  // the per-session subagent fan-out makes out-of-order completion likely — so
  // a load only commits its results if it is still the most recent one. A
  // data_cleared/reset bumps this to abandon any in-flight load.
  const loadSeqRef = useRef(0);

  const load = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    const isStale = () => seq !== loadSeqRef.current;
    try {
      const [statsRes, workingRes, waitingRes, eventsRes, sessionsRes] = await Promise.all([
        api.stats.get(),
        api.agents.list({ status: "working", limit: 100 }),
        api.agents.list({ status: "waiting", limit: 100 }),
        api.events.list({ limit: 40 }),
        api.sessions.list({ status: "active", limit: 100 }),
      ]);
      if (isStale()) return;

      const stats: Stats = statsRes;
      const activeSessions: Session[] = sessionsRes.sessions;
      const activeAgents: Agent[] = [...workingRes.agents, ...waitingRes.agents];

      // Only fan out for the sessions that will actually get a desk (newest
      // MAX_DESKS by started_at — same order buildRoomModel keeps). This bounds
      // the request count to <=MAX_DESKS regardless of fleet size, instead of
      // firing one request per active session (up to the 100-row page).
      const keptIds = [...activeSessions]
        .sort((a, b) => b.started_at.localeCompare(a.started_at))
        .slice(0, MAX_DESKS)
        .map((s) => s.id);
      const subResults = await Promise.all(
        keptIds.map((sid) => api.agents.list({ session_id: sid, limit: 100 }))
      );
      if (isStale()) return;
      const allSubagents = subResults.flatMap((r) => r.agents).filter((a) => a.type === "subagent");

      // Cost is best-effort: a failure here must not blank the whole room, and a
      // stale (superseded) load must not overwrite the cached cost.
      let totalCost = lastCostRef.current;
      try {
        const costRes = await api.pricing.totalCost();
        if (!isStale()) {
          totalCost = costRes.total_cost;
          lastCostRef.current = totalCost;
        }
      } catch {
        /* keep last known cost */
      }
      if (isStale()) return;

      setModel(
        buildRoomModel({
          activeSessions,
          activeAgents,
          allSubagents,
          stats,
          totalCost,
          activeSessionsTotal: sessionsRes.total,
        })
      );
      setBulletin(eventsRes.events);
      setError(null);
    } catch (err) {
      if (isStale()) return;
      setError(err instanceof Error ? err.message : "Failed to load the room");
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, []);

  // DEV-only design fixture: a full, varied cast with no network + no polling.
  // Dead-stripped from production builds (see demoData.officeDemoEnabled).
  const demo = officeDemoEnabled();

  // Initial load + slow poll (WebSocket carries the fast path; this is a safety net).
  useEffect(() => {
    if (demo) {
      const empty = officeDemoIsEmpty();
      setModel(empty ? demoEmptyRoomModel() : demoRoomModel());
      setBulletin(empty ? [] : demoBulletin());
      setError(null);
      setLoading(false);
      return;
    }
    load();
    const int = setInterval(load, 10000);
    return () => clearInterval(int);
  }, [load, demo]);

  // Real-time: debounce structural reloads, stream events into the bulletin,
  // and react to purge/clear broadcasts immediately.
  useEffect(() => {
    if (demo) return; // static fixture — ignore live events
    let timer: ReturnType<typeof setTimeout> | null = null;
    const debouncedLoad = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(load, 300);
    };
    const unsub = eventBus.subscribe((msg: WSMessage) => {
      switch (msg.type) {
        case "agent_created":
        case "agent_updated":
        case "session_created":
        case "session_updated":
          debouncedLoad();
          break;
        case "session_deleted": {
          const ids = new Set((msg.data as SessionDeletedPayload).ids ?? []);
          if (ids.size === 0) return;
          // Drop the rows optimistically for a snappy UI, then reload so the
          // scoreboard counts + overflow reflect the purge (they come from the
          // stats/sessions endpoints, not this payload).
          setModel((prev) => ({
            ...prev,
            occupants: prev.occupants.filter((o) => !ids.has(o.sessionId)),
          }));
          setBulletin((prev) => prev.filter((e) => !ids.has(e.session_id)));
          debouncedLoad();
          break;
        }
        case "data_cleared":
          // Wipe everything and invalidate any in-flight load so a late response
          // can't resurrect pre-clear rows or the cached cost figure.
          loadSeqRef.current++;
          lastCostRef.current = null;
          setModel(EMPTY_MODEL);
          setBulletin([]);
          break;
        case "new_event":
          setBulletin((prev) => pushBulletin(prev, msg.data as DashboardEvent, 40));
          break;
        default:
          break;
      }
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsub();
    };
  }, [load, demo]);

  const realConnected = useSyncExternalStore(
    eventBus.onConnection,
    () => eventBus.connected,
    () => false
  );

  // In the DEV demo fixture there is no network — a Refresh must be a no-op so
  // it can't overwrite the synthetic room with live data (see demoData contract).
  return {
    model,
    bulletin,
    connected: demo || realConnected,
    loading,
    error,
    reload: demo ? NOOP : load,
  };
}

const NOOP = () => {};
