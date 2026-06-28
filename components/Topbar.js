"use client";

import { usePathname } from "next/navigation";

const TITLES = {
  "/": "Log a waste entry",
  "/map": "Live waste map",
  "/dashboard": "Audit dashboard",
};

export default function Topbar() {
  const pathname = usePathname();
  const title = TITLES[pathname] || "EcoAudit";

  return (
    <header className="topbar">
      <div className="topbar-brand-mobile">
        <div className="brand-mark sm">E</div>
      </div>
      <h2 className="topbar-title">{title}</h2>
      <div className="live-pill">
        <span className="live-dot" />
        <span className="live-pill-text">Verified GPS logging</span>
      </div>
    </header>
  );
}
