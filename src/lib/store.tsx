"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ActionItem } from "@/types";

/** Client state that survives reloads (PRD section 11): actions, saved searches, jobs, ticked parts. */
export interface SavedSearch { id: string; name: string; query: string; params: string; alert: boolean; createdAt: string }
export interface AppState {
  actions: ActionItem[];
  savedSearches: SavedSearch[];
  recentSearches: string[];
  acceptedJobs: Record<string, "accepted" | "declined">;
  tickedParts: Record<string, string[]>;
  confirmedFindings: Record<string, boolean>;
}

const EMPTY: AppState = { actions: [], savedSearches: [], recentSearches: [], acceptedJobs: {}, tickedParts: {}, confirmedFindings: {} };
const KEY = "fieldbrain-state-v1";

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<AppState>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

interface Store {
  state: AppState;
  hydrated: boolean;
  addAction: (a: Omit<ActionItem, "id" | "createdAt" | "status">) => ActionItem;
  toggleActionDone: (id: string) => void;
  saveSearch: (s: Omit<SavedSearch, "id" | "createdAt">) => void;
  removeSearch: (id: string) => void;
  pushRecentSearch: (q: string) => void;
  setJobStatus: (jobId: string, status: "accepted" | "declined") => void;
  togglePart: (jobId: string, partId: string) => void;
  confirmFinding: (jobId: string) => void;
}

const StoreContext = createContext<Store | null>(null);
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked (private mode): state still works for this session.
    }
  }, [state, hydrated]);

  const addAction = useCallback((a: Omit<ActionItem, "id" | "createdAt" | "status">) => {
    const item: ActionItem = { ...a, id: uid(), createdAt: new Date().toISOString(), status: "open" };
    setState((s) => ({ ...s, actions: [item, ...s.actions] }));
    return item;
  }, []);
  const toggleActionDone = useCallback((id: string) => setState((s) => ({ ...s, actions: s.actions.map((a) => (a.id === id ? { ...a, status: a.status === "open" ? "done" : "open" } : a)) })), []);
  const saveSearch = useCallback((x: Omit<SavedSearch, "id" | "createdAt">) => setState((s) => ({ ...s, savedSearches: [{ ...x, id: uid(), createdAt: new Date().toISOString() }, ...s.savedSearches] })), []);
  const removeSearch = useCallback((id: string) => setState((s) => ({ ...s, savedSearches: s.savedSearches.filter((x) => x.id !== id) })), []);
  const pushRecentSearch = useCallback((q: string) => {
    const t = q.trim();
    if (!t) return;
    setState((s) => ({ ...s, recentSearches: [t, ...s.recentSearches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6) }));
  }, []);
  const setJobStatus = useCallback((jobId: string, status: "accepted" | "declined") => setState((s) => ({ ...s, acceptedJobs: { ...s.acceptedJobs, [jobId]: status } })), []);
  const togglePart = useCallback((jobId: string, partId: string) => setState((s) => {
    const cur = s.tickedParts[jobId] ?? [];
    return { ...s, tickedParts: { ...s.tickedParts, [jobId]: cur.includes(partId) ? cur.filter((p) => p !== partId) : [...cur, partId] } };
  }), []);
  const confirmFinding = useCallback((jobId: string) => setState((s) => ({ ...s, confirmedFindings: { ...s.confirmedFindings, [jobId]: true } })), []);

  const value = useMemo(() => ({ state, hydrated, addAction, toggleActionDone, saveSearch, removeSearch, pushRecentSearch, setJobStatus, togglePart, confirmFinding }),
    [state, hydrated, addAction, toggleActionDone, saveSearch, removeSearch, pushRecentSearch, setJobStatus, togglePart, confirmFinding]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
