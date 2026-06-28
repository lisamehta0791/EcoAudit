"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const LogsContext = createContext(null);

// Fetches the waste log feed once and shares it across every tab, so
// switching tabs never re-fetches and a new submission updates all of them.
export function LogsProvider({ children }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    try {
      const res = await fetch("/api/logs");
      const data = await res.json();
      if (res.ok) setLogs(data.logs || []);
    } catch {
      // Network errors leave the existing list in place.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <LogsContext.Provider value={{ logs, loading, refetch }}>
      {children}
    </LogsContext.Provider>
  );
}

export function useLogs() {
  const ctx = useContext(LogsContext);
  if (!ctx) throw new Error("useLogs must be used within a LogsProvider");
  return ctx;
}
