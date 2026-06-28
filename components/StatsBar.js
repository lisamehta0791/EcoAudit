"use client";

import { WASTE_CATEGORIES } from "@/lib/categories";

export default function StatsBar({ logs }) {
  const totalWeight = logs.reduce((sum, l) => sum + Number(l.weight), 0);
  const totalEntries = logs.length;

  const todayStr = new Date().toDateString();
  const todayWeight = logs
    .filter((l) => new Date(l.created_at).toDateString() === todayStr)
    .reduce((sum, l) => sum + Number(l.weight), 0);

  // Weight per category (for the "Total E-Waste Logged" style metric).
  const byCategory = {};
  for (const c of WASTE_CATEGORIES) byCategory[c.value] = 0;
  for (const l of logs) {
    byCategory[l.category] = (byCategory[l.category] || 0) + Number(l.weight);
  }

  // Find the top category by weight.
  let topCategory = "—";
  let topWeight = 0;
  for (const [cat, w] of Object.entries(byCategory)) {
    if (w > topWeight) {
      topWeight = w;
      topCategory = cat;
    }
  }

  return (
    <div className="stats-strip">
      <div className="stat-cell">
        <div className="label">Total logged</div>
        <div className="value">
          {totalWeight.toFixed(1)}
          <span className="unit">kg</span>
        </div>
      </div>
      <div className="stat-cell">
        <div className="label">Total E-Waste</div>
        <div className="value">
          {(byCategory["E-Waste"] || 0).toFixed(1)}
          <span className="unit">kg</span>
        </div>
      </div>
      <div className="stat-cell">
        <div className="label">Entries</div>
        <div className="value">{totalEntries}</div>
      </div>
      <div className="stat-cell">
        <div className="label">Top category</div>
        <div className="value" style={{ fontSize: "20px", paddingTop: "6px" }}>
          {topCategory}
        </div>
      </div>
      <div className="stat-cell">
        <div className="label">Logged today</div>
        <div className="value">
          {todayWeight.toFixed(1)}
          <span className="unit">kg</span>
        </div>
      </div>
    </div>
  );
}
