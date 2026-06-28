"use client";

import StatsBar from "@/components/StatsBar";
import Dashboard from "@/components/Dashboard";
import { useLogs } from "@/lib/LogsContext";

export default function DashboardPage() {
  const { logs, loading } = useLogs();

  return (
    <div className="dashboard-page">
      <StatsBar logs={logs} />
      <Dashboard logs={logs} loading={loading} />
    </div>
  );
}
