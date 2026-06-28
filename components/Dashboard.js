"use client";

import { useState } from "react";
import { WASTE_CATEGORIES, categoryColor } from "@/lib/categories";

export default function Dashboard({ logs, loading }) {
  const [filter, setFilter] = useState("All");

  const visible = filter === "All" ? logs : logs.filter((l) => l.category === filter);

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Audit feed — all entries</h2>
        <span className="index">{visible.length} shown</span>
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={`filter-chip ${filter === "All" ? "active" : ""}`}
          onClick={() => setFilter("All")}
        >
          All
        </button>
        {WASTE_CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.value}
            className={`filter-chip ${filter === c.value ? "active" : ""}`}
            onClick={() => setFilter(c.value)}
          >
            <span className="swatch" style={{ background: c.color }} />
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Fetching logs…</div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <div className="big">◎</div>
          {logs.length === 0
            ? "No waste logged yet. Submit the first entry to populate the audit."
            : `No ${filter} entries logged yet.`}
        </div>
      ) : (
        <div className="feed">
          {visible.map((log) => (
            <div className="feed-row" key={log.id}>
              <span className="feed-cat">
                <span
                  className="swatch"
                  style={{ background: categoryColor(log.category) }}
                />
                {log.category}
              </span>
              <span className="feed-coords">
                {Number(log.latitude).toFixed(5)},{" "}
                {Number(log.longitude).toFixed(5)}
              </span>
              <span className="feed-weight">
                {Number(log.weight).toFixed(1)}
                <span className="unit">kg</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
