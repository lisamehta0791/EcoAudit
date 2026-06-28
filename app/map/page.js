"use client";

import dynamic from "next/dynamic";
import { useLogs } from "@/lib/LogsContext";

// Leaflet touches window/document, so the map must be client-only (no SSR).
const WasteMap = dynamic(() => import("@/components/WasteMap"), {
  ssr: false,
  loading: () => (
    <div className="panel map-page-panel">
      <div className="loading">Loading map…</div>
    </div>
  ),
});

export default function MapPage() {
  const { logs } = useLogs();
  return <WasteMap logs={logs} fullHeight />;
}
