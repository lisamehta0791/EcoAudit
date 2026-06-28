"use client";

import WasteForm from "@/components/WasteForm";
import RecentLogs from "@/components/RecentLogs";
import { useLogs } from "@/lib/LogsContext";

export default function LogEntryPage() {
  const { logs, refetch } = useLogs();

  return (
    <div className="log-entry-grid">
      <WasteForm onLogged={refetch} />
      <RecentLogs logs={logs} />
    </div>
  );
}
