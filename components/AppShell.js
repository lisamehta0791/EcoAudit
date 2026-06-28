"use client";

import { LogsProvider } from "@/lib/LogsContext";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function AppShell({ children }) {
  return (
    <LogsProvider>
      <div className="app-shell">
        <Sidebar />
        <div className="content-area">
          <Topbar />
          <main className="content-main">{children}</main>
        </div>
      </div>
    </LogsProvider>
  );
}
