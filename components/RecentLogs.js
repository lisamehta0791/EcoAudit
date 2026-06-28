"use client";

import { categoryColor } from "@/lib/categories";

// A compact slice of the audit feed, shown beside the form for instant
// feedback after submitting — the full history lives on the Dashboard tab.
export default function RecentLogs({ logs }) {
  const recent = logs.slice(0, 5);

  return (
    <div className="panel recent-panel">
      <div className="panel-head">
        <h2>Recent activity</h2>
        <span className="index">LIVE</span>
      </div>

      {recent.length === 0 ? (
        <div className="empty small">No entries yet.</div>
      ) : (
        <div className="feed">
          {recent.map((log) => (
            <div className="feed-row" key={log.id}>
              <span className="feed-cat">
                <span className="swatch" style={{ background: categoryColor(log.category) }} />
                {log.category}
              </span>
              <span className="feed-coords">
                {Number(log.latitude).toFixed(3)}, {Number(log.longitude).toFixed(3)}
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
